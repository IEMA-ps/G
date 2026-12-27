// البروفايل العام للنشاط: نسخة آمنة من بيانات المتجر/مقدم الخدمة بيتقراها الزائر والعميل،
// بدل ما يقراوا مجموعة merchants (اللي فيها بيانات شغل خاصة). المجموعة: publicMerchantProfiles.
// كل الحقول اللي هنا مسموحة في القواعد، وأي حقل زيادة بيترفض وقت الكتابة.
export const PUBLIC_KEYS=['id','businessName','description','address','latitude','longitude','googleMapsUrl','logoUrl','coverUrl','coverMobileUrl','activityType','openTime','closeTime','status','subEndsAt','subPlanType','autoReply','platformStore',
  // v317: حقول عرض يحتاجها التصفح (قايمة المتاجر) عشان نقفل قراءة مجموعة merchants
  'rating','ratingCount','totalOrdersCount','prepMinutes','categoryIds','minOrderAmount','closedDays','storePoints','temporarilyClosedAt','temporarilyClosedByName'];

// النشاط اللي ليه بروفايل عام: أي نشاط مفعّل (متجر أو مقدم خدمة)، مش بس اللي على باقة مدفوعة.
export const isPublic=m=>String((m&&m.status)||'').trim()==='ACTIVE';

// نسخة آمنة: الحقول المسموحة بس + وقت النشر. مفيش أي حقل شغل (عمولة، مالك، أرقام داخلية…)
export function publicProfile(m,now=Date.now()){
  const out={};
  for(const k of PUBLIC_KEYS) if(m&&m[k]!==undefined) out[k]=m[k];
  // v68: «مقفول مؤقتًا» بيتنشر للزائر بس لما يكون مقفول فعلاً (عشان مايتكتبش حقل مش مسموح في القواعد).
  if(m&&m.temporarilyClosed===true) out.temporarilyClosed=true;
  out.publishedAt=Number(now);
  return out;
}

// خطة النشر الجماعي (backfill): مين ينشر ومين يتخطى، من غير أي كتابة
export function backfillPlan(merchants,now=Date.now()){
  const publish=[],skip=[];
  for(const m of (merchants||[])){
    if(!m||!m.id){ continue; }
    if(isPublic(m)) publish.push({id:String(m.id),data:publicProfile(m,now)});
    else skip.push(String(m.id));
  }
  return {publish,skip,total:(merchants||[]).length};
}
