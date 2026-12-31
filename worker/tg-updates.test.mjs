// قراءة رسايل تليجرام للإدارة: ممنوعة من غير مفتاح، وبتحترم تحديد الجروبات.
import assert from 'node:assert/strict';
import worker from './worker.js';

const env = {SUPPORT_TOKEN: 'adm-key', BOT_TOKEN: 'bt', TG_LINKS: {get: async () => null, put: async () => {}, delete: async () => {}}};

const tgBody = {
  ok: true,
  result: [
    {update_id: 1, message: {message_id: 11, date: 1798700000, chat: {id: -100123, type: 'supergroup', title: 'جروب ملابس'}, from: {username: 'nora'}, text: 'فستان صيفي', photo: [{file_id: 'small'}, {file_id: 'big'}]}},
    {update_id: 2, message: {message_id: 12, date: 1798700100, chat: {id: -100999, type: 'group', title: 'جروب تاني'}, text: 'رسالة برّه'}}
  ]
};
const realFetch = globalThis.fetch;
globalThis.fetch = async (url) => {
  if (String(url).includes('/getUpdates')) return new Response(JSON.stringify(tgBody), {status: 200});
  return new Response('{}', {status: 200});
};

// ١) من غير مفتاح: 401
let r = await worker.fetch(new Request('https://w.example/tg/updates'), env, {});
assert.equal(r.status, 401);
r = await worker.fetch(new Request('https://w.example/tg/updates', {headers: {'x-support-token': 'wrong'}}), env, {});
assert.equal(r.status, 401);

// ٢) بالمفتاح: بيرجع النص واسم الجروب وfile_id والتاريخ
r = await worker.fetch(new Request('https://w.example/tg/updates', {headers: {'x-support-token': 'adm-key'}}), env, {});
assert.equal(r.status, 200);
let out = await r.json();
assert.equal(out.count, 2);
assert.equal(out.updates[0].chat_title, 'جروب ملابس');
assert.equal(out.updates[0].text, 'فستان صيفي');
assert.equal(out.updates[0].photo_file_id, 'big', 'بياخد أكبر مقاس صورة');
assert.equal(out.updates[0].date, 1798700000);

// ٣) تحديد الجروبات: جروب واحد بس
r = await worker.fetch(new Request('https://w.example/tg/updates', {headers: {'x-support-token': 'adm-key'}}), {...env, TG_GROUP_ALLOW: '-100123'}, {});
out = await r.json();
assert.equal(out.count, 1);
assert.deepEqual(out.restricted, ['-100123']);

// ٤) تليجرام رافض (webhook متسجل مثلًا): 502 مع السبب
globalThis.fetch = async () => new Response(JSON.stringify({ok: false, description: 'Conflict: can\'t use getUpdates while webhook is active'}), {status: 409});
r = await worker.fetch(new Request('https://w.example/tg/updates', {headers: {'x-support-token': 'adm-key'}}), env, {});
assert.equal(r.status, 502);
out = await r.json();
assert.ok(String(out.description).includes('webhook'));

// ٥) /tg/file من غير مفتاح: 401
globalThis.fetch = realFetch;
r = await worker.fetch(new Request('https://w.example/tg/file?file_id=abc'), env, {});
assert.equal(r.status, 401);

console.log('worker/tg-updates: كل الاختبارات نجحت');
