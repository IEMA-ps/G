// واجهة المتجر العامة: خصومات، الأكثر طلباً، وصل حديثاً، تصنيفات، وشارات ثقة.
// كل الدوال نقية وبتشتغل من غير شبكة، واللي مش عنده بيانات حقيقية بيرجع فاضي (مفيش أرقام مزوّقة).

export function num(v){ const n=Number(v); return Number.isFinite(n)?n:0; }

// السعر اللي الزائر بيشوفه: عرض محدود ساري لو أرخص من السعر العادي، وإلا السعر العادي.
export function priceOf(p,now){
  const t=num(now)||Date.now(), price=num(p&&p.price), flash=num(p&&p.flashPrice), ends=num(p&&p.flashEndsAt);
  // منتج بخيارات: السعر المعروض أرخص خيار، وبيتكتب «من».
  const opts=Array.isArray(p&&p.options)?p.options.filter(o=>o&&num(o.price)>0):[];
  const from=opts.length?Math.min(...opts.map(o=>num(o.price))):0;
  if(flash>0&&flash<price&&ends>t) return {price:flash,base:price,flash:true,from:false};
  if(from>0) return {price:from,base:price,flash:false,from:true};
  return {price,base:price,flash:false,from:false};
}

// نسبة الخصم من السعر القديم الحقيقي بس (oldPrice لازم يكون أكبر من السعر الحالي).
export function discountOf(p,now){
  const cur=priceOf(p,now), old=num(p&&p.oldPrice);
  if(old>cur.price) return {oldPrice:old,percent:Math.round(((old-cur.price)/old)*100)};
  return {oldPrice:0,percent:0};
}

// الأكثر طلباً: من عدّاد soldCount الحقيقي بس. لو محدش باع حاجة بيرجع فاضي والسكشن بيتخفي.
export function topSellers(products,limit){
  const n=num(limit)||6;
  return (products||[]).filter(p=>p&&num(p.soldCount)>0).sort((a,b)=>num(b.soldCount)-num(a.soldCount)).slice(0,n);
}

// وصل حديثاً: من وقت إنشاء المنتج في فايربيز (createTime) — مش من علم «جديد» يدوي.
export function newArrivals(products,limit){
  const n=num(limit)||6;
  return (products||[]).filter(p=>p&&num(p.createdAt)>0).sort((a,b)=>num(b.createdAt)-num(a.createdAt)).slice(0,n);
}

// عدد المنتجات المعروضة لكل قسم، من منتجات المتجر نفسها.
export function categoryCounts(products){
  const map=new Map();
  for(const p of (products||[])){
    const id=String((p&&p.categoryId)||'').trim();
    if(!id) continue;
    map.set(id,(map.get(id)||0)+1);
  }
  return [...map.entries()].map(([id,count])=>({id,count})).sort((a,b)=>b.count-a.count||String(a.id).localeCompare(String(b.id)));
}

// دوائر التصنيفات: الأقسام اللي ليها منتجات معروضة، وباسمها الحقيقي من مجموعة categories.
// لو الأسماء مش متاحة (قبل نشر القواعد) بترجع فاضية بدل ما تخترع أسماء.
export function visibleCategories(products,categories){
  const byId=new Map((categories||[]).filter(c=>c&&c.id).map(c=>[String(c.id),c]));
  return categoryCounts(products).map(({id,count})=>{
    const c=byId.get(id);
    if(!c||!c.name) return null;
    return {id,name:String(c.name),emoji:String(c.emoji||c.iconEmoji||''),count};
  }).filter(Boolean);
}

export function activeCount(products){ return (products||[]).filter(p=>p&&p.isActive!==false).length; }

// شارات الثقة: الحقائق اللي موجودة في النظام بس.
// - الدفع عند الاستلام: التطبيق مفيهوش أي دفع أونلاين، كل الطلبات كاش عند الاستلام (codAmount).
// - رسوم التوصيل وخصم أكتر من محل: من settings/app.
// - مفيش قايمة محافظات تغطية ولا سياسة استبدال في النظام، فمش بنكتبهم.
export function trustFacts(settings){
  const s=settings||{};
  const fee=num(s.defaultDeliveryFee);
  const multi=num(s.multiStoreDeliveryDiscountPercent);
  return {cashOnDelivery:true,deliveryFee:fee>0?fee:0,multiStoreDiscount:multi>0?multi:0};
}

// هل الصفحة العامة دي بتستقبل طلبات فعلًا؟
// شرط واحد بس: النشاط مفعّل + المحل مش موقوف مؤقتًا + الباقة سارية + نوعها «منتجات وطلبات».
// وعود الدفع والتوصيل بتظهر بس لما الدالة دي ترجّع true — صفحة تعريفية أو محل موقوف ممنوع يوعد بطلب.
export function orderableProfile(profile,now){
  const m=profile||{}, t=Number(now)||Date.now();
  if(!m||m.status!=='ACTIVE') return false;
  if(m.temporarilyClosed===true) return false;
  // متجر تابع للموقع (platformStore) اشتراكه دائم ومعفى منه، فبيبقى قابل للطلب مهما كان
  // تاريخ الانتهاء. متاجر الموقع زي «بصمة» بتتعمل بـ subEndsAt صفر فكانت بتتحسب «صفحة
  // تعريفية» ومبتعرضش منتجاتها. بنشترط الاتنين: إشارة المتجر التابع للموقع أو الاشتراك المعفى.
  // (النسخة العامة من المتجر فيها platformStore ومفيهاش subWaived، فالاتنين لازم يتقروا.)
  if(m.platformStore===true || m.subWaived===true) return true;
  if(String(m.subPlanType||'')!=='ORDERING') return false;
  return Number(m.subEndsAt||0)>t;
}
