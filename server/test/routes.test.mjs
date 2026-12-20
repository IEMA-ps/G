// اختبار الـWorker من غير شبكة: توكنات وهمية وFirestore وهمي، وبنفحص اللي بيتكتب بالظبط.
// تشغيل من جذر الريبو: node server/test/routes.test.mjs
import assert from 'node:assert/strict';
import app, {internals} from '../src/index.js';

const NOW = 1797000000000;
const docs = new Map();
const writes = [];
const setDoc = (path, data, updateTime = 'ut-' + path) => docs.set(path, {data, updateTime});

setDoc('users/admin1', {role: 'ADMIN', adminRole: 'SUPER'});
setDoc('users/staff1', {role: 'ADMIN', adminRole: 'STAFF'});
setDoc('users/cust1', {role: 'CUSTOMER'});
setDoc('settings/app', {marketerProgramEnabled: false, marketerSubPercent: 10});
setDoc('plans/pl1', {name: 'باقة الطلبات', months: 3, price: 400});
setDoc('merchants/m1', {id: 'm1', businessName: 'متجر تجريبي', status: 'ACTIVE', marketerId: 'u1'});
setDoc('subscriptions/s1', {id: 's1', merchantId: 'm1', planId: 'pl1', planName: 'باقة الطلبات', months: 3, price: 400, status: 'PENDING'});
setDoc('subscriptions/s2', {id: 's2', merchantId: 'm1', planId: 'pl1', planName: 'x', months: 3, price: 400, status: 'APPROVED'});
setDoc('withdrawals/wd1', {id: 'wd1', marketerId: 'u1', amount: 250, method: 'فودافون كاش', account: '01000000000', status: 'PENDING'});

internals.now = () => NOW;
internals.verifyIdToken = async token => {
  if (token === 'tok-admin') return 'admin1';
  if (token === 'tok-staff') return 'staff1';
  if (token === 'tok-cust') return 'cust1';
  throw new Error('bad token');
};
internals.getDoc = async (env, token, path) => docs.get(path) || null;
internals.queryWhere = async () => [];
internals.commit = async (env, token, list) => {
  // القواعد بتسمح للسوبر أدمن بس — بنحاكيها هنا كمان عشان نختبر إننا مش بنحاول نكتب من غير صلاحية.
  if (token !== 'tok-admin') return {ok: false, status: 403, error: 'PERMISSION_DENIED'};
  for (const w of list){
    if (w.create && docs.has(w.path)) return {ok: false, status: 409, error: 'ALREADY_EXISTS'};
    writes.push(w);
  }
  return {ok: true, status: 200, error: null};
};

const env = {FIREBASE_PROJECT_ID: 'ala-babk'};
const call = (path, {token, body} = {}) => app.request('https://srv.test' + path, {
  method: 'POST',
  headers: {...(token ? {authorization: 'Bearer ' + token} : {}), 'content-type': 'application/json', origin: 'https://3alababk.com'},
  body: body === undefined ? undefined : JSON.stringify(body)
}, env);

// 1) الصحة + CORS
{
  const res = await app.request('https://srv.test/health', {}, env);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).ok, true);
  const pre = await app.request('https://srv.test/health', {headers: {origin: 'https://3alababk.com'}}, env);
  assert.equal(pre.headers.get('access-control-allow-origin'), 'https://3alababk.com');
  const evil = await app.request('https://srv.test/health', {headers: {origin: 'https://evil.example'}}, env);
  assert.equal(evil.headers.get('access-control-allow-origin'), 'https://3alababk.com', 'مش بنسمح لأصل تاني');
}

// 2) من غير توكن / توكن غلط / مش أدمن / أدمن مساعد: كلهم مرفوضين
{
  assert.equal((await call('/admin/subscriptions/s1/approve')).status, 401);
  assert.equal((await call('/admin/subscriptions/s1/approve', {token: 'tok-nope'})).status, 401);
  assert.equal((await call('/admin/subscriptions/s1/approve', {token: 'tok-cust'})).status, 403);
  const staff = await call('/admin/subscriptions/s1/approve', {token: 'tok-staff'});
  assert.equal(staff.status, 403);
  assert.equal((await staff.json()).error, 'forbidden');
  assert.equal(writes.length, 0, 'مفيش أي كتابة من غير صلاحية');
}

// 3) اعتماد اشتراك: نفس الأرقام، والكتابة كلها مع بعض
{
  writes.length = 0;
  const res = await call('/admin/subscriptions/s1/approve', {token: 'tok-admin'});
  assert.equal(res.status, 200);
  const out = await res.json();
  assert.equal(out.ok, true);
  assert.equal(out.marketerPercent, 10);
  assert.equal(out.marketerAmount, 40);
  const subWrite = writes.find(w => w.path === 'subscriptions/s1');
  assert.equal(subWrite.fields.status, 'APPROVED');
  assert.equal(subWrite.fields.endsAt, out.endsAt);
  assert.equal(subWrite.updateTime, 'ut-subscriptions/s1', 'بنكتب بشرط إن المستند ما اتغيرش');
  assert.ok(writes.find(w => w.path === 'merchants/m1' && w.fields.subEndsAt === out.endsAt));
  assert.ok(writes.find(w => w.path === 'publicMerchantProfiles/m1'));
  assert.ok(writes.find(w => w.path.startsWith('auditLogs/') && w.create === true));
}

// 4) طلب مش PENDING: 409 ومفيش كتابة
{
  writes.length = 0;
  const res = await call('/admin/subscriptions/s2/approve', {token: 'tok-admin'});
  assert.equal(res.status, 409);
  assert.equal((await res.json()).error, 'not_pending');
  assert.equal(writes.length, 0);
}

// 5) صرف طلب سحب: معرّف صرف ثابت + منع التكرار
{
  writes.length = 0;
  const res = await call('/admin/withdrawals/wd1/pay', {token: 'tok-admin'});
  assert.equal(res.status, 200);
  const out = await res.json();
  assert.equal(out.payoutId, 'mkpay_wd1');
  assert.ok(writes.find(w => w.path === 'marketerPayouts/mkpay_wd1' && w.create === true));
  assert.equal(writes.find(w => w.path === 'withdrawals/wd1').fields.status, 'PAID');
  // نفس الطلب تاني: القاعدة بترفض (مش PENDING) ومفيش كتابة
  setDoc('withdrawals/wd1', {...docs.get('withdrawals/wd1').data, status: 'PAID'});
  writes.length = 0;
  const again = await call('/admin/withdrawals/wd1/pay', {token: 'tok-admin'});
  assert.equal(again.status, 409);
  assert.equal(writes.length, 0, 'مستحيل يتصرف مرتين');
}

// 6) رفض سحب بسبب
{
  setDoc('withdrawals/wd2', {id: 'wd2', marketerId: 'u1', amount: 100, method: 'انستاباي', account: 'x', status: 'PENDING'});
  writes.length = 0;
  const res = await call('/admin/withdrawals/wd2/reject', {token: 'tok-admin', body: {reason: 'الرقم غلط'}});
  assert.equal(res.status, 200);
  assert.equal(writes.find(w => w.path === 'withdrawals/wd2').fields.reason, 'الرقم غلط');
}

// 7) مسار مش موجود
{
  const res = await app.request('https://srv.test/nope', {method: 'POST'}, env);
  assert.equal(res.status, 404);
}
console.log('PASS حماية المسارات (401/403 للأدمن المساعد)، اعتماد بأرقام صح، 409 للمعالَج، صرف بمعرّف ثابت ومنع التكرار، رفض بسبب، CORS للموقع بس');
