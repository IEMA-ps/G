// تصفح الزوار: المتاجر والمنتجات تظهر من غير حساب، والدخول مطلوب وقت الطلب بس.
// المتاجر بتتقرا من publicMerchantProfiles (نسخة عامة آمنة: اسم/نوع/عنوان/صورة بس — مفيش بيانات شغل).
// المنتجات بتتقرا من products المتاحة، والقواعد بتسمح بقراءتها للزائر (firestore.v32.guest-browse.fragment.rules).
// قواعد مين يظهر للزائر (نشِط/تجريبي/مخفي/المنطقة/المواعيد) في store-visibility.js — نفس الملف اللي صفحة الحي (/area) بتستخدمه.
import {isSiteStore,storeLogo,openState,isTestStore,hiddenStoreIds,visibleStores,visibleProducts,storeTypeLabel,storeCategories,areaMatch,storesForArea,filterStores,shouldShowGuestBrowse} from './store-visibility.js?v=vis-1';
import {areaPageLink} from './area-pages.js?v=areas-1';
export {isSiteStore,storeLogo,openState,isTestStore,hiddenStoreIds,visibleStores,visibleProducts,storeTypeLabel,storeCategories,areaMatch,storesForArea,filterStores,shouldShowGuestBrowse};
const esc0=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function storesHTML(merchants,{esc=esc0,money=n=>String(n),q='',type='',now=Date.now()}={}){
  const list=filterStores(merchants,{q,type});
  if(!list.length) return `<div class="g-empty"><i class="fa-solid fa-store-slash"></i><b>مفيش متاجر بالاسم ده</b><span>جرّب كلمة تانية أو اختار «الكل».</span></div>`;
  return `<div class="g-list">${list.map(m=>{
    const logo=storeLogo(m);
    const state=openState(m,now);
    const badge=state?`<span class="g-badge ${state}">${state==='open'?'مفتوح':'مقفول'}</span>`:'';
    const meta=esc(storeTypeLabel(m));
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
  const list=visibleProducts(products);
  if(!list.length) return `<p class="hint-box">المتجر ده لسه مفيش فيه منتجات معروضة.</p>`;
  return '<div class="product-grid pl-list">'+list.map(p=>{
    const img=p.imageUrl?`<img class="pl-big" src="${esc(p.imageUrl)}" alt="" loading="lazy">`:`<span class="pl-icon" aria-hidden="true">🛒</span>`;
    const off=p.discountPercent>0?` <span class="pl-badge" style="color:var(--danger);font-size:11px">خصم ${esc(p.discountPercent)}%</span>`:'';
    return `<div class="pl-row">${img}
      <div class="pl-main"><div class="pl-title">${esc(p.title)}${off}</div>
        <div class="pl-meta"><span class="pl-price">${money(p.price)}</span>${p.unit?`<span class="pl-unit">${esc(p.unit)}</span>`:''}</div></div>
      <button type="button" class="pl-add" aria-label="اطلب ${esc(p.title)}" onclick="Guest.needLogin()">+</button></div>`;
  }).join('')+'</div>';
}

export function storePageHTML(store,products,{esc=esc0,money=n=>String(n)}={}){
  if(!store) return `<p class="hint-box">المتجر مش موجود.</p>`;
  return `<p class="g-store-meta">${esc(storeTypeLabel(store))} — الأسعار معروضة، والطلب بعد تسجيل الدخول.</p>
    <div class="g-sec-head"><h3>المنتجات</h3></div>
    ${productsHTML(products,{esc,money})}
    <button class="btn btn-primary" style="margin-top:14px" onclick="Guest.needLogin()"><i class="fa-solid fa-arrow-left"></i> سجل دخولك علشان تطلب</button>`;
}

// ---- الواجهة ----
export function install({db,getDocs,collection,query,where,limit,doc,getDoc,esc=esc0,money=n=>String(n),getArea=null}){
  const el=()=>document.getElementById('guestScreen');
  let stores=null, cache={}, q='', type='', hidden=new Set();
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
    const areaLink=area?areaPageLink(stores||[],area):'';
    const pageNote=areaLink?`<p class="g-note"><a href="${esc(areaLink)}">صفحة محلات ${esc(area.area||area.governorate)}</a></p>`:'';
    const body=list.length
      ? storesHTML(list,{esc,money,q,type})+(count?`<p class="g-count">${count} متجر</p>`:'')
      : `<div class="g-empty"><i class="fa-solid fa-store-slash"></i><b>لسه مفيش متاجر هنا</b><span>جرّب منطقة تانية من فوق.</span></div>`;
    return note()+areaNote+pageNote+body;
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
    }catch(e){ console.warn('guest stores',e&&e.code); fail(); }
  }
  async function openStore(id){
    const store=(stores||[]).find(m=>m.id===id);
    const title=store?store.businessName:'المتجر';
    const head=`<div class="g-sec-head"><h3>${esc(title)}</h3><button type="button" class="g-back" onclick="Guest.home()">رجوع للمتاجر</button></div>`;
    if(cache[id]){ paint(shell(head+storePageHTML(store,cache[id],{esc,money}),{search:false})); return; }
    paint(shell(head+'<p class="g-load">بنحمّل المنتجات…</p>',{search:false}));
    try{
      const snap=await getDocs(query(collection(db,'products'),where('merchantId','==',id),where('isActive','==',true),limit(60)));
      cache[id]=snap.docs.map(d=>({...d.data(),id:d.data().id||d.id}));
      paint(shell(head+storePageHTML(store,cache[id],{esc,money}),{search:false}));
    }catch(e){ console.warn('guest products',e&&e.code); fail(); }
  }
  return {home,openStore,paint,fail,
    search(v){ q=String(v||''); repaintList(); const i=document.getElementById('guestSearch'); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } },
    pickType(t){ type=String(t||''); repaintList(); },
    state(){ return {q,type}; }};
}
