// فيديوهات الكورس مش مفتوحة على طول: مفيش لينك مباشر بيشتغل.
// الصفحة بتطلب تذكرة (POST /course-media/ticket) ومعاها توكن المسوق من فايربيز،
// والوركر بيتأكد من كود المسوق والعدّاد في Firestore وبعدين يرجّع لينك موقّع مدته ١٠ دقايق.
// أي طلب تاني على المسار ده من غير توقيع صحيح بيرجع 403، حتى لو حد عرف المسار.
const PROJECT = 'ala-babk';
const DB = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const MEDIA = '/course-media/k4m7q2x9/';
const TTL = 600;
const LIMIT = 3;
const FILE = /^v(0[1-9]|1[01])\.mp4$/;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const nowSec = () => Math.floor(Date.now() / 1000);

function uidFrom(idToken) {
  const part = String(idToken || '').split('.')[1];
  if (!part) return '';
  try {
    const b = part.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(b + '='.repeat((4 - (b.length % 4)) % 4)));
    return String(payload.user_id || payload.sub || '');
  } catch (e) { return ''; }
}

async function sign(env, path, exp) {
  const secret = env.COURSE_SIGNING_KEY;
  if (!secret) return '';
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${path}|${exp}`));
  return [...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function sameHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length || !a) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const num = v => Number((v && (v.integerValue ?? v.doubleValue)) || 0);
const str = v => (v && v.stringValue) || '';
function ints(v) {
  const out = {};
  const f = v && v.mapValue && v.mapValue.fields;
  if (f) for (const k of Object.keys(f)) out[k] = num(f[k]);
  return out;
}

async function ticket({ request, env }) {
  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }
  const lesson = String(body.lesson || '').trim();
  const m = /^l([1-9]|1[01])$/.exec(lesson);
  if (!m) return json({ error: 'bad_lesson' }, 400);
  const file = `v${String(Number(m[1])).padStart(2, '0')}.mp4`;
  const code = String(body.code || '').trim().toUpperCase();
  const auth = request.headers.get('Authorization') || '';
  const idToken = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const uid = uidFrom(idToken);
  if (!uid) return json({ error: 'auth' }, 401);

  const res = await fetch(`${DB}/users/${encodeURIComponent(uid)}`, { headers: { Authorization: `Bearer ${idToken}` } });
  if (!res.ok) return json({ error: 'auth' }, 401);
  const fields = ((await res.json()).fields) || {};
  const realCode = str(fields.referralCode).trim().toUpperCase();
  if (!realCode || realCode !== code) return json({ error: 'bad_code' }, 403);

  const views = ints(fields.courseViews);
  const extra = ints(fields.courseExtra);
  const used = Number(views[lesson] || 0);
  const limit = LIMIT + Math.max(0, Number(extra[lesson] || 0));
  if (used >= limit) return json({ error: 'limit', used, limit }, 429);

  const path = MEDIA + file;
  const exp = nowSec() + TTL;
  const sig = await sign(env, path, exp);
  if (!sig) return json({ error: 'unavailable' }, 503);
  return json({ url: `${path}?e=${exp}&t=${sig}`, exp, used, limit });
}

async function serve({ request, env }) {
  const url = new URL(request.url);
  const exp = Number(url.searchParams.get('e') || 0);
  const sig = url.searchParams.get('t') || '';
  if (!exp || exp < nowSec()) return json({ error: 'expired' }, 403);
  if (!url.pathname.startsWith(MEDIA) || !FILE.test(url.pathname.slice(MEDIA.length))) return json({ error: 'not_found' }, 404);
  const good = await sign(env, url.pathname, exp);
  if (!sameHex(sig, good)) return json({ error: 'bad_token' }, 403);

  const headers = new Headers();
  const range = request.headers.get('Range');
  if (range) headers.set('Range', range);
  const res = await env.ASSETS.fetch(new Request(url.origin + url.pathname, { method: 'GET', headers }));
  if (!res.ok && res.status !== 206) return json({ error: 'missing' }, 404);
  const out = new Headers(res.headers);
  out.set('Cache-Control', 'private, max-age=600');
  out.set('X-Robots-Tag', 'noindex');
  return new Response(res.body, { status: res.status, headers: out });
}

export async function onRequest(context) {
  const seg = (Array.isArray(context.params.path) ? context.params.path : [context.params.path]).filter(Boolean).join('/');
  if (context.request.method === 'POST' && seg === 'ticket') return ticket(context);
  if (context.request.method === 'GET' && seg) return serve(context);
  return json({ error: 'not_found' }, 404);
}
