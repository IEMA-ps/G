// /sitemap.xml: خريطة الموقع بتتولد من البيانات الحقيقية — الصفحات الثابتة وصفحات المناطق
// وصفحات المتاجر المنشورة وصفحات الوظايف الحية. أي حي أو متجر أو وظيفة جديدة بتظهر فيها لوحدها.
import { sitemapXml } from '../sitemap-pages.js';

const PROJECT = 'ala-babk';
const KEY = 'AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const MAX_PAGES = 4;

function val(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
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
  const r = await fetch(`${BASE}/settings/app?key=${KEY}`);
  if (!r.ok) throw new Error('settings ' + r.status);
  return map((await r.json()).fields || {});
}
// الوظايف المعتمدة بس؛ الحية منها بس هي اللي بتتحسب (المنتهية صفحتها 404).
async function listJobs() {
  const q = { structuredQuery: { from: [{ collectionId: 'jobs' }], where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'APPROVED' } } }, limit: 300 } };
  const r = await fetch(`${BASE}:runQuery?key=${KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error('jobs ' + r.status);
  const rows = await r.json();
  if (!Array.isArray(rows)) return [];
  return rows.filter(x => x && x.document).map(x => ({ id: String(x.document.name || '').split('/').pop(), ...map(x.document.fields || {}) }));
}
const safe = async (fn, fallback) => { try { return await fn(); } catch (e) { return fallback; } };

export async function onRequest() {
  // كل مصدر بيتقرا لوحده: فشل الوظايف مايمنعش المتاجر تظهر في الخريطة، والعكس.
  const [profiles, settings, jobs] = await Promise.all([
    safe(listProfiles, []),
    safe(getSettings, {}),
    safe(listJobs, [])
  ]);
  const xml = sitemapXml({ profiles, settings, jobs, now: Date.now() });
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=600' } });
}
