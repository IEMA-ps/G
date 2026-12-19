// رقم الموبايل إجباري: التحقق من الرقم المصري، خطوة إلزامية بعد الدخول بجوجل،
// وتنبيه هادي للحسابات القديمة اللي من غير رقم (من غير أي حظر).

// موبايل مصري: ١١ رقم ويبدأ بـ010 أو 011 أو 012 أو 015.
export const EG_MOBILE_RE = /^01[0125]\d{8}$/;
export const PHONE_ERROR = 'اكتب رقم موبايل مصري صح: ١١ رقم يبدأ بـ 010 أو 011 أو 012 أو 015. مثال: 01012345678';

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

// بيحوّل الأرقام العربي/الفارسي لإنجليزي.
export function latinDigits(v) {
  return String(v ?? '')
    .replace(/[٠-٩]/g, d => String(AR_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
}

// بيرجّع الرقم بصيغة 01xxxxxxxxx، أو '' لو مش رقم مصري صحيح.
export function normalizeEgPhone(raw) {
  let d = latinDigits(raw).replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('20')) d = d.slice(2);
  if (/^1[0125]\d{8}$/.test(d)) return '0' + d;
  if (EG_MOBILE_RE.test(d)) return d;
  return '';
}

// رسالة الخطأ الجاهزة ('' معناها الرقم سليم).
export function phoneError(raw) {
  const v = String(raw ?? '').trim();
  if (!v) return 'رقم الموبايل مطلوب. ' + PHONE_ERROR;
  return normalizeEgPhone(v) ? '' : PHONE_ERROR;
}

// هل الحساب محتاج رقم؟ (فاضي أو مش صالح)
export function needsPhone(profile) {
  return !normalizeEgPhone(profile && profile.phone);
}

// حسابات الاختبار ما تتقفلش: ليها زرار «بعدين».
export function isTestAccount(email) {
  return /@3alababk-test\.com$/i.test(String(email || ''));
}

// خطوة إدخال الرقم (بتتحط في مودال).
export function phoneStepHTML({esc = (x => String(x ?? '')), value = '', allowSkip = false, error = ''} = {}) {
  return `<div class="modal-head"><h3><i class="fa-solid fa-mobile"></i> رقم موبايلك</h3></div>
    <p style="font-size:13px;line-height:1.9;margin:0 0 10px">محتاجين رقم موبايلك عشان نقدر نتواصل معاك في طلباتك. الرقم بيظهر للإدارة بس.</p>
    <div class="field"><label for="pgPhone">رقم الموبايل</label>
      <input id="pgPhone" type="tel" inputmode="numeric" dir="ltr" maxlength="14" autocomplete="tel" value="${esc(value)}" placeholder="01xxxxxxxxx" style="text-align:right">
    </div>
    <p id="pgErr" class="password-error${error ? '' : ' hidden'}" role="alert">${esc(error)}</p>
    <button class="btn btn-primary" id="pgSave" type="button" onclick="PhoneGateUI.save()">احفظ الرقم وكمّل</button>
    ${allowSkip ? '<button class="btn btn-ghost" type="button" style="margin-top:8px" onclick="PhoneGateUI.later()">بعدين</button>' : ''}`;
}

// تنبيه هادي للحساب القديم اللي من غير رقم — مش بلوك.
export function phoneNoticeHTML({esc = (x => String(x ?? ''))} = {}) {
  return `<div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-mobile"></i>
    <b style="display:block;margin-bottom:4px">رقم موبايلك ناقص</b>
    <span style="font-size:12.5px;line-height:1.9">من غير رقم موبايلنا مش هنقدر نتواصل معاك في طلباتك. ضيفه في ثانية.</span>
    <button class="btn btn-primary btn-sm" style="width:auto;margin-top:10px" onclick="PhoneGateUI.open()">ضيف رقمي</button>
  </div>`;
}

// سطر مختصر لصفحة المسوقين في الأدمن: مين لسه من غير رقم.
export function missingPhoneNote(names = []) {
  const list = (Array.isArray(names) ? names : []).filter(Boolean);
  if (!list.length) return '';
  return `<div class="hint-box" style="margin-bottom:12px"><i class="fa-solid fa-circle-info"></i> ${list.length} مسوق من غير رقم موبايل محفوظ في حسابه (${list.join('، ')}) — مش هيقدر ياخد رسالة واتساب لحد ما يضيفه.</div>`;
}
