// شريط العروض اللي بيمشي فوق الهيدر: كل عرض لازم يكون له مصدر حقيقي في settings/app.
// القاعدة: أي عرض مالوش إعداد في الكود مش بيظهر خالص — مفيش أرقام ولا وعود مكتوبة بالإيد.
// ملاحظة: مفيش أي إعداد في النظام بيمنح «شهر تجربة ببلاش»، فالعرض ده مش موجود هنا
// لحد ما يبقى فيه إعداد حقيقي في settings/app بيقول مين له تجربة وكام يوم.
export function offersFromSettings(settings, money) {
  const s = settings || {};
  const fmt = typeof money === 'function' ? money : n => String(n);
  const out = [];

  const fee = Number(s.defaultDeliveryFee);
  if (Number.isFinite(fee) && fee > 0) out.push({ id: 'delivery', text: 'التوصيل بـ ' + fmt(fee) });

  const pct = Number(s.multiStoreDeliveryDiscountPercent);
  if (Number.isFinite(pct) && pct > 0) out.push({ id: 'multi-store', text: 'خصم ' + pct + '٪ على التوصيل لو طلبت من أكتر من محل' });

  return out;
}

// نص الشريط الواحد: العروض ورا بعض بفاصل، ولو مفيش عروض بيرجع فاضي عشان الشريط يتخفي.
export function offersLine(offers, sep) {
  const list = (offers || []).map(o => String((o && o.text) || '').trim()).filter(Boolean);
  return list.join(sep || '  •  ');
}
