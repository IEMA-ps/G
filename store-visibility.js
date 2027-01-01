// قواعد ظهور المتاجر للزائر — مصدر واحد للمتصفح (تصفح الزوار) ولصفحات الأحياء (/area) اللي بتتولد على السيرفر.
// ملف نقي من غير أي استيراد: بيشتغل في المتصفح وفي دالة Cloudflare Pages.
// أسماء الحسابات التجريبية: TEST / DEMO / تجريب / تجربة / تست / ديمو (أو علامة isTest على الحساب)
const TEST_RE=/TEST|DEMO|تجريب|تجرب|تست|ديمو/i;
// 469: المتجر التابع للموقع (platformStore) بيظهر لكل الزوار مهما كانت منطقتهم.
export const isSiteStore=m=>!!m&&m.platformStore===true;

// هل الزائر يشوف تصفح المتاجر؟ مسارات الدخول والدعوات بتروح لصفحة الدخول زي ما هي.
export function shouldShowGuestBrowse(pathname, search, forceAuth){
  if(forceAuth) return false;
  const p=String(pathname||'').replace(/\/+$/,'');
  if(p==='/login'||p==='/register') return false;
  if(/[?&](team|shop|helper|staff|invite|join)=/.test(String(search||''))) return false;
  // الوظايف محتاجة حساب عشان «قدّم» يتبعت: بنوديه على تسجيل الدخول ونرجّعه على نفس الوظيفة بعد الدخول، مش على تصفح المتاجر.
  if(p==='/customer/jobs'||/[?&]job=/.test(String(search||''))) return false;
  return true;
}
// اللوجو: بنعرض بس اللينكات الآمنة، وأي لوجو افتراضي بتاع المنصة بيتعامل كإنه مفيش لوجو.
const BRAND_LOGO=/\/(logo|brand-lockup|brand|icon-192|icon-512|maskable-512|apple-touch-icon|favicon)\.(svg|png|webp|jpg)$/i;
// لوجو بديل لبعض المتاجر المعروفة لما مفيش لوجو مرفوع (نفس سلوك تصفح الزوار على اللايف).
const PLATFORM_LOGO={'بصمة':'/img/basma-logo.png'};
// بنجرّب اللوجو الأول، وبعده صورة الغلاف (كروت المتاجر بتعرض صورة، وأي صورة أحسن من أيقونة فاضية).
export function storeLogo(m){
  const name=String((m&&m.businessName)||'').trim();
  const fallback=PLATFORM_LOGO[name]||'';
  const ok=url=>{
    const u=String(url||'').trim();
    if(!u||BRAND_LOGO.test(u.split('?')[0])) return '';
    if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(u)) return u;
    try{ const x=new URL(u); return x.protocol==='https:'?x.href:''; }catch(e){ return ''; }
  };
  return ok(m&&m.logoUrl) || ok(m&&m.coverMobileUrl) || ok(m&&m.coverUrl) || fallback;
}
// مفتوح/مقفول من مواعيد العمل لو موجودة في البروفايل العام، وإلا مفيش شارة.
export function openState(m, nowMs){
  const open=String((m&&m.openTime)||'').trim(), close=String((m&&m.closeTime)||'').trim();
  const parse=t=>{ const x=/^(\d{1,2}):(\d{2})$/.exec(t); return x?Number(x[1])*60+Number(x[2]):null; };
  const a=parse(open), b=parse(close);
  if(a==null||b==null) return null;
  const d=new Date(nowMs==null?Date.now():nowMs);
  const cur=d.getHours()*60+d.getMinutes();
  const inside=a<=b?(cur>=a&&cur<b):(cur>=a||cur<b);
  return inside?'open':'closed';
}

export function isTestStore(m){ return !!m&&(m.isTest===true||TEST_RE.test(String(m.businessName||''))); }
// المتاجر اللي الأدمن خفاها عن الزوار (settings/app → guestHiddenStores). فاضي أو مش موجود = كله ظاهر.
export function hiddenStoreIds(settings){
  const raw=settings&&settings.guestHiddenStores;
  if(!Array.isArray(raw)) return new Set();
  return new Set(raw.filter(x=>x!=null&&String(x).trim()).map(x=>String(x).trim()));
}
// المتاجر المسموح عرضها للزائر: نشِطة، مش تجريبية، ومش مخفية من الأدمن
export function visibleStores(merchants, hidden){
  const hid = hidden instanceof Set ? hidden
    : Array.isArray(hidden) ? new Set(hidden.map(String))
    : hiddenStoreIds(hidden);
  return (merchants||[]).filter(m=>m && m.id && String(m.status||'ACTIVE').toUpperCase()==='ACTIVE' && !isTestStore(m) && !hid.has(String(m.id)));
}
// منتجات المتجر للزائر: المتاح للطلب بس
export function visibleProducts(products){
  return (products||[]).filter(p=>p && p.id && p.isActive!==false);
}
export function storeTypeLabel(m){
  if(!m) return '';
  return m.activityType || (m.isServiceProvider?'خدمة':'متجر');
}

export function storeCategories(merchants){
  const seen=new Map();
  for(const m of visibleStores(merchants)){
    const t=String(storeTypeLabel(m)||'').trim();
    if(t&&!seen.has(t)) seen.set(t,0);
    if(t) seen.set(t,seen.get(t)+1);
  }
  return [...seen.keys()].sort((a,b)=>seen.get(b)-seen.get(a));
}

// مطابقة المتجر لمنطقة الزائر: المتجر لازم يكون مسجّل بنفس المحافظة (وبنفس المنطقة لو مسجلها).
// 474: المتجر اللي عنوانه مش بصيغة «المحافظة: … | المنطقة: …» ميتطابقش مع أي منطقة مختارة،
// بدل ما يتعرض لكل المحافظات. المتجر المسجل بمحافظة من غير منطقة بيظهر في كل مناطق محافظته.
export function areaMatch(m,area){
  if(!area||(!area.governorate&&!area.area)) return true;
  const addr=String((m&&m.address)||'').match(/^المحافظة: ([^|\r\n]+) \| المنطقة: ([^|\r\n]+)/);
  const gov=String((m&&m.governorate)||(addr?addr[1]:'')||'').trim();
  const ar=String((m&&m.area)||(addr?addr[2]:'')||'').trim();
  if(!gov) return false;
  if(area.governorate&&gov!==area.governorate) return false;
  if(area.area&&ar&&ar!==area.area) return false;
  return true;
}
// قايمة متاجر الزائر للمنطقة المختارة: متاجر الموقع (469) الأول + المتاجر المطابقة بس.
// 474: مفيش رجوع لكل المتاجر لما مفيش متجر مطابق — القايمة بتفضل متاجر الموقع بس.
export function storesForArea(merchants,area){
  const all=Array.isArray(merchants)?merchants:[];
  const matched=area?all.filter(m=>areaMatch(m,area)):all;
  const site=all.filter(isSiteStore);
  return {matched,site,list:area?[...site,...matched.filter(m=>!isSiteStore(m))]:all};
}
export function filterStores(merchants,{q='',type=''}={}){
  const term=String(q||'').trim().toLowerCase();
  return visibleStores(merchants).filter(m=>{
    if(type && String(storeTypeLabel(m)).trim()!==type) return false;
    if(!term) return true;
    return [m.businessName,storeTypeLabel(m)].some(v=>String(v||'').toLowerCase().includes(term));
  });
}
