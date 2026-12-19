// كشف تصفية الحلاقين: من نفس مدفوعات queuePayments + نسبة عمولة المحل. منطق صافي (مفيش شبكة ولا شاشات).
// العمولة بتتخصم من إجمالي كل حلاق، والصافي هو اللي بيتسلّم.
import { cleanAmount } from './queue-pay.js';
export const MAX_PCT=100;
// نسبة العمولة: رقم من 0 لـ100، وأي حاجة غلط = 0 (مفيش عمولة).
export function commissionRate(pct){
  const n=Number(pct);
  if(!Number.isFinite(n)||n<=0) return 0;
  return n>MAX_PCT?MAX_PCT:Math.round(n*100)/100;
}
const r2=n=>Math.round(Number(n||0)*100)/100;
// كشف حلاق واحد في شهر: عدد الدفعات، الإجمالي، العمولة، الصافي.
export function statement(payments, chairId, ym, {monthOf, nameOf}={}){
  let total=0,count=0;
  for(const k in (payments||{})){
    const p=payments[k]||{};
    const a=cleanAmount(p.amount);
    if(!a||!p.at) continue;
    if(String(p.chairId||'')!==String(chairId||'')) continue;
    if(monthOf(p.at)!==ym) continue;
    total+=a;count++;
  }
  return {chairId:String(chairId||''),name:nameOf?nameOf(chairId):'',ym,count,total:r2(total)};
}
// كشف كل الحلاقين: بيرجّع صف لكل كرسي، الأكبر إجمالي الأول، ونسبة العمولة والصافي.
export function statements(payments, chairs, ym, {monthOf, nameOf, rate}={}){
  const pct=commissionRate(rate);
  const rows=(Array.isArray(chairs)?chairs:[]).map(c=>{
    const s=statement(payments,c.id,ym,{monthOf,nameOf});
    const commission=r2(s.total*pct/100);
    return {...s,name:(c.name||s.name||''),rate:pct,commission,net:r2(s.total-commission)};
  });
  return rows.filter(r=>r.count>0||r.total>0).sort((a,b)=>b.total-a.total);
}
// إجمالي كل الحلاقين في الشهر.
export function totals(rows){
  let total=0,commission=0,count=0;
  for(const r of (Array.isArray(rows)?rows:[])){ total+=r.total;commission+=r.commission;count+=r.count; }
  return {total:r2(total),commission:r2(commission),net:r2(total-commission),count};
}
// معرّف سجل التسليم: محل + كرسي + شهر.
export const payoutId=(shopId,chairId,ym)=>`${shopId}_${chairId}_${ym}`;
// حالة التسليم لصف: {delivered, at, by}
export function deliveredState(payouts, shopId, chairId, ym){
  const rec=(payouts||{})[payoutId(shopId,chairId,ym)]||null;
  return {delivered:!!(rec&&rec.delivered), at:(rec&&rec.at)||0, by:(rec&&rec.by)||''};
}
