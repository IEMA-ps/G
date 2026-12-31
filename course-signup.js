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
export function validate({ name = '', phone = '', gov = '', work = '' } = {}) {
  const errors = {};
  const nm = cleanText(name, 80);
  const ph = cleanPhone(phone);
  const gv = cleanText(gov, 40);
  const wk = cleanText(work, 80);
  if (nm.length < 3) errors.name = 'اكتب اسمك كامل.';
  if (!ph) errors.phone = 'اكتب رقم موبايل مصري صحيح، مثال 01012345678.';
  if (!COURSE_GOVS.includes(gv)) errors.gov = 'اختار المحافظة.';
  return { ok: !Object.keys(errors).length, errors, value: { name: nm, phone: ph, gov: gv, work: wk } };
}

export const CSS = `
:root{--brand:#C9401D;--ink:#1d1d1f;--soft:#6b6b70;--line:#e8e4df;--bg:#faf7f4}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:'Cairo',system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.8}
header{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--line);background:#fff}
header img{height:30px;width:auto}
header b{font-size:15px}
main{max-width:560px;margin:0 auto;padding:18px 16px 40px}
.hero{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px}
.hero h1{margin:0 0 6px;font-size:22px;line-height:1.5}
.hero p{margin:0;color:var(--soft);font-size:14px}
form{margin-top:14px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px}
.field{margin-bottom:14px}
.field label{display:block;font-size:13.5px;font-weight:700;margin-bottom:6px}
.field input,.field select{width:100%;padding:12px;border:1px solid var(--line);border-radius:10px;font:inherit;font-size:15px;background:#fff;color:var(--ink)}
.field input:focus,.field select:focus{outline:2px solid var(--brand);outline-offset:1px}
.err{color:#b3261e;font-size:12.5px;margin-top:6px;min-height:0}
button.submit{width:100%;padding:14px;border:0;border-radius:12px;background:var(--brand);color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer}
button.submit:disabled{opacity:.6;cursor:default}
.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.done{background:#fff;border:1px solid var(--line);border-radius:16px;padding:24px 18px;text-align:center}
.done .tick{width:56px;height:56px;border-radius:50%;background:#eaf6ef;color:#1f7a44;display:flex;align-items:center;justify-content:center;font-size:26px;margin:0 auto 12px}
.done h2{margin:0 0 8px;font-size:19px}
.done p{margin:0;color:var(--soft);font-size:14px}
footer{text-align:center;color:var(--soft);font-size:12px;padding:0 16px 24px}
`;

export function formHTML() {
  return `<div class="hero">
    <h1>كورس التسويق من على بابك</h1>
    <p>سجّل اسمك ورقمك، وهنكلمك بموعد المحاضرة.</p>
  </div>
  <form id="csForm" novalidate>
    <div class="field">
      <label for="csName">الاسم</label>
      <input id="csName" name="name" autocomplete="name" maxlength="80" placeholder="اسمك">
      <div class="err" id="csNameErr"></div>
    </div>
    <div class="field">
      <label for="csPhone">رقم الموبايل</label>
      <input id="csPhone" name="phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" maxlength="20" placeholder="01xxxxxxxxx">
      <div class="err" id="csPhoneErr"></div>
    </div>
    <div class="field">
      <label for="csGov">المنطقة / المحافظة</label>
      <select id="csGov" name="gov">
        <option value="">اختار المحافظة</option>
        ${COURSE_GOVS.map(g => `<option value="${g}">${g}</option>`).join('')}
      </select>
      <div class="err" id="csGovErr"></div>
    </div>
    <div class="field">
      <label for="csWork">بتشتغل إيه دلوقتي؟ <span style="font-weight:400;color:var(--soft)">(اختياري)</span></label>
      <input id="csWork" name="work" maxlength="80" placeholder="مثال: طالب، موظف، فاضي">
    </div>
    <div class="hp" aria-hidden="true"><label for="csHp">سيب الخانة دي فاضية</label><input id="csHp" name="hp" tabindex="-1" autocomplete="off"></div>
    <button class="submit" id="csSend" type="submit">سجّل</button>
    <div class="err" id="csFormErr" style="text-align:center"></div>
  </form>`;
}

export function thankYouHTML() {
  return `<div class="done">
    <div class="tick">✓</div>
    <h2>وصلنا تسجيلك</h2>
    <p>هنكلمك بموعد المحاضرة.</p>
  </div>`;
}
