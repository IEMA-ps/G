// /s/<اسم>~<توكن>: صفحة المتجر زي ما هي، بس براس فيه عنوان ووصف وبيانات منظمة للمتجر نفسه.
// الصفحة نفسها (store.html) هي اللي بترسم المحتوى والطلب — إحنا بس بنغيّر وسوم الرأس،
// وبنرجّع نفس الصفحة من غير أي تغيير لو التوكن مش لمتجر منشور.
import { tokenToId } from '../../store-manifest.js';
import { storedLocation } from '../../nearby-stores.js';
import { injectStoreHead, storeNotFoundPage } from '../../area-public.js';
import { shortLinkTarget } from '../../store-shortlinks.js';
import { indexableStore } from '../../area-pages.js';

const PROJECT = 'ala-babk';
const KEY = 'AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

function val(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) { const o = {}; const f = v.mapValue.fields || {}; for (const k of Object.keys(f)) o[k] = val(f[k]); return o; }
  return null;
}
const map = fields => { const o = {}; for (const k of Object.keys(fields || {})) o[k] = val(fields[k]); return o; };
async function getSettings() {
  try {
    const r = await fetch(`${BASE}/settings/app?key=${KEY}`);
    if (!r.ok) return {};
    const f = (await r.json()).fields || {};
    const out = {};
    for (const k of Object.keys(f)) out[k] = val(f[k]);
    return out;
  } catch (e) { return {}; }
}

async function getProfile(id) {
  try {
    const r = await fetch(`${BASE}/publicMerchantProfiles/${encodeURIComponent(id)}?key=${KEY}`);
    if (!r.ok) return null;
    return map((await r.json()).fields || {});
  } catch (e) { return null; }
}

// الصفحة الأصلية من الملفات الثابتة (نفس اللي _redirects كان بيخدمها).
async function storeAsset(context, url) {
  const req = new Request(new URL('/store.html', url), { headers: context.request.headers });
  if (context.env && context.env.ASSETS) return context.env.ASSETS.fetch(req);
  return context.next();
}

function notFound(){
  return new Response(storeNotFoundPage(), {
    status: 404,
    headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60', 'x-robots-tag': 'noindex'}
  });
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const segment = url.pathname.replace(/^\/s\/?/, '').split('/').filter(Boolean)[0] || '';
  const token = decodeURIComponent(segment).split('~').pop();
  const id = tokenToId(token);
  const asset = await storeAsset(context, url);
  if (!id) {
    // لينك قصير قديم زي /s/basma: نحوّله للينك المتجر الكامل زي ما _redirects كان بيعمل قبل الدالة.
    const target = shortLinkTarget(url.pathname);
    if (target) return new Response(null, {status: 301, headers: {location: target + url.search}});
    // غير كده: توكن مش معروف (اسم متجر غلط أو لينك مقصوص) — 404 حقيقي بدل صفحة المتجر اللي بتقول «تعذّر تحميل الصفحة».
    return notFound();
  }
  const profile = await getProfile(id);
  // المتجر اتمسح أو ملوش بروفايل عام: نفس الحكاية، 404.
  if (!profile) return notFound();
  if (String(profile.status || '').toUpperCase() !== 'ACTIVE') return asset;
  // مخفي عن الزوار / تجريبي / مقفول مؤقتًا / مسودة من غير باقة: الصفحة تفضل زي ما هي بـ noindex
  const settings = await getSettings();
  if (!indexableStore({ ...profile, id }, settings, Date.now())) return asset;
  try {
    const html = await asset.text();
    const loc = storedLocation(profile.address) || {};
    const path = '/s/' + segment;
    const body = injectStoreHead(html, profile, { path, area: loc.area || '', governorate: loc.governorate || '' });
    const headers = new Headers(asset.headers);
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', 'public, max-age=300, stale-while-revalidate=900');
    return new Response(body, { status: 200, headers });
  } catch (e) {
    return asset; // أي مشكلة في التعديل: الصفحة الأصلية زي ما هي
  }
}
