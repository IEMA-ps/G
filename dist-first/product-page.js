// محتوى صفحة المنتج: طريقة الطلب، سياسة الاسترجاع، والمنتجات المشابهة.
// كل سطر هنا لازم يوصف حاجة موجودة في الكود فعلًا. أي حاجة مش موجودة مش بتتكتب.

// طريقة الطلب: من إعدادات المنصة الحقيقية + إعدادات المحل نفسه.
export function orderFacts(settings, merchant, money) {
  const s = settings || {}, m = merchant || {};
  const fmt = typeof money === 'function' ? money : n => String(n);
  const out = [];

  // مفيش دفع أونلاين في التطبيق: كل الطلبات بتتحصّل كاش عند الاستلام.
  out.push('الدفع كاش عند الاستلام.');

  const fee = Number(s.defaultDeliveryFee);
  if (Number.isFinite(fee) && fee > 0) out.push('رسوم التوصيل ' + fmt(fee) + ' على الطلب.');

  const pct = Number(s.multiStoreDeliveryDiscountPercent);
  if (Number.isFinite(pct) && pct > 0) out.push('لو طلبت من أكتر من محل في نفس الطلب، خصم ' + pct + '٪ على التوصيل.');

  const min = Number(m.minOrderAmount);
  if (Number.isFinite(min) && min > 0) out.push('أقل قيمة للطلب من المحل ده ' + fmt(min) + '.');

  out.push('الطلب بيوصل للمحل يجهزه، وبعد كده المندوب بيوصله لك.');
  return out;
}

// سياسة الاسترجاع: بتظهر بس لو فيه نص حقيقي في الإعدادات. مفيش سياسة = مفيش قسم خالص.
export function returnPolicyText(settings) {
  const s = settings || {};
  for (const key of ['returnPolicy', 'returnsPolicy', 'refundPolicy']) {
    const v = s[key];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return '';
}

// منتجات مشابهة: من نفس قسم المنتج، المتاح بس، من غير المنتج نفسه.
export function similarProducts(products, product, limit) {
  if (!product) return [];
  const cat = String(product.categoryId || '');
  if (!cat) return [];
  const n = Number(limit) > 0 ? Number(limit) : 6;
  return (products || [])
    .filter(p => p && p.id !== product.id && String(p.categoryId || '') === cat && p.isActive !== false)
    .slice(0, n);
}
