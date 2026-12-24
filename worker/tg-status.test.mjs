// حالة ربط تليجرام لمجموعة مستخدمين + بعت لمستخدم واحد: للإدارة بس، ومفيش تسريب chatId.
import assert from 'node:assert/strict';
import worker, {_internals} from './worker.js';

_internals.verifyFirebaseIdToken = async t => {
  if (t === 'admin-tok') return 'uid-admin';
  if (t === 'user-tok') return 'uid-1';
  throw new Error('bad');
};
_internals.fsGetDoc = async (env, tok, path) => {
  if (path === 'users/uid-admin') return {role: 'ADMIN'};
  if (path === 'users/uid-1') return {role: 'CUSTOMER'};
  return null;
};
const sent = [];
_internals.tgSend = async (env, chatId, text) => { sent.push({chatId, text}); return {ok: true}; };

const kv = new Map([['uid:uidAAAA1111', JSON.stringify({chatId: '555', role: 'MARKETER'})], ['uid:uidBBBB2222', JSON.stringify({chatId: '777', role: 'CUSTOMER'})]]);
const env = {TG_LINKS: {get: async k => (kv.has(k) ? kv.get(k) : null), put: async () => {}, delete: async () => {}, list: async () => ({keys: [], list_complete: true})}};
const call = (path, {token, body} = {}) => worker.fetch(new Request('https://w.example' + path, {
  method: 'POST', headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'}, body: JSON.stringify(body || {})
}), env, {});

// الحالة: للإدارة بس
let r = await call('/link/status-batch', {token: 'user-tok', body: {uids: ['uidAAAA1111']}});
assert.equal(r.status, 401);
r = await call('/link/status-batch', {token: 'admin-tok', body: {uids: ['uidAAAA1111', 'uidCCCC3333', 'bad id!']}});
assert.equal(r.status, 200);
const st = (await r.json()).statuses;
assert.deepEqual(Object.keys(st).sort(), ['uidAAAA1111', 'uidCCCC3333']);
assert.equal(st.uidAAAA1111.linked, true);
assert.equal(st.uidCCCC3333.linked, false);
assert.equal(JSON.stringify(st).includes('555'), false, 'مفيش chatId في الرد');

// بعت لمستخدم واحد
sent.length = 0;
r = await call('/tg/send-uid', {token: 'admin-tok', body: {uid: 'uidBBBB2222', text: 'رسالة خاصة'}});
assert.equal(r.status, 200);
assert.deepEqual(sent, [{chatId: '777', text: 'رسالة خاصة'}]);
r = await call('/tg/send-uid', {token: 'admin-tok', body: {uid: 'uidCCCC3333', text: 'x'}});
assert.equal(r.status, 409, 'مش مربوط = 409');
r = await call('/tg/send-uid', {token: 'user-tok', body: {uid: 'uidBBBB2222', text: 'x'}});
assert.equal(r.status, 401);
r = await call('/tg/send-uid', {token: 'admin-tok', body: {uid: 'uidBBBB2222', text: '   '}});
assert.equal(r.status, 400);

console.log('tg-status: كل الاختبارات نجحت');
