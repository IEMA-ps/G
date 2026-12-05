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
// ===== أرقام التواصل =====
const AR_DIGITS='٠١٢٣٤٥٦٧٨٩';
// بيوحّد الرقم لصيغة 11 رقم تبدأ بـ01 (بيتقبل +20 و0020 وأرقام عربية). بيرجّع '' لو مش صالح.
export function normalizePhone(v){
  let s=String(v??'').replace(/[٠-٩]/g,c=>String(AR_DIGITS.indexOf(c))).replace(/[^\d+]/g,'');
  if(s.startsWith('+20')) s='0'+s.slice(3);
  else if(s.startsWith('0020')) s='0'+s.slice(4);
  else if(/^20\d{10}$/.test(s)) s='0'+s.slice(2);
  else if(/^1\d{9}$/.test(s)) s='0'+s;
  return /^01\d{9}$/.test(s)?s:'';
}
// فاضي = مفيش تغيير في الأرقام. لو فيه رقم، لازم يكون صالح. الواتساب بيرجع للتليفون.
export function buildContact(input={}){
  const errors=[];
  const rawPhone=String(input.phone??'').trim(), rawWa=String(input.whatsappNumber??'').trim();
  const phone=rawPhone?normalizePhone(rawPhone):'';
  const whatsappNumber=rawWa?normalizePhone(rawWa):phone;
  if(rawPhone&&!phone) errors.push('رقم التليفون مش صحيح (11 رقم يبدأ بـ01)');
  else if(rawWa&&!whatsappNumber) errors.push('رقم الواتساب مش صحيح (11 رقم يبدأ بـ01)');
  return {errors, phone, whatsappNumber:whatsappNumber||phone};
}
// ===== العنوان =====
// بيقرا العنوان المخزّن بالشكل: المحافظة: كذا | المنطقة: كذا | الحي: كذا | تفاصيل
export function parseAddress(text){
  const out={governorate:'',area:'',neighborhood:'',details:''};
  const rest=[];
  for(const raw of String(text??'').split('|')){
    const p=raw.trim(); if(!p) continue;
    const m=/^(المحافظة|المنطقة|الحي)\s*:\s*(.+)$/.exec(p);
    if(!m){ rest.push(p); continue; }
    const v=m[2].trim();
    if(m[1]==='المحافظة') out.governorate=v;
    else if(m[1]==='المنطقة') out.area=v;
    else out.neighborhood=v;
  }
  out.details=rest.join(' | ');
  return out;
}
export function addressParts(input={}){
  const governorate=cleanText(input.governorate,60), area=cleanText(input.area,60);
  const neighborhood=cleanText(input.neighborhood,60), details=cleanText(input.details,200);
  const errors=[];
  if(!governorate) errors.push('اختار المحافظة');
  else if(!area) errors.push('اختار المدينة أو المنطقة');
  return {errors, parts:{governorate,area,neighborhood,details}};
}
