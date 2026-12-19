// حسابات الاعتماد والصرف: نفس أرقام المتصفح بالحرف. تشغيل: node server/test/ops.test.mjs
import assert from 'node:assert/strict';
import {planSubscriptionApproval, planSubscriptionReject, planWithdrawalPay, planWithdrawalReject, tierFor, roundMoney} from '../src/ops.js';
import {addCalendarMonths} from '../../merchant-plans.js';
import {RENEWAL_FACTOR} from '../../sub-expiry.js';

const NOW = 1797000000000; // وقت ثابت للاختبار
const plan = {_id: 'pl1', name: 'باقة الطلبات', months: 3, price: 400, kind: 'ORDERING'};
const settingsOff = {marketerProgramEnabled: false};
const settingsOn = {marketerProgramEnabled: true};

// 1) متجر جديد + مسوّق + شرائح افتراضية: ١٠٪ = ٤٠ جنيه، والمدة من الآن
{
  const merchant = {id: 'm1', businessName: 'متجر تجريبي', status: 'ACTIVE', marketerId: 'u1'};
  const sub = {id: 's1', merchantId: 'm1', planId: 'pl1', planName: 'باقة الطلبات', months: 3, price: 400, status: 'PENDING'};
  const out = planSubscriptionApproval({sub, merchant, plan, settings: settingsOff, activeCount: 0, now: NOW, actorUid: 'admin1'});
  assert.equal(out.endsAt, addCalendarMonths(NOW, 3));
  assert.equal(out.marketerPercent, 10);
  assert.equal(out.marketerAmount, 40);
  assert.equal(out.subFields.status, 'APPROVED');
  assert.equal(out.subFields.approvedBy, 'admin1');
  assert.equal(out.subFields.marketerBasePercent, undefined, 'البرنامج مقفول: مفيش حقول أساس');
  assert.equal(out.merchantPatch.subEndsAt, out.endsAt);
  assert.ok(out.publicProfile, 'المتجر نشط: بنكتب النسخة العامة');
  assert.equal(out.audit.action, 'اعتماد اشتراك');
}
// 2) تجديد (فيه مدة سارية): نص النسبة، والمدة بتتمد من تاريخ الانتهاء مش من الآن
{
  const future = NOW + 20 * 86400000;
  const merchant = {id: 'm1', businessName: 'متجر تجريبي', status: 'ACTIVE', marketerId: 'u1', subEndsAt: future};
  const sub = {id: 's2', merchantId: 'm1', planId: 'pl1', planName: 'باقة الطلبات', months: 3, price: 400, status: 'PENDING'};
  const out = planSubscriptionApproval({sub, merchant, plan, settings: settingsOff, activeCount: 0, now: NOW, actorUid: 'admin1'});
  assert.equal(out.marketerPercent, Math.round(10 * RENEWAL_FACTOR * 100) / 100);
  assert.equal(out.marketerAmount, roundMoney(400 * (10 * RENEWAL_FACTOR) / 100));
  assert.equal(out.endsAt, addCalendarMonths(future, 3));
}
// 3) شريحة المسوّق: ١٢ تاجر نشط = شريحة فضية (+٢) → ١٢٪ = ٤٨ جنيه، والبرنامج مفتوح بيسجّل الأساس
{
  const settings = {marketerProgramEnabled: true, marketerTiers: [{name: 'برونزي', min: 0, bonus: 0}, {name: 'فضي', min: 10, bonus: 2}, {name: 'ذهبي', min: 30, bonus: 5}]};
  const merchant = {id: 'm2', businessName: 'متجر تاني', status: 'ACTIVE', marketerId: 'u2'};
  const sub = {id: 's3', merchantId: 'm2', planId: 'pl1', planName: 'باقة الطلبات', months: 3, price: 400, status: 'PENDING'};
  const out = planSubscriptionApproval({sub, merchant, plan, settings, activeCount: 12, now: NOW, actorUid: 'admin1'});
  assert.equal(tierFor(settings, 12).name, 'فضي');
  assert.equal(out.marketerPercent, 12);
  assert.equal(out.marketerAmount, 48);
  assert.equal(out.subFields.marketerBasePercent, 10);
  assert.equal(out.subFields.marketerBaseAmount, 40);
  assert.equal(settingsOn.marketerProgramEnabled, true);
}
// 4) من غير مسوّق: صفر عمولة، ومفيش شرائح بتتحسب
{
  const merchant = {id: 'm3', businessName: 'متجر من غير مسوّق', status: 'PENDING'};
  const sub = {id: 's4', merchantId: 'm3', planId: 'pl1', planName: 'باقة الطلبات', months: 3, price: 400, status: 'PENDING'};
  const out = planSubscriptionApproval({sub, merchant, plan, settings: settingsOff, activeCount: 99, now: NOW, actorUid: 'admin1'});
  assert.equal(out.marketerId, null);
  assert.equal(out.marketerPercent, 0);
  assert.equal(out.marketerAmount, 0);
  assert.equal(out.publicProfile, null, 'متجر مش نشط: مفيش نسخة عامة');
}
// 5) حالات مرفوضة: مش PENDING، باقة جديدة، مدة أو سعر غلط
{
  const base = {id: 's5', merchantId: 'm1', planId: 'pl1', planName: 'x', months: 3, price: 400, status: 'APPROVED'};
  const merchant = {id: 'm1', businessName: 'x', status: 'ACTIVE'};
  assert.throws(() => planSubscriptionApproval({sub: base, merchant, plan, settings: settingsOff, activeCount: 0, now: NOW, actorUid: 'a'}), e => e.code === 'not_pending' && e.status === 409);
  assert.throws(() => planSubscriptionApproval({sub: {...base, status: 'PENDING', months: 0}, merchant, plan, settings: settingsOff, activeCount: 0, now: NOW, actorUid: 'a'}), e => e.code === 'bad_months');
  assert.throws(() => planSubscriptionApproval({sub: {...base, status: 'PENDING', price: -1}, merchant, plan, settings: settingsOff, activeCount: 0, now: NOW, actorUid: 'a'}), e => e.code === 'bad_price');
  assert.throws(() => planSubscriptionApproval({sub: {...base, status: 'PENDING', model: 'MERCHANT_V2'}, merchant, plan, settings: settingsOff, activeCount: 0, now: NOW, actorUid: 'a'}), e => e.code === 'new_plan_model');
  assert.throws(() => planSubscriptionApproval({sub: null, merchant, plan, settings: settingsOff, activeCount: 0, now: NOW, actorUid: 'a'}), e => e.code === 'subscription_missing');
}
// 6) رفض اشتراك
{
  const out = planSubscriptionReject({sub: {id: 's6', merchantId: 'm1', status: 'PENDING'}, now: NOW, actorUid: 'admin1'});
  assert.deepEqual(out.subFields, {status: 'REJECTED', rejectedAt: NOW});
  assert.throws(() => planSubscriptionReject({sub: {status: 'APPROVED'}, now: NOW, actorUid: 'a'}), e => e.code === 'not_pending');
}
// 7) صرف طلب سحب: معرّف ثابت، ومنع الصرف مرتين
{
  const wd = {id: 'wd1', marketerId: 'u1', amount: 250, method: 'فودافون كاش', account: '01000000000', status: 'PENDING'};
  const out = planWithdrawalPay({withdrawal: wd, now: NOW, actorUid: 'admin1'});
  assert.equal(out.payoutId, 'mkpay_wd1');
  assert.equal(out.payout.amount, 250);
  assert.equal(out.payout.withdrawalId, 'wd1');
  assert.equal(out.withdrawalFields.status, 'PAID');
  assert.equal(out.withdrawalFields.payoutId, 'mkpay_wd1');
  assert.throws(() => planWithdrawalPay({withdrawal: {...wd, status: 'PAID'}, now: NOW, actorUid: 'a'}), e => e.code === 'not_pending' && e.status === 409);
  assert.throws(() => planWithdrawalPay({withdrawal: {...wd, amount: 0}, now: NOW, actorUid: 'a'}), e => e.code === 'bad_amount');
  const rej = planWithdrawalReject({withdrawal: wd, reason: '  رقم غلط  ', now: NOW, actorUid: 'admin1'});
  assert.equal(rej.withdrawalFields.status, 'REJECTED');
  assert.equal(rej.withdrawalFields.reason, 'رقم غلط');
}
console.log('PASS اعتماد (١٠٪، تجديد بنص النسبة، شريحة +٢، برنامج مفتوح/مقفول، من غير مسوّق)، رفض، صرف بمعرّف ثابت ومنع التكرار، رفض سحب بسبب');
