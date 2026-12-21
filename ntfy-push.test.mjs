// ntfy: إشعارات بوش على موبايل إسلام جنب تليجرام، والتوبيك سيكرت مش في الكود.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {_internals} from './worker/worker.js';

const calls = [];
const fakeFetch = async (url, opts) => { calls.push({url, opts}); return {ok: true, json: async () => ({})}; };

test('من غير توبيك في الإعدادات: مفيش إرسال ومفيش كسر', async () => {
  calls.length = 0;
  const r = await _internals.ntfySend({}, {title: 'x', message: 'y'}, fakeFetch);
  assert.deepEqual(r, {ok: false, skipped: true});
  assert.equal(calls.length, 0);
});

test('توبيك غلط (قصير أو فيه رموز) بيتخطى', async () => {
  calls.length = 0;
  for (const bad of ['short', 'has space here', 'x'.repeat(80), '']) {
    const r = await _internals.ntfySend({NTFY_TOPIC: bad}, {title: 'x', message: 'y'}, fakeFetch);
    assert.equal(r.skipped, true, bad);
  }
  assert.equal(calls.length, 0);
});

test('مع توبيك صالح: POST JSON على ntfy.sh بالعربي زي ما هو', async () => {
  calls.length = 0;
  const topic = 'alababk-' + 'a1b2c3d4e5f6g7h8i9j0';
  const r = await _internals.ntfySend({NTFY_TOPIC: topic}, {title: 'طلب جديد 🔔', message: 'طلب #123 من محمد', tags: ['bell']}, fakeFetch);
  assert.equal(r.ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://ntfy.sh');
  assert.equal(calls[0].opts.method, 'POST');
  const body = JSON.parse(calls[0].opts.body);
  assert.equal(body.topic, topic);
  assert.equal(body.title, 'طلب جديد 🔔');
  assert.equal(body.message, 'طلب #123 من محمد');
  assert.deepEqual(body.tags, ['bell']);
});

test('لو ntfy وقع، الإرسال بيرجع فشل من غير ما يرمي', async () => {
  const boom = async () => { throw new Error('network'); };
  const r = await _internals.ntfySend({NTFY_TOPIC: 'alababk-aaaaaaaaaaaaaaaaaaaa'}, {title: 'x', message: 'y'}, boom);
  assert.deepEqual(r, {ok: false, skipped: false});
});

test('الوركر بيبعت ntfy مع إشعارات الأدمن بس (كل طلب جديد)', () => {
  const src = readFileSync('worker/worker.js', 'utf8');
  const block = src.slice(src.indexOf('let ntfy = 0;'));
  assert.match(src, /if \(keys\.includes\(ADMIN_LIST_KEY\)\) \{/);
  assert.match(block, /internals\.ntfySend\(env, \{title: body\.title, message: body\.message/);
  // إشعارات التاجر العادية ماتروحش لموبايل إسلام
  assert.match(src, /return json\(\{sent, pushed, ntfy\}\)/);
});

test('تسجيل التاجر/مقدم الخدمة بيوصل ntfy حتى لو مفيش شات تليجرام', () => {
  const src = readFileSync('worker/worker.js', 'utf8');
  const i = src.indexOf('async function handleSignupNotify');
  const j = src.indexOf('async function', i + 10);
  const body = src.slice(i, j);
  const ntfyPos = body.indexOf('internals.ntfySend');
  const ownerPos = body.indexOf('SIGNUP_OWNER_KEY');
  assert.ok(ntfyPos > 0, 'مفيش إرسال ntfy في تسجيل التاجر');
  assert.ok(ntfyPos < ownerPos, 'الإرسال لازم يبقى قبل شرط شات التليجرام');
  assert.match(body, /toUpperCase\(\) === 'MERCHANT'/);
});

test('التوبيك مش مكتوب في الكود ولا في إعدادات الوركر', () => {
  for (const f of ['worker/worker.js', 'worker/wrangler.toml']) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /alababk-[a-z0-9]{12,}/, 'توبيك ntfy مكتوب في ' + f);
  }
  assert.match(readFileSync('worker/wrangler.toml', 'utf8'), /NTFY_TOPIC/);
});
