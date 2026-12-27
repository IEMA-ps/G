// تنويه كود المسوّق في فورم تسجيل المتجر ومقدم الخدمة: «لو مفيش مسوق، اكتب AD12» — والكود يفضل إجباري زي ما هو.
import assert from 'node:assert/strict';
import {requestForm} from './support-requests.js';
let n = 0;
const ok = (v, m) => { assert.ok(v, m); n++; };
const esc = s => String(s == null ? '' : s);

for (const kind of ['merchant', 'service']) {
  const html = requestForm(kind, {}, true, esc);
  ok(html.includes('لو مفيش مسوق، اكتب AD12'), kind + ': التنويه موجود');
  ok(html.includes('كود المسوّق (مطلوب)'), kind + ': الكود لسه إجباري');
  ok(/id="rqMarketer"[^>]*required/.test(html), kind + ': الخانة لسه required');
  // التنويه تحت الخانة بالظبط (بعد الإدخال)
  const i = html.indexOf('id="rqMarketer"');
  const j = html.indexOf('لو مفيش مسوق، اكتب AD12');
  ok(i > 0 && j > i, kind + ': التنويه بعد الخانة');
}
// المندوب ملوش علاقة بالقرار: الفورم بتاعه مفيهوش خانة كود مسوّق
const courier = requestForm('delivery', {}, true, esc);
ok(!courier.includes('لو مفيش مسوق، اكتب AD12'), 'المندوب: مفيش التنويه');
console.log('marketer-code-hint: ' + n + ' assertions ok');
