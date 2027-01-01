// تسجيل كورس التسويق من الصفحة العامة: تحقق، منع تكرار، فخ سبام، وتنبيه تليجرام.
import assert from 'node:assert/strict';
import worker, {_internals} from './worker.js';

let created = [], tg = [];
_internals.fsAdminGet = async () => null;
_internals.fsAdminSet = async (env, path, fields) => { created.push({path, fields}); return true; };
_internals.roleChatIds = async () => ['chat-1'];
_internals.tgSendId = async (env, chatId, text) => { tg.push({chatId, text}); return {messageId: 9}; };

const env = {TG_LINKS: {get: async () => null, put: async () => {}, delete: async () => {}, list: async () => ({keys: [], list_complete: true})}};
let ip = 0;
const post = body => worker.fetch(new Request('https://w.example/course/signup', {
  method: 'POST',
  headers: {'content-type': 'application/json', 'cf-connecting-ip': '10.0.0.' + (++ip)},
  body: JSON.stringify(body)
}), env, {});

// ١) تسجيل سليم: بيتحفظ في adminLeads بمفتاح ثابت من الرقم، وبيبعت تنبيه واحد
created = []; tg = [];
let r = await post({name: 'محمد أحمد', phone: '01012345678', gov: 'الجيزة', work: 'طالب'});
assert.equal(r.status, 200);
let out = await r.json();
assert.equal(out.ok, true);
assert.equal(out.dup, false);
assert.equal(created.length, 1);
assert.equal(created[0].path, 'adminLeads/course-01012345678');
assert.equal(created[0].fields.kind, 'marketer');
assert.equal(created[0].fields.source, 'course');
assert.equal(created[0].fields.gov, 'الجيزة');
assert.equal(created[0].fields.area, 'الجيزة', 'من غير منطقة: بترجع للمحافظة زي الأول');
assert.equal(created[0].fields.field, 'طالب');
assert.equal(created[0].fields.status, 'new');
assert.equal(tg.length, 1, 'تنبيه تليجرام واحد');
assert.ok(tg[0].text.includes('01012345678'));

// ١ب) «منطقتك»: بتتحفظ زي ما هي، وبتظهر في تنبيه تليجرام
created = []; tg = [];
r = await post({name: 'سارة محمد', phone: '01112345678', gov: 'الجيزة', area: 'الدقي', work: ''});
out = await r.json();
assert.equal(out.ok, true);
assert.equal(created.length, 1);
assert.equal(created[0].fields.area, 'الدقي');
assert.equal(created[0].fields.gov, 'الجيزة');
assert.ok(tg[0].text.includes('الدقي'), 'المنطقة في رسالة تليجرام');

// ٢) نفس الرقم تاني: مفيش صف جديد ومفيش تنبيه
created = []; tg = [];
_internals.fsAdminGet = async () => ({fields: {phone: {stringValue: '01012345678'}}});
r = await post({name: 'محمد أحمد', phone: '01012345678', gov: 'الجيزة'});
out = await r.json();
assert.equal(out.dup, true);
assert.equal(created.length, 0, 'مفيش تكرار');
assert.equal(tg.length, 0, 'مفيش تنبيه مكرر');
_internals.fsAdminGet = async () => null;

// ٣) فخ السبام: بنرد نجاح من غير ما نحفظ
created = []; tg = [];
r = await post({name: 'بوت', phone: '01012345678', gov: 'الجيزة', hp: 'http://spam'});
out = await r.json();
assert.equal(out.ok, true);
assert.equal(created.length, 0);
assert.equal(tg.length, 0);

// ٤) رقم غلط أو محافظة مش في القايمة: 400 من غير حفظ
for (const bad of [{name: 'محمد أحمد', phone: '123', gov: 'الجيزة'}, {name: 'محمد أحمد', phone: '01012345678', gov: 'مكان'}, {name: 'م', phone: '01012345678', gov: 'الجيزة'}]) {
  created = [];
  r = await post(bad);
  assert.equal(r.status, 400, JSON.stringify(bad));
  assert.equal(created.length, 0);
}

// ٥) حد المحاولات لكل IP: بعد 5 محاولات في الساعة بيرجع 429
const fixed = {headers: {'content-type': 'application/json', 'cf-connecting-ip': '10.9.9.9'}};
let last = 0;
for (let i = 0; i < 6; i++) {
  const rr = await worker.fetch(new Request('https://w.example/course/signup', {method: 'POST', ...fixed, body: JSON.stringify({name: 'محمد أحمد', phone: '0101234567' + i, gov: 'الجيزة'})}), env, {});
  last = rr.status;
}
assert.equal(last, 429, 'المحاولة السادسة بتترفض');

console.log('worker/course-signup: كل الاختبارات نجحت');
