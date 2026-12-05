// تصفح الزوار: المتاجر والمنتجات تظهر من غير حساب، والدخول مطلوب وقت الطلب بس.
// المتاجر بتتقرا من publicMerchantProfiles (نسخة عامة آمنة: اسم/نوع/عنوان/صورة بس — مفيش بيانات شغل).
// المنتجات بتتقرا من products المتاحة، والقواعد بتسمح بقراءتها للزائر (firestore.v32.guest-browse.fragment.rules).
// أسماء الحسابات التجريبية: TEST / DEMO / تجريب / تجربة / تست / ديمو (أو علامة isTest على الحساب)
const TEST_RE=/TEST|DEMO|تجريب|تجرب|تست|ديمو/i;
const esc0=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// هل الزائر يشوف تصفح المتاجر؟ مسارات الدخول والدعوات بتروح لصفحة الدخول زي ما هي.
export function shouldShowGuestBrowse(pathname, search, forceAuth){
  if(forceAuth) return false;
  const p=String(pathname||'').replace(/\/+$/,'');
  if(p==='/login'||p==='/register') return false;
  if(/[?&](team|shop|helper|staff|invite|join)=/.test(String(search||''))) return false;
  return true;
}
export function isTestStore(m){ return !!m&&(m.isTest===true||TEST_RE.test(String(m.businessName||''))); }
// المتاجر المسموح عرضها للزائر: نشِطة ومش تجريبية
export function visibleStores(merchants){
  return (merchants||[]).filter(m=>m && m.id && String(m.status||'ACTIVE').toUpperCase()==='ACTIVE' && !isTestStore(m));
}
// منتجات المتجر للزائر: المتاح للطلب بس
export function visibleProducts(products){
  return (products||[]).filter(p=>p && p.id && p.isActive!==false);
}
export function storeTypeLabel(m){
  if(!m) return '';
  return m.activityType || (m.isServiceProvider?'خدمة':'متجر');
}

export function storesHTML(merchants,{esc=esc0,money=n=>String(n)}={}){
  const list=visibleStores(merchants);
  if(!list.length) return `<p class="location-note">مفيش متاجر متاحة للعرض دلوقتي.</p>`;
  return `<div class="list-gap">${list.map(m=>`
    <div class="merchant-card" onclick="Guest.openStore('${esc(m.id)}')">
      <div class="logo">${m.logoUrl?`<img src="${esc(m.logoUrl)}" alt="">`:'<i class="fa-solid fa-shop"></i>'}</div>
      <div class="info"><h4>${esc(m.businessName)}</h4>
        <div class="meta">${m.rating?`<i class="fa-solid fa-star" style="color:var(--gold)"></i> ${esc(m.rating)} · `:''}${esc(storeTypeLabel(m))}${m.area?' · '+esc(m.area):''}</div>
      </div>
      <i class="fa-solid fa-chevron-left" style="color:var(--ink-soft)"></i>
    </div>`).join('')}</div>`;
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
  return `<div class="section-head"><h3>المنتجات</h3><span class="more" onclick="Guest.home()">رجوع للمتاجر</span></div>
    <p class="location-note">${esc(storeTypeLabel(store))}${store.area?' · '+esc(store.area):''} — الأسعار معروضة، والطلب بعد تسجيل الدخول.</p>
    ${productsHTML(products,{esc,money})}
    <button class="btn btn-primary" style="margin-top:14px" onclick="Guest.needLogin()"><i class="fa-solid fa-arrow-left"></i> سجل دخولك علشان تطلب</button>`;
}

// ---- الواجهة ----
export function install({db,getDocs,collection,query,where,limit,esc=esc0,money=n=>String(n)}){
  const el=()=>document.getElementById('guestScreen');
  let stores=null, cache={};
  const banner=()=>`<div class="card" style="border-color:var(--teal);margin-bottom:14px">
      <b style="font-size:14px">بتتفرج كضيف</b>
      <p class="location-note" style="margin:6px 0 10px">تشوف المتاجر والمنتجات عادي، وتسجل دخولك وقت الطلب.</p>
      <button class="btn btn-primary btn-sm" style="width:auto" onclick="Guest.needLogin()">دخول / حساب جديد</button>
    </div>`;
  const shell=(title,body)=>`<div class="guest-wrap" dir="rtl">
      <div class="guest-top">
        <div class="tb-title">${esc(title)}<small>على بابك</small></div>
        <button class="btn btn-primary btn-sm" style="width:auto" onclick="Guest.needLogin()">دخول</button>
      </div>
      ${body}
      <p class="location-note" style="margin-top:18px;text-align:center">على بابك — اطلب اللي محتاجه، وإحنا نوصلّه لحد بابك</p>
    </div>`;
  const paint=html=>{ const e=el(); if(e) e.innerHTML=html; };
  const fail=()=>paint(shell('المتاجر',`<div class="card"><b style="font-size:14px">التصفح من غير حساب لسه مش متاح</b>
      <p class="location-note" style="margin:6px 0 10px">سجل دخولك أو اعمل حساب، وهتشوف كل المتاجر والمنتجات.</p>
      <button class="btn btn-primary btn-sm" style="width:auto" onclick="Guest.needLogin()">دخول / حساب جديد</button></div>`));

  async function home(){
    if(stores){ paint(shell('المتاجر',banner()+storesHTML(stores,{esc,money}))); return; }
    paint(shell('المتاجر','<p class="location-note">بنحمّل المتاجر…</p>'));
    try{
      const snap=await getDocs(query(collection(db,'publicMerchantProfiles'),limit(60)));
      stores=visibleStores(snap.docs.map(d=>({...d.data(),id:d.data().id||d.id})));
      paint(shell('المتاجر',banner()+storesHTML(stores,{esc,money})));
    }catch(e){ console.warn('guest stores',e&&e.code); fail(); }
  }
  async function openStore(id){
    const store=(stores||[]).find(m=>m.id===id);
    if(cache[id]){ paint(shell(store?store.businessName:'المتجر',storePageHTML(store,cache[id],{esc,money}))); return; }
    paint(shell(store?store.businessName:'المتجر','<p class="location-note">بنحمّل المنتجات…</p>'));
    try{
      const snap=await getDocs(query(collection(db,'products'),where('merchantId','==',id),where('isActive','==',true),limit(60)));
      cache[id]=snap.docs.map(d=>({...d.data(),id:d.data().id||d.id}));
      paint(shell(store?store.businessName:'المتجر',storePageHTML(store,cache[id],{esc,money})));
    }catch(e){ console.warn('guest products',e&&e.code); fail(); }
  }
  return {home,openStore,paint,fail};
}
