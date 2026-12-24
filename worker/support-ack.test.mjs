// رسالة التأكيد التلقائية في شات الدعم: بتتكتب مرة واحدة لما العميل يطلبها مع التنبيه.
import assert from 'node:assert/strict';
import worker, {_internals} from './worker.js';

let acks = [];
_internals.supportAck = async (env, uid) => { acks.push(uid); return true; };
_internals.verifyFirebaseIdToken = async t => { if (t === 'user-tok') return 'uid-1'; throw new Error('bad'); };
_internals.fsGetDoc = async (env, tok, path) => (path === 'users/uid-1' ? {role: 'CUSTOMER'} : null);
_internals.tgSendId = async () => ({messageId: 1});
_internals.roleChatIds = async () => [];

const env = {TG_LINKS: {get: async () => null, put: async () => {}, delete: async () => {}, list: async () => ({keys: [], list_complete: true})}};
const notify = body => worker.fetch(new Request('https://w.example/support/notify', {
  method: 'POST', headers: {authorization: 'Bearer user-tok', 'content-type': 'application/json'}, body: JSON.stringify(body)
}), env, {});

acks = [];
let r = await notify({text: 'مرحبا', name: 'تست', needsAck: true});
assert.equal(r.status, 200);
assert.deepEqual(acks, ['uid-1'], 'التأكيد بيتكتب لما needsAck=true');

acks = [];
r = await notify({text: 'رسالة تانية', name: 'تست'});
assert.equal(r.status, 200);
assert.deepEqual(acks, [], 'من غير needsAck مفيش تأكيد (مفيش سبام)');

acks = [];
r = await notify({text: 'تالتة', name: 'تست', needsAck: false});
assert.deepEqual(acks, [], 'needsAck=false مفيش تأكيد');

console.log('support-ack: كل الاختبارات نجحت');
