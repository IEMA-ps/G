// صفحة تسجيل كورس التسويق: تحقق الأرقام المصري، والخانات المطلوبة، وإن الكوبي مفيهوش وعود.
import assert from 'node:assert/strict';
import { validate, cleanPhone, formHTML, thankYouHTML, COURSE_GOVS } from './course-signup.js';

// أرقام مقبولة بكل الصيغ اللي المستخدم بيكتبها
for (const raw of ['01012345678', '0101 234 5678', '+201012345678', '00201012345678', '201012345678', '1012345678', '٠١٠١٢٣٤٥٦٧٨']) {
  assert.equal(cleanPhone(raw), '01012345678', `الصيغة ${raw}`);
}
// أرقام مرفوضة
for (const raw of ['', '123', '02012345678', '0101234567', '010123456789', 'abc']) {
  assert.equal(cleanPhone(raw), '', `المفروض يترفض: ${raw}`);
}

let v = validate({ name: 'محمد أحمد', phone: '01012345678', gov: 'الجيزة' });
assert.equal(v.ok, true);
assert.equal(v.value.phone, '01012345678');
assert.equal(v.value.work, '');

v = validate({ name: 'م', phone: '01012345678', gov: 'الجيزة' });
assert.equal(v.ok, false);
assert.ok(v.errors.name, 'الاسم القصير بيترفض');

v = validate({ name: 'محمد أحمد', phone: '01012345678', gov: 'مكان مش موجود' });
assert.equal(v.ok, false);
assert.ok(v.errors.gov, 'المحافظة لازم تكون من القايمة');

v = validate({});
assert.equal(v.ok, false);
assert.deepEqual(Object.keys(v.errors).sort(), ['gov', 'name', 'phone']);

// خانة «بتشتغل إيه» اختيارية وبتتقصّ عند 80 حرف
v = validate({ name: 'محمد أحمد', phone: '01012345678', gov: 'القاهرة', work: 'x'.repeat(200) });
assert.equal(v.ok, true);
assert.equal(v.value.work.length, 80);

// الكوبي: مفيش أي رقم أو تاريخ أو سعر أو وعد مكتوب
const page = formHTML() + thankYouHTML();
const visible = page.replace(/<[^>]*>/g, ' ');
assert.ok(!/\d/.test(visible), 'مفيش أرقام في الكوبي الظاهر (تواريخ/أسعار)');
for (const word of ['مجانًا', 'جنيه', 'سعر', 'خصم', 'ضمان', 'هتكسب', 'هتتعلم']) {
  assert.ok(!page.includes(word), `مفيش وعد/سعر في الكوبي: ${word}`);
}
assert.ok(page.includes('هنكلمك بموعد المحاضرة'), 'رسالة الشكر فيها السطر المطلوب');
assert.ok(COURSE_GOVS.includes('الجيزة') && COURSE_GOVS.length === 27, 'قايمة المحافظات كاملة');

console.log('course-signup: كل الاختبارات نجحت');
