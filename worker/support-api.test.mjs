// اختبار مسارات شات الدعم الجديدة (رد الإدارة + طابور غير المقروء) من غير شبكة.
import assert from 'node:assert/strict';
import worker, {_internals} from './worker.js';

const calls = {reply: [], set: [], query: []};
_internals.supportReply = async (env, uid, text) => { calls.reply.push({uid, text}); return uid !== 'bad'; };
_internals.fsAdminSet = async (env, path, fields) => { calls.set.push({path, fields}); return true; };
_internals.fsAdminQuery = async (env, q) => {
  calls.query.push(q);
  if (q.from[0].collectionId === 'supportThreads') return [{_id: 'u1', uid: 'u1', name: 'إسلام', role: 'ADMIN', unreadAdmin: 2}];
  return [
    {from: 'admin', text: 'رد قديم', at: 100},
    {from: 'user', text: 'قديم', at: 50},
    {from: 'user', text: 'جديد ١', at: 200},
    {from: 'user', text: 'جديد ٢', at: 300}
  ];
};
_internals.verifyFirebaseIdToken = async t => { if (t === 'admin-tok') return 'uid-admin'; throw new Error('bad'); };
_internals.fsGetDoc = async (env, tok, path) => (path === 'users/uid-admin' ? {role: 'ADMIN'} : null);

const env = {SUPPORT_TOKEN: 'secret-123', TG_LINKS: {get: async () => null, put: async () => {}, delete: async () => {}, list: async () => ({keys: [], list_complete: true})}};
const call = (path, {method = 'GET', token, firebase, body} = {}) => {
  const headers = {};
  if (token) headers['x-support-token'] = token;
  if (firebase) headers.authorization = 'Bearer ' + firebase;
  if (body) headers['content-type'] = 'application/json';
  return worker.fetch(new Request('https://w.example' + path, {method, headers, body: body ? JSON.stringify(body) : undefined}), env, {});
};

// 1) الرد محمي
let r = await call('/support/reply', {method: 'POST', body: {uid: 'u1', text: 'أهلاً'}});
assert.equal(r.status, 401);
r = await call('/support/reply', {method: 'POST', token: 'wrong', body: {uid: 'u1', text: 'أهلاً'}});
assert.equal(r.status, 401);

// 2) بالتوكن الصح بيرد ويكتب بنفس شكل رسايل الأدمن
calls.reply.length = 0; calls.set.length = 0;
r = await call('/support/reply', {method: 'POST', token: 'secret-123', body: {uid: 'u1', text: '  أهلاً إسلام  '}});
assert.equal(r.status, 200);
assert.deepEqual(calls.reply, [{uid: 'u1', text: 'أهلاً إسلام'}]);
assert.deepEqual(calls.set, [{path: 'supportThreads/u1', fields: {unreadAdmin: 0}}]);

// 3) توكن Firebase لأدمن شغال كمان
r = await call('/support/reply', {method: 'POST', firebase: 'admin-tok', body: {uid: 'u1', text: 'تمام'}});
assert.equal(r.status, 200);

// 4) نص فاضي أو uid ناقص = 400
r = await call('/support/reply', {method: 'POST', token: 'secret-123', body: {uid: 'u1', text: '   '}});
assert.equal(r.status, 400);
r = await call('/support/reply', {method: 'POST', token: 'secret-123', body: {text: 'من غير uid'}});
assert.equal(r.status, 400);

// 5) فشل الكتابة = 502
r = await call('/support/reply', {method: 'POST', token: 'secret-123', body: {uid: 'bad', text: 'x'}});
assert.equal(r.status, 503);

// 6) الطابور: بيرجّع بس رسايل المستخدم اللي بعد آخر رد أدمن
r = await call('/support/unread', {token: 'secret-123'});
assert.equal(r.status, 200);
const q = await r.json();
assert.equal(q.count, 1);
assert.equal(q.threads[0].uid, 'u1');
assert.equal(q.threads[0].name, 'إسلام');
assert.deepEqual(q.threads[0].messages.map(m => m.text), ['جديد ١', 'جديد ٢']);

// 7) الطابور محمي كمان
r = await call('/support/unread');
assert.equal(r.status, 401);

// 8) المسارات القديمة زي ما هي
r = await call('/health');
assert.equal(r.status, 200);

console.log('support-api: كل الاختبارات نجحت');
