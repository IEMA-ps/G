// تصميمات المصممين على «فكرة» — المرحلة 1: المصمم يرفع، الأدمن يوافق ويحدد السعر، والتوريد للمطبعة يدوي.
// منطق صافي من غير شبكة ولا شاشات: التحقق من البيانات، وشروط الظهور للبيع، وتحويل التصميم لمنتج في فكرة.
export const DESIGN_STATUS = {PENDING: 'PENDING', APPROVED: 'APPROVED', REJECTED: 'REJECTED'};
// العربون: بيدخله الأدمن لكل تصميم وقت الاعتماد (الافتراضي نص السعر)، والطلب ما يبدأش تنفيذ قبل تحصيله.
// التحصيل بره الموقع والأدمن بيسجله.
export const DEPOSIT_STATUS = {NONE: 'NONE', PENDING: 'PENDING', PAID: 'PAID'};
export const PRODUCT_TYPE = 'tshirt';
export const LIMITS = {title: 60, designerName: 60, imageChars: 19800, note: 160, sizePrice: 100000};
// المقاسات المتاحة للتيشيرت والهودي — ترتيب ثابت، والأدمن بيختار منها ويحدد سعر لكل مقاس.
// المطبعة (برنتلت) بتوصل لـ2XL بس، فمفيش 3XL في القايمة.
export const SIZE_KEYS = ['S', 'M', 'L', 'XL', '2XL'];
export const SIZE_LABEL = {S: 'S', M: 'M', L: 'L', XL: 'XL', '2XL': '2XL'};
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

// الهودي أغلى من التيشيرت عند المطبعة (495 + طباعة، مقابل 255 + طباعة)، فسعره وعربونه بيتحددوا لوحدهم.
// القيم دي مبنية على كتالوج برنتلت: 495 للمنتج + 75 طباعة 40×50 = 570 تكلفة، فـ750 بتسيب هامش معقول.
export const HOODIE_DEFAULT_PRICE = 700;
export const HOODIE_DEFAULT_DEPOSIT = 420;
// تكلفة المطبعة لكل قطعة (كتالوج برنتلت): تيشيرت 255 + طباعة 75 = 330، هودي 495 + طباعة 75 = 570.
// الـ«أساسي» = التكلفة + ربح المنصة. الهودي: 570 + 30 = 600، + حصة المصمم 100 = 700 للعميل.
export const PRINTER_COST = {tshirt: 330, hoodie: 570};
export const DEFAULT_PLATFORM_PROFIT = 30;
export const DEFAULT_DESIGNER_SHARE = 100;
export const costOf = garment => { const c = PRINTER_COST[garment]; return Number.isFinite(c) ? c : PRINTER_COST.tshirt; };
// ربح المنصة على القطعة = سعر العميل − تكلفة المطبعة − حصة المصمم. رقم للأدمن بس، مش بيوصل للعميل.
export function profitOf(d, garment = 'tshirt', share = 0) {
  const price = priceFor(d, garment);
  const sh = Number(share) || 0;
  return Math.round((price - costOf(garment) - sh) * 100) / 100;
}
export const HOODIE_DEPOSIT_PERCENT = 60;
export const hoodiePriceOf = d => {
  const n = Number(d && d.hoodiePrice);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};
export const hoodieDepositOf = d => {
  const n = Number(d && d.hoodieDeposit);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};
// سعر الهودي وعربونه: لو التصميم مالوش قيمة محفوظة، بناخد الافتراضي الثابت (750 / 450).
// كده الهودي ما بياخدش سعر التيشيرت أبدًا، ومن غير ما نكتب حقول جديدة على التصميم.
export const priceFor = (d, garment) => {
  if (garment === 'hoodie') {
    const hp = hoodiePriceOf(d);
    if (hp > 0) return hp;
    return HOODIE_DEFAULT_PRICE;
  }
  const n = Number(d && d.price);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};
export const depositFor = (d, garment) => {
  if (garment === 'hoodie') {
    const hd = hoodieDepositOf(d);
    if (hd > 0) return hd;
    return HOODIE_DEFAULT_DEPOSIT;
  }
  const n = Number(d && d.deposit);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};
export function suggestHoodieDeposit(price) {
  const n = Number(price);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(n * HOODIE_DEPOSIT_PERCENT / 100);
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

// أنواع القطع اللي التصميم بيتطبع عليها — كل نوع قسم لوحده في «فكرة».
export const GARMENT_TYPES = [
  {key: 'tshirt', label: 'تيشيرت', emoji: '👕', categoryId: 'cat_designs_tshirt', categoryName: 'تيشيرتات', order: 100},
  {key: 'hoodie', label: 'هودي', emoji: '🧥', categoryId: 'cat_designs_hoodie', categoryName: 'هودي', order: 101},
];
export const garmentType = key => GARMENT_TYPES.find(t => t.key === key) || GARMENT_TYPES[0];

// ألوان القطعة: التصميم هو اللي بيتطبع، واللون بيتغيّر في القطعة نفسها.
// الألوان بقت بتتحدد من الأدمن لكل تصميم (زي المقاسات) — مفيش لون افتراضي في الكود،
// لأن اللي متاح فعلًا بيتأكد من المطبعة الأول. لو مفيش ألوان محددة، اختيار اللون مايظهرش للعميل.
export const COLOR_LIMITS = {max: 8, label: 24};
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const HEX_ANY = /#[0-9a-fA-F]{6}/;
// المدخل ممكن يكون ليستة {label,hex} (زي اللي على المنتج) أو نص «أبيض، أسود #131313».
// كود اللون اختياري، وبيتقري من أي مكان في الكلمة (عشان العربي بيتعرض من اليمين).
export function normalizeColors(input) {
  const list = Array.isArray(input) ? input : String(input == null ? '' : input).split(/[،,\n]/);
  const out = [], seen = new Set();
  for (const raw of list) {
    let label = '', hex = '';
    if (raw && typeof raw === 'object') { label = clean(raw.label, COLOR_LIMITS.label); hex = String(raw.hex == null ? '' : raw.hex).trim(); if (hex && !HEX_RE.test(hex)) return {ok: false, error: 'كود اللون لازم يكون زي #1E3FE4'}; }
    else {
      const str = String(raw == null ? '' : raw);
      const found = str.match(HEX_ANY);
      if (found) hex = found[0];
      else if (str.includes('#')) return {ok: false, error: 'كود اللون لازم يكون زي #1E3FE4'};
      label = clean(str.replace(HEX_ANY, ' '), COLOR_LIMITS.label);
    }
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    if (out.length >= COLOR_LIMITS.max) return {ok: false, error: 'الحد ' + COLOR_LIMITS.max + ' ألوان للتصميم'};
    out.push(hex ? {label, hex: hex.toUpperCase()} : {label});
  }
  return {ok: true, colors: out};
}
// نفس الألوان بشكل نص للشاشة (الأدمن يعدّل ويحفظ).
export const colorsText = list => (Array.isArray(list) ? list : []).map(c => c && c.label ? (c.hex ? c.label + ' ' + c.hex : c.label) : '').filter(Boolean).join('، ');
// تنظيف الألوان الجاية من الداتا قبل ما تتعرض في الشاشة (بتشيل أي عنصر من غير اسم).
export const colorsForDisplay = list => (Array.isArray(list) ? list : []).filter(c => c && c.label).map(c => (c.hex ? {label: String(c.label), hex: String(c.hex)} : {label: String(c.label)}));

// صورة الموك أب لكل تصميم (التصميم على قطعة حقيقية) — صور توضيحية، مش صورة شغل مطبوع فعلي.
// اللي مش موجود هنا، منتجه بياخد صورة التصميم المسطحة زي الأول.
export const MOCKUP_IMAGES = {
  'z6VbeX0KZxgUg9ncXcHl': {
    hoodie: '/img/mockups/nasr-hoodie.jpg',
    tshirt: '/img/mockups/nasr-tee.jpg',
  },
  'SPywc7KBvI6z3duq0HQP': {
    hoodie: '/img/mockups/thawr-hoodie.jpg',
  },
  'RiT0R33uSdb9Q0u7MXof': {
    hoodie: '/img/mockups/heart-hoodie.jpg',
  },
  'j10q8Ru56fMicZ8x1apP': {
    hoodie: '/img/mockups/wolf-hoodie.jpg',
  },
  'e7UqNXjdZoCRgELSA4R8': {
    hoodie: '/img/mockups/huran-hoodie.jpg',
  },
  'Sz9iqoEJX7lDfrnCjcOV': {
    hoodie: '/img/mockups/tamouh-hoodie.jpg',
  },
  'fCrP4TUDRlyGgYX8IuTp': {
    hoodie: '/img/mockups/ankh-hoodie.jpg',
  },
  'ZBFoJuxIozlrX05nYpdW': {
    hoodie: '/img/mockups/dabdoub-hoodie.jpg',
  },
  'FDuPssPutWyaqg7cQ3St': {
    hoodie: '/img/mockups/geny-hoodie.jpg',
  },
  'xYYD6bgwu6XXmNdg0pNv': {
    hoodie: '/img/mockups/genx-hoodie.jpg',
  },
  '0ec9S6syi8KrOG7QGW73': {
    hoodie: '/img/mockups/genz-hoodie.jpg',
  },
  'mRD6Png4oFcjpK7Z00cd': {
    hoodie: '/img/mockups/namer-hoodie.jpg',
  },
  'slVSUU0yPTAUULpBB1Vk': {
    hoodie: '/img/mockups/kora-hoodie.jpg',
  },
  'uCcbRe2q5OIDmolMgXdU': {
    hoodie: '/img/mockups/hayah-hoodie.jpg',
  },
  'Mx85nojnG3EljnfpRZRM': {
    hoodie: '/img/mockups/godour-hoodie.jpg',
  },
};
export const mockupFor = (designId, garment) => {
  const m = MOCKUP_IMAGES[String(designId || '')];
  const u = m && m[garment];
  return typeof u === 'string' && u ? u : '';
};

// التيشيرت بيحتفظ بالمعرّف القديم (design_<id>) عشان المنتجات المنشورة ما تتكررش، والهودي بياخد لاحقة.
export const designProductId = (designId, garment) => {
  const base = 'design_' + String(designId || '').replace(/[^A-Za-z0-9_-]/g, '');
  if (base === 'design_') return '';
  return garment === 'hoodie' ? base + '_hoodie' : base;
};

// التصميم المعتمد بيتحول لمنتج في متجر «فكرة» بنفس الاسم والصورة والسعر اللي حددهم الأدمن.
export function productFromDesign(d, {merchantId, categoryId = null, stock = MADE_TO_ORDER_STOCK, garment = 'tshirt', colors = []} = {}) {
  if (!canPublish(d)) return null;
  if (!merchantId) return null;
  const t = garmentType(garment);
  const id = designProductId(d.id, t.key);
  if (!id) return null;
  const p = {
    id, merchantId, title: clean(d.title, LIMITS.title),
    description: 'تصميم ' + clean(d.designerName, LIMITS.designerName) + ' — ' + t.label,
    price: priceFor(d, t.key), deposit: depositFor(d, t.key), stock: Number(stock) || MADE_TO_ORDER_STOCK, isActive: true, isNew: true, isPopular: false,
    rating: 0, imageUrl: mockupFor(d.id, t.key) || String(d.imageUrl || ''), designId: String(d.id || ''), designerName: clean(d.designerName, LIMITS.designerName),
    sizes: Object.fromEntries(sizeList(d).map(k => [k, t.key === 'hoodie' ? priceFor(d, 'hoodie') : sizePriceOf(d, k)])),
    garmentType: t.key, colors: colorsForDisplay(colors),
    discountPercent: 0, oldPrice: null,
  };
  p.categoryId = categoryId || t.categoryId;
  return p;
}
