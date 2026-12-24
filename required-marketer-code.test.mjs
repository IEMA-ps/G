// كود المسوّق إجباري في تسجيل التاجر ومقدم الخدمة، وكود الإدارة AD12 بيعدّي من غير نسبة.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {requestForm} from './support-requests.js';
import {isAdminMarketerCode} from './member-roles.js';
import {ADMIN_MARKETER_CODE, isAdminMarketerCode as isAdmin2} from './marketer-role.js';

const esc = s => String(s == null ? '' : s);
const form = kind => requestForm(kind, {}, true, esc, '<div id="loc"></div>', '');

test('كود الإدارة AD12 مقبول بأي شكل كتابة', () => {
  assert.equal(ADMIN_MARKETER_CODE, 'AD12');
  for (const v of ['AD12', 'ad12', ' AD12 ', 'Ad12']) assert.equal(isAdmin2(v), true, v);
  for (const v of ['AD123', 'AD1', '', null, 'MK-AD12']) assert.equal(isAdmin2(v), false, String(v));
  assert.equal(isAdminMarketerCode('ad12'), true);
});

test('خانة كود المسوّق إجبارية للتاجر ومقدم الخدمة', () => {
  for (const kind of ['merchant', 'service']) {
    const html = form(kind);
    assert.ok(html.includes('name="marketerCode" required'), kind + ' لازم required');
    assert.ok(html.includes('كود المسوّق (مطلوب)'), kind + ' لازم ليبل مطلوب');
    assert.ok(html.includes('AD12'), kind + ' لازم يذكر كود الإدارة');
    assert.equal(html.includes('كود المسوّق (اختياري)'), false);
  }
});

test('المندوب لسه اختياري، والمسوّق ملوش خانة', () => {
  const d = form('delivery');
  assert.ok(d.includes('name="marketerCode"'));
  assert.equal(d.includes('name="marketerCode" required'), false);
  assert.equal(d.includes('كود المسوّق (اختياري)'), true);
  assert.equal(form('marketer').includes('name="marketerCode"'), false);
});

test('نسخة الكاش وapp مش أقل من اللي الجولة دي وصلت له', async () => {
  const {readFileSync} = await import('node:fs');
  const sw = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
  const idx = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const v = Number((sw.match(/alababak-services-v(\d+)/) || [])[1] || 0);
  const a = Number((idx.match(/app\.js\?v=app-(\d+)/) || [])[1] || 0);
  assert.ok(v >= 416, 'كاش الـSW لازم يكون v416 أو أحدث');
  assert.ok(a >= 7, 'نسخة app.js لازم تكون app-7 أو أحدث');
});
