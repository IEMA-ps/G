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

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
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
