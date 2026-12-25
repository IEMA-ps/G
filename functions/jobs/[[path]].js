// /jobs و /jobs/<id>: صفحة عامة تفتح من غير تسجيل دخول، ومتايكون معاينة على فيسبوك.
import { listPage, jobPage, notFoundPage, liveJobs, isLive, countryOf, govBySlug, govOf } from '../../jobs-public.js';

const PROJECT = 'ala-babk';
const KEY = 'AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

function val(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('nullValue' in v) return null;
  return null;
}
const fromDoc = d => {
  const f = d.fields || {}, o = { id: String(d.name || '').split('/').pop() };
  for (const k of Object.keys(f)) o[k] = val(f[k]);
  return o;
};
async function getJson(url, init) {
  const r = await fetch(url, init);
  if (!r.ok) throw new Error('firestore ' + r.status);
  return r.json();
}
async function loadList() {
  const q = { structuredQuery: { from: [{ collectionId: 'jobs' }], where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'APPROVED' } } }, limit: 300 } };
  const j = await getJson(`${BASE}:runQuery?key=${KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(q) });
  return (j || []).filter(x => x.document).map(x => fromDoc(x.document));
}
async function loadJob(id) {
  try {
    return fromDoc(await getJson(`${BASE}/jobs/${encodeURIComponent(id)}?key=${KEY}`));
  } catch (e) { return null; }
}
// صفحات المتجر/الوظايف الفردية ممكن تتخزن دقيقة، لكن قائمة الوظايف لأ:
// أي نسخة قديمة من القائمة معناها إعلانات مش باينة للزوار. + no-store على مستوى الـCDN كمان.
const html = (body, status = 200) => new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': status === 200 ? 'public, max-age=60, stale-while-revalidate=30' : 'no-store' } });
const listHtml = (body, count) => new Response(body, { status: 200, headers: {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store, max-age=0, must-revalidate',
  'cdn-cache-control': 'no-store',
  'x-jobs-count': String(count || 0),
} });

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const id = url.pathname.replace(/^\/jobs\/?/, '').split('/').filter(Boolean)[0];
  const q = url.searchParams.get('q') || '', gov = url.searchParams.get('gov') || '', type = url.searchParams.get('type') || '';
  try {
    // /jobs = وظايف مصر، /jobs/sa = وظائف السعودية — قسمين منفصلين بنفس الفلتر والبحث.
    // العدّاد في الهيدر لازم يطابق اللي الصفحة بتقوله: الوظايف الحية في القسم ده (مش كل الإعلانات المعتمدة).
    if (!id) { const jobs = await loadList(); const now = Date.now(); const n = liveJobs(jobs, now).filter(j => countryOf(j) === 'EG').length; return listHtml(listPage(jobs, {q, gov, type}, now, 'EG'), n); }
    if (id === 'sa') { const jobs = await loadList(); const now = Date.now(); const n = liveJobs(jobs, now).filter(j => countryOf(j) === 'SA').length; return listHtml(listPage(jobs, {q, gov, type}, now, 'SA'), n); }
    // /jobs/<محافظة>: صفحة لكل محافظة فيها وظايف حية. محافظة مفيهاش وظايف أو slug غلط → 404 (مفيش صفحات فاضية).
    const govName = govBySlug(id);
    if (govName) {
      const jobs = await loadList(); const now = Date.now();
      const page = listPage(jobs, {}, now, 'EG', { govSlug: id });
      if (!page) return html(notFoundPage('gov'), 404);
      const n = liveJobs(jobs, now).filter(j => countryOf(j) === 'EG' && govOf(j) === govName).length;
      return listHtml(page, n);
    }
    const job = await loadJob(id);
    if (!job || !isLive(job)) return html(notFoundPage(), 404); // v: الإعلان المنتهي بيختفي من الصفحة العامة
    return html(jobPage(job));
  } catch (e) {
    // لو قراءة الداتا فشلت: صفحة بديلة بس من غير أي تخزين — عشان الفشل المؤقت مايتخزنش ويبان كأنه «مفيش وظايف».
    return new Response(listPage([], {}), { status: 503, headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store, max-age=0, must-revalidate',
      'cdn-cache-control': 'no-store',
      'retry-after': '30',
    } });
  }
}
