// خيارات المنتج العامة (حجم / وزن / باقة) — كل خيار بسعره ومخزونه.
// العطور: تستر · ٣٠ مل · ٥٠ مل · ١٠٠ مل. والتصميمات لسه بتستخدم خريطة المقاسات القديمة (sizes).
export const MAX_OPTIONS = 12;
export const OPTION_LIMITS = {label: 28, price: 100000, stock: 100000};

const clean = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
const toNum = (v, def) => {
  const n = Number(String(v == null ? '' : v).replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : def;
};

// تحويل مدخلات الشاشة لخيارات نظيفة: كل خيار لازم اسم وسعر موجب، والمخزون رقم صحيح غير سالب.
export function normalizeOptions(input) {
  const list = Array.isArray(input) ? input : [];
  const out = [];
  for (const raw of list) {
    const label = clean(raw && raw.label, OPTION_LIMITS.label);
    if (!label) continue;
    const price = toNum(raw && raw.price, 0);
    if (!(price > 0)) return {ok: false, error: 'كل خيار لازم يكون له سعر أكبر من صفر'};
    if (price > OPTION_LIMITS.price) return {ok: false, error: 'سعر الخيار كبير أوي'};
    const stock = Math.round(toNum(raw && raw.stock, 0));
    if (stock < 0 || stock > OPTION_LIMITS.stock) return {ok: false, error: 'مخزون الخيار غير صالح'};
    const key = clean((raw && raw.key) || label, OPTION_LIMITS.label) || label;
    if (out.some(o => o.key === key)) return {ok: false, error: 'فيه خيارين بنفس الاسم'};
    out.push({key, label, price: Math.round(price * 100) / 100, stock});
  }
  if (!out.length) return {ok: false, error: 'ضيف خيار واحد على الأقل'};
  if (out.length > MAX_OPTIONS) return {ok: false, error: 'عدد الخيارات أكبر من المسموح'};
  return {ok: true, options: out};
}

// الخيارات الصالحة على منتج (بتتجاهل أي خيار ناقص اسم أو سعر).
export const optionsOf = p => {
  const list = Array.isArray(p && p.options) ? p.options : [];
  return list
    .filter(o => o && String(o.label || '').trim() !== '' && Number(o.price) > 0)
    .map(o => ({key: String(o.key || o.label), label: String(o.label), price: Number(o.price), stock: Math.max(0, Math.round(Number(o.stock) || 0))}));
};
export const hasOptions = p => optionsOf(p).length > 0;
export const optionByKey = (p, key) => optionsOf(p).find(o => o.key === String(key == null ? '' : key)) || null;
export const optionPrice = (p, key) => { const o = optionByKey(p, key); return o ? o.price : 0; };
export const optionLabel = (p, key) => { const o = optionByKey(p, key); return o ? o.label : String(key == null ? '' : key); };
export const minOptionPrice = p => { const l = optionsOf(p); return l.length ? Math.min(...l.map(o => o.price)) : 0; };
export const optionsStock = p => optionsOf(p).reduce((a, o) => a + o.stock, 0);
// سعر المنتج اللي بيتعرض في القايمة: أقل سعر خيار لو المنتج بخيارات.
export const displayPrice = p => { const m = minOptionPrice(p); return m > 0 ? m : Number(p && p.price) || 0; };
