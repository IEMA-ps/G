// استهلاك KV: الكرون أقل، قراءة التفضيلات مرة واحدة، وحد الطلبات من غير KV.
// التشغيل من جذر الريبو: node worker/kv-usage.test.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker, {_internals} from './worker.js';

const src = readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const toml = readFileSync(new URL('./wrangler.toml', import.meta.url), 'utf8');

class FakeKV {
  constructor() { this.m = new Map(); this.ops = {get: 0, put: 0, del: 0, list: 0}; }
  async get(k) { this.ops.get++; return this.m.has(k) ? this.m.get(k) : null; }
  async put(k, v) { this.ops.put++; this.m.set(k, v); }
  async delete(k) { this.ops.del++; this.m.delete(k); }
  async list({prefix = ''} = {}) {
    this.ops.list++;
    const keys = [...this.m.keys()].filter(k => k.startsWith(prefix)).sort();
    return {keys: keys.map(name => ({name})), list_complete: true};
  }
}

const results = [];
const ok = (name, fn) => { try { fn(); results.push('PASS ' + name); } catch (e) { results.push('FAIL ' + name + ' :: ' + e.message); process.exitCode = 1; } };

// 1) الكرون كل ١٠ دقايق (زي ما الكود والـ README بيقولوا) — ١٤٤ لفة في اليوم مش ٢٨٨
ok('الكرون كل 10 دقايق', () => {
  assert.match(toml, /crons = \["\*\/10 \* \* \* \*"\]/);
  assert.doesNotMatch(toml, /\*\/5 /);
});

// 2) اللف على مفاتيح الاشتراكات كل ساعة، وقائمة الانتظار كل نص ساعة، والحجوزات/السلة كل لفة
{
  const ran = [];
  const keep = {..._internals};
  _internals.runCron = async () => ran.push('rem');
  _internals.runCartCron = async () => ran.push('cart');
  _internals.runExpiryCron = async () => ran.push('exp');
  _internals.runWaitlistCron = async () => ran.push('wl');
  const realNow = Date.now;
  const at = (iso) => { Date.now = () => Date.parse(iso); ran.length = 0; };
  const tick = async () => { const ps = []; await worker.scheduled({}, {}, {waitUntil: p => ps.push(p)}); await Promise.all(ps); return ran.slice().sort().join(','); };

  at('2026-12-05T10:10:00+02:00'); const t10 = await tick();
  at('2026-12-05T10:30:00+02:00'); const t30 = await tick();
  at('2026-12-05T11:00:00+02:00'); const t00 = await tick();
  Date.now = realNow;
  Object.assign(_internals, keep);

  ok('لفة :10 = حجوزات + سلة بس', () => assert.equal(t10, 'cart,rem'));
  ok('لفة :30 = + قائمة الانتظار', () => assert.equal(t30, 'cart,rem,wl'));
  ok('لفة الساعة :00 = الكل', () => assert.equal(t00, 'cart,exp,rem,wl'));
}

// 3) تفضيلات مقدم الخدمة بتتقرا مرة واحدة في اللفة مهما كان عدد الحجوزات
{
  const env = {TG_LINKS: new FakeKV(), BOT_TOKEN: 'TEST', FIREBASE_PROJECT_ID: 'ala-babk'};
  const now = Date.parse('2026-12-05T10:00:00+02:00');
  const keep = {tgSend: _internals.tgSend, pushFanOut: _internals.pushFanOut};
  _internals.tgSend = async () => true;
  _internals.pushFanOut = async () => ({pushed: 0});
  for (let i = 1; i <= 3; i++) {
    await env.TG_LINKS.put('rem:b' + i, JSON.stringify({merchantId: 'm1', customerName: 'ع', date: '2026-12-09', time: '14:00', status: 'PENDING', createdAt: now, exp: now + 86400e3}));
  }
  const prefsReads = () => [...env.TG_LINKS.m.keys()].length; // مفاتيح المPrefs مش موجودة، فبنعدّ القراءات بالطريقة اللي تحت
  const origGet = env.TG_LINKS.get.bind(env.TG_LINKS);
  let prefsGets = 0;
  env.TG_LINKS.get = async k => { if (k.startsWith('prefs:')) prefsGets++; return origGet(k); };
  const before = env.TG_LINKS.ops.get;
  await _internals.runCron(env, now);
  const totalGets = env.TG_LINKS.ops.get - before;
  _internals.tgSend = keep.tgSend; _internals.pushFanOut = keep.pushFanOut;
  ok('التفضيلات مرة واحدة لكل تاجر في اللفة', () => assert.equal(prefsGets, 1));
  ok('قراءات اللفة = 3 حجوزات + تفضيل واحد', () => assert.equal(totalGets, 4));
  void prefsReads;
}

// 4) حد الطلبات مش بيلمس KV: أي مفتاح rl: بيرمي، والطلب بيكمل عادي
{
  const env = {TG_LINKS: new FakeKV(), BOT_TOKEN: 'TEST', BOT_USERNAME: 'b', WEBHOOK_SECRET: 'w', FIREBASE_PROJECT_ID: 'ala-babk'};
  const origGet = env.TG_LINKS.get.bind(env.TG_LINKS);
  const origPut = env.TG_LINKS.put.bind(env.TG_LINKS);
  env.TG_LINKS.get = async k => { if (k.startsWith('rl:')) throw new Error('rate limit touched KV'); return origGet(k); };
  env.TG_LINKS.put = async (k, v) => { if (k.startsWith('rl:')) throw new Error('rate limit touched KV'); return origPut(k, v); };
  const keep = {verifyFirebaseIdToken: _internals.verifyFirebaseIdToken, fsGetDoc: _internals.fsGetDoc, pushFanOut: _internals.pushFanOut, tgSend: _internals.tgSend};
  _internals.verifyFirebaseIdToken = async () => 'uid-admin';
  _internals.fsGetDoc = async () => ({role: 'ADMIN'});
  _internals.pushFanOut = async () => ({pushed: 0});
  _internals.tgSend = async () => true;
  const res = await worker.fetch(new Request('https://worker.test/notify', {method: 'POST', headers: {authorization: 'Bearer t', 'content-type': 'application/json'}, body: JSON.stringify({keys: ['m:m1'], title: 't', message: 'm'})}), env, {});
  Object.assign(_internals, keep);
  ok('حد الطلبات من غير KV (الطلب عدى)', () => assert.equal(res.status, 200));
  ok('مفيش كتابة rl: في KV', () => assert.equal([...env.TG_LINKS.m.keys()].filter(k => k.startsWith('rl:')).length, 0));
}

console.log(results.join('\n'));
console.log(results.every(r => r.startsWith('PASS')) ? 'kv-usage: كل الحالات عدت' : 'kv-usage: فيه حالات فشلت');
