// Cloudflare Worker: بوت إشعارات تليجرام لـ«على بابك».
// مفيش أي وصول لـ Firestore من هنا: التطبيق بيبعت نص الإشعار جاهز، والـ Worker بس بيربط
// الحسابات بتليجرام (KV) ويبعت الرسايل عن طريق Bot API.
//
// المتغيرات (wrangler.toml [vars]): BOT_USERNAME, FIREBASE_PROJECT_ID
// الأسرار (wrangler secret put): BOT_TOKEN, WEBHOOK_SECRET (APP_SECRET اتلغى: كان ظاهر في كود الموقع. كل المسارات دلوقتي بتوكن Firebase والدور بيتحدد من Firestore)
// KV binding: TG_LINKS

import {merchantStage, marketerStage, merchantAlert, marketerAlert, MERCHANT_STAGES, MARKETER_STAGES} from '../sub-expiry.js';

const TG_API = 'https://api.telegram.org';
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const CODE_TTL_SECONDS = 900; // كود الربط صالح 15 دقيقة
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_NOTIFY_KEYS = 10, MAX_TEXT = 3500;
const KEY_PATTERN = /^(m:|a:)[A-Za-z0-9_\-]{1,64}$/;

const ALLOWED_ORIGINS = new Set(['https://3alababk.com', 'https://www.3alababk.com', 'https://3alababk.pages.dev']);
const corsBase = {
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type,authorization',
  'vary': 'Origin'
};
function corsFor(request) {
  const origin = request.headers.get('origin') || '';
  const ok = ALLOWED_ORIGINS.has(origin) || /^https:\/\/[a-z0-9-]+\.3alababk\.pages\.dev$/.test(origin);
  return ok ? {...corsBase, 'access-control-allow-origin': origin} : corsBase;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {status, headers: {'content-type': 'application/json; charset=utf-8'}});
}

// ---------- تليجرام ----------
// بيرجع {ok, blocked}: blocked = البوت اتحظر من المستخدم (403) — لازم يتشال من القوائم.
async function tgSend(env, chatId, text, fetchImpl = fetch) {
  const res = await fetchImpl(`${TG_API}/bot${env.BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: JSON.stringify({chat_id: chatId, text: String(text).slice(0, 4000), disable_web_page_preview: true})
  });
  const data = await res.json().catch(() => ({}));
  return {ok: res.ok && data.ok === true, blocked: res.status === 403};
}

// نسخة بترجّع message_id — محتاجينها عشان نربط رد الأدمن في تليجرام بالمحادثة.
async function tgSendId(env, chatId, text, fetchImpl = fetch) {
  const res = await fetchImpl(`${TG_API}/bot${env.BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: JSON.stringify({chat_id: chatId, text: String(text).slice(0, 4000), disable_web_page_preview: true})
  });
  const data = await res.json().catch(() => ({}));
  const id = data && data.result && data.result.message_id;
  return id ? {messageId: id} : null;
}

function tgOk(r) { return r === true || (r && r.ok === true); }

// ---------- ntfy (بوش على موبايل إسلام) ----------
// التوبيك سر: بيتقرا من env.NTFY_TOPIC (wrangler secret put NTFY_TOPIC) — مش مكتوب في الكود ولا في الريبو.
// بنستخدم JSON publish لأن هوامش ntfy لازم ASCII والنصوص هنا عربية.
const NTFY_API = 'https://ntfy.sh';
const NTFY_TOPIC_RE = /^[A-Za-z0-9_-]{8,64}$/;
async function ntfySend(env, {title, message, tags, priority}, fetchImpl = fetch) {
  const topic = String((env && env.NTFY_TOPIC) || '').trim();
  if (!NTFY_TOPIC_RE.test(topic)) return {ok: false, skipped: true};
  try {
    const res = await fetchImpl(NTFY_API, {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({
        topic,
        title: String(title || '').slice(0, 120),
        message: String(message || '').slice(0, 1500),
        tags: Array.isArray(tags) ? tags.slice(0, 4) : undefined,
        priority: priority || 3
      })
    });
    return {ok: !!res.ok, skipped: false};
  } catch (e) {
    return {ok: false, skipped: false};
  }
}

function tgBlocked(r) { return !!(r && r.blocked === true); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- توثيق ربط الحساب: توكن Firebase ID (RS256 من جوجل، بدون مكتبات) ----------
function b64urlToBytes(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

let jwksCache = {keys: null, expiresAt: 0};
async function getJwks(fetchImpl = fetch) {
  if (jwksCache.keys && Date.now() < jwksCache.expiresAt) return jwksCache.keys;
  const res = await fetchImpl(JWKS_URL);
  if (!res.ok) throw new Error('jwks fetch failed');
  const data = await res.json();
  const cc = res.headers.get('cache-control') || '';
  const m = cc.match(/max-age=(\d+)/);
  const maxAge = m ? Math.min(Number(m[1]), 21600) : 3600;
  jwksCache = {keys: data.keys || [], expiresAt: Date.now() + maxAge * 1000};
  return jwksCache.keys;
}

async function verifyFirebaseIdToken(token, projectId, fetchImpl = fetch, nowSeconds = Math.floor(Date.now() / 1000)) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('bad token');
  const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
  if (header.alg !== 'RS256' || !header.kid) throw new Error('bad header');
  const jwk = (await getJwks(fetchImpl)).find(k => k.kid === header.kid);
  if (!jwk) { jwksCache = {keys: null, expiresAt: 0}; throw new Error('unknown kid'); }
  const key = await crypto.subtle.importKey('jwk', jwk, {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new Error('bad signature');
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) throw new Error('bad iss');
  if (payload.aud !== projectId) throw new Error('bad aud');
  if (!(payload.exp > nowSeconds) || !(payload.iat <= nowSeconds)) throw new Error('expired');
  if (!payload.sub) throw new Error('no sub');
  return payload.sub;
}

async function authedCtx(request, env) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  try {
    const uid = await internals.verifyFirebaseIdToken(token, env.FIREBASE_PROJECT_ID || 'ala-babk');
    return uid ? {uid, token} : null;
  } catch {
    return null;
  }
}
async function authedUid(request, env) {
  const c = await authedCtx(request, env);
  return c ? c.uid : null;
}

// ---------- قراءة Firestore بتوكن المستخدم نفسه ----------
// الـ Worker مالوش حساب خدمة. بنقرا مستند بتوكن المتصل، فقواعد Firestore هي اللي بتقرر يقدر يشوفه ولا لأ،
// والدور (ADMIN/MERCHANT/...) بييجي من users/{uid} (المستخدم نفسه ميقدرش يعدّله: القواعد بتمنعه).
function fsValue(v) {
  if (!v || typeof v !== 'object') return undefined;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  return undefined;
}
const FS_PATH = /^[A-Za-z0-9_\-]+(\/[A-Za-z0-9_\-]+)*$/;
async function fsGetDoc(env, token, path, fetchImpl = fetch) {
  if (!FS_PATH.test(path)) return null;
  const project = env.FIREBASE_PROJECT_ID || 'ala-babk';
  const res = await fetchImpl(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/${path}`, {
    headers: {authorization: 'Bearer ' + token}
  });
  if (!res.ok) return null; // 404 (مفيش) أو 403 (القواعد منعت): الاتنين = مفيش صلاحية
  const data = await res.json().catch(() => null);
  if (!data || !data.fields) return null;
  const out = {};
  for (const [k, v] of Object.entries(data.fields)) { const x = fsValue(v); if (x !== undefined) out[k] = x; }
  return out;
}
// استعلام Firestore بتوكن المتصل نفسه — قواعد Firestore هي اللي بتحكم، مش الـWorker.
async function fsUserQuery(env, token, structuredQuery, fetchImpl = fetch) {
  const project = env.FIREBASE_PROJECT_ID || 'ala-babk';
  const res = await fetchImpl(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents:runQuery`, {
    method: 'POST',
    headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'},
    body: JSON.stringify({structuredQuery})
  });
  if (!res.ok) return null;
  const rows = await res.json().catch(() => null);
  if (!Array.isArray(rows)) return null;
  return rows.filter(x => x && x.document).map(x => {
    const out = {_id: x.document.name.split('/').pop()};
    for (const [k, v] of Object.entries(x.document.fields || {})) { const y = fsValue(v); if (y !== undefined) out[k] = y; }
    return out;
  });
}
// {uid, token, role, merchantId, deliveryAgentId} أو null لو المستخدم ملوش ملف في users.
async function loadCaller(env, ctx) {
  const doc = await internals.fsGetDoc(env, ctx.token, 'users/' + ctx.uid);
  if (!doc) return null;
  return {
    uid: ctx.uid, token: ctx.token,
    role: typeof doc.role === 'string' ? doc.role : '',
    merchantId: typeof doc.merchantId === 'string' && doc.merchantId ? doc.merchantId : null,
    deliveryAgentId: typeof doc.deliveryAgentId === 'string' && doc.deliveryAgentId ? doc.deliveryAgentId : null
  };
}
async function requireCaller(request, env) {
  const ctx = await authedCtx(request, env);
  if (!ctx) return {err: json({error: 'unauthorized'}, 401)};
  const caller = await loadCaller(env, ctx);
  if (!caller) return {err: json({error: 'forbidden'}, 403)};
  return {caller};
}
// المتصل يقدر يستهدف المفتاح ده؟ أدمن: role:ADMIN بس. تاجر: m:<merchantId بتاعه>. مندوب: a:<agentId بتاعه>.
function ownsKey(caller, k) {
  if (k === ADMIN_LIST_KEY) return caller.role === 'ADMIN';
  if (k.startsWith('m:')) return caller.merchantId === k.slice(2);
  if (k.startsWith('a:')) return caller.deliveryAgentId === k.slice(2);
  return false;
}
// حد أقصى بسيط للطلبات (نافذة ثابتة في ذاكرة الـ Worker): تقريبي زي الأول، بس من غير أي عملية KV.
// كل instance بيعد لوحده، فالحماية أخف شوية عبر النسخ المتعددة، لكنها كافية لإيقاف الإغراق وبتوفر كتابة+قراءة لكل طلب.
const _rlHits = new Map();
async function rateLimit(_env, name, id, max, windowSec) {
  const now = Date.now();
  const bucket = Math.floor(now / (windowSec * 1000));
  const key = `${name}:${id}:${bucket}`;
  const rec = _rlHits.get(key);
  const n = rec && rec.exp > now ? rec.n : 0;
  if (n >= max) return false;
  if (_rlHits.size > 4000) for (const [k, v] of _rlHits) if (v.exp <= now) _rlHits.delete(k);
  _rlHits.set(key, {n: n + 1, exp: (bucket + 2) * windowSec * 1000});
  return true;
}

// ---------- توقيت القاهرة (الحجوزات بتتسجل بتاريخ وساعة القاهرة) ----------
const _cairoFmt = new Intl.DateTimeFormat('en-GB', {timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
// مواعيد اللف على مفاتيح KV: الكرون كل ١٠ دقايق، والمهام التقيلة بتتنفذ على فترات أطول.
function shouldRunHourly(now) { return Number(cairoParts(now).minute) === 0; }
function shouldRunHalfHourly(now) { return Number(cairoParts(now).minute) % 30 === 0; }
function cairoParts(ms) {
  return Object.fromEntries(_cairoFmt.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
}
// epoch لميعاد (تاريخ + ساعة) بتوقيت القاهرة — بتصحح الفرق بين +2 و+3 حسب التوقيت الصيفي
function cairoToEpoch(date, time) {
  const guess = Date.parse(`${date}T${time}:00+02:00`);
  const p = cairoParts(guess);
  const shown = Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
  return guess + (Date.parse(`${date}T${time}:00Z`) - shown);
}
function fmtTimeAr(hm) { const [h, m] = hm.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'ص' : 'م'}`; }

// ---------- مفاتيح KV ----------
const codeKey = code => 'code:' + code;
const uidKey = uid => 'uid:' + uid;
const chatKey = chatId => 'chat:' + chatId;
const ADMIN_LIST_KEY = 'role:ADMIN';
const ROLES = ['CUSTOMER', 'MERCHANT', 'DELIVERY', 'MARKETER', 'ADMIN'];
const roleListKey = role => 'role:' + role;

function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, b => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
}

async function roleChatIds(env, role) {
  const raw = await env.TG_LINKS.get(roleListKey(role));
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}
const adminChatIds = env => roleChatIds(env, 'ADMIN');

async function addToRoleList(env, role, chatId) {
  const ids = await roleChatIds(env, role);
  if (!ids.includes(chatId)) { ids.push(chatId); await env.TG_LINKS.put(roleListKey(role), JSON.stringify(ids)); }
}

async function removeFromRoleList(env, role, chatId) {
  const ids = (await roleChatIds(env, role)).filter(id => id !== chatId);
  await env.TG_LINKS.put(roleListKey(role), JSON.stringify(ids));
}

// شطب شات من كل حتة: سجل المستخدم، مفاتيح التاجر/المندوب، قوائم الأدوار، والمفتاح العكسي.
async function removeChatEverywhere(env, chatId) {
  const uid = await env.TG_LINKS.get(chatKey(chatId));
  const ops = [env.TG_LINKS.delete(chatKey(chatId))];
  if (uid) {
    const raw = await env.TG_LINKS.get(uidKey(uid));
    let link = {};
    try { link = JSON.parse(raw || '{}'); } catch {}
    ops.push(env.TG_LINKS.delete(uidKey(uid)));
    if (link.merchantId) ops.push(env.TG_LINKS.delete('m:' + link.merchantId));
    if (link.deliveryAgentId) ops.push(env.TG_LINKS.delete('a:' + link.deliveryAgentId));
    const role = link.role || (link.admin ? 'ADMIN' : link.merchantId ? 'MERCHANT' : link.deliveryAgentId ? 'DELIVERY' : null);
    if (role) ops.push(removeFromRoleList(env, role, chatId));
  } else {
    for (const role of ROLES) ops.push(removeFromRoleList(env, role, chatId));
  }
  await Promise.all(ops);
}

// ---------- تذكيرات الحجوزات الموقوتة (كرون) ----------
// الـ Worker مالوش وصول لـ Firestore (مبدأ ثابت في التصميم): التطبيق بيعمل مرآة لبيانات الحجز
// اللي التذكيرات محتاجاها في KV عن طريق /reminders/sync، والكرون بيقرأ المرآة دي بس.
// التاجر بيتحكم في كل نوع تذكير من التطبيق، والتفضيلات بتتخزن هنا في prefs:<merchantId>.
const REM_PREFIX = 'rem:';
const PREFS_PREFIX = 'prefs:';
const REM_STATUSES = new Set(['PENDING', 'ACCEPTED']); // أي حالة تانية = امسح المرآة
const REM_WINDOW_MIN = [45, 75]; // الكرون كل 10 دقايق، فالميعاد يدخل النافذة مرة واحدة
const UNANSWERED_AFTER_MS = 2 * 3600 * 1000;
const SUMMARY_HOUR = 20; // ملخص حجوزات بكرة الساعة 8 مساءً بتوقيت القاهرة
const REM_ID = /^[A-Za-z0-9_\-]{1,120}$/;
const REM_DATE = /^\d{4}-\d{2}-\d{2}$/;
const REM_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
// ساعة ملخص بكرة اللي التاجر اختارها (12 الضهر لـ11 بالليل بتوقيت القاهرة)، وغير كده الافتراضي.
export function summaryHourFor(prefs) {
  const h = prefs && prefs.summaryHour;
  return Number.isInteger(h) && h >= 12 && h <= 23 ? h : SUMMARY_HOUR;
}
const DEFAULT_PREFS = {reminder1h: true, unanswered2h: true, tomorrowSummary: true};

async function getPrefs(env, merchantId, cache) {
  if (cache && cache.has(merchantId)) return cache.get(merchantId);
  const raw = await env.TG_LINKS.get(PREFS_PREFIX + merchantId);
  let val = DEFAULT_PREFS;
  if (raw) { try { val = {...DEFAULT_PREFS, ...JSON.parse(raw)}; } catch { val = DEFAULT_PREFS; } }
  if (cache) cache.set(merchantId, val);
  return val;
}

// مرآة حجز/حجوزات من التطبيق: PENDING/ACCEPTED بتتخزن، غير كده (إلغاء/رفض/انتهاء) بتمسح.
// الأمان: لازم توكن Firebase. وبنقرا مستند الحجز من Firestore بتوكن المتصل (القواعد بتسمح بس للعميل صاحب الحجز
// أو صاحب المتجر أو الأدمن)، وبنخزن بيانات المستند نفسه مش اللي العميل بعته. فمحدش يقدر يزوّر مرآة حجز مش بتاعه.
async function handleReminderSync(request, env) {
  const ctx = await authedCtx(request, env);
  if (!ctx) return json({error: 'unauthorized'}, 401);
  if (!(await rateLimit(env, 'rsync', ctx.uid, 60, 600))) return json({error: 'too many requests'}, 429);
  const body = await request.json().catch(() => null);
  const input = body && Array.isArray(body.bookings) ? body.bookings.slice(0, 20) : null;
  if (!input || !input.length) return json({error: 'bad request'}, 400);
  let stored = 0, deleted = 0, skipped = 0;
  const list = [];
  for (const raw of input) {
    if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !REM_ID.test(raw.id)) { skipped++; continue; }
    const doc = await internals.fsGetDoc(env, ctx.token, 'bookings/' + raw.id);
    if (!doc) { skipped++; continue; }
    list.push({id: raw.id, merchantId: doc.merchantId, customerName: doc.customerName, date: doc.date, time: doc.time, status: doc.status,
      createdAt: typeof doc.createdAt === 'number' && isFinite(doc.createdAt) ? doc.createdAt : (typeof raw.createdAt === 'number' ? raw.createdAt : NaN)});
  }
  for (const b of list) {
    const okShape = b && typeof b === 'object'
      && typeof b.id === 'string' && REM_ID.test(b.id)
      && typeof b.merchantId === 'string' && /^[A-Za-z0-9_\-]{1,64}$/.test(b.merchantId)
      && typeof b.date === 'string' && REM_DATE.test(b.date)
      && typeof b.time === 'string' && REM_TIME.test(b.time)
      && typeof b.status === 'string'
      && typeof b.createdAt === 'number' && isFinite(b.createdAt);
    if (!okShape) { skipped++; continue; }
    const key = REM_PREFIX + b.id;
    if (!REM_STATUSES.has(b.status)) {
      await env.TG_LINKS.delete(key); deleted++; continue;
    }
    // احتفظ بعلامات الإرسال السابقة لو الحجز متزامن قبل كده
    let prev = {};
    try { prev = JSON.parse(await env.TG_LINKS.get(key) || '{}'); } catch {}
    const expiry = Math.max(cairoToEpoch(b.date, b.time) + 26 * 3600 * 1000, b.createdAt + 3 * 24 * 3600 * 1000);
    const entry = {
      merchantId: b.merchantId,
      customerName: String(b.customerName || '').slice(0, 200),
      date: b.date, time: b.time, status: b.status,
      createdAt: b.createdAt, exp: expiry,
      remindedAt: typeof prev.remindedAt === 'number' ? prev.remindedAt : null,
      alertedAt: typeof prev.alertedAt === 'number' ? prev.alertedAt : null,
      summaryFor: typeof prev.summaryFor === 'string' ? prev.summaryFor : null
    };
    const ttl = Math.max(3600, Math.floor((expiry - Date.now()) / 1000));
    await env.TG_LINKS.put(key, JSON.stringify(entry), {expirationTtl: ttl});
    stored++;
  }
  return json({ok: true, stored, deleted, skipped});
}

// تفضيلات التذكير لكل مقدم خدمة — التطبيق بيبعتها لما التاجر يغيّر المفاتيح. الافتراضي: الكل شغال.
// الأمان: توكن Firebase، والمتصل لازم يكون أدمن أو صاحب المتجر ده.
async function handleReminderPrefs(request, env) {
  const r = await requireCaller(request, env);
  if (r.err) return r.err;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.merchantId !== 'string' || !/^[A-Za-z0-9_\-]{1,64}$/.test(body.merchantId)) return json({error: 'bad request'}, 400);
  if (!(await rateLimit(env, 'rprefs', r.caller.uid, 30, 600))) return json({error: 'too many requests'}, 429);
  let allowed = r.caller.role === 'ADMIN' || r.caller.merchantId === body.merchantId;
  if (!allowed) {
    const m = await internals.fsGetDoc(env, r.caller.token, 'merchants/' + body.merchantId);
    allowed = !!(m && m.ownerId === r.caller.uid);
  }
  if (!allowed) return json({error: 'forbidden'}, 403);
  const prefs = await getPrefs(env, body.merchantId);
  let touched = false;
  if (body.summaryHour !== undefined) {
    if (!Number.isInteger(body.summaryHour) || body.summaryHour < 12 || body.summaryHour > 23) return json({error: 'bad request'}, 400);
    prefs.summaryHour = body.summaryHour; touched = true;
  }
  for (const k of ['reminder1h', 'unanswered2h', 'tomorrowSummary']) {
    if (typeof body[k] === 'boolean') { prefs[k] = body[k]; touched = true; }
  }
  if (!touched) return json({error: 'bad request'}, 400);
  await env.TG_LINKS.put(PREFS_PREFIX + body.merchantId, JSON.stringify(prefs));
  return json({ok: true, prefs});
}

async function sendToMerchant(env, merchantId, text) {
  const chatId = await env.TG_LINKS.get('m:' + merchantId);
  if (!chatId) return false;
  const r = await internals.tgSend(env, chatId, text);
  if (tgBlocked(r)) await internals.removeChatEverywhere(env, chatId);
  return tgOk(r);
}

// جسم الكرون: بيتنفذ كل 10 دقايق. بيفحص مرايا الحجوزات ويبعت:
// 1) تذكير قبل الميعاد المقبول بساعة (مرة واحدة).
// 2) تنبيه بحجز مستني رد من ساعتين — رسالة واحدة مجمعة لكل مقدم خدمة (الحجز الأسبوعي متعملش سبام).
// 3) ملخص مواعيد بكرة المقبولة، الساعة 8 مساءً بتوقيت القاهرة (مرة واحدة في اليوم).
async function runCron(env, now = Date.now()) {
  const keys = [];
  let cursor;
  do {
    const res = await env.TG_LINKS.list(cursor ? {prefix: REM_PREFIX, cursor} : {prefix: REM_PREFIX});
    for (const k of res.keys || []) keys.push(k.name);
    cursor = res.list_complete === false ? res.cursor : null;
  } while (cursor);

  const p = cairoParts(now);
  const today = `${p.year}-${p.month}-${p.day}`;
  const tomorrowD = new Date(Date.parse(today + 'T12:00:00Z'));
  tomorrowD.setUTCDate(tomorrowD.getUTCDate() + 1);
  const tomorrow = tomorrowD.toISOString().slice(0, 10);

  const prefsCache = new Map(); // تفضيلات كل مقدم خدمة بتتقرا مرة واحدة في اللفة (بدل قراءة لكل حجز)
  const pendingByMerchant = new Map(), tomorrowByMerchant = new Map();
  const saves = [];
  const save = e => saves.push(env.TG_LINKS.put(REM_PREFIX + e.id, JSON.stringify(e), {expirationTtl: Math.max(3600, Math.floor(((e.exp || (now + 26 * 3600 * 1000)) - now) / 1000))}));
  let reminders = 0, alerts = 0, summaries = 0;

  for (const key of keys) {
    let e;
    try { e = JSON.parse(await env.TG_LINKS.get(key) || 'null'); } catch { e = null; }
    if (!e || !e.merchantId) continue;
    e.id = key.slice(REM_PREFIX.length);
    const prefs = await getPrefs(env, e.merchantId, prefsCache);
    const startsAt = cairoToEpoch(e.date, e.time);

    if (e.status === 'ACCEPTED' && !e.remindedAt && prefs.reminder1h !== false) {
      const mins = (startsAt - now) / 60000;
      if (mins >= REM_WINDOW_MIN[0] && mins <= REM_WINDOW_MIN[1]) {
        const dayWord = e.date === today ? 'النهارده' : (e.date === tomorrow ? 'بكرة' : 'يوم ' + e.date);
        if (await sendToMerchant(env, e.merchantId, `⏰ تذكير بميعاد\n\nعندك ميعاد مع ${e.customerName || 'العميل'} ${dayWord} الساعة ${fmtTimeAr(e.time)} — فاضل عليه حوالي ساعة.`)) {
          e.remindedAt = now; save(e); reminders++;
        }
      }
    }

    // الحجز اللي ميعاده فات خلاص مش محتاج تنبيه «مستني ردك»
    if (e.status === 'PENDING' && !e.alertedAt && now - e.createdAt >= UNANSWERED_AFTER_MS && startsAt > now && prefs.unanswered2h !== false) {
      if (!pendingByMerchant.has(e.merchantId)) pendingByMerchant.set(e.merchantId, []);
      pendingByMerchant.get(e.merchantId).push(e);
    }

    if (Number(p.hour) === summaryHourFor(prefs) && e.status === 'ACCEPTED' && e.date === tomorrow && e.summaryFor !== tomorrow && prefs.tomorrowSummary !== false) {
      if (!tomorrowByMerchant.has(e.merchantId)) tomorrowByMerchant.set(e.merchantId, []);
      tomorrowByMerchant.get(e.merchantId).push(e);
    }
  }

  for (const [mid, list] of pendingByMerchant) {
    list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const f = list[0];
    const text = list.length === 1
      ? `⏳ حجز مستني ردك\n\n${f.customerName || 'عميل'} طلب ميعاد يوم ${f.date} الساعة ${fmtTimeAr(f.time)} ومستني ردك من أكتر من ساعتين.\nادخل التطبيق واقبل أو ارفض عشان العميل ميمشيش.`
      : `⏳ عندك ${list.length} حجوزات مستنية ردك من أكتر من ساعتين.\n\nأقربها: ${f.customerName || 'عميل'} يوم ${f.date} الساعة ${fmtTimeAr(f.time)}.\nادخل التطبيق ورد عليهم عشان العملاء ميمشوش.`;
    if (await sendToMerchant(env, mid, text)) {
      for (const e of list) { e.alertedAt = now; save(e); }
      alerts += list.length;
    }
  }

  for (const [mid, list] of tomorrowByMerchant) {
    list.sort((a, b) => a.time.localeCompare(b.time));
    const lines = list.slice(0, 5).map(x => `• ${fmtTimeAr(x.time)} — ${x.customerName || 'عميل'}`);
    if (list.length > 5) lines.push(`… و ${list.length - 5} كمان`);
    const text = `📋 ملخص حجوزات بكرة (${tomorrow})\n\nعندك ${list.length} مواعيد مقبولة:\n${lines.join('\n')}`;
    if (await sendToMerchant(env, mid, text)) {
      for (const e of list) { e.summaryFor = tomorrow; save(e); }
      summaries++;
    }
  }

  await Promise.all(saves);
  return {scanned: keys.length, reminders, alerts, summaries};
}

// ---------- Web Push (VAPID + RFC 8291) ----------
// إشعارات متصفح لنفس مفاتيح /notify: التطبيق بيسجل اشتراكات البوش، و/notify بيبعت تليجرام وبوش مع بعض.
// مفتاح VAPID بيتولد أول مرة وبيتخزن في KV — مفيش أسرار جديدة ولا خطوات كونسول على إسلام.
const VAPID_KEY = 'vapid:keys';
const VAPID_SUBJECT = 'https://3alababk.com';
const PUSH_SUB_PREFIX = 'push:sub:';   // push:sub:<hash> -> {endpoint, keys, uid, selectors, createdAt}
const PUSH_IDX_PREFIX = 'push:idx:';   // push:idx:<selector> -> [hash,...] — selector = مفاتيح /notify + uid:<uid>
const PUSH_MAX_SELECTORS = 10, PUSH_MAX_PER_SELECTOR = 50;
const B64URL_RE = /^[A-Za-z0-9_\-]+=*$/;
const UID_KEY_RE = /^uid:[A-Za-z0-9_\-]{1,128}$/;

function b64urlEncode(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < arr.length; i += 0x8000) s += String.fromCharCode.apply(null, arr.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(s) {
  const str = String(s);
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function concatBytes(...arrays) {
  const out = new Uint8Array(arrays.reduce((n, a) => n + a.length, 0));
  let off = 0;
  for (const a of arrays) { out.set(a, off); off += a.length; }
  return out;
}
async function hmacSha256(keyBytes, data) {
  const key = await crypto.subtle.importKey('raw', keyBytes, {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, data));
}

// مفتاح VAPID: بيتولد مرة واحدة (ECDSA P-256) وبيتخزن كامل في KV؛ اللي بيطلع بره هو المفتاح العام بس.
async function getVapid(env) {
  const raw = await env.TG_LINKS.get(VAPID_KEY);
  if (raw) { try { const v = JSON.parse(raw); if (v && v.jwkPriv && v.pub) return v; } catch {} }
  const pair = await crypto.subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign']);
  const jwkPriv = await crypto.subtle.exportKey('jwk', pair.privateKey);
  const pubRaw = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const rec = {jwkPriv, pub: b64urlEncode(pubRaw)};
  await env.TG_LINKS.put(VAPID_KEY, JSON.stringify(rec));
  return rec;
}

async function vapidJwt(vapid, endpoint) {
  const enc = new TextEncoder();
  const aud = new URL(endpoint).origin;
  const header = b64urlEncode(enc.encode(JSON.stringify({typ: 'JWT', alg: 'ES256'})));
  const payload = b64urlEncode(enc.encode(JSON.stringify({aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: VAPID_SUBJECT})));
  const key = await crypto.subtle.importKey('jwk', vapid.jwkPriv, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, enc.encode(header + '.' + payload)));
  return `${header}.${payload}.${b64urlEncode(sig)}`;
}

// تشفير الرسالة RFC 8291 (aes128gcm): ECDH مع مفتاح المتصفح + auth secret، سجل واحد أخير (فاصل 0x02).
async function encryptPushPayload(sub, data) {
  const enc = new TextEncoder();
  const uaPub = b64urlDecode(sub.keys.p256dh);
  const authSecret = b64urlDecode(sub.keys.auth);
  const asPair = await crypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', asPair.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, {name: 'ECDH', namedCurve: 'P-256'}, false, []);
  const ecdhSecret = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: uaKey}, asPair.privateKey, 256));
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPub, asPub);
  const prkKey = await hmacSha256(authSecret, ecdhSecret);
  const ikm = await hmacSha256(prkKey, concatBytes(keyInfo, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmacSha256(salt, ikm);
  const cek = (await hmacSha256(prk, enc.encode('Content-Encoding: aes128gcm\0\x01'))).slice(0, 16);
  const nonce = (await hmacSha256(prk, enc.encode('Content-Encoding: nonce\0\x01'))).slice(0, 12);
  const aesKey = await crypto.subtle.importKey('raw', cek, {name: 'AES-GCM'}, false, ['encrypt']);
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: nonce}, aesKey, concatBytes(data, new Uint8Array([2]))));
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  return concatBytes(salt, rs, new Uint8Array([asPub.length]), asPub, ciphertext);
}

async function pushSendOnce(env, vapid, sub, payload, fetchImpl = fetch) {
  const jwt = await vapidJwt(vapid, sub.endpoint);
  const body = await encryptPushPayload(sub, new TextEncoder().encode(payload));
  const res = await fetchImpl(sub.endpoint, {
    method: 'POST',
    headers: {
      'authorization': `vapid t=${jwt}, k=${vapid.pub}`,
      'content-encoding': 'aes128gcm',
      'content-type': 'application/octet-stream',
      'ttl': '3600'
    },
    body
  });
  // 404/410 = الاشتراك مات — لازم يتشال
  return {ok: res.status >= 200 && res.status < 300, gone: res.status === 404 || res.status === 410};
}

async function pushHash(endpoint) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint)));
  return b64urlEncode(d).slice(0, 32);
}
async function pushIdxGet(env, selector) {
  const raw = await env.TG_LINKS.get(PUSH_IDX_PREFIX + selector);
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}
async function pushIdxAdd(env, selector, hash) {
  const list = await pushIdxGet(env, selector);
  if (list.includes(hash)) return;
  list.push(hash);
  if (list.length > PUSH_MAX_PER_SELECTOR) list.shift();
  await env.TG_LINKS.put(PUSH_IDX_PREFIX + selector, JSON.stringify(list));
}
async function pushIdxRemove(env, selector, hash) {
  const list = await pushIdxGet(env, selector);
  const next = list.filter(h => h !== hash);
  if (next.length !== list.length) await env.TG_LINKS.put(PUSH_IDX_PREFIX + selector, JSON.stringify(next));
}
async function removePushSub(env, hash) {
  let sub = null;
  try { sub = JSON.parse(await env.TG_LINKS.get(PUSH_SUB_PREFIX + hash) || 'null'); } catch {}
  const ops = [env.TG_LINKS.delete(PUSH_SUB_PREFIX + hash)];
  if (sub) for (const sel of sub.selectors || []) ops.push(pushIdxRemove(env, sel, hash));
  await Promise.all(ops);
}

async function handlePushKey(_request, env) {
  const v = await getVapid(env);
  return json({key: v.pub});
}

async function handlePushSubscribe(request, env) {
  const r = await requireCaller(request, env);
  if (r.err) return r.err;
  const uid = r.caller.uid;
  if (!(await rateLimit(env, 'psub', uid, 20, 600))) return json({error: 'too many requests'}, 429);
  const body = await request.json().catch(() => null);
  const s = body && body.subscription;
  const valid = s && typeof s.endpoint === 'string' && s.endpoint.length <= 1024 && s.endpoint.startsWith('https://')
    && s.keys && typeof s.keys.p256dh === 'string' && B64URL_RE.test(s.keys.p256dh) && s.keys.p256dh.length <= 256
    && typeof s.keys.auth === 'string' && B64URL_RE.test(s.keys.auth) && s.keys.auth.length <= 64;
  if (!valid) return json({error: 'bad request'}, 400);
  const selectors = (Array.isArray(body.keys) ? body.keys : [])
    .filter(k => typeof k === 'string' && (k === ADMIN_LIST_KEY || KEY_PATTERN.test(k)) && ownsKey(r.caller, k))
    .slice(0, PUSH_MAX_SELECTORS);
  const uidSel = 'uid:' + uid;
  if (!selectors.includes(uidSel)) selectors.push(uidSel);
  const hash = await pushHash(s.endpoint);
  const record = {endpoint: s.endpoint, keys: {p256dh: s.keys.p256dh, auth: s.keys.auth}, uid, selectors, createdAt: Date.now()};
  const ops = [env.TG_LINKS.put(PUSH_SUB_PREFIX + hash, JSON.stringify(record))];
  for (const sel of selectors) ops.push(pushIdxAdd(env, sel, hash));
  await Promise.all(ops);
  return json({ok: true});
}

async function handlePushUnsubscribe(request, env) {
  const uid = await authedUid(request, env);
  if (!uid) return json({error: 'unauthorized'}, 401);
  const body = await request.json().catch(() => null);
  const endpoint = body && (typeof body.endpoint === 'string' ? body.endpoint : (body.subscription && body.subscription.endpoint));
  if (typeof endpoint !== 'string' || !endpoint) return json({error: 'bad request'}, 400);
  await removePushSub(env, await pushHash(endpoint));
  return json({ok: true});
}

// بعت بوش لكل الاشتراكات المسجلة تحت مفاتيح الإشعار. الفشل العابر بيتجاهل، والميت (404/410) بيتشال.
async function pushFanOut(env, keys, title, message) {
  const hashes = new Set();
  for (const k of keys) (await pushIdxGet(env, k)).forEach(h => hashes.add(h));
  if (!hashes.size) return {pushed: 0, gone: 0};
  const vapid = await getVapid(env);
  const payload = JSON.stringify({title: String(title || '').slice(0, 200), body: String(message || '').slice(0, 3000)});
  let pushed = 0, gone = 0;
  await Promise.all([...hashes].map(async h => {
    let sub = null;
    try { sub = JSON.parse(await env.TG_LINKS.get(PUSH_SUB_PREFIX + h) || 'null'); } catch {}
    if (!sub || !sub.endpoint) return;
    let r;
    try { r = await internals.pushSendOnce(env, vapid, sub, payload); } catch { return; }
    if (r && r.ok) pushed++;
    else if (r && r.gone) { gone++; await removePushSub(env, h); }
  }));
  return {pushed, gone};
}

// ---------- تذكير السلة المتروكة ----------
// التطبيق بيبعت ملخص السلة (بتوكن Firebase) بعد كل تغيير. الكرون بيبعت بوش واحد بس لو السلة ساكتة ساعتين.
// ملخص صغير بس (عدد، إجمالي، أول 3 أسماء)، مش السلة كاملة. بيتمسح لما السلة تفضى أو الطلب يتأكد، وبيتشال لوحده بعد 3 أيام.
const CART_PREFIX = 'cart:';
const CART_IDLE_MS = 2 * 3600 * 1000;
const CART_MAX_AGE_MS = 30 * 3600 * 1000;
const CART_TTL_SECONDS = 3 * 86400;
async function handleCartSync(request, env) {
  const uid = await authedUid(request, env);
  if (!uid) return json({error: 'unauthorized'}, 401);
  let body;
  try { body = await request.json(); } catch { return json({error: 'bad json'}, 400); }
  const count = Math.floor(Number(body && body.count) || 0);
  if (count <= 0) { await env.TG_LINKS.delete(CART_PREFIX + uid); return json({ok: true, cleared: true}); }
  const titles = (Array.isArray(body.titles) ? body.titles : []).slice(0, 3).map(t => String(t || '').slice(0, 40)).filter(Boolean);
  const total = Math.max(0, Math.round((Number(body.total) || 0) * 100) / 100);
  let prev = {};
  try { prev = JSON.parse(await env.TG_LINKS.get(CART_PREFIX + uid) || '{}'); } catch {}
  // لو التذكير اتبعت لنفس السلة قبل كده ما نبعتش تاني، وبعد ما السلة تفضى وتتملي من جديد بيبدأ من الأول.
  const entry = {uid, count: Math.min(count, 999), total, titles, updatedAt: Date.now(), sentAt: prev.sentAt || 0};
  await env.TG_LINKS.put(CART_PREFIX + uid, JSON.stringify(entry), {expirationTtl: CART_TTL_SECONDS});
  return json({ok: true});
}
function cartMessage(e) {
  const names = (e.titles || []).join('، ');
  const more = e.count > (e.titles || []).length ? ' وغيرهم' : '';
  return {title: 'سلتك لسه مستنياك 🛒', body: `عندك ${e.count} ${e.count === 1 ? 'منتج' : 'منتجات'} في السلة${names ? ' (' + names + more + ')' : ''}${e.total ? ' بإجمالي ' + e.total + ' ج.م' : ''}. كمّل طلبك قبل ما ينفذ.`};
}
// مفيش تذكير بالليل: من 9 الصبح لـ 10 بالليل بتوقيت القاهرة بس.
function cartHourOk(now) { const h = Number(cairoParts(now).hour); return h >= 9 && h < 22; }
async function runCartCron(env, now = Date.now()) {
  if (!cartHourOk(now)) return {sent: 0};
  const keys = [];
  let cursor;
  do {
    const res = await env.TG_LINKS.list(cursor ? {prefix: CART_PREFIX, cursor} : {prefix: CART_PREFIX});
    for (const k of res.keys || []) keys.push(k.name);
    cursor = res.list_complete === false ? res.cursor : null;
  } while (cursor);
  let sent = 0;
  for (const key of keys) {
    let e = null;
    try { e = JSON.parse(await env.TG_LINKS.get(key) || 'null'); } catch {}
    if (!e || e.sentAt) continue;
    const age = now - (e.updatedAt || 0);
    if (age < CART_IDLE_MS) continue;
    if (age > CART_MAX_AGE_MS) { await env.TG_LINKS.delete(key); continue; }
    // نعلّم قبل الإرسال عشان الفشل ما يكررش التذكير
    e.sentAt = now;
    await env.TG_LINKS.put(key, JSON.stringify(e), {expirationTtl: CART_TTL_SECONDS});
    const m = cartMessage(e);
    const r = await internals.pushFanOut(env, ['uid:' + e.uid], m.title, m.body);
    if (r && r.pushed > 0) sent++;
  }
  return {sent};
}

// ---------- المسارات ----------
// الدور بييجي من users/{uid} في Firestore (بتوكن المتصل)، مش من اللي العميل بعته. أي طلب لدور مش بتاعه = 403.
async function handleLinkStart(request, env) {
  const r = await requireCaller(request, env);
  if (r.err) return r.err;
  const c = r.caller;
  if (!(await rateLimit(env, 'lstart', c.uid, 10, 600))) return json({error: 'too many requests'}, 429);
  const body = await request.json().catch(() => ({}));
  const idOk = v => typeof v === 'string' && /^[A-Za-z0-9_\-]{1,64}$/.test(v);
  const link = {uid: c.uid, merchantId: null, deliveryAgentId: null, admin: false, customer: false, marketer: false};
  if (body.admin === true) { if (c.role !== 'ADMIN') return json({error: 'forbidden'}, 403); link.admin = true; }
  if (idOk(body.merchantId)) { if (c.merchantId !== body.merchantId) return json({error: 'forbidden'}, 403); link.merchantId = body.merchantId; }
  if (idOk(body.deliveryAgentId)) { if (c.deliveryAgentId !== body.deliveryAgentId) return json({error: 'forbidden'}, 403); link.deliveryAgentId = body.deliveryAgentId; }
  if (body.marketer === true) { if (c.role !== 'MARKETER') return json({error: 'forbidden'}, 403); link.marketer = true; }
  if (body.customer === true) link.customer = true; // أي مستخدم له ملف: بيستقبل إشعارات حسابه هو بس
  link.role = link.admin ? 'ADMIN' : link.merchantId ? 'MERCHANT' : link.deliveryAgentId ? 'DELIVERY' : link.customer ? 'CUSTOMER' : link.marketer ? 'MARKETER' : null;
  if (!link.role) return json({error: 'bad request'}, 400);
  const code = newCode();
  await env.TG_LINKS.put(codeKey(code), JSON.stringify(link), {expirationTtl: CODE_TTL_SECONDS});
  return json({url: `https://t.me/${env.BOT_USERNAME}?start=${code}`});
}

async function handleLinkStatus(request, env) {
  const uid = await authedUid(request, env);
  if (!uid) return json({error: 'unauthorized'}, 401);
  const raw = await env.TG_LINKS.get(uidKey(uid));
  return json({linked: !!raw});
}

async function handleLinkStop(request, env) {
  const uid = await authedUid(request, env);
  if (!uid) return json({error: 'unauthorized'}, 401);
  const raw = await env.TG_LINKS.get(uidKey(uid));
  if (raw) {
    let link = {};
    try { link = JSON.parse(raw); } catch {}
    if (link.chatId) await internals.removeChatEverywhere(env, link.chatId);
    else {
      const ops = [env.TG_LINKS.delete(uidKey(uid))];
      if (link.merchantId) ops.push(env.TG_LINKS.delete('m:' + link.merchantId));
      if (link.deliveryAgentId) ops.push(env.TG_LINKS.delete('a:' + link.deliveryAgentId));
      await Promise.all(ops);
    }
  }
  return json({linked: false});
}

// الأمان: لازم توكن Firebase لمستخدم له ملف في users، وحد أقصى للطلبات (العادي 30 كل 10 دقايق، الأدمن 300).
// ملاحظة: مستخدم مسجل لسه يقدر يبعت إشعار لتاجر أو للأدمن (لأن العميل بيبلّغهم بالطلب الجديد)، بس بمعدل محدود ومعروف هويته.
// مفاتيح الإشعار على طلب: الأطراف بس (عميل/تاجر/مندوب/أدمن). المفاتيح بتتشتق هنا من مستندات الطلب،
// مش من اللي بيبعته المتصفح — عشان محدش يقدر يبعت تليجرام لتاجر أو مندوب مش طرف في الطلب.
async function orderNotifyTargets(env, caller, orderId) {
  const rows = await internals.fsUserQuery(env, caller.token, {
    from: [{collectionId: 'subOrders'}],
    where: {fieldFilter: {field: {fieldPath: 'parentOrderId'}, op: 'EQUAL', value: {stringValue: orderId}}},
    limit: 20
  });
  if (!rows || !rows.length) return null;   // مفيش طلب، أو القواعد منعت القراءة = مفيش صلاحية
  const isParty = caller.role === 'ADMIN' || rows.some(r =>
    r.customerId === caller.uid ||
    (caller.merchantId && r.merchantId === caller.merchantId) ||
    (caller.deliveryAgentId && r.deliveryAgentId === caller.deliveryAgentId));
  if (!isParty) return null;
  const keys = new Set([ADMIN_LIST_KEY]);
  for (const r of rows) {
    if (r.merchantId) keys.add('m:' + r.merchantId);
    if (r.deliveryAgentId) keys.add('a:' + r.deliveryAgentId);
  }
  return keys;
}
async function bookingNotifyTargets(env, caller, bookingId) {
  const bk = await internals.fsGetDoc(env, caller.token, 'bookings/' + bookingId);
  if (!bk) return null;
  const isParty = caller.role === 'ADMIN' || bk.customerId === caller.uid || (caller.merchantId && bk.merchantId === caller.merchantId);
  if (!isParty) return null;
  const keys = new Set([ADMIN_LIST_KEY]);
  if (bk.merchantId) keys.add('m:' + bk.merchantId);
  return keys;
}

async function handleNotify(request, env) {
  const r = await requireCaller(request, env);
  if (r.err) return r.err;
  if (!(await rateLimit(env, 'notify', r.caller.uid, r.caller.role === 'ADMIN' ? 300 : 30, 600))) return json({error: 'too many requests'}, 429);
  const body = await request.json().catch(() => null);
  if (!body) return json({error: 'bad request'}, 400);
  const orderId = clean(body.orderId, 80);
  const bookingId = clean(body.bookingId, 80);
  // من غير طلب أو حجز: تنبيه الإدارة بس (مش استهداف لتاجر أو مندوب).
  const allowed = orderId ? await orderNotifyTargets(env, r.caller, orderId)
    : bookingId ? await bookingNotifyTargets(env, r.caller, bookingId)
    : new Set([ADMIN_LIST_KEY]);
  if (!allowed) return json({error: 'forbidden'}, 403);
  const sentKeys = Array.isArray(body.keys) ? body.keys : [];
  const wanted = sentKeys.filter(k => typeof k === 'string' && (k === ADMIN_LIST_KEY || KEY_PATTERN.test(k)));
  if (sentKeys.length && !wanted.length) return json({error: 'bad request'}, 400);   // مفاتيح مش مطابقة للشكل
  // لو العميل بعت مفاتيح، بنقبل منها اللي مسموح بس. لو مبعش، بنستخدم كل المسموح.
  let keys = (wanted.length ? wanted.filter(k => allowed.has(k)) : [...allowed])
    .filter(k => !(r.caller.merchantId && k === 'm:' + r.caller.merchantId))
    .filter(k => !(r.caller.deliveryAgentId && k === 'a:' + r.caller.deliveryAgentId))
    .slice(0, MAX_NOTIFY_KEYS);
  const text = (String(body.title || '') + '\n\n' + String(body.message || '')).trim().slice(0, MAX_TEXT);
  if (!keys.length || !text) return json({error: 'bad request'}, 400);
  const chatIds = new Set();
  for (const k of keys) {
    if (k === ADMIN_LIST_KEY) { (await adminChatIds(env)).forEach(id => chatIds.add(id)); continue; }
    const chatId = await env.TG_LINKS.get(k);
    if (chatId) chatIds.add(chatId);
  }
  let sent = 0;
  for (const chatId of chatIds) {
    const rr = await internals.tgSend(env, chatId, text);
    if (tgOk(rr)) sent++;
    else if (tgBlocked(rr)) await internals.removeChatEverywhere(env, chatId);
  }
  let pushed = 0;
  try { pushed = (await internals.pushFanOut(env, keys, body.title, body.message)).pushed; } catch {}
  let ntfy = 0;
  if (keys.includes(ADMIN_LIST_KEY)) {
    try { const nr = await internals.ntfySend(env, {title: body.title, message: body.message, tags: ['bell']}); if (nr.ok) ntfy = 1; } catch {}
  }
  return json({sent, pushed, ntfy});
}

async function handleWebhook(request, env) {
  if ((request.headers.get('x-telegram-bot-api-secret-token') || '') !== env.WEBHOOK_SECRET) return json({ok: false}, 401);
  const update = await request.json().catch(() => null);
  const msg = update && update.message;
  if (!msg || !msg.chat) return json({ok: true});
  const chatType = String(msg.chat.type || '');
  // رسايل الجروبات بتتسجل عشان الإدارة تسحب منها المنتجات؛ المحادثات الخاصة بتكمل زي ما هي.
  if (chatType === 'group' || chatType === 'supergroup') {
    try { await internals.captureGroupMessage(env, msg); } catch {}
    return json({ok: true});
  }
  if (!msg.text) return json({ok: true});
  const chatId = String(msg.chat.id);
  // رد الأدمن على تنبيه دعم بـReply: الرسالة بتنزل في نفس المحادثة.
  const replyTo = msg.reply_to_message && Number(msg.reply_to_message.message_id);
  if (replyTo) {
    const suid = await env.TG_LINKS.get('sreply:' + chatId + ':' + replyTo);
    if (suid) {
      const done = await internals.supportReply(env, suid, msg.text.trim());
      await internals.tgSend(env, chatId, done ? 'وصلت للمستخدم في المحادثة ✅' : 'مش قادر أوصلها، جرّب من لوحة الأدمن.');
      return json({ok: true});
    }
  }
  const parts = msg.text.trim().split(/\s+/);
  if (parts[0] === '/stop') {
    const linkedUid = await env.TG_LINKS.get(chatKey(chatId));
    if (linkedUid) {
      await internals.removeChatEverywhere(env, chatId);
      await internals.tgSend(env, chatId, 'اتلغى الاشتراك ✅\nمش هتوصلك إشعارات من «على بابك» هنا تاني. تقدر ترجع تربط حسابك من التطبيق في أي وقت.');
    } else {
      await internals.tgSend(env, chatId, 'حسابك مش مربوط أصلًا. لو حبيت تشترك، اربط حسابك من تطبيق «على بابك».');
    }
    return json({ok: true});
  }
  if (parts[0] !== '/start') return json({ok: true});
  const code = parts[1] || '';
  if (!code) {
    await internals.tgSend(env, chatId, 'أهلًا 👋 ده بوت إشعارات «على بابك».\nعشان تربط حسابك، افتح التطبيق واضغط «إشعارات الطلبات على تليجرام» من صفحة حسابك.');
    return json({ok: true});
  }
  const raw = await env.TG_LINKS.get(codeKey(code));
  if (!raw) {
    await internals.tgSend(env, chatId, 'لينك الربط ده خلصت مدته أو اتستخدم. ارجع للتطبيق واطلب ربط جديد.');
    return json({ok: true});
  }
  let link;
  try { link = JSON.parse(raw); } catch { return json({ok: true}); }
  const record = {chatId, merchantId: link.merchantId, deliveryAgentId: link.deliveryAgentId, admin: link.admin === true, role: link.role || null};
  const ops = [
    env.TG_LINKS.put(uidKey(link.uid), JSON.stringify(record)),
    env.TG_LINKS.put(chatKey(chatId), link.uid),
    env.TG_LINKS.delete(codeKey(code))
  ];
  if (link.merchantId) ops.push(env.TG_LINKS.put('m:' + link.merchantId, chatId));
  if (link.deliveryAgentId) ops.push(env.TG_LINKS.put('a:' + link.deliveryAgentId, chatId));
  if (record.role) ops.push(addToRoleList(env, record.role, chatId));
  await Promise.all(ops);
  await internals.tgSend(env, chatId, 'تم الربط ✅\nحسابك في «على بابك» اتربط بتليجرام، وهتوصلك الإشعارات هنا فورًا.\nلو حبيت توقف الإشعارات في أي وقت، ابعت /stop هنا.');
  return json({ok: true});
}

// تنبيه الإدارة إن فيه عنصر شغل جديد مستني موافقة (teamWork). أي مستخدم مسجل يقدر ينادي، ومحدود المعدل.
const WORK_TYPES = {DESIGN: 'تصميم', REEL: 'ريل', POST: 'بوست', AD: 'إعلان', TEXT: 'نص'};
// ---------- تسجيل كورس التسويق (صفحة عامة، من غير تسجيل دخول) ----------
// الحماية: حد لكل IP، فخ سبام مخفي، تحقق من الرقم المصري، ومنع التكرار بنفس الرقم.
// البيانات بتتحفظ في adminLeads (نفس مكان ليدز المسوقين اللي الأدمن بيشوفه) بحساب الخدمة،
// فمجموعة adminLeads تفضل مقفولة على السوبر أدمن زي ما هي — مفيش قاعدة كتابة عامة.
const COURSE_GOVS = ['القاهرة','الجيزة','الإسكندرية','الدقهلية','البحر الأحمر','البحيرة','الفيوم','الغربية','الإسماعيلية','المنوفية','المنيا','القليوبية','الوادي الجديد','السويس','أسوان','أسيوط','بني سويف','بورسعيد','دمياط','الشرقية','جنوب سيناء','كفر الشيخ','مطروح','الأقصر','قنا','شمال سيناء','سوهاج'];
const COURSE_AR = '٠١٢٣٤٥٦٧٨٩';
function coursePhone(raw) {
  let d = String(raw == null ? '' : raw).replace(/[٠-٩]/g, c => String(COURSE_AR.indexOf(c))).replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (d.startsWith('00')) d = d.slice(2);
  if (/^20(1[0125]\d{8})$/.test(d)) d = '0' + d.slice(2);
  else if (/^1[0125]\d{8}$/.test(d)) d = '0' + d;
  return /^01[0125]\d{8}$/.test(d) ? d : '';
}
async function handleCourseSignup(request, env) {
  const ip = String(request.headers.get('cf-connecting-ip') || 'unknown');
  if (!(await rateLimit(env, 'course', ip, 5, 3600))) return json({error: 'too many requests'}, 429);
  const body = (await request.json().catch(() => ({}))) || {};
  if (clean(body.hp, 40)) return json({ok: true, dup: false}); // فخ السبام: بنرد نجاح ومش بنحفظ
  const name = clean(body.name, 80), phone = coursePhone(body.phone), gov = clean(body.gov, 40), area = clean(body.area, 60), work = clean(body.work, 80);
  if (name.length < 3) return json({error: 'name'}, 400);
  if (!phone) return json({error: 'phone'}, 400);
  if (!COURSE_GOVS.includes(gov)) return json({error: 'gov'}, 400);
  const path = 'adminLeads/course-' + phone;
  const existing = await internals.fsAdminGet(env, path).catch(() => null);
  if (existing) return json({ok: true, dup: true});
  const saved = await internals.fsAdminSet(env, path, {
    kind: 'marketer', name, phone, gov, area: area.length > 1 ? area : gov, field: work, message: '', note: '',
    status: 'new', sent: false, source: 'course', createdAt: Date.now(), updatedAt: Date.now()
  });
  if (!saved) return json({error: 'save'}, 500);
  let sent = 0;
  try {
    const chats = await internals.roleChatIds(env, 'ADMIN');
    for (const chatId of chats) {
      const r = await internals.tgSendId(env, chatId, `🎓 تسجيل كورس جديد\n${name} — ${gov}${area.length > 1 ? ' · ' + area : ''}${work ? '\nبيشتغل: ' + work : ''}\n${phone}\n\nافتح لوحة الإدارة ← ليدز الإرسال.`);
      if (r && r.messageId) sent++;
    }
  } catch {}
  return json({ok: true, dup: false, sent});
}
async function handleWorkNotify(request, env) {
  const ctx = await authedCtx(request, env);
  if (!ctx) return json({error: 'unauthorized'}, 401);
  if (!(await rateLimit(env, 'workping', ctx.uid, 20, 600))) return json({error: 'too many requests'}, 429);
  const body = (await request.json().catch(() => ({}))) || {};
  const title = clean(body.title, 140);
  if (!title) return json({error: 'empty'}, 400);
  const type = WORK_TYPES[String(body.type || '').toUpperCase()] || 'شغل';
  const name = clean(body.ownerName, 80) || 'مستخدم';
  const chats = await internals.roleChatIds(env, 'ADMIN');
  let sent = 0;
  for (const chatId of chats) {
    const r = await internals.tgSendId(env, chatId, `📥 شغل جديد مستني موافقتك\n${type} — ${title}\nمن: ${name}\nuid: ${ctx.uid}\n\nافتح لوحة الإدارة ← «الموافقات».`);
    if (r && r.messageId) sent++;
  }
  console.log('work/notify', JSON.stringify({uid: ctx.uid, chats: chats.length, sent}));
  return json({sent});
}

// تنبيه الإدارة لما مستخدم يكتب في شات الدعم. محمي بتوكن المستخدم نفسه.
// كل تنبيه بيتحفظ بمفتاح sreply:<chatId>:<messageId> (٧ أيام) عشان الأدمن يرد عليه بـReply.
// ---------- رسايل جروبات تليجرام (تسجيل من الـwebhook، قراءة للإدارة بس) ----------
// البوت بيستقبل رسايل الجروبات على نفس الـwebhook. بنخزّن آخر ٢٠٠ رسالة لكل جروب في KV
// (نفس الـnamespace بتاع الموقع)، وراوت إداري محمي بيعرضها. مفيش getUpdates ولا لمس للـwebhook.
const GM_PREFIX = 'gmchat:';
const GM_KEEP = 200;
const GM_TTL = 60 * 60 * 24 * 30;

function groupRecord(msg) {
  const chat = msg.chat || {};
  const photos = Array.isArray(msg.photo) ? msg.photo : [];
  const biggest = photos.length ? photos[photos.length - 1] : null;
  const from = msg.from || {};
  return {
    message_id: msg.message_id,
    chat_id: String(chat.id || ''),
    chat_title: chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ') || chat.username || '',
    from: from.username || [from.first_name, from.last_name].filter(Boolean).join(' ') || '',
    at: Number(msg.date) || Math.floor(Date.now() / 1000),
    text: String(msg.text || msg.caption || '').slice(0, 2000),
    photo_file_id: biggest ? biggest.file_id : '',
    photo_width: biggest ? Number(biggest.width) || 0 : 0,
    document_file_id: (msg.document && msg.document.file_id) || ''
  };
}

async function captureGroupMessage(env, msg) {
  const rec = groupRecord(msg);
  if (!rec.chat_id) return false;
  const key = GM_PREFIX + rec.chat_id;
  let list = [];
  try { list = JSON.parse(await env.TG_LINKS.get(key) || '[]') || []; } catch { list = []; }
  if (!Array.isArray(list)) list = [];
  list.push(rec);
  if (list.length > GM_KEEP) list = list.slice(list.length - GM_KEEP);
  await env.TG_LINKS.put(key, JSON.stringify(list), {expirationTtl: GM_TTL});
  // نسخة في قاعدة بيانات الموقع عشان الأدمن يقراها بجلسته من غير أي سر للوركر.
  // مجموعة tgGroupMessages: قراءة للسوبر أدمن بس (قواعد v320).
  try {
    await internals.fsAdminSet(env, 'tgGroupMessages/' + rec.chat_id + '-' + rec.message_id, {
      chat_id: rec.chat_id,
      chat_title: rec.chat_title,
      from: rec.from,
      text: rec.text,
      photo_file_id: rec.photo_file_id,
      document_file_id: rec.document_file_id,
      at: rec.at,
      message_id: rec.message_id
    });
  } catch {}
  return true;
}

async function handleTgGroupMessages(request, env) {
  if (!(await requireSupportAdmin(request, env))) return json({error: 'unauthorized'}, 401);
  const url = new URL(request.url);
  const wantChat = String(url.searchParams.get('chat_id') || '').trim();
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit')) || 50));
  if (wantChat) {
    let list = [];
    try { list = JSON.parse(await env.TG_LINKS.get(GM_PREFIX + wantChat) || '[]') || []; } catch { list = []; }
    const rows = (Array.isArray(list) ? list : []).slice(-limit).reverse();
    return json({chat_id: wantChat, count: rows.length, messages: rows});
  }
  const keys = await env.TG_LINKS.list({prefix: GM_PREFIX});
  const chats = [];
  for (const k of (keys.keys || [])) {
    let list = [];
    try { list = JSON.parse(await env.TG_LINKS.get(k.name) || '[]') || []; } catch { list = []; }
    if (!Array.isArray(list) || !list.length) continue;
    const last = list[list.length - 1];
    chats.push({chat_id: last.chat_id, chat_title: last.chat_title, count: list.length, last_at: last.at});
  }
  chats.sort((a, b) => (b.last_at || 0) - (a.last_at || 0));
  return json({count: chats.length, chats});
}

async function handleSupportNotify(request, env) {
  const ctx = await authedCtx(request, env);
  if (!ctx) return json({error: 'unauthorized'}, 401);
  if (!(await rateLimit(env, 'supportping', ctx.uid, 30, 600))) return json({error: 'too many requests'}, 429);
  const body = (await request.json().catch(() => ({}))) || {};
  const text = clean(body.text, 1000);
  if (!text) return json({error: 'empty'}, 400);
  const name = clean(body.name, 80) || 'مستخدم';
  const role = clean(body.role, 20);
  if (body.needsAck === true) { try { await internals.supportAck(env, ctx.uid); } catch {} }
  const chats = await roleChatIds(env, 'ADMIN');
  let sent = 0;
  for (const chatId of chats) {
    const r = await internals.tgSendId(env, chatId, `💬 رسالة دعم من ${name}${role ? ' · ' + role : ''}\nuid: ${ctx.uid}\n\n${text}\n\nللرد: اعمل Reply على الرسالة دي واكتب ردك.`);
    if (r && r.messageId) {
      await env.TG_LINKS.put('sreply:' + chatId + ':' + r.messageId, ctx.uid, {expirationTtl: 604800});
      sent++;
    }
  }
  return json({sent});
}

// ---------- شات الدعم من غير متصفح (سيرفر-سيرفر) ----------
// مسارات إضافية بحتة: /support/reply (رد الإدارة) و/support/unread (الطابور اللي لسه ماردّناش عليه).
// الحماية: توكن إدارة ثابت في SUPPORT_TOKEN (هيدر x-support-token) أو توكن Firebase لمستخدم دوره ADMIN.
// مقارنة ثابتة الزمن عشان التوكن ميتسربش من فرق التوقيت.
function safeEq(a, b) {
  const x = String(a || ''), y = String(b || '');
  if (!x || !y || x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}
async function requireSupportAdmin(request, env) {
  if (env.SUPPORT_TOKEN && safeEq(request.headers.get('x-support-token'), env.SUPPORT_TOKEN)) return 'token';
  const ctx = await authedCtx(request, env);
  if (!ctx) return null;
  const doc = await internals.fsGetDoc(env, ctx.token, 'users/' + ctx.uid);
  if (!doc || String(doc.role || '').toUpperCase() !== 'ADMIN') return null;
  return 'firebase';
}
// استعلام Firestore بحساب الخدمة — للإدارة بس (قواعد Firestore مش بتتجاوزها هنا غير للسيرفر).
async function fsAdminQuery(env, structuredQuery, fetchImpl = fetch) {
  const token = await adminIdToken(env, fetchImpl);
  if (!token) return null;
  const project = env.FIREBASE_PROJECT_ID || 'ala-babk';
  const res = await fetchImpl(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents:runQuery`, {
    method: 'POST',
    headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'},
    body: JSON.stringify({structuredQuery})
  });
  if (!res.ok) return [];
  const rows = await res.json().catch(() => []);
  return (Array.isArray(rows) ? rows : []).filter(r => r && r.document).map(r => {
    const out = {_id: r.document.name.split('/').pop()};
    for (const [k, v] of Object.entries(r.document.fields || {})) { const x = fsValue(v); if (x !== undefined) out[k] = x; }
    return out;
  });
}
// رد الإدارة على محادثة دعم: نفس شكل رسايل الأدمن الموجودة (from:admin) + تصفير عدّاد غير المقروء.
async function handleSupportReply(request, env) {
  if (!(await requireSupportAdmin(request, env))) return json({error: 'unauthorized'}, 401);
  if (!(await rateLimit(env, 'supportreply', 'admin', 120, 600))) return json({error: 'too many requests'}, 429);
  const body = (await request.json().catch(() => ({}))) || {};
  const uid = clean(body.uid, 80);
  const text = clean(body.text, 2000);
  if (!uid || !text) return json({error: 'uid and text required'}, 400);
  const ok = await internals.supportReply(env, uid, text);
  if (!ok) return json({error: 'write failed — admin credentials missing or revoked, or Firestore rejected'}, 503);
  await internals.fsAdminSet(env, `supportThreads/${uid}`, {unreadAdmin: 0});
  try { await env.TG_LINKS.delete(SUP_KEY + uid); } catch {}
  return json({ok: true, uid, at: Date.now()});
}
// طابور غير المقروء: بنقرا supportThreads بحساب الخدمة (شغال) ونرجّع اللي فيه رسايل مستخدم
// لسه ماردّناش عليها — الاعتماد على حقول المحادثة نفسها (unreadAdmin/lastMsg/lastFrom) من غير أي استعلام رسايل.
async function handleSupportUnread(request, env) {
  if (!(await requireSupportAdmin(request, env))) return json({error: 'unauthorized'}, 401);
  const threads = await internals.fsAdminQuery(env, {from: [{collectionId: 'supportThreads'}], limit: 50});
  if (threads === null) return json({error: 'admin credentials missing or revoked'}, 503);
  const out = [];
  for (const t of threads) {
    const uid = t.uid || t._id;
    if (!uid) continue;
    const unread = Number(t.unreadAdmin) || 0;
    const lastFrom = String(t.lastFrom || '');
    if (!(unread > 0) && lastFrom !== 'user') continue;
    out.push({
      uid,
      name: t.name || '',
      role: t.role || '',
      unread,
      lastFrom,
      messages: [{text: String(t.lastMsg || ''), at: Number(t.lastAt) || 0}]
    });
  }
  out.sort((a, b) => (b.messages[0].at || 0) - (a.messages[0].at || 0));
  return json({count: out.length, threads: out});
}

// إعداد الـ webhook عند تليجرام — مرة واحدة بعد النشر. محمي بتوكن Firebase لأدمن.
async function handleSetupWebhook(request, env) {
  const r = await requireCaller(request, env);
  if (r.err) return r.err;
  if (r.caller.role !== 'ADMIN') return json({error: 'forbidden'}, 403);
  const origin = new URL(request.url).origin;
  const res = await fetch(`${TG_API}/bot${env.BOT_TOKEN}/setWebhook`, {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: JSON.stringify({url: origin + '/tg/webhook', secret_token: env.WEBHOOK_SECRET, allowed_updates: ['message']})
  });
  const data = await res.json().catch(() => ({}));
  return json({ok: res.ok && data.ok === true, telegram: data});
}

// بث رسالة من الأدمن. محمي: لازم المتصل يكون أدمن مربوط.
// وضعين: audience بدور (تليجرام بس، زي ما هي من غير تغيير)، أو keys قائمة 'uid:<uid>' (حد أقصى 100)
// وبعدين بيتجاهل audience — التطبيق بيحل بيها «كل التجار» و«المقدمين» و«شخص واحد» لقائمة uid من عنده.
// في وضع keys: تليجرام من سجل الربط uid:<uid> + بوش المتصفح من فهرس uid:<uid>، وبيرجع total = عدد
// الـ uids اللي ليها ربط تليجرام أو اشتراك بوش.
// تليجرام بيحدّ ~30 رسالة/ثانية — بنبعت بالتتابع مع مهلة 34ms بين كل رسالة.
// ---------- تنبيه التسجيلات الجديدة (لصاحب الموقع بس) ----------
// المستلم محفوظ في KV تحت signup:owner (uid + chatId) وبيتسجل مرة واحدة من حساب الأدمن الرئيسي نفسه (مش STAFF) بعد ما يربط البوت.
// نص الرسالة بيتبني من مستند المستخدم نفسه (مش من اللي بعته الجهاز)، والتنبيه مرة واحدة لكل uid ولحسابات اتعملت من أقل من 15 دقيقة بس.
const SIGNUP_OWNER_KEY = 'signup:owner';
const SIGNUP_FRESH_MS = 15 * 60 * 1000;
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
async function handleSignupOwner(request, env) {
  const ctx = await authedCtx(request, env);
  if (!ctx) return json({error: 'unauthorized'}, 401);
  const doc = await internals.fsGetDoc(env, ctx.token, 'users/' + ctx.uid);
  if (!doc || doc.role !== 'ADMIN' || doc.adminRole === 'STAFF') return json({error: 'forbidden'}, 403);
  if (!(await rateLimit(env, 'signupowner', ctx.uid, 20, 600))) return json({error: 'too many requests'}, 429);
  const body = await request.json().catch(() => ({})) || {};
  let cur = null;
  try { cur = JSON.parse(await env.TG_LINKS.get(SIGNUP_OWNER_KEY) || 'null'); } catch {}
  if (body.enable === true) {
    let link = null;
    try { link = JSON.parse(await env.TG_LINKS.get(uidKey(ctx.uid)) || 'null'); } catch {}
    if (!link || !link.chatId) return json({error: 'link telegram first'}, 409);
    cur = {uid: ctx.uid, chatId: String(link.chatId)};
    await env.TG_LINKS.put(SIGNUP_OWNER_KEY, JSON.stringify(cur));
  } else if (body.enable === false && cur && cur.uid === ctx.uid) {
    await env.TG_LINKS.delete(SIGNUP_OWNER_KEY);
    cur = null;
  }
  return json({enabled: !!(cur && cur.uid === ctx.uid), otherOwner: !!(cur && cur.uid !== ctx.uid)});
}
async function handleSignupNotify(request, env) {
  const r = await requireCaller(request, env);
  if (r.err) return r.err;
  const uid = r.caller.uid;
  if (!(await rateLimit(env, 'signup', uid, 5, 600))) return json({error: 'too many requests'}, 429);
  const doc = await internals.fsGetDoc(env, r.caller.token, 'users/' + uid);
  const created = doc && Number(doc.createdAt);
  if (!doc || !created || Date.now() - created > SIGNUP_FRESH_MS || created - Date.now() > 5 * 60 * 1000) return json({ok: true, sent: 0});
  if (await env.TG_LINKS.get('signup:done:' + uid)) return json({ok: true, sent: 0});
  await env.TG_LINKS.put('signup:done:' + uid, '1', {expirationTtl: 90 * 86400});
  const body = await request.json().catch(() => null);
  const srcRaw = String((body && body.src) || '').trim().toLowerCase();
  const srcTag = /^[a-z0-9_-]{1,40}$/.test(srcRaw) ? srcRaw : '';
  // عدّاد التسجيلات لكل مصدر (جروب): مرة واحدة لكل مستخدم جديد، حتى لو تليجرام مش مربوط.
  let srcLine = [];
  if (srcTag) {
    try {
      let idx = {};
      try { idx = JSON.parse(await env.TG_LINKS.get('srccount:index') || '{}') || {}; } catch {}
      if (idx.__proto__ !== Object.prototype) idx = {};
      const keys = Object.keys(idx);
      if (idx[srcTag] != null || keys.length < 300) idx[srcTag] = (Number(idx[srcTag]) || 0) + 1;
      await env.TG_LINKS.put('srccount:index', JSON.stringify(idx));
      const top = Object.entries(idx).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, v]) => `${k} ${v}`).join('، ');
      srcLine = [`المصدر: ${srcTag} (التسجيل رقم ${idx[srcTag]} من المصدر ده)`, `أعلى المصادر: ${top}`];
    } catch { srcLine = [`المصدر: ${srcTag}`]; }
  }
  const p = cairoParts(created);
  const name = clean(`${doc.firstName || ''} ${doc.lastName || ''}`, 80) || 'بدون اسم';
  const roleAr = {CUSTOMER: 'عميل', MERCHANT: 'تاجر', MARKETER: 'مسوّق'}[doc.role] || clean(doc.role, 20) || 'غير محدد';
  const text = ['👤 تسجيل جديد على «على بابك»', `الاسم: ${name}`, `الموبايل: ${clean(doc.phone, 20) || '-'}`, `الإيميل: ${clean(doc.email, 80) || '-'}`, `النوع: ${roleAr}`, ...srcLine, `الوقت: ${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute} (القاهرة)`].join('\n');
  // موبايل إسلام: كل تاجر/مقدم خدمة جديد يوصل ntfy حتى لو مفيش شات تليجرام متظبط
  let ntfy = 0;
  if (String(doc.role || '').toUpperCase() === 'MERCHANT') {
    try { const nr = await internals.ntfySend(env, {title: 'تسجيل تاجر جديد على على بابك', message: text, tags: ['bust_in_silhouette']}); if (nr.ok) ntfy = 1; } catch {}
  }
  let owner = null;
  try { owner = JSON.parse(await env.TG_LINKS.get(SIGNUP_OWNER_KEY) || 'null'); } catch {}
  if (!owner || !owner.chatId) return json({ok: true, sent: 0, ntfy});
  const res = await internals.tgSend(env, owner.chatId, text);
  if (tgBlocked(res)) await env.TG_LINKS.delete(SIGNUP_OWNER_KEY);
  return json({ok: true, sent: tgOk(res) ? 1 : 0, ntfy});
}

// حالة ربط تليجرام لمجموعة مستخدمين — للإدارة بس (قايمة محادثات الدعم + صفحة المسوقين).
// بيرجّع لكل uid: مربوط ولا لأ، ودوره في الربط. مابيرجّعش chatId ولا أي بيانات تانية.
async function handleLinkStatusBatch(request, env) {
  if (!(await requireSupportAdmin(request, env))) return json({error: 'unauthorized'}, 401);
  const body = (await request.json().catch(() => null)) || {};
  const uids = Array.isArray(body.uids) ? body.uids.filter(u => typeof u === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(u)).slice(0, 100) : [];
  if (!uids.length) return json({statuses: {}});
  const statuses = {};
  for (const u of uids) {
    let rec = {};
    try { rec = JSON.parse(await env.TG_LINKS.get(uidKey(u)) || '{}'); } catch { rec = {}; }
    statuses[u] = {linked: !!rec.chatId, admin: rec.admin === true, role: rec.role || ''};
  }
  return json({statuses});
}
// بعت رسالة تليجرام لمستخدم واحد بالـuid (مش بث). للإدارة بس.
async function handleTgSendUid(request, env) {
  const who = await requireSupportAdmin(request, env);
  if (!who) return json({error: 'unauthorized'}, 401);
  if (!(await rateLimit(env, 'tguid', who === 'token' ? 'token' : 'firebase', 60, 600))) return json({error: 'too many requests'}, 429);
  const body = (await request.json().catch(() => null)) || {};
  const uid = String(body.uid || '');
  const text = clean(body.text, 2000);
  if (!uid || !text) return json({error: 'uid and text required'}, 400);
  let rec = {};
  try { rec = JSON.parse(await env.TG_LINKS.get(uidKey(uid)) || '{}'); } catch { rec = {}; }
  if (!rec.chatId) return json({error: 'not linked'}, 409);
  const r = await internals.tgSend(env, String(rec.chatId), text);
  return json({sent: tgOk(r) ? 1 : 0});
}

async function handleBroadcast(request, env) {
  const rc = await requireCaller(request, env);
  if (rc.err) return rc.err;
  // الدور الحالي من Firestore (لو اتشال من الأدمن يتمنع فورًا) + لازم يكون مربوط كأدمن.
  if (rc.caller.role !== 'ADMIN') return json({error: 'forbidden'}, 403);
  if (!(await rateLimit(env, 'bcast', rc.caller.uid, 20, 600))) return json({error: 'too many requests'}, 429);
  const uid = rc.caller.uid;
  const rawLink = await env.TG_LINKS.get(uidKey(uid));
  let link = {};
  try { link = JSON.parse(rawLink || '{}'); } catch {}
  if (link.role !== 'ADMIN' && link.admin !== true) return json({error: 'forbidden'}, 403);
  const body = await request.json().catch(() => null);
  if (!body) return json({error: 'bad request'}, 400);
  const text = String(body.text || '').trim().slice(0, MAX_TEXT);
  if (!text) return json({error: 'bad request'}, 400);

  // وضع المفاتيح الصريحة: uid بس، تحقق صارم — قائمة فاضية أو أي مفتاح غلط أو أكتر من 100 = 400
  if (Array.isArray(body.keys)) {
    if (!body.keys.length || body.keys.length > 100) return json({error: 'bad request'}, 400);
    const keys = body.keys;
    for (const k of keys) if (typeof k !== 'string' || !UID_KEY_RE.test(k)) return json({error: 'bad request'}, 400);
    const uids = [...new Set(keys.map(k => k.slice(4)))];

    const chatIds = new Set();
    const linkedUids = new Set(), pushUids = new Set();
    for (const u of uids) {
      let rec = {};
      try { rec = JSON.parse(await env.TG_LINKS.get(uidKey(u)) || '{}'); } catch {}
      if (rec.chatId) { chatIds.add(rec.chatId); linkedUids.add(u); }
      if ((await pushIdxGet(env, 'uid:' + u)).length) pushUids.add(u);
    }
    const total = new Set([...linkedUids, ...pushUids]).size;

    let sent = 0, blocked = 0, failed = 0;
    for (const chatId of chatIds) {
      const r = await internals.tgSend(env, chatId, text);
      if (tgOk(r)) sent++;
      else if (tgBlocked(r)) { blocked++; await internals.removeChatEverywhere(env, chatId); }
      else failed++;
      if (chatIds.size > 1) await sleep(34);
    }

    let pushed = 0;
    try { pushed = (await internals.pushFanOut(env, uids.map(u => 'uid:' + u), 'على بابك', text)).pushed; } catch {}

    return json({ok: true, total, sent, pushed, blocked, failed});
  }

  // وضع الجمهور بالدور: زي ما هو من غير تغيير
  const audience = String(body.audience || 'ALL').toUpperCase();
  const roles = audience === 'ALL' ? ROLES : (ROLES.includes(audience) ? [audience] : null);
  if (!roles) return json({error: 'bad request'}, 400);
  const chatIds = new Set();
  for (const role of roles) (await roleChatIds(env, role)).forEach(id => chatIds.add(id));
  let sent = 0, blocked = 0, failed = 0;
  for (const chatId of chatIds) {
    const r = await internals.tgSend(env, chatId, text);
    if (tgOk(r)) sent++;
    else if (tgBlocked(r)) { blocked++; await internals.removeChatEverywhere(env, chatId); }
    else failed++;
    if (chatIds.size > 1) await sleep(34);
  }
  return json({ok: true, total: chatIds.size, sent, blocked, failed});
}


// ---------- تنبيهات انتهاء الاشتراك ----------
// الأدمن بيبعت معرّفات المتاجر (بعد اعتماد اشتراك أو مزامنة جماعية). بنقرا المتجر من Firestore بتوكن الأدمن ونخزن مرآة صغيرة:
// {merchantId, name, endsAt, marketerId, sent:{مرحلة: وقت}}. الكرون بيبعت تنبيه التاجر (7/3/1 يوم قبل + يوم الانتهاء)
// وتنبيه المسوّق (بعد الانتهاء بـ 3 و10 أيام لو مفيش تجديد). كل مرحلة مرة واحدة لكل تاريخ انتهاء، ولو الانتهاء اتغير (تجديد) بنبدأ من الأول.
const EXP_PREFIX = 'exp:';
const EXP_TTL_SECONDS = 90 * 86400;
const EXP_ID = /^[A-Za-z0-9_\-]{1,64}$/;
async function handleExpirySync(request, env) {
  const r = await requireCaller(request, env);
  if (r.err) return r.err;
  if (r.caller.role !== 'ADMIN') return json({error: 'forbidden'}, 403);
  if (!(await rateLimit(env, 'expsync', r.caller.uid, 60, 600))) return json({error: 'too many requests'}, 429);
  const body = await request.json().catch(() => null);
  const ids = body && Array.isArray(body.merchantIds) ? body.merchantIds.filter(x => typeof x === 'string' && EXP_ID.test(x)).slice(0, 20) : [];
  if (!ids.length) return json({error: 'bad request'}, 400);
  let stored = 0, cleared = 0, skipped = 0;
  for (const id of ids) {
    const m = await internals.fsGetDoc(env, r.caller.token, 'merchants/' + id);
    if (!m) { skipped++; continue; }
    const endsAt = Number(m.subEndsAt) || 0;
    if (!endsAt) { await env.TG_LINKS.delete(EXP_PREFIX + id); cleared++; continue; }
    let prev = {};
    try { prev = JSON.parse(await env.TG_LINKS.get(EXP_PREFIX + id) || '{}'); } catch {}
    const marketerId = typeof m.marketerId === 'string' && EXP_ID.test(m.marketerId) ? m.marketerId : null;
    const entry = {merchantId: id, name: String(m.businessName || '').slice(0, 60), endsAt, marketerId, sent: prev.endsAt === endsAt ? (prev.sent || {}) : {}};
    await env.TG_LINKS.put(EXP_PREFIX + id, JSON.stringify(entry), {expirationTtl: EXP_TTL_SECONDS});
    stored++;
  }
  return json({ok: true, stored, cleared, skipped});
}
async function expirySendUid(env, uid, title, message) {
  let rec = {};
  try { rec = JSON.parse(await env.TG_LINKS.get(uidKey(uid)) || '{}'); } catch {}
  let tg = false;
  if (rec.chatId) {
    const r = await internals.tgSend(env, rec.chatId, title + '\n\n' + message);
    if (tgBlocked(r)) await internals.removeChatEverywhere(env, rec.chatId);
    tg = tgOk(r);
  }
  let pushed = 0;
  try { pushed = (await internals.pushFanOut(env, ['uid:' + uid], title, message)).pushed; } catch {}
  return tg || pushed > 0;
}
async function runExpiryCron(env, now = Date.now()) {
  if (!cartHourOk(now)) return {sent: 0}; // مفيش تنبيهات بالليل (9ص-10م القاهرة)
  const keys = [];
  let cursor;
  do {
    const res = await env.TG_LINKS.list(cursor ? {prefix: EXP_PREFIX, cursor} : {prefix: EXP_PREFIX});
    for (const k of res.keys || []) keys.push(k.name);
    cursor = res.list_complete === false ? res.cursor : null;
  } while (cursor);
  let sent = 0;
  for (const key of keys) {
    let e = null;
    try { e = JSON.parse(await env.TG_LINKS.get(key) || 'null'); } catch {}
    if (!e || !e.endsAt) continue;
    e.sent = e.sent || {};
    let dirty = false;
    const ms = merchantStage(e.endsAt, now);
    if (ms && !e.sent[ms]) {
      // نعلّم المرحلة وكل اللي قبلها (متأخرين في المزامنة = تنبيه واحد بس) قبل الإرسال عشان الفشل ما يكررش
      for (const st of MERCHANT_STAGES.slice(0, MERCHANT_STAGES.indexOf(ms) + 1)) e.sent[st] = now;
      dirty = true;
      await env.TG_LINKS.put(key, JSON.stringify(e), {expirationTtl: EXP_TTL_SECONDS});
      const a = merchantAlert(ms, e.endsAt);
      const chatId = await env.TG_LINKS.get('m:' + e.merchantId);
      if (chatId) { const r = await internals.tgSend(env, chatId, a.title + '\n\n' + a.message); if (tgBlocked(r)) await internals.removeChatEverywhere(env, chatId); else if (tgOk(r)) sent++; }
      try { const p = await internals.pushFanOut(env, ['m:' + e.merchantId], a.title, a.message); if (p && p.pushed > 0 && !chatId) sent++; } catch {}
    }
    const ks = e.marketerId ? marketerStage(e.endsAt, now) : null;
    if (ks && !e.sent[ks]) {
      for (const st of MARKETER_STAGES.slice(0, MARKETER_STAGES.indexOf(ks) + 1)) e.sent[st] = now;
      await env.TG_LINKS.put(key, JSON.stringify(e), {expirationTtl: EXP_TTL_SECONDS});
      const a = marketerAlert(ks, e.name, e.endsAt);
      if (await expirySendUid(env, e.marketerId, a.title, a.message)) sent++;
    }
  }
  return {sent};
}

// ---------- قائمة الانتظار: تفعيل + رسالة تليجرام مضمونة (كرون) ----------
// التطبيق بيسجّل العميل المستني في KV وقت التسجيل (/waitlist/pending)، والكرون بيمشي على المفاتيح دي:
// أول ما تعدّي ٦٠ دقيقة من waitlistedAt، بيفعّله على Firestore (لو سر FIREBASE_SA متظبط)
// وبيبعتله رسالة تليجرام (أو Push) لو مربوط. من غير المفتاح: الرسالة بتتبعت بس،
// والتفعيل بيحصل أول ما يفتح التطبيق (القواعد v43 بتسمحله هو نفسه يفعّل بعد ٦٠ دقيقة).
const WL_PREFIX = 'wl:';
const WL_MS = 60 * 60 * 1000;              // ٦٠ دقيقة
const WL_TTL = 30 * 24 * 3600;             // مفتاح KV بيتشال لوحده بعد ٣٠ يوم
const WL_MAX_AGE = 7 * 24 * 3600 * 1000;   // بعد ٧ أيام من الاستحقاق مفيش محاولة تانية
const SA_TOK_KEY = 'sa:tok';

function b64url(bytes) {
  const b = typeof bytes === 'string' ? new TextEncoder().encode(bytes) : new Uint8Array(bytes);
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function pemToBytes(pem) {
  const body = String(pem || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const raw = atob(body);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
// توكن OAuth من مفتاح حساب الخدمة (JWT RS256). بيتخزن في KV ~٥٠ دقيقة عشان مايتعملش في كل كرون.
async function saAccessToken(env, fetchImpl = fetch, now = Date.now()) {
  const cached = await env.TG_LINKS.get(SA_TOK_KEY);
  if (cached) return cached;
  let sa = null;
  try { sa = JSON.parse(env.FIREBASE_SA || 'null'); } catch { sa = null; }
  if (!sa || !sa.client_email || !sa.private_key) return null;
  const iat = Math.floor(now / 1000);
  const head = b64url(JSON.stringify({alg: 'RS256', typ: 'JWT'}));
  const claim = b64url(JSON.stringify({iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat, exp: iat + 3600}));
  const key = await crypto.subtle.importKey('pkcs8', pemToBytes(sa.private_key), {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + claim));
  const jwt = head + '.' + claim + '.' + b64url(sig);
  const res = await fetchImpl('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {'content-type': 'application/x-www-form-urlencoded'},
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt
  });
  const data = await res.json().catch(() => null);
  const tok = data && data.access_token;
  if (!tok) return null;
  await env.TG_LINKS.put(SA_TOK_KEY, tok, {expirationTtl: 3000});
  return tok;
}
// ---------- توكن الكتابة الإدارية ----------
// الحل الدائم: حساب خدمة في FIREBASE_SA. الحل المؤقت الشغال دلوقتي: ADMIN_REFRESH_TOKEN
// (توكن تحديث لحساب أدمن) بنولّد بيه توكن كل ساعة، وبيتخزن في KV ٥٠ دقيقة عشان منضربش
// securetoken مع كل طلب. لو الاتنين مش موجودين أو التوكن اتلغى، بنرجّع null والمسارات بترد 503
// برسالة واضحة — مفيش نجاح صامت زي الأول.
const ADMIN_RT_KEY = 'sa:rtok';
const FIREBASE_API_KEY_DEFAULT = 'AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
async function adminIdToken(env, fetchImpl = fetch) {
  const saTok = await saAccessToken(env, fetchImpl);
  if (saTok) return saTok;
  if (!env.ADMIN_REFRESH_TOKEN) return null;
  const cached = await env.TG_LINKS.get(ADMIN_RT_KEY);
  if (cached) return cached;
  const key = env.FIREBASE_API_KEY || FIREBASE_API_KEY_DEFAULT;
  const res = await fetchImpl(`https://securetoken.googleapis.com/v1/token?key=${key}`, {
    method: 'POST',
    headers: {'content-type': 'application/x-www-form-urlencoded'},
    body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(env.ADMIN_REFRESH_TOKEN)
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const tok = data && data.id_token;
  if (!tok) return null;
  await env.TG_LINKS.put(ADMIN_RT_KEY, tok, {expirationTtl: 3000});
  return tok;
}

// تعديل مستند بتوكن حساب الخدمة (updateMask على الحقول المطلوبة بس).
async function fsAdminPatch(env, token, path, fields, fetchImpl = fetch) {
  if (!FS_PATH.test(path)) return false;
  const project = env.FIREBASE_PROJECT_ID || 'ala-babk';
  const mask = Object.keys(fields).map(k => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&');
  const body = {fields: {}};
  for (const [k, v] of Object.entries(fields)) body.fields[k] = typeof v === 'boolean' ? {booleanValue: v} : {integerValue: String(v)};
  const res = await fetchImpl(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/${path}?${mask}`, {
    method: 'PATCH',
    headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'},
    body: JSON.stringify(body)
  });
  return !!res.ok;
}
// كتابة مستند جديد بحساب الخدمة (من غير توكن مستخدم) — للردود الجاية من تليجرام.
async function fsAdminCreate(env, path, fields, fetchImpl = fetch) {
  if (!FS_PATH.test(path)) return false;
  const token = await adminIdToken(env, fetchImpl);
  if (!token) return false;
  const project = env.FIREBASE_PROJECT_ID || 'ala-babk';
  const res = await fetchImpl(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/${path}`, {
    method: 'POST',
    headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'},
    body: JSON.stringify({fields})
  });
  return !!res.ok;
}
// تحديث حقول نصية/رقمية بحساب الخدمة.
async function fsAdminSet(env, path, fields, fetchImpl = fetch) {
  if (!FS_PATH.test(path)) return false;
  const token = await adminIdToken(env, fetchImpl);
  if (!token) return false;
  const project = env.FIREBASE_PROJECT_ID || 'ala-babk';
  const mask = Object.keys(fields).map(k => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&');
  const body = {fields: {}};
  for (const [k, v] of Object.entries(fields)) {
    body.fields[k] = typeof v === 'boolean' ? {booleanValue: v} : typeof v === 'string' ? {stringValue: v} : {integerValue: String(v)};
  }
  const res = await fetchImpl(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/${path}?${mask}`, {
    method: 'PATCH',
    headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'},
    body: JSON.stringify(body)
  });
  return !!res.ok;
}
// قراءة مستند بحساب الخدمة (للتحقق من التكرار قبل الإنشاء).
async function fsAdminGet(env, path, fetchImpl = fetch) {
  if (!FS_PATH.test(path)) return null;
  const token = await adminIdToken(env, fetchImpl);
  if (!token) return null;
  const project = env.FIREBASE_PROJECT_ID || 'ala-babk';
  const res = await fetchImpl(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/${path}`, {
    headers: {authorization: 'Bearer ' + token}
  });
  if (!res.ok) return null;
  const doc = await res.json().catch(() => null);
  return doc && doc.fields ? doc : null;
}
// رسالة التأكيد التلقائية: بتتكتب بحساب الخدمة بـfrom:admin وack:true، وبتتحسب مرة واحدة في كل جولة
// (العميل هو اللي بيقرر لو محتاجة تظهر وبيبعت needsAck مع التنبيه). مش بنلمس ملخص المحادثة ولا unreadAdmin
// عشان المحادثة تفضل «مستنية رد» في الطابور.
const SUPPORT_ACK_TEXT = 'وصلتنا رسالتك ✅ هنرد عليك في أسرع وقت.';
async function supportAck(env, uid, fetchImpl = fetch) {
  if (!uid) return false;
  return fsAdminCreate(env, `supportThreads/${uid}/msgs`, {
    from: {stringValue: 'admin'},
    text: {stringValue: SUPPORT_ACK_TEXT},
    at: {integerValue: String(Date.now())},
    ack: {booleanValue: true},
    by: {stringValue: 'auto'}
  }, fetchImpl);
}

// رد الإدارة على محادثة دعم — بيتنادى من الـwebhook لما الأدمن يرد على تنبيه في تليجرام.
async function supportReply(env, uid, text, fetchImpl = fetch) {
  const t = clean(text, 2000);
  if (!t || !uid) return false;
  const now = Date.now();
  const okMsg = await fsAdminCreate(env, `supportThreads/${uid}/msgs`, {
    from: {stringValue: 'admin'}, text: {stringValue: t}, at: {integerValue: String(now)}, by: {stringValue: 'telegram'}
  }, fetchImpl);
  if (!okMsg) return false;
  await fsAdminSet(env, `supportThreads/${uid}`, {lastMsg: t.slice(0, 140), lastAt: now, lastFrom: 'admin', updatedAt: now}, fetchImpl);
  return true;
}

// رسالة التفعيل للعميل: تليجرام لو ربط البوت، وإلا Push لو مسجّل إشعارات.
async function wlSend(env, uid, name) {
  let rec = {};
  try { rec = JSON.parse(await env.TG_LINKS.get(uidKey(uid)) || '{}'); } catch {}
  const text = 'أهلاً ' + (name || '') + '، حسابك في تطبيق على بابك اتفعّل ✅ تقدر تدخل دلوقتي: https://3alababk.com/';
  let tg = false;
  if (rec.chatId) {
    const r = await internals.tgSend(env, rec.chatId, text);
    if (tgBlocked(r)) await internals.removeChatEverywhere(env, rec.chatId);
    tg = tgOk(r);
  }
  let pushed = 0;
  try { pushed = (await internals.pushFanOut(env, ['uid:' + uid], 'حسابك اتفعّل ✅', text)).pushed; } catch {}
  return tg || pushed > 0;
}
// التطبيق بينادي هنا أول ما يحط علامة الانتظار (بعد التسجيل).
async function handleWaitlistPending(request, env) {
  const r = await requireCaller(request, env);
  if (r.err) return r.err;
  const uid = r.caller.uid;
  if (!(await rateLimit(env, 'wl', uid, 20, 600))) return json({error: 'too many requests'}, 429);
  const doc = await internals.fsGetDoc(env, r.caller.token, 'users/' + uid);
  if (!doc || doc.waitlisted !== true) { await env.TG_LINKS.delete(WL_PREFIX + uid); return json({ok: true, pending: false}); }
  const at = Number(doc.waitlistedAt) || 0;
  await env.TG_LINKS.put(WL_PREFIX + uid, JSON.stringify({uid, name: clean(`${doc.firstName || ''} ${doc.lastName || ''}`, 60), at}), {expirationTtl: WL_TTL});
  return json({ok: true, pending: true, leftMs: at ? Math.max(0, at + WL_MS - Date.now()) : null});
}
// شطب التسجيل: تفعيل يدوي أو رفض من الأدمن، أو التطبيق فعّله بنفسه.
async function handleWaitlistDrop(request, env) {
  const r = await requireCaller(request, env);
  if (r.err) return r.err;
  let body = null;
  try { body = await request.json(); } catch {}
  const uid = body && typeof body.uid === 'string' ? body.uid : '';
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(uid)) return json({error: 'bad uid'}, 400);
  if (r.caller.role !== 'ADMIN' && r.caller.uid !== uid) return json({error: 'forbidden'}, 403);
  await env.TG_LINKS.delete(WL_PREFIX + uid);
  return json({ok: true});
}
async function runWaitlistCron(env, now = Date.now()) {
  const keys = [];
  let cursor;
  do {
    const res = await env.TG_LINKS.list(cursor ? {prefix: WL_PREFIX, cursor} : {prefix: WL_PREFIX});
    for (const k of res.keys || []) keys.push(k.name);
    cursor = res.list_complete === false ? res.cursor : null;
  } while (cursor);
  if (!keys.length) return {checked: 0, activated: 0, messaged: 0};
  const token = await internals.saAccessToken(env).catch(() => null);
  let checked = 0, activated = 0, messaged = 0;
  for (const key of keys) {
    let e = null;
    try { e = JSON.parse(await env.TG_LINKS.get(key) || 'null'); } catch {}
    if (!e || !e.uid || !e.at) { await env.TG_LINKS.delete(key); continue; }
    checked++;
    const due = e.at + WL_MS;
    if (now < due) continue;
    if (now - due > WL_MAX_AGE) { await env.TG_LINKS.delete(key); continue; }
    if (token) {
      const doc = await internals.fsGetDoc(env, token, 'users/' + e.uid);
      if (!doc || doc.waitlisted !== true || doc.banned === true) { await env.TG_LINKS.delete(key); continue; }
      if ((Number(doc.waitlistedAt) || 0) + WL_MS > now) continue; // لسه مش مستحق
      if (await internals.fsAdminPatch(env, token, 'users/' + e.uid, {waitlisted: false})) activated++;
    }
    if (await internals.wlSend(env, e.uid, e.name)) { messaged++; await env.TG_LINKS.delete(key); }
  }
  return {checked, activated, messaged};
}

async function route(request, env) {
  const url = new URL(request.url);
  if (request.method === 'OPTIONS') return new Response(null, {status: 204});
  if (url.pathname === '/health') return json({ok: true});
  if (url.pathname === '/tg/webhook' && request.method === 'POST') return handleWebhook(request, env);
  if (url.pathname === '/tg/setup-webhook' && request.method === 'POST') return handleSetupWebhook(request, env);
  if (url.pathname === '/link/start' && request.method === 'POST') return handleLinkStart(request, env);
  if (url.pathname === '/link/status' && request.method === 'GET') return handleLinkStatus(request, env);
  if (url.pathname === '/link/stop' && request.method === 'POST') return handleLinkStop(request, env);
  if (url.pathname === '/notify' && request.method === 'POST') return handleNotify(request, env);
  if (url.pathname === '/support/notify' && request.method === 'POST') return handleSupportNotify(request, env);
  if (url.pathname === '/course/signup' && request.method === 'POST') return handleCourseSignup(request, env);
  if (url.pathname === '/work/notify' && request.method === 'POST') return handleWorkNotify(request, env);
  if (url.pathname === '/support/reply' && request.method === 'POST') return handleSupportReply(request, env);
  if (url.pathname === '/tg/group-messages' && request.method === 'GET') return handleTgGroupMessages(request, env);
  if (url.pathname === '/tg/file' && request.method === 'GET') return handleTgFile(request, env);
  if (url.pathname === '/support/unread' && request.method === 'GET') return handleSupportUnread(request, env);
  if (url.pathname === '/push/key' && request.method === 'GET') return handlePushKey(request, env);
  if (url.pathname === '/push/subscribe' && request.method === 'POST') return handlePushSubscribe(request, env);
  if (url.pathname === '/push/unsubscribe' && request.method === 'POST') return handlePushUnsubscribe(request, env);
  if (url.pathname === '/reminders/sync' && request.method === 'POST') return handleReminderSync(request, env);
  if (url.pathname === '/reminders/prefs' && request.method === 'POST') return handleReminderPrefs(request, env);
  if (url.pathname === '/expiry/sync' && request.method === 'POST') return handleExpirySync(request, env);
  if (url.pathname === '/cart/sync' && request.method === 'POST') return handleCartSync(request, env);
  if (url.pathname === '/broadcast' && request.method === 'POST') return handleBroadcast(request, env);
  if (url.pathname === '/link/status-batch' && request.method === 'POST') return handleLinkStatusBatch(request, env);
  if (url.pathname === '/tg/send-uid' && request.method === 'POST') return handleTgSendUid(request, env);
  if (url.pathname === '/signup/notify' && request.method === 'POST') return handleSignupNotify(request, env);
  if (url.pathname === '/signup/owner' && request.method === 'POST') return handleSignupOwner(request, env);
  if (url.pathname === '/waitlist/pending' && request.method === 'POST') return handleWaitlistPending(request, env);
  if (url.pathname === '/waitlist/drop' && request.method === 'POST') return handleWaitlistDrop(request, env);
  return json({error: 'not found'}, 404);
}

// للاختبار المحلي: نقدر نستبدل التحقق والإرسال ببدائل وهمية.
const internals = {supportAck, fsUserQuery, fsAdminQuery, adminIdToken, ntfySend, fsGetDoc, runCartCron, runExpiryCron, runWaitlistCron, saAccessToken, fsAdminPatch, fsAdminGet, captureGroupMessage, tgSendId, roleChatIds, supportReply, fsAdminCreate, fsAdminSet, wlSend, cartMessage, summaryHourFor, verifyFirebaseIdToken, tgSend, removeChatEverywhere, runCron, cairoToEpoch, fmtTimeAr, getVapid, vapidJwt, encryptPushPayload, pushSendOnce, pushFanOut, pushHash};
export const _internals = internals;

export default {
  async fetch(request, env, _ctx) {
    try {
      const res = await route(request, env);
      for (const [k, v] of Object.entries(corsFor(request))) res.headers.set(k, v);
      return res;
    } catch (e) {
      return json({error: 'internal'}, 500);
    }
  },
  // كرون كل 10 دقايق — شوف runCron فوق
  async scheduled(_event, env, ctx) {
    const now = Date.now();
    ctx.waitUntil(internals.runCron(env, now));
    ctx.waitUntil(internals.runCartCron(env, now));
    // تنبيهات الاشتراك بتتبعت بالفترة (أيام) وقائمة الانتظار بتتفعل عند الدقيقة ٦٠،
    // فمش محتاجين نلف على مفاتيحهم كل ١٠ دقايق: مرة كل ساعة ومرة كل نص ساعة كفاية
    // وده بيوفر أغلب عمليات list اليومية على KV المجاني.
    if (shouldRunHourly(now)) ctx.waitUntil(internals.runExpiryCron(env, now));
    if (shouldRunHalfHourly(now)) ctx.waitUntil(internals.runWaitlistCron(env, now));
  }
};
