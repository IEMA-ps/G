// حسابات اعتماد الاشتراك وصرف السحب على السيرفر — نفس أرقام المتصفح بالحرف.
// كل الدوال نقية: بتاخد بيانات وترجّع اللي هيتكتب، ومفيش أي شبكة هنا. الاختبارات في server/test/ops.test.mjs.
import {commissionPercent, isRenewal} from '../../sub-expiry.js';
import {addCalendarMonths, marketerPercentFor, isNewPlan, MODEL} from '../../merchant-plans.js';
import {publicProfile} from '../../public-profiles.js';
import {MARKETER_PROGRAM} from '../../marketer-program.js';

export function roundMoney(n){ return Math.round((Number(n) || 0) * 100) / 100; }

// شرائح المسوّق: نفس القايمة الافتراضية اللي في index.html (mkTiers) لو الإعدادات مفيهاش شرائح.
const DEFAULT_TIERS = [{name: 'برونزي', min: 0, bonus: 0}, {name: 'فضي', min: 10, bonus: 2}, {name: 'ذهبي', min: 30, bonus: 5}];
export function tiers(settings){
  const t = settings && settings.marketerTiers;
  return Array.isArray(t) && t.length === 3 ? t : DEFAULT_TIERS;
}
// أعلى شريحة وصلها المسوّق بعدد تجاره النشطين (نفس اختيار mkTier في المتصفح).
export function tierFor(settings, activeCount){
  const t = tiers(settings);
  let idx = 0;
  t.forEach((x, i) => { if (activeCount >= x.min) idx = i; });
  return t[idx];
}

// خطأ واضح للعميل: الكود بيوصله زي ما هو عشان يعرف يعمل إيه.
export class OpError extends Error {
  constructor(code, message, status = 400){ super(message); this.code = code; this.status = status; }
}

const isNum = v => typeof v === 'number' && Number.isFinite(v);

// اعتماد اشتراك: بيمدّ المدة من تاريخ الانتهاء الحالي (لو لسه ساري) أو من الآن، ويسجّل عمولة المسوّق.
export function planSubscriptionApproval({sub, merchant, plan, settings, activeCount, now, actorUid}){
  if (!sub) throw new OpError('subscription_missing', 'طلب الاشتراك مش موجود', 404);
  if (sub.status !== 'PENDING') throw new OpError('not_pending', 'الطلب ده اتعالج قبل كده', 409);
  if (!merchant) throw new OpError('merchant_missing', 'المتجر غير موجود', 404);
  if (sub.model === MODEL || (plan && isNewPlan(plan))) throw new OpError('new_plan_model', 'باقة بالنظام الجديد — اعتمادها من شاشة الإدارة في المتصفح', 409);
  const months = Number(sub.months);
  if (!isNum(months) || months <= 0) throw new OpError('bad_months', 'مدة الاشتراك غلط', 422);
  const price = Number(sub.price);
  if (!isNum(price) || price < 0) throw new OpError('bad_price', 'سعر الاشتراك غلط', 422);
  if (!isNum(now)) throw new OpError('bad_now', 'وقت غير صالح', 500);

  const base = Math.max(now, Number(merchant.subEndsAt) || 0);
  const endsAt = addCalendarMonths(base, months);
  const basePct = marketerPercentFor(plan, settings);
  const marketerId = merchant.marketerId || null;
  const tierBonus = marketerId ? Number(tierFor(settings, Number(activeCount) || 0).bonus) || 0 : 0;
  const marketerPercent = marketerId ? commissionPercent(basePct, tierBonus, isRenewal(merchant)) : 0;
  const marketerAmount = marketerId ? roundMoney(price * marketerPercent / 100) : 0;
  const program = MARKETER_PROGRAM.enabled === true && settings && settings.marketerProgramEnabled === true;

  const subFields = {
    status: 'APPROVED', approvedAt: now, approvedBy: actorUid, endsAt,
    marketerId, marketerPercent, marketerAmount
  };
  if (program){
    subFields.marketerBasePercent = marketerId ? basePct : 0;
    subFields.marketerBaseAmount = marketerId ? roundMoney(price * basePct / 100) : 0;
  }
  const merchantPatch = {subPlanId: sub.planId, subPlanName: sub.planName, subEndsAt: endsAt};
  const merged = {...merchant, ...merchantPatch};
  return {
    subFields, merchantPatch, endsAt, marketerId, marketerPercent, marketerAmount,
    publicProfile: merged.status === 'ACTIVE' ? publicProfile(merged, now) : null,
    audit: {action: 'اعتماد اشتراك', details: `${merchant.businessName || merchant.id} — ${sub.planName || ''} — ${price}`, actorId: actorUid, createdAt: now}
  };
}

// رفض اشتراك: نفس الحقول اللي المتصفح بيكتبها.
export function planSubscriptionReject({sub, now, actorUid}){
  if (!sub) throw new OpError('subscription_missing', 'طلب الاشتراك مش موجود', 404);
  if (sub.status !== 'PENDING') throw new OpError('not_pending', 'الطلب ده اتعالج قبل كده', 409);
  return {
    subFields: {status: 'REJECTED', rejectedAt: now},
    audit: {action: 'رفض اشتراك', details: String(sub.merchantId || ''), actorId: actorUid, createdAt: now}
  };
}

// صرف طلب سحب: معرّف الصرف ثابت من رقم الطلب، فالطلب مستحيل يتصرف مرتين (حتى لو أدمنين ضغطوا مع بعض).
export function planWithdrawalPay({withdrawal, now, actorUid}){
  if (!withdrawal) throw new OpError('withdrawal_missing', 'طلب السحب مش موجود', 404);
  if (withdrawal.status !== 'PENDING') throw new OpError('not_pending', 'الطلب اتعالج قبل كده (اتصرف أو اترفض)', 409);
  const amount = Number(withdrawal.amount);
  if (!isNum(amount) || amount <= 0) throw new OpError('bad_amount', 'مبلغ السحب غلط', 422);
  const payoutId = 'mkpay_' + withdrawal.id;
  return {
    payoutId,
    payout: {
      id: payoutId, marketerId: withdrawal.marketerId, amount,
      note: `سحب: ${withdrawal.method || ''} ${withdrawal.account || ''}`.trim(),
      createdAt: now, createdBy: actorUid, withdrawalId: withdrawal.id
    },
    withdrawalFields: {status: 'PAID', processedAt: now, processedBy: actorUid, payoutId},
    audit: {action: 'صرف طلب سحب مسوّق', details: `${withdrawal.marketerId} — ${amount}`, actorId: actorUid, createdAt: now}
  };
}

export function planWithdrawalReject({withdrawal, reason, now, actorUid}){
  if (!withdrawal) throw new OpError('withdrawal_missing', 'طلب السحب مش موجود', 404);
  if (withdrawal.status !== 'PENDING') throw new OpError('not_pending', 'الطلب اتعالج قبل كده (اتصرف أو اترفض)', 409);
  return {
    withdrawalFields: {status: 'REJECTED', reason: String(reason || '').trim(), processedAt: now, processedBy: actorUid},
    audit: {action: 'رفض طلب سحب مسوّق', details: String(withdrawal.id), actorId: actorUid, createdAt: now}
  };
}
