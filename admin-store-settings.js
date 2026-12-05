// تعديل بيانات متجر من لوحة الإدارة للمتاجر اللي ملهاش حساب تاجر (ownerId فاضي).
// دوال صافية: مفيش شبكة ولا DOM.
export const MAX_NAME=80, MAX_DESC=600;
const TIME=/^([01]\d|2[0-3]):[0-5]\d$/;
export function cleanText(v,max){
  return String(v??'').replace(/\s+/g,' ').trim().slice(0,max);
}
// بيرجّع {errors, patch}: لو errors فيها حاجة، الشاشة توقف وما تحفظش.
export function buildPatch(input={}){
  const errors=[];
  const businessName=cleanText(input.businessName,MAX_NAME);
  if(businessName.length<2) errors.push('اسم المتجر لازم حرفين على الأقل');
  const description=cleanText(input.description,MAX_DESC);
  const openTime=String(input.openTime??'').trim(), closeTime=String(input.closeTime??'').trim();
  if(!TIME.test(openTime)) errors.push('وقت الفتح مش صحيح');
  if(!TIME.test(closeTime)) errors.push('وقت الغلق مش صحيح');
  const days=(input.closedDays||[]).map(Number).filter(d=>Number.isInteger(d)&&d>=0&&d<=6);
  const closedDays=[...new Set(days)].sort((a,b)=>a-b);
  const rawMin=Number(input.minOrderAmount);
  const minOrderAmount=Number.isFinite(rawMin)&&rawMin>0?Math.round(rawMin*100)/100:0;
  const temporarilyClosed=input.temporarilyClosed===true;
  return {errors, patch:{businessName,description,openTime,closeTime,closedDays,temporarilyClosed,minOrderAmount}};
}
// سطر قصير يظهر في التوست بعد الحفظ.
export function summary(patch={}){
  const parts=[patch.temporarilyClosed?'مقفول مؤقتًا':'مواعيد '+patch.openTime+' — '+patch.closeTime];
  if((patch.closedDays||[]).length) parts.push((patch.closedDays||[]).length+' يوم إجازة');
  if(Number(patch.minOrderAmount)>0) parts.push('أقل طلب '+patch.minOrderAmount+' جنيه');
  return parts.join(' · ');
}
