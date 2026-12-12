// تصميمات المصممين على «فكرة» — المرحلة 1: المصمم يرفع، الأدمن يوافق ويحدد السعر، والتوريد للمطبعة يدوي.
// منطق صافي من غير شبكة ولا شاشات: التحقق من البيانات، وشروط الظهور للبيع، وتحويل التصميم لمنتج في فكرة.
export const DESIGN_STATUS = {PENDING: 'PENDING', APPROVED: 'APPROVED', REJECTED: 'REJECTED'};
// العربون: بيدخله الأدمن لكل تصميم وقت الاعتماد (الافتراضي نص السعر)، والطلب ما يبدأش تنفيذ قبل تحصيله.
// التحصيل بره الموقع والأدمن بيسجله.
export const DEPOSIT_STATUS = {NONE: 'NONE', PENDING: 'PENDING', PAID: 'PAID'};
export const PRODUCT_TYPE = 'tshirt';
export const LIMITS = {title: 60, designerName: 60, imageChars: 19800, note: 160, sizePrice: 100000};
// نسخة الطباعة: أقصى بُعد ٢٤٠٠ بكسل وجودة ٠٫٩، وفي نفس مستند التصميم كحقل تاني.
// حد Firestore للمستند ١ ميجا (١٬٠٤٨٬٥٧٦ بايت) والحقل الواحد ١٬٠٤٨٬٤٨٧ بايت، والصورة base64 بتكبر ٣٣٪ عن الـJPEG،
// فسقف الـdata URL هنا ٦٠٠ ألف حرف: بيسيب مكان للمعاينة (~٢٠ ألف) وباقي الحقول، ويفضل بعيد عن الحد.
export const PRINT = {maxSide: 2400, quality: 0.9, maxChars: 600000, minSide: 1000};
// ترتيب المحاولات: ننزّل الجودة الأول وبعدها البُعد، لحد ما ندخل تحت السقف.
export const PRINT_SIDES = [2400, 2000, 1600, 1200, 1000];
export const PRINT_QUALITIES = [0.9, 0.8, 0.7, 0.6, 0.5];
export function printLadder(){
  const out = [];
  PRINT_SIDES.forEach(side => PRINT_QUALITIES.forEach(quality => out.push({side, quality})));
  return out;
}
// نسخة الطباعة لازم تكون JPEG data URL تحت السقف — أي حاجة تانية بتترمي.
export const isPrintData = u => typeof u === 'string' && u.length > 0 && u.length <= PRINT.maxChars
  && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u);
// «منخفضة الدقة» = مش ٢٤٠٠/٠٫٩ اللي اتطلبت، أو مفيش نسخة طباعة أصلًا.
export const printIsLowRes = meta => !meta || Number(meta.side || 0) < PRINT.maxSide || Number(meta.quality || 0) < PRINT.quality;
// المقاسات المتاحة للتيشيرت — ترتيب ثابت، والأدمن بيختار منها ويحدد سعر لكل مقاس.
export const SIZE_KEYS = ['S', 'M', 'L', 'XL', '2XL', '3XL'];
export const SIZE_LABEL = {S: 'S', M: 'M', L: 'L', XL: 'XL', '2XL': '2XL', '3XL': '3XL'};
// 19800 مش 20000 بالظبط: /store-data بيرمي صورة المنتج لو أطول من 20000 حرف، فبنسبقها.
// التصميم بيتطبع بعد الطلب، فمفيش مخزون حقيقي؛ الرقم ده بس عشان الطلب يعدي شرط «متاح» في التطبيق.
export const MADE_TO_ORDER_STOCK = 100;

const clean = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);

export function validateDesign(input) {
  const title = clean(input && input.title, LIMITS.title);
  const designerName = clean(input && input.designerName, LIMITS.designerName);
  const imageUrl = String((input && input.imageUrl) || '');
  if (title.length < 2) return {ok: false, error: 'اكتب اسم التصميم'};
  if (designerName.length < 2) return {ok: false, error: 'اكتب اسمك كمصمم'};
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(imageUrl)) return {ok: false, error: 'ارفع صورة التصميم (JPG أو PNG)'};
  if (imageUrl.length > LIMITS.imageChars) return {ok: false, error: 'الصورة كبيرة — جرّب صورة أصغر'};
  const data = {title, designerName, imageUrl, productType: PRODUCT_TYPE};
  // نسخة الطباعة اختيارية: لو مش موجودة أو مش صالحة، التصميم بيتحفظ عادي وبيتعلم إنها منخفضة الدقة.
  const printImageUrl = String((input && input.printImageUrl) || '');
  if (isPrintData(printImageUrl)) {
    const side = Math.round(Number(input.printSide) || 0);
    const quality = Number(input.printQuality) || 0;
    data.printImageUrl = printImageUrl;
    data.printSide = side > 0 ? side : 0;
    data.printQuality = quality > 0 ? quality : 0;
    data.printLowRes = !!input.printLowRes || printIsLowRes({side, quality});
  } else {
    data.printLowRes = true;
  }
  return {ok: true, data};
}

// السعر ملك الأدمن: مفيش سعر افتراضي، ومفيش تصميم يظهر للبيع قبل ما السعر يتحدد.
export const hasPrice = d => { const n = Number(d && d.price); return Number.isFinite(n) && n > 0; };
export const hasDeposit = d => { const n = Number(d && d.deposit); return Number.isFinite(n) && n > 0; };
// التصميم ما ينزلش للبيع غير بسعر وعربون ومقاسات كلهم محددين من الأدمن.
export const canPublish = d => !!d && d.status === DESIGN_STATUS.APPROVED && hasPrice(d) && hasDeposit(d) && hasSizes(d);

// المقاسات: خريطة {المقاس: السعر}. مفيش مقاس من غير سعر، ومفيش سعر مش موجب.
export const hasSizes = d => sizeList(d).length > 0;
export const sizePriceOf = (d, size) => {
  const n = Number(d && d.sizes && size ? d.sizes[size] : 0);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};
export const sizeList = d => SIZE_KEYS.filter(k => sizePriceOf(d, k) > 0);

// شاشة الأدمن بتبعت {S:true/false} أو {S:'450'}؛ اللي بيتعلم من غير سعر بياخد السعر الأساسي.
export function normalizeSizes(input, fallbackPrice) {
  const src = input && typeof input === 'object' ? input : {};
  const base = Number(String(fallbackPrice == null ? '' : fallbackPrice).replace(/[^\d.]/g, ''));
  const out = {};
  for (const k of SIZE_KEYS) {
    const raw = src[k];
    if (raw === true || raw === false || raw == null || raw === '') {
      if (raw !== true) continue;
      if (!(Number.isFinite(base) && base > 0)) return {ok: false, error: 'حدد السعر الأول عشان المقاسات تاخده'};
      out[k] = Math.round(base * 100) / 100;
      continue;
    }
    const n = Number(String(raw).replace(/[^\d.]/g, ''));
    if (!Number.isFinite(n) || n <= 0) continue;
    if (n > LIMITS.sizePrice) return {ok: false, error: 'سعر المقاس كبير أوي'};
    out[k] = Math.round(n * 100) / 100;
  }
  if (!Object.keys(out).length) return {ok: false, error: 'اختار مقاس واحد على الأقل'};
  return {ok: true, sizes: out};
}
export const sizesText = d => sizeList(d).join(' · ');

// الاقتراح الافتراضي للعربون = نص السعر (الأدمن يقدر يغيّره لأي مبلغ أكبر من صفر).
export const DEPOSIT_SUGGEST_PERCENT = 50;
export function suggestDeposit(price) {
  const n = Number(price);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(n * DEPOSIT_SUGGEST_PERCENT / 100);
}

export function validateDeposit(v) {
  const n = Number(String(v == null ? '' : v).replace(/[^\d.]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return {ok: false, error: 'اكتب عربون أكبر من صفر'};
  if (n > 100000) return {ok: false, error: 'العربون كبير أوي'};
  return {ok: true, deposit: Math.round(n * 100) / 100};
}

// العربون المستحق على الطلب = عربون كل تصميم × الكمية.
export function depositDueOf(lines) {
  return Math.round((lines || []).reduce((a, l) => {
    const dep = Number(l && l.product && l.product.deposit) || 0;
    const qty = Number(l && l.quantity) || 0;
    return a + (dep > 0 ? dep * qty : 0);
  }, 0) * 100) / 100;
}


// طرق دفع العربون نص من إعدادات الأدمن (مش مثبتة في الكود).
export const depositMethods = settings => {
  const t = String((settings && settings.depositPayMethods) || '').trim();
  return t || 'التحصيل على رقم الدعم 01067666047';
};

export function validatePrice(v) {
  const n = Number(String(v == null ? '' : v).replace(/[^\d.]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return {ok: false, error: 'اكتب سعر أكبر من صفر'};
  if (n > 100000) return {ok: false, error: 'السعر كبير أوي'};
  return {ok: true, price: Math.round(n * 100) / 100};
}

// نصيب المصمم: مكان يتسجل فيه الكلام بس — مفيش نسبة ولا رقم محسوب دلوقتي.
export const shareNote = v => clean(v, LIMITS.note);

export const statusLabel = s => s === DESIGN_STATUS.APPROVED ? 'معتمد' : s === DESIGN_STATUS.REJECTED ? 'مرفوض' : 'مستني المراجعة';

// التصميم المعتمد بيتحول لمنتج في متجر «فكرة» بنفس الاسم والصورة والسعر اللي حددهم الأدمن.
export function productFromDesign(d, {merchantId, categoryId = null, stock = MADE_TO_ORDER_STOCK} = {}) {
  if (!canPublish(d)) return null;
  if (!merchantId) return null;
  const id = 'design_' + String(d.id || '').replace(/[^A-Za-z0-9_-]/g, '');
  if (id === 'design_') return null;
  const p = {
    id, merchantId, title: clean(d.title, LIMITS.title), description: 'تصميم ' + clean(d.designerName, LIMITS.designerName),
    price: Number(d.price), deposit: Number(d.deposit) || 0, stock: Number(stock) || MADE_TO_ORDER_STOCK, isActive: true, isNew: true, isPopular: false,
    rating: 0, imageUrl: String(d.imageUrl || ''), designId: String(d.id || ''), designerName: clean(d.designerName, LIMITS.designerName),
    sizes: Object.fromEntries(sizeList(d).map(k => [k, sizePriceOf(d, k)])),
    discountPercent: 0, oldPrice: null,
  };
  if (categoryId) p.categoryId = categoryId;
  return p;
}
