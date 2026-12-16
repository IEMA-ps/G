// /sitemap.xml: خريطة الموقع بتتولد من البيانات الحقيقية — الرئيسية والصفحات الثابتة وصفحات الأحياء
// وصفحات المتاجر الظاهرة للزائر. أي حي أو متجر جديد بيظهر فيها لوحده من غير تعديل يدوي.
import { groupAreas, areaPages } from '../area-pages.js';
import { ORIGIN } from '../area-public.js';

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
  try {
    const r = await fetch(`${BASE}/settings/app?key=${KEY}`);
    if (!r.ok) return {};
    return map((await r.json()).fields || {});
  } catch (e) { return {}; }
}

const iso = ms => ms ? new Date(ms).toISOString().slice(0, 10) : '';
const entry = (path, lastmod) => `  <url><loc>${ORIGIN}${encodeURI(path)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;

export async function onRequest() {
  const fixed = ['/', '/jobs', '/privacy.html', '/terms.html'];
  let dynamic = [];
  try {
    const [profiles, settings] = await Promise.all([listProfiles(), getSettings()]);
    const pages = areaPages(groupAreas(profiles, settings, Date.now()));
    dynamic = [
      ...pages.map(a => entry(a.path, iso(a.lastUpdated))),
      ...pages.flatMap(a => a.stores.map(s => entry(s.href, iso(s.publishedAt))))
    ];
  } catch (e) {
    // السيرفر مش قادر يقرا البيانات: بنرجّع الصفحات الثابتة بدل ما نرجّع خريطة فاضية
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${fixed.map(p => entry(p)).join('\n')}\n${dynamic.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=600' } });
}
