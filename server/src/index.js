// سيرفر على بابك — Hono على Cloudflare Workers.
// بيمسك ٤ عمليات إدارة حسّاسة (اعتماد/رفض اشتراك، صرف/رفض سحب مسوّق) بدل ما المتصفح هو اللي يحسب ويكتب.
// الصلاحية بتتحقق هنا: توكن Firebase سليم + users/{uid} فيه role=ADMIN و adminRole ≠ STAFF.
// الكتابة بتتم **بتوكن المتصل نفسه**، فقواعد Firestore تفضل الحكم الأخير — مفيش مفتاح خدمة ولا تجاوز للقواعد.
import {Hono} from 'hono';
import {cors} from 'hono/cors';
import {getDoc, commit, queryWhere, verifyIdToken} from './firestore.js';
import {OpError, planSubscriptionApproval, planSubscriptionReject, planWithdrawalPay, planWithdrawalReject} from './ops.js';

const ALLOWED_ORIGINS = ['https://3alababk.com', 'https://www.3alababk.com', 'https://3alababk.pages.dev'];

export const internals = {verifyIdToken, getDoc, commit, queryWhere, now: () => Date.now()};

const app = new Hono();

app.use('*', cors({
  origin: o => (ALLOWED_ORIGINS.includes(o) || /^https:\/\/[a-z0-9-]+\.3alababk\.pages\.dev$/.test(o) ? o : ALLOWED_ORIGINS[0]),
  allowHeaders: ['authorization', 'content-type'],
  allowMethods: ['POST', 'GET', 'OPTIONS'],
  maxAge: 86400
}));

app.get('/health', c => c.json({ok: true}));

const json = (c, body, status = 200) => c.json(body, status);

// حد أقصى بسيط للطلبات في ذاكرة الـWorker (زي worker/worker.js): كافي لإيقاف الإغراق.
const hits = new Map();
function rateLimited(key, max, windowSec){
  const bucket = Math.floor(Date.now() / (windowSec * 1000));
  const k = `${key}:${bucket}`;
  const n = (hits.get(k) || 0) + 1;
  hits.set(k, n);
  if (hits.size > 5000) hits.clear();
  return n > max;
}

async function callerOf(c){
  const header = c.req.header('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) throw new OpError('unauthorized', 'لازم تسجيل دخول', 401);
  let uid;
  try { uid = await internals.verifyIdToken(token, c.env.FIREBASE_PROJECT_ID); }
  catch (e){ throw new OpError('unauthorized', 'التوكن مش سليم أو انتهت صلاحيته', 401); }
  if (rateLimited(uid, 60, 600)) throw new OpError('rate_limited', 'طلبات كتير في وقت قصير، جرّب بعد شوية', 429);
  const me = await internals.getDoc(c.env, token, 'users/' + uid);
  if (!me) throw new OpError('forbidden', 'مفيش صلاحية', 403);
  const role = me.data.role;
  const adminRole = me.data.adminRole;
  const isSuper = role === 'ADMIN' && (adminRole === undefined || adminRole === null || adminRole === '' || adminRole !== 'STAFF');
  if (!isSuper) throw new OpError('forbidden', 'اعتماد الاشتراكات وصرف المسوّقين لإدارة الموقع فقط', 403);
  return {uid, token};
}

function fail(c, e){
  if (e instanceof OpError) return json(c, {error: e.code, message: e.message}, e.status);
  return json(c, {error: 'server_error', message: 'حصل خطأ غير متوقع'}, 500);
}

// اعتماد اشتراك
app.post('/admin/subscriptions/:id/approve', async c => {
  try{
    const {uid, token} = await callerOf(c);
    const id = c.req.param('id');
    const sub = await internals.getDoc(c.env, token, 'subscriptions/' + id);
    if (!sub) throw new OpError('subscription_missing', 'طلب الاشتراك مش موجود', 404);
    const merchant = await internals.getDoc(c.env, token, 'merchants/' + sub.data.merchantId);
    if (!merchant) throw new OpError('merchant_missing', 'المتجر غير موجود', 404);
    const plan = sub.data.planId ? await internals.getDoc(c.env, token, 'plans/' + sub.data.planId) : null;
    const settings = await internals.getDoc(c.env, token, 'settings/app');
    if (!settings) throw new OpError('settings_missing', 'إعدادات الموقع مش متاحة', 503);
    const marketerId = merchant.data.marketerId || null;
    let activeCount = 0;
    if (marketerId){
      // فلتر واحد بس (marketerId): Firestore بيفهرس الحقول المفردة تلقائيًا، وفلترين مع بعض كان هيحتاج فهرس مركّب.
      const rows = await internals.queryWhere(c.env, token, 'merchants', 'marketerId', marketerId);
      if (!rows) throw new OpError('count_failed', 'مش قادرين نحسب شريحة المسوّق دلوقتي', 503);
      activeCount = rows.filter(m => m.status === 'ACTIVE').length;
    }
    const now = internals.now();
    const planDoc = plan ? {...plan.data, _id: sub.data.planId} : null;
    const out = planSubscriptionApproval({
      sub: sub.data, merchant: merchant.data, plan: planDoc, settings: settings.data,
      activeCount, now, actorUid: uid
    });
    const writes = [
      {path: 'subscriptions/' + id, fields: out.subFields, updateTime: sub.updateTime},
      {path: 'merchants/' + merchant.data.id, fields: out.merchantPatch, updateTime: merchant.updateTime}
    ];
    if (out.publicProfile) writes.push({path: 'publicMerchantProfiles/' + merchant.data.id, fields: out.publicProfile});
    writes.push({path: 'auditLogs/' + newId(), fields: out.audit, create: true});
    const done = await internals.commit(c.env, token, writes);
    if (!done.ok) throw new OpError('write_failed', 'القواعد رفضت الحفظ أو المستند اتغير — حدّث الصفحة وجرّب', done.status === 403 ? 403 : 409);
    return json(c, {ok: true, endsAt: out.endsAt, marketerPercent: out.marketerPercent, marketerAmount: out.marketerAmount});
  }catch(e){ return fail(c, e); }
});

app.post('/admin/subscriptions/:id/reject', async c => {
  try{
    const {uid, token} = await callerOf(c);
    const id = c.req.param('id');
    const sub = await internals.getDoc(c.env, token, 'subscriptions/' + id);
    const out = planSubscriptionReject({sub: sub && sub.data, now: internals.now(), actorUid: uid});
    const writes = [
      {path: 'subscriptions/' + id, fields: out.subFields, updateTime: sub.updateTime},
      {path: 'auditLogs/' + newId(), fields: out.audit, create: true}
    ];
    const done = await internals.commit(c.env, token, writes);
    if (!done.ok) throw new OpError('write_failed', 'القواعد رفضت الحفظ أو المستند اتغير — حدّث الصفحة وجرّب', done.status === 403 ? 403 : 409);
    return json(c, {ok: true});
  }catch(e){ return fail(c, e); }
});

// صرف طلب سحب مسوّق
app.post('/admin/withdrawals/:id/pay', async c => {
  try{
    const {uid, token} = await callerOf(c);
    const id = c.req.param('id');
    const wd = await internals.getDoc(c.env, token, 'withdrawals/' + id);
    const out = planWithdrawalPay({withdrawal: wd && wd.data, now: internals.now(), actorUid: uid});
    const writes = [
      {path: 'marketerPayouts/' + out.payoutId, fields: out.payout, create: true},
      {path: 'withdrawals/' + id, fields: out.withdrawalFields, updateTime: wd.updateTime},
      {path: 'auditLogs/' + newId(), fields: out.audit, create: true}
    ];
    const done = await internals.commit(c.env, token, writes);
    if (!done.ok) throw new OpError('write_failed', 'مش اتعمل صرف: الطلب اتعالج قبل كده أو القواعد رفضت', done.status === 403 ? 403 : 409);
    return json(c, {ok: true, payoutId: out.payoutId});
  }catch(e){ return fail(c, e); }
});

app.post('/admin/withdrawals/:id/reject', async c => {
  try{
    const {uid, token} = await callerOf(c);
    const id = c.req.param('id');
    const body = await c.req.json().catch(() => ({}));
    const wd = await internals.getDoc(c.env, token, 'withdrawals/' + id);
    const out = planWithdrawalReject({withdrawal: wd && wd.data, reason: body.reason, now: internals.now(), actorUid: uid});
    const writes = [
      {path: 'withdrawals/' + id, fields: out.withdrawalFields, updateTime: wd.updateTime},
      {path: 'auditLogs/' + newId(), fields: out.audit, create: true}
    ];
    const done = await internals.commit(c.env, token, writes);
    if (!done.ok) throw new OpError('write_failed', 'مش اتعمل رفض: الطلب اتعالج قبل كده أو القواعد رفضت', done.status === 403 ? 403 : 409);
    return json(c, {ok: true});
  }catch(e){ return fail(c, e); }
});

function newId(){
  const r = crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : String(Math.random()).slice(2);
  return r.slice(0, 20);
}

app.notFound(c => json(c, {error: 'not_found'}, 404));

export default app;
