// Order money rules. Pure helpers: no network, authentication, or database writes.
export const roundMoney = n => Math.round((Number(n)||0)*100)/100;

// Coupon discount for the CURRENT cart subtotal. Returns 0 when the coupon cannot apply.
export function couponCheck(c, subtotal, now=Date.now()){
  if(!c) return {ok:false, reason:'كود الكوبون غير صحيح'};
  if(!c.isActive) return {ok:false, reason:'هذا الكوبون متوقف حاليًا'};
  if(c.expiresAt && c.expiresAt < now) return {ok:false, reason:'انتهت صلاحية هذا الكوبون'};
  if(c.maxUses && (c.usedCount||0) >= c.maxUses) return {ok:false, reason:'تم استنفاد عدد مرات استخدام هذا الكوبون'};
  if(c.minOrderAmount && subtotal < c.minOrderAmount) return {ok:false, reason:`هذا الكوبون يتطلب حد أدنى ${c.minOrderAmount} للسلة`, minOrderAmount:c.minOrderAmount};
  const raw = c.type==='PERCENT' ? roundMoney(subtotal*c.value/100) : Math.min(Number(c.value)||0, subtotal);
  return {ok:true, discount: Math.max(0, Math.min(raw, subtotal))};
}

// Points that can be used on what is left after coupon. Never negative, never above balance.
export function pointsFor(requested, available, rate, remaining){
  if(!rate || rate<=0) return 0;
  const cap = Math.floor(Math.max(0, remaining)/rate);
  return Math.max(0, Math.min(Math.floor(requested||0), Math.floor(available||0), cap));
}

// Recompute every discount from the current cart. coupon = coupon document (+code), pointsWanted = number.
// Used on every cart change and again inside the order transaction.
export function priceOrder({subtotal, fee, coupon, pointsWanted, availablePoints, rate, firstOrder=false, firstOrderPercent=0, now=Date.now()}){
  let couponDiscount = 0, couponOk = false, couponReason = null;
  if(coupon){
    const r = couponCheck(coupon, subtotal, now);
    couponOk = r.ok; couponDiscount = r.ok ? r.discount : 0; couponReason = r.ok ? null : r.reason;
  }
  // خصم أول طلب: نسبة من قيمة الطلب (بدون التوصيل)، مرة واحدة للحساب.
  // الكوبون وخصم أول طلب مابيتراكموش: اللي بيتطبق هو الأكبر فيهم بس، والتاني بيتلغي.
  const foPct = Math.max(0, Math.min(100, Number(firstOrderPercent)||0));
  let firstOrderDiscount = (firstOrder && foPct>0 && subtotal>0) ? roundMoney(Math.max(0, subtotal)*foPct/100) : 0;
  let winner = null;
  if(couponDiscount>0 && firstOrderDiscount>0){
    if(firstOrderDiscount>couponDiscount){ couponDiscount = 0; winner = 'firstOrder'; }
    else { firstOrderDiscount = 0; winner = 'coupon'; }
  } else if(firstOrderDiscount>0) winner = 'firstOrder';
  else if(couponDiscount>0) winner = 'coupon';
  const firstOrderApplied = firstOrderDiscount>0;
  const remaining = Math.max(0, subtotal + fee - couponDiscount - firstOrderDiscount);
  const points = pointsFor(pointsWanted, availablePoints, rate, remaining);
  const pointsDiscount = roundMoney(points*(rate||0));
  const discount = roundMoney(couponDiscount + firstOrderDiscount + pointsDiscount);
  const total = Math.max(0, roundMoney(subtotal + fee - discount));
  return {couponOk, couponReason, couponDiscount, firstOrderApplied, firstOrderDiscount, winner, points, pointsDiscount, discount, total};
}
