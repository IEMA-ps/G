// تنبيه الإدارة عند وصول شغل جديد مستني موافقة.
import assert from 'node:assert/strict';
import worker, {_internals} from './worker.js';

_internals.verifyFirebaseIdToken = async t => { if (t === 'u-tok') return 'uidMk0001'; throw new Error('bad'); };
_internals.tgSendId = async (env, chatId, text) => { sent.push({chatId, text}); return {messageId: 1}; };
const sent = [];
// مهم: منعملش stub لـroleChatIds — لازم تتجاب من KV الحقيقي، وإلا الغلطة بترجع
// (internals ناقصة roleChatIds = 500 على اللايف) والاختبار بيعدّي وهو مش شايفها.
assert.equal(typeof _internals.roleChatIds, 'function', 'roleChatIds لازم تكون في internals');
const env = {TG_LINKS: {get: async k => (k === 'role:ADMIN' ? JSON.stringify(['999']) : null), put: async () => {}, delete: async () => {}, list: async () => ({keys: [], list_complete: true})}};
const call = (body, token = 'u-tok') => worker.fetch(new Request('https://w.example/work/notify', {
  method: 'POST', headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'}, body: JSON.stringify(body)
}), env, {});

let r = await call({type: 'REEL', title: 'ريل عن التجار', ownerName: 'صالح', ownerUid: 'uidMk0001'});
assert.equal(r.status, 200);
assert.equal((await r.json()).sent, 1);
assert.ok(sent[0].text.includes('ريل'));
assert.ok(sent[0].text.includes('ريل عن التجار'));
assert.ok(sent[0].text.includes('uidMk0001'));

r = await call({title: '   '});
assert.equal(r.status, 400);

r = await worker.fetch(new Request('https://w.example/work/notify', {method: 'POST', headers: {'content-type': 'application/json'}, body: '{}'}), env, {});
assert.equal(r.status, 401);

console.log('work-notify: كل الاختبارات نجحت');
