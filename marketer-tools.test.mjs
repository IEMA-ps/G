import test from 'node:test';
import assert from 'node:assert/strict';
import { createMarketerTools } from './marketer-tools.js';
globalThis.window = { qrcode: undefined };

test('marketer has a separate demo-page message and leaves the existing templates intact', () => {
  const state = () => ({
    profile: { referralCode: 'MK-1234' },
    user: { uid: 'test-user' },
    settings: {},
  });
  const tools = createMarketerTools({ state, ui: { toast() {}, openModal() {} }, escape: value => String(value), callBackend: async () => ({}) });
  const html = tools.render();
  assert.match(html, /لو المحل طلب يشوف الشكل/);
  assert.match(html, /أكيد، دي صفحة تجريبية تشوف منها شكل صفحتك:/);
  assert.match(html, /3alababk\.com\/try/);
  assert.match(html, /ولو عايز، ابعتلي اسم المحل وصور منتجاتك وأنا أجهزلك الصفحة\./);
  assert.match(html, /أول تواصل/);
  assert.match(html, /متابعة بعد التعارف/);
  assert.match(html, /بعد إرسال التسجيل/);
  assert.match(html, /copyTemplate\(3\)/);
  assert.match(html, /sendTemplate\(3\)/);
  assert.doesNotMatch(html, /أسواق فريش/);
});

test('أدوات المسوق: زرار «شاهد الشرح» في أول الصفحة بيفتح مشغل فيديو من ملفات الموقع نفسه', () => {
  const state = () => ({ profile: { referralCode: 'MK-1234' }, user: { uid: 'test-user' }, settings: {} });
  let modal = '';
  const tools = createMarketerTools({ state, ui: { toast() {}, openModal(html) { modal = html; } }, escape: value => String(value), callBackend: async () => ({}) });
  const html = tools.render();
  assert.match(html, /شاهد الشرح/);
  assert.match(html, /marketer-guide-poster\.jpg/);
  assert.match(html, /MarketerTools\.openGuide\(\)/);
  assert.ok(html.indexOf('شاهد الشرح') < html.indexOf('شارك رابط التسجيل'), 'زرار الفيديو لازم ييجي قبل كارت رابط التسجيل');
  tools.openGuide();
  assert.match(modal, /src="\/marketer-guide\.mp4"/);
  assert.match(modal, /poster="\/marketer-guide-poster\.jpg"/);
  assert.match(modal, /controls/);
  assert.match(modal, /playsinline/);
  assert.doesNotMatch(modal, /youtube|youtu\.be/i);
});
