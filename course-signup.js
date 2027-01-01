// صفحة تسجيل كورس التسويق: النموذج والتحقق ورسالة الشكر.
// كل الدوال هنا نقية (مفيش DOM ولا شبكة) عشان تتختبر، والصفحة course-signup.html هي اللي بتربطها.
// مفيش أي تاريخ أو سعر أو وعد في الكوبي — البيانات بس، والباقي بيتقال في المكالمة.

export const COURSE_GOVS = ['القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'البحر الأحمر', 'البحيرة', 'الفيوم', 'الغربية', 'الإسماعيلية', 'المنوفية', 'المنيا', 'القليوبية', 'الوادي الجديد', 'السويس', 'أسوان', 'أسيوط', 'بني سويف', 'بورسعيد', 'دمياط', 'الشرقية', 'جنوب سيناء', 'كفر الشيخ', 'مطروح', 'الأقصر', 'قنا', 'شمال سيناء', 'سوهاج'];

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
// رقم موبايل مصري: بنقبل +20 و0020 و20 و01 و1، والأرقام العربي، ونرجّع الصيغة المحلية 01xxxxxxxxx.
export function cleanPhone(raw) {
  let d = String(raw == null ? '' : raw).replace(/[٠-٩]/g, c => String(AR_DIGITS.indexOf(c))).replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (d.startsWith('00')) d = d.slice(2);
  if (/^20(1[0125]\d{8})$/.test(d)) d = '0' + d.slice(2);
  else if (/^1[0125]\d{8}$/.test(d)) d = '0' + d;
  return /^01[0125]\d{8}$/.test(d) ? d : '';
}

export const cleanText = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

// التحقق الكامل. بيرجّع {ok, errors:{field:message}, value} — نفس الشكل اللي الصفحة بترسمه تحت كل خانة.
export function validate({ name = '', phone = '', gov = '', area = '', work = '' } = {}, { areas = [] } = {}) {
  const errors = {};
  const nm = cleanText(name, 80);
  const ph = cleanPhone(phone);
  const gv = cleanText(gov, 40);
  const ar = cleanText(area, 60);
  const wk = cleanText(work, 80);
  if (nm.length < 3) errors.name = 'اكتب اسمك كامل.';
  if (!ph) errors.phone = 'اكتب رقم موبايل مصري صحيح، مثال 01012345678.';
  if (!COURSE_GOVS.includes(gv)) errors.gov = 'اختار المحافظة.';
  // «منطقتك» اختيارية: لو اتاختارت لازم تكون من قايمة مناطق المحافظة نفسها.
  if (!errors.gov && ar && !areas.includes(ar)) errors.area = 'اختار منطقتك من القايمة.';
  return { ok: !Object.keys(errors).length, errors, value: { name: nm, phone: ph, gov: gv, area: errors.gov || errors.area ? '' : ar, work: wk } };
}

export function thankYouHTML() {
  return `<div class="done">
    <div class="tick">✓</div>
    <h2>وصلنا تسجيلك</h2>
    <p>هنكلمك بموعد المحاضرة.</p>
  </div>`;
}
