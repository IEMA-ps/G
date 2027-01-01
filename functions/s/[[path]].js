// /s/<اسم>~<توكن>: صفحة المتجر زي ما هي، بس براس فيه عنوان ووصف وبيانات منظمة للمتجر نفسه.
// الصفحة نفسها (store.html) هي اللي بترسم المحتوى والطلب — إحنا بس بنغيّر وسوم الرأس،
// وبنرجّع نفس الصفحة من غير أي تغيير لو التوكن مش لمتجر منشور.
import { tokenToId, idToToken } from '../../store-manifest.js';
import { slugIndex, resolveSlug } from '../../store-slug-resolve.js';
import { storedLocation } from '../../nearby-stores.js';
import { injectStoreHead, injectStoreSummary, storeSummaryHtml, storeNotFoundPage } from '../../area-public.js';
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

// خريطة «الاسم المقروء → معرّف المتجر» عشان اللينكات القديمة /s/<اسم> من غير توكن ترجع تشتغل.
// بتتبني من نسخ البروفايل العامة (قراءتها مفتوحة) وبتتخزن في كاش الحافة ١٠ دقايق.
const SLUG_TTL = 600;
async function slugMap() {
  const key = new Request('https://slug-index.internal/publicMerchantProfiles/v2');
  try {
    if (typeof caches !== 'undefined' && caches.default) {
      const hit = await caches.default.match(key);
      if (hit) return await hit.json();
    }
  } catch (e) {}
  let out = {};
  try {
    const url = `${BASE}/publicMerchantProfiles?key=${KEY}&pageSize=300&mask.fieldPaths=businessName&mask.fieldPaths=status`;
    const r = await fetch(url);
    if (r.ok) {
      const j = await r.json();
      const docs = j.documents || [];
      out = slugIndex(docs.map(d => ({ id: String(d.name || '').split('/').pop(), ...map(d.fields || {}) })));
    }
  } catch (e) { out = {}; }
  try {
    if (typeof caches !== 'undefined' && caches.default && Object.keys(out).length) {
      await caches.default.put(key, new Response(JSON.stringify(out), {
        headers: { 'content-type': 'application/json', 'cache-control': 'max-age=' + SLUG_TTL }
      }));
    }
  } catch (e) {}
  return out;
}

async function getProfile(id) {
  try {
    const r = await fetch(`${BASE}/publicMerchantProfiles/${encodeURIComponent(id)}?key=${KEY}`);
    if (!r.ok) return null;
    return map((await r.json()).fields || {});
  } catch (e) { return null; }
}

// أول منتجات المتجر (الظاهرة للزائر) عشان تتحط في HTML من السيرفر مش من الجافاسكريبت.
// نفس شرط قواعد الزائر: isActive = true. لو القراءة فشلت، الصفحة بتطلع ببيانات المتجر بس.
async function topProducts(id, limit = 10) {
  try {
    const q = { structuredQuery: { from: [{ collectionId: 'products' }], where: { compositeFilter: { op: 'AND', filters: [
      { fieldFilter: { field: { fieldPath: 'merchantId' }, op: 'EQUAL', value: { stringValue: id } } },
      { fieldFilter: { field: { fieldPath: 'isActive' }, op: 'EQUAL', value: { booleanValue: true } } }] } }, limit } };
    const r = await fetch(`${BASE}:runQuery?key=${KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(q) });
    if (!r.ok) return [];
    const rows = await r.json();
    if (!Array.isArray(rows)) return [];
    return rows.filter(x => x && x.document).map(x => {
      const f = map(x.document.fields || {});
      return { title: String(f.title || ''), price: Number(f.price) || 0 };
    });
  } catch (e) { return []; }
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
    // لينك قديم بالاسم بس (/s/lema-stor): بندور على المتجر باسمه المقروء ونحوّله للينك الكامل بالتوكن.
    const smap = await slugMap();
    const byName = resolveSlug(smap, segment);
    if (byName) {
      const tok = idToToken(byName);
      if (tok) return new Response(null, {status: 301, headers: {location: '/s/' + encodeURIComponent(segment) + '~' + tok + url.search}});
    }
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
    const loc = storedLocation(profile.address) || {};
    const html = await asset.text();
    const path = '/s/' + segment;
    const head = injectStoreHead(html, profile, { path, area: loc.area || '', governorate: loc.governorate || '' });
    const products = await topProducts(id);
    const body = injectStoreSummary(head, storeSummaryHtml(profile, { path, area: loc.area || '', governorate: loc.governorate || '', products }));
    const headers = new Headers(asset.headers);
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', 'public, max-age=300, stale-while-revalidate=900');
    return new Response(body, { status: 200, headers });
  } catch (e) {
    return asset; // أي مشكلة في التعديل: الصفحة الأصلية زي ما هي
  }
}
