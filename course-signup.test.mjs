// صفحة تسجيل كورس التسويق: تحقق الأرقام المصري، والخانات المطلوبة، وإن الكوبي مفيهوش وعود.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validate, cleanPhone, thankYouHTML, COURSE_GOVS } from './course-signup.js';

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
const page = readFileSync(new URL('./course-signup.html', import.meta.url), 'utf8');
const visible = page.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]*>/g, ' ');
assert.ok(!/\d/.test(visible), 'مفيش أرقام في الكوبي الظاهر (تواريخ/أسعار)');
for (const word of ['مجانًا', 'جنيه', 'سعر', 'خصم', 'ضمان', 'هتكسب', 'هتتعلم']) {
  assert.ok(!page.includes(word), `مفيش وعد/سعر في الكوبي: ${word}`);
}
assert.ok(thankYouHTML().includes('هنكلمك بموعد المحاضرة'), 'رسالة الشكر فيها السطر المطلوب');
// الصفحة مرسومة في الـHTML نفسه: الفورم والخانات موجودين من غير أي JS
for (const id of ['csForm', 'csName', 'csPhone', 'csGov', 'csWork', 'csSend']) {
  assert.ok(page.includes(`id="${id}"`), `الخانة ${id} ثابتة في الـHTML`);
}
assert.ok(page.includes('<style>'), 'الستايل مضمّن في الصفحة');
assert.ok(page.includes('.hero h1'), 'الستايل نفسه موجود جوه الصفحة');
assert.ok(!/innerHTML\s*=\s*formHTML|page\.innerHTML\s*=\s*formHTML/.test(page), 'الفورم مش متولّد بالـJS');
assert.ok(page.includes('thankYouHTML'), 'رسالة الشكر هي الحاجة الوحيدة اللي بتتبدل بالـJS');
for (const g of ['القاهرة', 'الجيزة', 'أسوان']) assert.ok(page.includes(`<option value="${g}">`), `محافظة ${g}`);

assert.ok(COURSE_GOVS.includes('الجيزة') && COURSE_GOVS.length === 27, 'قايمة المحافظات كاملة');

// «منطقتك»: اختيارية، ولو اتاختارت لازم تكون من قايمة المحافظة
const AREAS_GIZA = ['الدقي', 'العجوزة', 'الهرم'];
let va = validate({ name: 'محمد أحمد', phone: '01012345678', gov: 'الجيزة' }, { areas: AREAS_GIZA });
assert.equal(va.ok, true, 'من غير منطقة التسجيل بيكمل');
assert.equal(va.value.area, '');

va = validate({ name: 'محمد أحمد', phone: '01012345678', gov: 'الجيزة', area: 'الدقي' }, { areas: AREAS_GIZA });
assert.equal(va.ok, true);
assert.equal(va.value.area, 'الدقي');

va = validate({ name: 'محمد أحمد', phone: '01012345678', gov: 'الجيزة', area: 'منطقة مش موجودة' }, { areas: AREAS_GIZA });
assert.equal(va.ok, false);
assert.ok(va.errors.area, 'المنطقة لازم تكون من القايمة');
assert.equal(va.value.area, '', 'المدخل الغلط مايتحفظش');

va = validate({ name: 'محمد أحمد', phone: '01012345678', gov: 'مكان مش موجود', area: 'الدقي' }, { areas: AREAS_GIZA });
assert.equal(va.ok, false);
assert.ok(va.errors.gov, 'المحافظة الغلط بتوقف التسجيل');
assert.equal(va.value.area, '');

assert.ok(page.includes('id="csArea"'), 'خانة المنطقة موجودة في الـHTML');
assert.ok(page.includes("label for=\"csArea\">منطقتك"), 'عنوان الخانة «منطقتك»');
assert.ok(!/id="csArea"[^>]*type="text"/.test(page), 'المنطقة اختيار من قايمة مش نص حر');
assert.ok(page.includes('findAreas'), 'المنطقة بتتملي من نفس قايمة مناطق الموقع');

console.log('course-signup: كل الاختبارات نجحت');
