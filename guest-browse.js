// تصفح الزوار: المتاجر والمنتجات تظهر من غير حساب، والدخول مطلوب وقت الطلب بس.
// بحث المتاجر: تطبيع عربي + ترخيم (store-search.js).
// المتاجر بتتقرا من publicMerchantProfiles (نسخة عامة آمنة: اسم/نوع/عنوان/صورة بس — مفيش بيانات شغل).
// المنتجات بتتقرا من products المتاحة، والقواعد بتسمح بقراءتها للزائر (firestore.v32.guest-browse.fragment.rules).
// أسماء الحسابات التجريبية: TEST / DEMO / تجريب / تجربة / تست / ديمو (أو علامة isTest على الحساب)
import * as StoreSearch from './store-search.js?v=search-1';
const TEST_RE=/TEST|DEMO|تجريب|تجرب|تست|ديمو/i;
// معرّف متجر «بصمة» — نفس BASMA.id في basma-store.js.
const BASMA_ID='merch_basma';
// 469: المتجر التابع للموقع (platformStore) بيظهر لكل الزوار مهما كانت منطقتهم.
const isSiteStore=m=>!!m&&m.platformStore===true;
const esc0=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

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
// لوجو احتياطي لمتاجر الموقع اللي معندهاش لوجو متسجل: بيتقرا من مسار ثابت في الموقع،
// فمش محتاج أي كتابة في النسخة العامة ولا ضغطة من الأدمن.
const PLATFORM_LOGO={'بصمة':'/img/basma-logo.png'};
export function storeLogo(m){
  const url=String((m&&m.logoUrl)||'').trim();
  const fallback=PLATFORM_LOGO[String((m&&m.businessName)||'').trim()]||'';
  if(!url||BRAND_LOGO.test(url.split('?')[0])) return fallback;
  if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(url)) return url;
  try{ const u=new URL(url); return u.protocol==='https:'?u.href:fallback; }catch(e){ return fallback; }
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
  const list=visibleStores(merchants).filter(m=>!(type && String(storeTypeLabel(m)).trim()!==type));
  // البحث بيفهم العربي بأي كتابة (أ/ا، ة/ه، ى/ي) وبيسمح بغلطة حرف، والنتايج مرتبة بالأقرب.
  return String(q||'').trim()? StoreSearch.searchStores(list,q,{typeLabel:storeTypeLabel}) : list;
}

export function storesHTML(merchants,{esc=esc0,money=n=>String(n),q='',type='',now=Date.now()}={}){
  const list=filterStores(merchants,{q,type});
  if(!list.length) return `<div class="g-empty"><i class="fa-solid fa-store-slash"></i><b>مفيش متاجر بالاسم ده</b><span>جرّب كلمة تانية أو اختار «الكل».</span></div>`;
  return `<div class="g-list">${list.map(m=>{
    const logo=storeLogo(m);
    const state=openState(m,now);
    const badge=state?`<span class="g-badge ${state}">${state==='open'?'فاتح دلوقتي':'مقفول'}</span>`:'';
    const prep=Number(m.prepMinutes)>0?Number(m.prepMinutes):0;
    const meta=esc(storeTypeLabel(m))+(prep?` · ${prep} د` : '');
    return `<div class="g-card big${logo?'':' no-logo'}" onclick="Guest.openStore('${esc(m.id)}')">
      <div class="g-cover">${logo?`<img src="${esc(logo)}" alt="" loading="lazy">`:'<i class="fa-solid fa-shop"></i>'}${badge}</div>
      <div class="g-row">
        <div class="g-body"><div class="g-name">${esc(m.businessName)}</div><div class="g-meta">${meta}</div></div>
        <i class="fa-solid fa-chevron-left g-chev"></i>
      </div>
    </div>`;
  }).join('')}</div>`;
}

export function productsHTML(products,{esc=esc0,money=n=>String(n)}={}){
  // منتجات التصميمات (design_*) بتظهر في متجر بصمة بس — مش في فكرة.
  const list=visibleProducts(products).filter(p=>!p.designId);
  if(!list.length) return `<p class="hint-box">المتجر ده لسه مفيش فيه منتجات معروضة.</p>`;
  // كارت المنتج: صورة فوق (١:١)، اسم، سعر، وزرار إضافة — نفس الترتيب اللي الـ CSS بيستناه في product-list.css
  return '<div class="product-grid pl-list">'+list.map(p=>{
    const img=p.imageUrl?`<img class="pl-big" src="${esc(p.imageUrl)}" alt="" loading="lazy">`:`<span class="pl-icon" aria-hidden="true">🛒</span>`;
    const off=p.discountPercent>0?`<span class="pl-badges"><span class="pl-badge pl-badge-disc">خصم ${esc(p.discountPercent)}%</span></span>`:'';
    return `<div class="pl-row">
      <button type="button" class="pl-open" aria-label="تفاصيل ${esc(p.title)}" onclick="Guest.openProduct('${esc(p.id)}')">
        <span class="pl-shot">${img}${off}</span>
        <span class="pl-main">
          <span class="pl-title">${esc(p.title)}</span>
          <span class="pl-meta"><span class="pl-price">${money(p.price)}</span>${p.unit?`<span class="pl-unit">${esc(p.unit)}</span>`:''}</span>
        </span>
      </button>
      <button type="button" class="pl-add" aria-label="اطلب ${esc(p.title)}" onclick="Guest.needLogin()"><i class="fa-solid fa-cart-plus" aria-hidden="true"></i> أضف</button>
    </div>`;
  }).join('')+'</div>';
}

// صفحة منتج للزائر: صورة ووصف وألوان ومقاسات وسعر — من غير أي بيانات متجر خاصة (رقم/عنوان/مبيعات).
// أي محاولة طلب بتوديه لتسجيل الدخول.
export function productPageHTML(p,{esc=esc0,money=n=>String(n),storeName=''}={}){
  if(!p) return `<p class="hint-box">المنتج مش موجود.</p>`;
  const img=p.imageUrl?`<img class="pd-hero" src="${esc(p.imageUrl)}" alt="${esc(p.title||'')}" loading="lazy">`
    :`<div class="pd-hero-ph" aria-hidden="true">🛒</div>`;
  const sizes=p.sizes&&typeof p.sizes==='object'?Object.keys(p.sizes):[];
  const colors=Array.isArray(p.colors)?p.colors.filter(c=>c&&c.label):[];
  const sizeChips=sizes.length?`<div class="pd-block"><div class="pd-lbl">المقاسات</div><div class="pd-chips">${sizes.map(k=>`<span class="pd-chip">${esc(k)}${Number(p.sizes[k])&&Number(p.sizes[k])!==Number(p.price)?` — ${money(Number(p.sizes[k]))}`:''}</span>`).join('')}</div></div>`:'';
  const colorChips=colors.length?`<div class="pd-block"><div class="pd-lbl">الألوان المتاحة</div><div class="pd-chips">${colors.map(c=>`<span class="pd-chip"><span class="pd-dot" style="background:${esc(c.hex||'#eee')}"></span>${esc(c.label)}</span>`).join('')}</div></div>`:'';
  return `<div class="pd-wrap">
    ${img}
    <div class="pd-card">
      ${storeName?`<div class="pd-store"><i class="fa-solid fa-store" aria-hidden="true"></i>${esc(storeName)}</div>`:''}
      <h3 class="pd-title">${esc(p.title||'')}</h3>
      <div class="pd-price"><b>${money(p.price)}</b>${p.unit?`<span class="unit">${esc(p.unit)}</span>`:''}</div>
      <p class="pd-desc">${esc(p.description||'لا يوجد وصف')}</p>
      ${colorChips}${sizeChips}
    </div>
    <p class="pd-note">الأسعار معروضة للكل — والطلب بعد تسجيل الدخول.</p>
    <button class="btn btn-primary pd-cta" onclick="Guest.needLogin()"><i class="fa-solid fa-cart-plus" aria-hidden="true"></i> سجل دخولك علشان تطلب</button>
  </div>`;
}

// كارت «بصمة» في أول صفحة فكرة للزائر — تصميمات المصممين على هودي وتيشيرت.
export function basmaCardHTML({esc=esc0}={}){
  return `<div class="g-card" style="border-color:var(--gold,#c8892a);background:var(--gold-tint,#fdf3e3);margin-bottom:12px" onclick="Guest.basma()">
    <div class="g-row"><div class="g-body">
      <div class="g-name">بصمة</div>
      <div class="g-meta">تصميمات مصممين على هودي وتيشيرت</div>
    </div><i class="fa-solid fa-chevron-left g-chev"></i></div>
  </div>`;
}

// صفحة بصمة للزائر: نفس ديكور صفحة المتجر في فكرة بالحرف (سطر تعريفي، عنوان «المنتجات»,
// كروت بنفس الترتيب والحجم، وزرار الطلب في الآخر) — اللي بيتغيّر هو الصورة: موك أب الهودي.
// الهيدر وزرار الرجوع مسؤولية اللي بينادي (openStore/basma) عشان يبقى هيدر واحد بس.
export function basmaPageHTML(designs,{esc=esc0,money=n=>String(n),image=null,view=null,store=null}={}){
  const list=(designs||[]).filter(d=>d&&d.status==='APPROVED');
  const head=`<p class="g-store-meta">${esc(store?storeTypeLabel(store):'دعاية وإعلان ومطبوعات')} — الأسعار معروضة، والطلب بعد تسجيل الدخول.</p>
    <div class="g-sec-head"><h3>المنتجات</h3></div>`;
  const cta=`<button class="btn btn-primary" style="margin-top:14px" onclick="Guest.needLogin()"><i class="fa-solid fa-arrow-left"></i> سجل دخولك علشان تطلب</button>`;
  if(!list.length) return head+`<div class="g-empty"><i class="fa-solid fa-shirt"></i><b>لسه مفيش تصميمات منشورة</b><span>أول ما تصميم يتعتمد بسعره هيظهر هنا.</span></div>`;
  return head+'<div class="product-grid pl-list">'+list.map(d=>{
    // كل بيانات البطاقة من resolver واحد (صورة الهودي + سعره + المقاسات) لو اتبعت من التطبيق
    const info=(typeof view==='function'?view(d):null)||{};
    const price=Number(info.price)||Number(d.hoodiePrice)||Number(d.price)||0;
    const sizes=Array.isArray(info.sizes)?info.sizes:[];
    // صورة العرض: موك أب الهودي (اللي بيتباع فعلاً) — أو صورة التصميم المسطحة لو مفيش موك أب.
    const src=info.image||(typeof image==='function'?image(d):'')||d.imageUrl||'';
    const img=src?`<img class="pl-big" src="${esc(src)}" alt="" loading="lazy">`:`<span class="pl-icon" aria-hidden="true">👕</span>`;
    // المقاسات في نفس مكان «الوحدة» في كارت فكرة — نفس الحجم والترتيب بالظبط.
    const unit=sizes.length?`<span class="pl-unit">${esc(info.garment||'هودي')} · المقاسات: ${esc(sizes.join(' · '))}</span>`:'';
    return `<div class="pl-row">
      <button type="button" class="pl-open" aria-label="تفاصيل ${esc(d.title||'تصميم')}" onclick="Guest.openDesign('${esc(d.id||'')}')">
        <span class="pl-shot">${img}</span>
        <span class="pl-main">
          <span class="pl-title">${esc(d.title||'تصميم')}</span>
          <span class="pl-meta">${price>0?`<span class="pl-price">${money(price)}</span>`:''}${unit}</span>
        </span>
      </button>
      <button type="button" class="pl-add" aria-label="اطلب ${esc(d.title||'تصميم')}" onclick="Guest.needLogin()"><i class="fa-solid fa-cart-plus" aria-hidden="true"></i> أضف</button>
    </div>`;
  }).join('')+'</div>'+cta;
}

export function storePageHTML(store,products,{esc=esc0,money=n=>String(n),designsStore=false}={}){
  if(!store) return `<p class="hint-box">المتجر مش موجود.</p>`;
  return `${designsStore?basmaCardHTML({esc}):''}
    <p class="g-store-meta">${esc(storeTypeLabel(store))} — الأسعار معروضة، والطلب بعد تسجيل الدخول.</p>
    <div class="g-sec-head"><h3>المنتجات</h3></div>
    ${productsHTML(products,{esc,money})}
    <button class="btn btn-primary" style="margin-top:14px" onclick="Guest.needLogin()"><i class="fa-solid fa-arrow-left"></i> سجل دخولك علشان تطلب</button>`;
}

// ---- الواجهة ----
export function install({db,getDocs,collection,query,where,limit,doc,getDoc,esc=esc0,money=n=>String(n),getArea=null,isBasmaStore=null,designImage=null,designView=null}){
// صور المتاجر بقت في مستند منفصل (publicStoreMedia) عشان الرئيسية ماتنزّلش صور كل المتاجر.
// بنجيب صور الكروت الظاهرة بس، ولو المستند مش موجود أو القواعد لسه مش منشورة بنفضل على حقول البروفايل القديمة.
const MEDIA_KEYS=['logoUrl','coverUrl','coverMobileUrl'];
async function hydrateMedia(list){
  // بنجيب صور المتاجر اللي البروفايل مش فيه لوجو بس — الباقي عنده صورته أصلًا
  const ids=(list||[]).filter(m=>m&&m.id&&!m.logoUrl).slice(0,12).map(m=>m.id);
  if(!ids.length) return false;
  // نجرب أول متجر الأول: لو القراءة نفسها مرفوضة (المجموعة لسه مش موجودة/القواعد مش منشورة)
  // منكملش باقي الطلبات — مش بنضيف طلبات فاشلة على كل فتحة.
  try{ await getDoc(doc(db,'publicStoreMedia',String(ids[0]))); }
  catch(e){ return false; }
  let changed=false;
  await Promise.all(ids.map(async id=>{
    try{
      const snap=await getDoc(doc(db,'publicStoreMedia',String(id)));
      if(!snap||!snap.exists()) return;
      const media=snap.data()||{};
      const m=(list||[]).find(x=>String(x.id)===String(id)); if(!m) return;
      for(const k of MEDIA_KEYS){
        if(!m[k]&&typeof media[k]==='string'&&media[k].trim()){ m[k]=media[k]; changed=true; }
      }
    }catch(e){ /* fallback: نحتفظ بحقول البروفايل */ }
  }));
  return changed;
}
async function hydrateOne(store){
  if(!store||!store.id) return;
  if(store.logoUrl&&store.coverUrl&&store.coverMobileUrl) return;
  try{
    const snap=await getDoc(doc(db,'publicStoreMedia',String(store.id)));
    if(snap&&snap.exists()){ const media=snap.data()||{}; for(const k of MEDIA_KEYS){ if(!store[k]&&media[k]) store[k]=media[k]; } }
  }catch(e){ /* fallback */ }
}

  // متجر «بصمة» بيتعرف عليه بالعلامة designsStore أو بالاسم — ونفس القاعدة في basma-store.js.
  const isBasmaFn=m=>{ try{ return typeof isBasmaStore==='function' ? !!isBasmaStore(m) : !!(m&&(m.designsStore===true||String(m.businessName||'').trim()==='بصمة')); }catch(e){ return false; } };
  const el=()=>document.getElementById('guestScreen');
  let stores=null, cache={}, q='', type='', hidden=new Set(), lastStore='', basmaRows=[];
  const areaNow=()=>{ try{ return typeof getArea==='function'?getArea():null; }catch(e){ return null; } };
  const areaLabel=()=>{ const a=areaNow(); return a?String(a.area||a.governorate||''):'كل مصر'; };
  const note=()=>`<p class="g-note">بتتفرج كضيف — سجّل دخولك وقت الطلب. <button type="button" onclick="Guest.needLogin()">دخول / حساب جديد</button></p>`;
  const chips=()=>{
    const types=storeCategories(stores||[]);
    const one=(t,label)=>`<button type="button" class="g-chip${type===t?' on':''}" onclick="Guest.pickType('${esc(t)}')">${esc(label)}</button>`;
    return `<div class="g-chips">${one('','الكل')}${types.map(t=>one(t,t)).join('')}</div>`;
  };
  const shell=(body,{search=true}={})=>`<div class="guest-wrap" dir="rtl">
      <div class="g-top">
        <button type="button" class="g-place" onclick="Guest.areaPrompt()" aria-label="تغيير منطقتك"><i class="fa-solid fa-location-dot"></i><span>${esc(areaLabel())}</span><i class="fa-solid fa-chevron-down" style="font-size:10px;opacity:.6"></i></button>
        <a class="g-jobs" href="/jobs" aria-label="وظايف متاحة"><i class="fa-solid fa-briefcase" aria-hidden="true"></i>وظايف</a>
        <button type="button" class="g-theme" data-theme-toggle aria-label="تبديل الوضع الليلي" title="الوضع الليلي"><span class="theme-ic" aria-hidden="true"></span></button>
        <button type="button" class="g-login" onclick="Guest.needLogin()">دخول</button>
      </div>
      ${search?`<div class="g-search"><i class="fa-solid fa-magnifying-glass"></i><input id="guestSearch" type="search" placeholder="دوّر على متجر أو نوع خدمة" value="${esc(q)}" oninput="Guest.search(this.value)"></div>`:''}
      <div id="guestChips">${search?chips():''}</div>
      <div id="guestBody">${body}</div>
      <p class="g-foot">على بابك — اطلب اللي محتاجه، وإحنا نوصلّه لحد بابك</p>
    </div>`;
  const paint=html=>{ const e=el(); if(e) e.innerHTML=html; };
  const body=()=>{ const e=document.getElementById('guestBody'); return e; };
  const fail=()=>paint(shell(`<div class="g-empty"><i class="fa-solid fa-triangle-exclamation"></i><b>التصفح مش متاح دلوقتي</b><span>جرّب تاني بعد شوية، أو سجّل دخولك.</span></div>`,{search:false}));

  function listBody(){
    // 474: مفيش fallback لكل المتاجر — المنطقة اللي مفيهاش متجر مطابق بتعرض متاجر الموقع بس.
    const area=areaNow(), {matched,list}=storesForArea(stores||[],area);
    const count=filterStores(list,{q,type}).length;
    const areaNote=!area?'' : matched.length
      ? `<p class="g-note">بتشوف متاجر ${esc(area.area||area.governorate)} بس <button type="button" onclick="Guest.areaPrompt()">تغيير المنطقة</button></p>`
      : `<p class="g-note">لسه مفيش متاجر في ${esc(area.area||area.governorate)} — دي متاجر على بابك بس <button type="button" onclick="Guest.areaPrompt()">تغيير المنطقة</button></p>`;
    const body=list.length
      ? storesHTML(list,{esc,money,q,type})+(count?`<p class="g-count">${count} متجر</p>`:'')
      : `<div class="g-empty"><i class="fa-solid fa-store-slash"></i><b>لسه مفيش متاجر هنا</b><span>جرّب منطقة تانية من فوق.</span></div>`;
    return note()+areaNote+body;
  }
  function repaintList(){
    const b=body(); if(b) b.innerHTML=listBody();
    const c=document.getElementById('guestChips'); if(c) c.innerHTML=chips();
  }
  async function home(){
    if(stores){ paint(shell(listBody())); return; }
    paint(shell('<p class="g-load">بنحمّل المتاجر…</p>',{search:false}));
    try{
      // إعدادات الموقع (settings/app) فيها قايمة المتاجر اللي الأدمن خفاها عن الزوار.
      // قايمة الإخفاء لازم تبقى معروفة قبل الرسم: لو الإعدادات اتأخرت أو فشلت، بنفشل مقفولين
      // (منعرضش ولا متجر) بدل ما نعرض متاجر مخفية — والزر بيرجع يحاول تاني.
      const snapP=getDocs(query(collection(db,'publicMerchantProfiles'),limit(60))).catch(()=>null);
      let st=null;
      try{
        st=await Promise.race([
          getDoc(doc(db,'settings','app')),
          new Promise((_,rej)=>setTimeout(()=>rej(new Error('settings-timeout')),10000)),
        ]);
      }catch(e){ st=null; }
      if(!(st&&typeof st.exists==='function')){
        paint(shell('<p class="g-load">مش قادرين نجهّز المتاجر دلوقتي.</p><button class="btn btn-ghost btn-sm" style="width:auto;margin:0 0 12px" type="button" onclick="Guest.home()">حاول تاني</button>',{search:false}));
        return;
      }
      hidden=hiddenStoreIds(st.exists()?st.data():null);
      const snap=await snapP;
      if(!snap){ fail(); return; }
      stores=visibleStores(snap.docs.map(d=>({...d.data(),id:d.data().id||d.id})),hidden);
      paint(shell(listBody()));
      hydrateMedia(stores).then(ch=>{ if(ch) repaintList(); });
    }catch(e){ console.warn('guest stores',e&&e.code); fail(); }
  }
  // التصميمات المعتمدة: مصدر واحد للصفحة ولصفحة التصميم (openDesign).
  async function loadDesigns(){
    const snap=await getDocs(query(collection(db,'designs'),where('status','==','APPROVED'),limit(60)));
    basmaRows=snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(Number(b.approvedAt)||0)-(Number(a.approvedAt)||0));
    return basmaRows;
  }
  async function openStore(id){
    lastStore=String(id||'');
    const store=(stores||[]).find(m=>m.id===id);
    await hydrateOne(store);
    const isDesignsStore=!!store && String(store.businessName||'').trim()==='فكرة';
    const isBasma=isBasmaFn(store);
    const title=store?store.businessName:'المتجر';
    const head=`<div class="g-sec-head"><h3>${esc(title)}</h3><button type="button" class="g-back" onclick="Guest.home()">رجوع للمتاجر</button></div>`;
    // متجر بصمة منتجاته هي تصميمات المصممين المعتمدة (مش منتجات عادية)
    if(isBasma){ return openBasmaStore(head); }
    if(cache[id]){ paint(shell(head+storePageHTML(store,cache[id],{esc,money,designsStore:isDesignsStore}),{search:false})); return; }
    paint(shell(head+'<p class="g-load">بنحمّل المنتجات…</p>',{search:false}));
    try{
      const snap=await getDocs(query(collection(db,'products'),where('merchantId','==',id),where('isActive','==',true),limit(60)));
      cache[id]=snap.docs.map(d=>({...d.data(),id:d.data().id||d.id}));
      paint(shell(head+storePageHTML(store,cache[id],{esc,money,designsStore:isDesignsStore}),{search:false}));
    }catch(e){ console.warn('guest products',e&&e.code); fail(); }
  }
  // صفحة منتج الزائر: بندوّر على المنتج في الكاش بتاع المتاجر اللي اتفتحت.
  function openProduct(id){
    let prod=null, storeId='';
    for(const sid of Object.keys(cache)){
      const found=(cache[sid]||[]).find(p=>String(p.id)===String(id));
      if(found){ prod=found; storeId=sid; break; }
    }
    if(!prod){ fail(); return; }
    const st=(stores||[]).find(m=>m.id===storeId);
    const storeName=st?String(st.businessName||''):'';
    const head=`<div class="g-sec-head"><h3>${esc(storeName||'المنتج')}</h3><button type="button" class="g-back" onclick="Guest.openStore('${esc(storeId)}')">رجوع للمتجر</button></div>`;
    paint(shell(head+productPageHTML(prod,{esc,money,storeName}),{search:false}));
  }
  // صفحة متجر «بصمة» للزائر: نفس التصميمات المعتمدة، جوه صفحة المتجر — بهيدر واحد بس (هيدر المتجر).
  async function openBasmaStore(head){
    const store=(stores||[]).find(m=>m.id===lastStore)||null;
    paint(shell(head+'<p class="g-load">بنحمّل التصميمات…</p>',{search:false}));
    try{
      const rows=await loadDesigns();
      paint(shell(head+basmaPageHTML(rows,{esc,money,image:designImage,view:designView,store}),{search:false}));
    }catch(e){ paint(shell(head+basmaPageHTML([],{esc,money,image:designImage,view:designView,store}),{search:false})); }
  }
  // «بصمة» للزائر: تصميمات المصممين المعتمدة. محتاجة قواعد v310 (قراءة التصميم المعتمد للكل).
  async function basma(){
    const head=`<div class="g-sec-head"><h3>بصمة</h3><button type="button" class="g-back" onclick="Guest.basmaBack()">رجوع</button></div>`;
    const store=(stores||[]).find(m=>m.id===BASMA_ID)||null;
    paint(shell(head+'<p class="g-load">بنحمّل التصميمات…</p>',{search:false}));
    try{
      const rows=await loadDesigns();
      paint(shell(head+basmaPageHTML(rows,{esc,money,image:designImage,view:designView,store}),{search:false}));
    }catch(e){ paint(shell(head+basmaPageHTML([],{esc,money,image:designImage,view:designView,store}),{search:false})); }
  }
  // صفحة تصميم للزائر (من كارت بصمة): نفس صفحة المنتج في فكرة، والطلب بيوديه لتسجيل الدخول.
  function openDesign(id){
    const d=(basmaRows||[]).find(x=>String(x.id)===String(id));
    if(!d){ basma(); return; }
    const info=(typeof designView==='function'?designView(d):null)||{};
    const price=Number(info.price)||Number(d.hoodiePrice)||Number(d.price)||0;
    const sizes=Array.isArray(info.sizes)?info.sizes:[];
    const sizesMap={}; sizes.forEach(k=>{ sizesMap[k]=price; });
    const src=info.image||(typeof designImage==='function'?designImage(d):'')||d.imageUrl||'';
    const prod={title:d.title||'تصميم', imageUrl:src, price, unit:'هودي',
      description:d.description||`تصميم ${d.designerName?'من '+d.designerName:''} — مطبوع على هودي، والمقاسات المتاحة فوق.`,
      sizes:sizesMap};
    const head=`<div class="g-sec-head"><h3>بصمة</h3><button type="button" class="g-back" onclick="Guest.basma()">رجوع</button></div>`;
    paint(shell(head+productPageHTML(prod,{esc,money,storeName:'بصمة'}),{search:false}));
  }
  function basmaBack(){ if(lastStore) openStore(lastStore); else home(); }
  return {home,openStore,openProduct,openDesign,basma,basmaBack,paint,fail,
    search(v){ StoreSearch.preload(); q=String(v||''); repaintList(); const i=document.getElementById('guestSearch'); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } },
    pickType(t){ type=String(t||''); repaintList(); },
    state(){ return {q,type}; }};
}
