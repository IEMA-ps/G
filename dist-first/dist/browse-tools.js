// أدوات صفحة القسم: ترتيب، فلتر، وترقيم صفحات. دوال نقية من غير شبكة.
export const PAGE_SIZE = 12;

// الترتيب: الأحدث (لو فيه تاريخ إضافة حقيقي)، الأرخص، الأغلى، والأكثر طلباً
// (بس لو فيه عدّاد مبيعات حقيقي أكبر من صفر — غير كده الخيار مش بيظهر أصلًا).
export const SORTS = [
  { key: 'NEWEST', label: 'الأحدث' },
  { key: 'PRICE_ASC', label: 'الأرخص' },
  { key: 'PRICE_DESC', label: 'الأغلى' },
  { key: 'SOLD', label: 'الأكثر طلباً' }
];

export function hasSoldData(list) {
  return (list || []).some(p => Number(p && p.soldCount) > 0);
}

export function sortList(list, key, priceOf) {
  const arr = [...(list || [])];
  const price = typeof priceOf === 'function' ? priceOf : p => Number(p && p.price) || 0;
  if (key === 'PRICE_ASC') arr.sort((a, b) => price(a) - price(b));
  else if (key === 'PRICE_DESC') arr.sort((a, b) => price(b) - price(a));
  else if (key === 'SOLD') arr.sort((a, b) => (Number(b && b.soldCount) || 0) - (Number(a && a.soldCount) || 0));
  else if (key === 'NEWEST') arr.sort((a, b) => (Number(b && b.createdAt) || 0) - (Number(a && a.createdAt) || 0));
  return arr;
}

// الفلاتر: خصم حقيقي (سعر قديم أعلى من السعر الفعلي) ومتاح (فيه مخزون).
export const FILTERS = [
  { key: 'ALL', label: 'الكل' },
  { key: 'DISCOUNT', label: 'عليه خصم' },
  { key: 'AVAILABLE', label: 'متاح' }
];

export function hasDiscount(p, priceOf) {
  if (!p) return false;
  const price = typeof priceOf === 'function' ? priceOf(p) : Number(p.price) || 0;
  if (Number(p.oldPrice) > price) return true;
  return Number(p.flashPrice) > 0 && Number(p.flashPrice) < Number(p.price) && Number(p.flashEndsAt) > Date.now();
}

export function filterList(list, key, priceOf) {
  const arr = list || [];
  if (key === 'DISCOUNT') return arr.filter(p => hasDiscount(p, priceOf));
  if (key === 'AVAILABLE') return arr.filter(p => p && p.isActive !== false && Number(p.stock) > 0);
  return [...arr];
}

export function pageCount(total, size) {
  const n = Number(total) || 0, s = Number(size) > 0 ? Number(size) : PAGE_SIZE;
  return Math.max(1, Math.ceil(n / s));
}

export function clampPage(page, totalPages) {
  const last = Math.max(1, Number(totalPages) || 1);
  const p = Math.floor(Number(page) || 1);
  return Math.min(Math.max(1, p), last);
}

export function pageSlice(list, page, size) {
  const arr = list || [], s = Number(size) > 0 ? Number(size) : PAGE_SIZE;
  const pages = pageCount(arr.length, s);
  const p = clampPage(page, pages);
  const from = (p - 1) * s;
  return { rows: arr.slice(from, from + s), page: p, pages, total: arr.length };
}

// أرقام الصفحات المعروضة: أول صفحة وآخر صفحة، واللي حوالي الصفحة الحالية، و«…» بينهم.
export function pageNumbers(page, totalPages, span) {
  const pages = Math.max(1, Number(totalPages) || 1);
  const cur = clampPage(page, pages);
  const w = Math.max(1, Number(span) || 1);
  const nums = [];
  for (let i = cur - w; i <= cur + w; i++) if (i >= 1 && i <= pages) nums.push(i);
  if (nums[0] > 1) { if (nums[0] > 2) nums.unshift('…'); nums.unshift(1); }
  if (nums[nums.length - 1] < pages) { if (nums[nums.length - 1] < pages - 1) nums.push('…'); nums.push(pages); }
  return nums;
}
