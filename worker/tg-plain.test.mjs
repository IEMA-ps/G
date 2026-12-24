// رسالة عادية على تليجرام من مستخدم مربوط → تتحول لرسالة في محادثة الدعم وتنبّه الإدارة.
import assert from 'node:assert/strict';
import worker, {_internals} from './worker.js';

const saved = [], sent = [], notified = [];
_internals.supportUserMessage = async (env, uid, text) => { saved.push({uid, text}); return true; };
_internals.fsAdminGet = async () => ({name: 'صالح', role: 'MARKETER'});
_internals.tgSend = async (env, chatId, text) => { sent.push({chatId, text}); return true; };
_internals.tgSendId = async (env, chatId, text) => { notified.push({chatId, text}); return {messageId: 9}; };

const kv = new Map([['chat:111', 'uidLinked0001']]);
const env = {
  WEBHOOK_SECRET: 'sec',
  TG_LINKS: {get: async k => (kv.has(k) ? kv.get(k) : null), put: async () => {}, delete: async () => {}, list: async () => ({keys: [], list_complete: true})}
};
// دور ADMIN بيرجّع شات إشعارات
_internals.roleChatIds = async () => ['999'];

const hook = (message, secret = 'sec') => worker.fetch(new Request('https://w.example/tg/webhook', {
  method: 'POST', headers: {'content-type': 'application/json', 'x-telegram-bot-api-secret-token': secret}, body: JSON.stringify({message})
}), env, {});

// ١) رسالة عادية من مستخدم مربوط
saved.length = sent.length = notified.length = 0;
let r = await hook({chat: {id: 111}, text: 'محتاج أتكلم مع حد بخصوص التجار'});
assert.equal(r.status, 200);
assert.deepEqual(saved, [{uid: 'uidLinked0001', text: 'محتاج أتكلم مع حد بخصوص التجار'}]);
assert.equal(sent.length, 1, 'بيرد على المستخدم بتأكيد');
assert.equal(notified.length, 1, 'وبينبّه الإدارة');
assert.ok(notified[0].text.includes('uidLinked0001'));

// ٢) رسالة من شات مش مربوط: مفيش تسجيل ومفيش تنبيه
saved.length = notified.length = 0;
r = await hook({chat: {id: 222}, text: 'مرحبا'});
assert.equal(saved.length, 0);
assert.equal(notified.length, 0);

// ٣) الأوامر لسه زي ما هي (مش بتتسجل كرسالة دعم)
saved.length = 0;
await hook({chat: {id: 111}, text: '/start'});
assert.equal(saved.length, 0);

// ٤) الرد على تنبيه قديم بيمشي على مسار الـReply مش على المسار العادي
saved.length = 0;
kv.set('sreply:111:55', 'uidOther0002');
_internals.supportReply = async () => true;
await hook({chat: {id: 111}, text: 'رد على تنبيه قديم', reply_to_message: {message_id: 55}});
assert.equal(saved.length, 0, 'الرد على تنبيه مش رسالة مستخدم');

// ٥) سر الويبهوك الغلط = 401
r = await hook({chat: {id: 111}, text: 'x'}, 'wrong');
assert.equal(r.status, 401);

console.log('tg-plain: كل الاختبارات نجحت');
