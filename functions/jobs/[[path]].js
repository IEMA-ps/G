// /jobs و /jobs/<id>: صفحة عامة تفتح من غير تسجيل دخول، ومتايكون معاينة على فيسبوك.
import { listPage, jobPage, notFoundPage, liveJobs } from '../../jobs-public.js';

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
async function supportPhone() {
  try {
    const d = await getJson(`${BASE}/settings/app?key=${KEY}`);
    return String((d.fields && d.fields.supportWhatsapp && d.fields.supportWhatsapp.stringValue) || '');
  } catch (e) { return ''; }
}
async function loadJob(id) {
  try {
    return fromDoc(await getJson(`${BASE}/jobs/${encodeURIComponent(id)}?key=${KEY}`));
  } catch (e) { return null; }
}
const html = (body, status = 200) => new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': status === 200 ? 'public, max-age=60, stale-while-revalidate=300' : 'no-store' } });

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const id = url.pathname.replace(/^\/jobs\/?/, '').split('/').filter(Boolean)[0];
  try {
    if (!id) {
      const [list, phone] = await Promise.all([loadList(), supportPhone()]);
      return html(listPage(list, { q: url.searchParams.get('q') || '', gov: url.searchParams.get('gov') || '', type: url.searchParams.get('type') || '' }, Date.now(), phone));
    }
    const job = await loadJob(id);
    if (!job || job.status !== 'APPROVED') return html(notFoundPage(), 404);
    return html(jobPage(job, Date.now(), await supportPhone()));
  } catch (e) {
    // لو قراءة الداتا فشلت، الصفحة بتفضل تفتح بمحتوى عام بدل ما تدي إيرور.
    return html(listPage([], {}));
  }
}
