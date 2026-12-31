// رسايل جروبات تليجرام: الـwebhook بيسجّلها، وراوت الإدارة بيعرضها بمفتاح بس.
import assert from 'node:assert/strict';
import worker from './worker.js';

const store = new Map();
const env = {
  SUPPORT_TOKEN: 'adm-key',
  BOT_TOKEN: 'bt',
  WEBHOOK_SECRET: 'wh-secret',
  TG_LINKS: {
    get: async k => (store.has(k) ? store.get(k) : null),
    put: async (k, v) => { store.set(k, v); },
    delete: async k => { store.delete(k); },
    list: async ({prefix = ''} = {}) => ({keys: [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({name})), list_complete: true})
  }
};
const hook = body => worker.fetch(new Request('https://w.example/tg/webhook', {
  method: 'POST',
  headers: {'content-type': 'application/json', 'x-telegram-bot-api-secret-token': 'wh-secret'},
  body: JSON.stringify(body)
}), env, {});

// ١) رسالة جروب فيها صورة: بتتسجل بأكبر مقاس
let r = await hook({update_id: 1, message: {message_id: 5, date: 1798700000, chat: {id: -100123, type: 'supergroup', title: 'ملابس حريمي'}, from: {username: 'nora'}, caption: 'فستان صيفي', photo: [{file_id: 'small', width: 90}, {file_id: 'big', width: 800}]}});
assert.equal(r.status, 200);
const stored = JSON.parse(store.get('gmchat:-100123'));
assert.equal(stored.length, 1);
assert.equal(stored[0].text, 'فستان صيفي');
assert.equal(stored[0].chat_title, 'ملابس حريمي');
assert.equal(stored[0].photo_file_id, 'big');
assert.equal(stored[0].from, 'nora');

// ٢) رسالة جروب من غير نص: لسه بتتسجل (صورة لوحدها)
await hook({update_id: 2, message: {message_id: 6, date: 1798700100, chat: {id: -100123, type: 'group', title: 'ملابس حريمي'}, photo: [{file_id: 'x', width: 300}]}});
assert.equal(JSON.parse(store.get('gmchat:-100123')).length, 2);

// ٣) محادثة خاصة: مش بتتسجل في الجروبات
await hook({update_id: 3, message: {message_id: 7, date: 1798700200, chat: {id: 555, type: 'private'}, text: 'مرحبا'}});
assert.equal(store.has('gmchat:555'), false);

// ٤) الـwebhook من غير السر: 401
r = await worker.fetch(new Request('https://w.example/tg/webhook', {method: 'POST', body: '{}'}), env, {});
assert.equal(r.status, 401);

// ٥) راوت الإدارة: 401 من غير مفتاح، وبيرجع الجروبات والرسايل بالمفتاح
r = await worker.fetch(new Request('https://w.example/tg/group-messages'), env, {});
assert.equal(r.status, 401);
r = await worker.fetch(new Request('https://w.example/tg/group-messages', {headers: {'x-support-token': 'adm-key'}}), env, {});
let out = await r.json();
assert.equal(out.count, 1);
assert.equal(out.chats[0].chat_id, '-100123');
assert.equal(out.chats[0].count, 2);
r = await worker.fetch(new Request('https://w.example/tg/group-messages?chat_id=-100123', {headers: {'x-support-token': 'adm-key'}}), env, {});
out = await r.json();
assert.equal(out.count, 2);
assert.equal(out.messages[0].message_id, 6, 'الأحدث الأول');

console.log('worker/tg-updates: كل الاختبارات نجحت');
