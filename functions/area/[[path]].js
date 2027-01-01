// /area/<محافظة>/<حي>: صفحة الحي العامة اللي بتظهر في جوجل.
// المحتوى بيتولد من بيانات المتاجر الحقيقية (publicMerchantProfiles + إخفاء الزوار في settings/app)،
// بنفس قواعد تصفح الزوار — يعني الصفحة بتعرض المتاجر اللي الزائر فعلًا يقدر يفتحها.
import { groupAreas, areaPages, findArea } from '../../area-pages.js';
import { areaPage, areasIndexPage, notFoundPage } from '../../area-public.js';

const PROJECT = 'ala-babk';
const KEY = 'AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const MAX_PAGES = 4; // 300 لكل صفحة — يكفي أضعاف المتاجر الحالية

function val(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) return map(v.mapValue.fields || {});
  return null;
}
function map(fields) { const o = {}; for (const k of Object.keys(fields)) o[k] = val(fields[k]); return o; }

async function listProfiles() {
  const out = [];
  let token = '';
  for (let i = 0; i < MAX_PAGES; i++) {
    const qs = new URLSearchParams({ key: KEY, pageSize: '300' });
    if (token) qs.set('pageToken', token);
    const r = await fetch(`${BASE}/publicMerchantProfiles?${qs}`);
    if (!r.ok) throw new Error('profiles ' + r.status);
    const d = await r.json();
    for (const x of (d.documents || [])) out.push({ ...map(x.fields || {}), id: String(x.name || '').split('/').pop() });
    token = d.nextPageToken || '';
    if (!token) break;
  }
  return out;
}
async function getSettings() {
  try {
    const r = await fetch(`${BASE}/settings/app?key=${KEY}`);
    if (!r.ok) return {};
    return map((await r.json()).fields || {});
  } catch (e) { return {}; }
}

const html = (body, status = 200) => new Response(body, {
  status,
  headers: {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': status === 200 ? 'public, max-age=300, stale-while-revalidate=900' : 'no-store'
  }
});

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const segments = url.pathname.replace(/^\/area\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  try {
    const [profiles, settings] = await Promise.all([listProfiles(), getSettings()]);
    const areas = groupAreas(profiles, settings, Date.now());
    const pages = areaPages(areas);
    // /area من غير محافظة/حي = صفحة تجمع كل المناطق، وهي اللي بتوصل الزاحف لصفحات الأحياء والمتاجر.
    if (!segments.length) return html(areasIndexPage(pages));
    const area = findArea(pages, segments);
    if (!area) return html(notFoundPage(), 404);
    return html(areaPage(area, { otherAreas: pages }));
  } catch (e) {
    // لو قراءة البيانات فشلت: 404 مش صفحة فاضية، عشان جوجل مايفهرسش صفحة من غير محتوى.
    return html(notFoundPage(), 404);
  }
}
