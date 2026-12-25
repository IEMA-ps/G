// /job-image/<معرّف الإعلان>?v=<هاش>: صورة إعلان الشغل كملف مستقل بكاش طويل.
// قبل كده كانت الصورة بتتحقن base64 جوه هتمل /jobs، فالصفحة كانت توصل 1 ميجا لهتمل واحد.
// الـv في اللينك بيتغير لما الصورة تتغيّر، فالكاش الطويل مش بيمنع تحديث الصورة.
const PROJECT = 'ala-babk';
const KEY = 'AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const miss = () => new Response('', { status: 404, headers: { 'cache-control': 'no-store' } });

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const id = (url.pathname.replace(/^\/job-image\/?/, '').split('/').filter(Boolean)[0]) || '';
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) return miss();
  let img = '';
  try {
    const r = await fetch(`${BASE}/jobs/${encodeURIComponent(id)}?key=${KEY}`);
    if (!r.ok) return miss();
    const d = await r.json();
    img = String((((d.fields || {}).imageUrl || {}).stringValue) || '');
  } catch (e) { return miss(); }
  const data = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(img);
  if (data) {
    try {
      const bytes = Uint8Array.from(atob(data[2]), c => c.charCodeAt(0));
      return new Response(bytes, { headers: {
        'content-type': data[1],
        'cache-control': 'public, max-age=31536000, immutable',
        'x-content-type-options': 'nosniff',
      } });
    } catch (e) { return miss(); }
  }
  if (/^https:\/\//i.test(img)) return Response.redirect(img, 302);
  return miss();
}
