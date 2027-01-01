// مسارات التطبيق (SPA): /login /register /guest /designers /basma و/customer/... وأخواتها
// مالهاش ملفات، وكلها بتخدم نفس صفحة التطبيق (index.html) مع الحفاظ على المسار في العنوان.
// ليه middleware مش _redirects؟ لأن قاعدة `X /index.html 200` في _redirects بتتحول لـ308 على /،
// ولما يبقى فيه 404.html بتوقف تشتغل خالص وترجع 404 — فبنخدمها هنا بستاتوس 200 حقيقي.
const EXACT = new Set(['/login', '/register', '/guest', '/designers', '/basma']);
const PANEL = /^\/(?:customer|merchant|delivery|marketer|admin)(?:\/|$)/;

const isAppRoute = path => EXACT.has(path) || PANEL.test(path);

async function appHtml(context, url) {
  // ASSETS هو ملفات الموقع الثابتة نفسها؛ بنقرا index.html منه مباشرة (مش عبر الدوال) عشان مفيش لفّ.
  for (const target of ['/index.html', '/']) {
    try {
      const res = await context.env.ASSETS.fetch(new Request(new URL(target, url), { headers: { accept: 'text/html' } }));
      if (res.ok) return res;
    } catch (e) { /* جرّب المسار التاني */ }
  }
  return null;
}

// ملف تحقق Search Console: لازم يرجّع 200 على المسار بالحرف (بامتداد .html)، وPages بتحوّل
// أي .html لـ308 على المسار من غير امتداد — فبنخدمه من هنا بدل ما جوجل يلاقي تحويل.
const GOOGLE_VERIFY = '/googledf2ab6742d628e98.html';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (path === GOOGLE_VERIFY) {
    return new Response('google-site-verification: googledf2ab6742d628e98.html', {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' }
    });
  }
  // نسخة واحدة من الموقع: أي طلب على www بيروح 301 على الدومين الأساسي بنفس المسار والاستعلام.
  if (url.hostname === 'www.3alababk.com') {
    return new Response(null, { status: 301, headers: { location: 'https://3alababk.com' + url.pathname + url.search } });
  }
  const method = context.request.method;
  if ((method !== 'GET' && method !== 'HEAD') || !isAppRoute(path)) return context.next();
  const res = await appHtml(context, url);
  if (!res) return context.next();
  const headers = new Headers(res.headers);
  headers.set('content-type', 'text/html; charset=utf-8');
  headers.set('cache-control', 'no-cache');
  // مسارات التطبيق مش صفحات محتوى: مالهاش داعي تتفهرس، والكانونيكال بيشاور على الرئيسية.
  headers.set('x-robots-tag', 'noindex');
  return new Response(method === 'HEAD' ? null : await res.text(), { status: 200, headers });
}
