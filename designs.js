// تصميمات المصممين على «فكرة» — المرحلة 1: المصمم يرفع، الأدمن يوافق ويحدد السعر، والتوريد للمطبعة يدوي.
// منطق صافي من غير شبكة ولا شاشات: التحقق من البيانات، وشروط الظهور للبيع، وتحويل التصميم لمنتج في فكرة.
export const DESIGN_STATUS = {PENDING: 'PENDING', APPROVED: 'APPROVED', REJECTED: 'REJECTED'};
// العربون: بيدخله الأدمن لكل تصميم وقت الاعتماد (الافتراضي نص السعر)، والطلب ما يبدأش تنفيذ قبل تحصيله.
// التحصيل بره الموقع والأدمن بيسجله.
export const DEPOSIT_STATUS = {NONE: 'NONE', PENDING: 'PENDING', PAID: 'PAID'};
export const PRODUCT_TYPE = 'tshirt';
export const LIMITS = {title: 60, designerName: 60, imageChars: 19800, note: 160};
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
  return {ok: true, data: {title, designerName, imageUrl, productType: PRODUCT_TYPE}};
}

// السعر ملك الأدمن: مفيش سعر افتراضي، ومفيش تصميم يظهر للبيع قبل ما السعر يتحدد.
export const hasPrice = d => { const n = Number(d && d.price); return Number.isFinite(n) && n > 0; };
export const hasDeposit = d => { const n = Number(d && d.deposit); return Number.isFinite(n) && n > 0; };
// التصميم ما ينزلش للبيع غير بسعر وعربون الاتنين محددين من الأدمن.
export const canPublish = d => !!d && d.status === DESIGN_STATUS.APPROVED && hasPrice(d) && hasDeposit(d);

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

export const depositState = o => {
  const s = String((o && o.depositStatus) || '');
  return s === DEPOSIT_STATUS.PAID ? DEPOSIT_STATUS.PAID : (s === DEPOSIT_STATUS.PENDING ? DEPOSIT_STATUS.PENDING : DEPOSIT_STATUS.NONE);
};

// طرق دفع العربون نص من إعدادات الأدمن (مش مثبتة في الكود).
export const depositMethods = settings => {
  const t = String((settings && settings.depositPayMethods) || '').trim();
  return t || 'الإدارة هتكلّمك على رقمك وتقولك طرق دفع العربون.';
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
    discountPercent: 0, oldPrice: null,
  };
  if (categoryId) p.categoryId = categoryId;
  return p;
}

// طلب فيه تصميم: بنطلع منه اسم المصمم والتصميم عشان الأدمن يورّد للمطبعة يدوي.
export function orderDesignLines(items, productsById) {
  return (items || []).map(it => {
    const p = (productsById || {})[it && it.productId] || null;
    return p && p.designId ? {designId: p.designId, designerName: p.designerName || '', title: p.title || it.productTitle || ''} : null;
  }).filter(Boolean);
}
