// كرون قائمة الانتظار: العميل المستني بيتفعّل ويوصله تليجرام في الدقيقة ٦٠ (مش قبلها)،
// والمحظور/المتفعّل خلاص مبيوصلوش رسالة. الاختبار بيشتغل على KV وهمي.
import assert from 'node:assert/strict';
import worker, {_internals as I} from './worker.js';

const NOW = Date.parse('2026-12-01T00:00:00Z');
const MIN = 60 * 1000;

function kv(seed = {}) {
  const m = new Map(Object.entries(seed));
  return {
    map: m,
    async get(k) { return m.has(k) ? m.get(k) : null; },
    async put(k, v) { m.set(k, String(v)); },
    async delete(k) { m.delete(k); },
    async list({prefix = '', cursor} = {}) {
      const keys = [...m.keys()].filter(k => k.startsWith(prefix)).sort().map(name => ({name}));
      return {keys, list_complete: true};
    }
  };
}
function env(seed, extra = {}) { return Object.assign({TG_LINKS: kv(seed)}, extra); }
function spy(over = {}) {
  const calls = {tg: [], push: [], patch: []};
  const orig = {...I};
  I.saAccessToken = async () => null;
  I.fsGetDoc = async () => null;
  I.fsAdminPatch = async (e, t, p, f) => { calls.patch.push([p, f]); return true; };
  I.tgSend = async (e, chatId, text) => { calls.tg.push([chatId, text]); return {ok: true}; };
  I.pushFanOut = async (e, sel) => { calls.push.push(sel); return {pushed: 0}; };
  I.removeChatEverywhere = async () => {};
  Object.assign(I, over);
  return {calls, restore() { Object.assign(I, orig); }};
}
const entry = (uid, at) => ['wl:' + uid, JSON.stringify({uid, name: 'محمود', at})];

// 1) لسه بدري: مفيش رسالة ومفتاح لسه موجود
{
  const s = spy();
  const e = env(Object.fromEntries([entry('u1', NOW - 30 * MIN)]));
  const r = await I.runWaitlistCron(e, NOW);
  assert.deepEqual(r, {checked: 1, activated: 0, messaged: 0}, 'قبل ٦٠ دقيقة مفيش أي حاجة');
  assert.equal(s.calls.tg.length, 0);
  assert.ok(e.TG_LINKS.map.has('wl:u1'), 'المفتاح بيفضل للكرون الجاي');
  s.restore();
}
// 2) استحق ومن غير مفتاح خدمة: رسالة تليجرام + شطب المفتاح
{
  const s = spy();
  const e = env(Object.fromEntries([entry('u2', NOW - 61 * MIN), ['uid:u2', JSON.stringify({chatId: '555'})]]));
  const r = await I.runWaitlistCron(e, NOW);
  assert.equal(r.messaged, 1, 'رسالة واحدة');
  assert.equal(r.activated, 0, 'من غير مفتاح خدمة مفيش تفعيل من السيرفر');
  assert.equal(s.calls.tg[0][0], '555');
  assert.match(s.calls.tg[0][1], /اتفعّل/, 'نص رسالة التفعيل');
  assert.ok(!e.TG_LINKS.map.has('wl:u2'), 'المفتاح بيتشال بعد الإرسال');
  s.restore();
}
// 3) استحق + مفتاح خدمة: بيتفعّل على Firestore والرسالة بتتبعت
{
  const s = spy({
    saAccessToken: async () => 'sa-token',
    fsGetDoc: async () => ({waitlisted: true, waitlistedAt: NOW - 61 * MIN, banned: false}),
  });
  const e = env(Object.fromEntries([entry('u3', NOW - 61 * MIN), ['uid:u3', JSON.stringify({chatId: '777'})]]));
  const r = await I.runWaitlistCron(e, NOW);
  assert.equal(r.activated, 1, 'اتفعّل من السيرفر');
  assert.equal(r.messaged, 1);
  assert.deepEqual(s.calls.patch[0], ['users/u3', {waitlisted: false}]);
  assert.ok(!e.TG_LINKS.map.has('wl:u3'));
  s.restore();
}
// 4) محظور: مفيش تفعيل ومفيش رسالة، والمفتاح بيتشال
{
  const s = spy({
    saAccessToken: async () => 'sa-token',
    fsGetDoc: async () => ({waitlisted: true, waitlistedAt: NOW - 61 * MIN, banned: true}),
  });
  const e = env(Object.fromEntries([entry('u4', NOW - 61 * MIN)]));
  const r = await I.runWaitlistCron(e, NOW);
  assert.deepEqual(r, {checked: 1, activated: 0, messaged: 0});
  assert.equal(s.calls.patch.length, 0, 'المحظور مايتعدلش');
  assert.equal(s.calls.tg.length, 0, 'المحظور مايتقالهوش اتفعّل');
  assert.ok(!e.TG_LINKS.map.has('wl:u4'));
  s.restore();
}
// 5) متفعل خلاص (يدوي أو من التطبيق): مفيش رسالة مكررة
{
  const s = spy({
    saAccessToken: async () => 'sa-token',
    fsGetDoc: async () => ({waitlisted: false, waitlistedAt: NOW - 90 * MIN}),
  });
  const e = env(Object.fromEntries([entry('u5', NOW - 90 * MIN)]));
  const r = await I.runWaitlistCron(e, NOW);
  assert.equal(r.messaged, 0);
  assert.equal(s.calls.tg.length, 0);
  s.restore();
}
// 6) /waitlist/pending بيسجّل، و /waitlist/drop بيشطب (المستخدم لنفسه)
{
  const s = spy({verifyFirebaseIdToken: async () => 'u6abcdef', fsGetDoc: async () => ({waitlisted: true, waitlistedAt: NOW, firstName: 'محمود', lastName: 'علي'})});
  const e = env({});
  const call = (path, body) => worker.fetch(new Request('https://w' + path, {
    method: 'POST', headers: {authorization: 'Bearer t', 'content-type': 'application/json'}, body: JSON.stringify(body || {})
  }), e, {});
  const r1 = await (await call('/waitlist/pending')).json();
  assert.equal(r1.pending, true, 'اتسجل عند الـ Worker');
  assert.equal(JSON.parse(e.TG_LINKS.map.get('wl:u6abcdef')).name, 'محمود علي');
  const r2 = await (await call('/waitlist/drop', {uid: 'u6abcdef'})).json();
  assert.equal(r2.ok, true);
  assert.ok(!e.TG_LINKS.map.has('wl:u6abcdef'), 'الشطب شال المفتاح');
  s.restore();
}
console.log('waitlist cron: كل الحالات عدت');
