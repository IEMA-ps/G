// لوحة التاجر (الرئيسية/المنتجات/الطلبات/المطبخ/التقارير/التقييمات/الملف) — موديول بيتحمّل لما التاجر يفتح لوحته بس.
// مش جزء من أول تحميل الموقع. app.js بيمرّر كائن سياق فيه getters، وكل رسم بياخد القيم الحالية.
let FeatureFlags,Kitchen,MERCHANT_STATUS,MerchantPlans,MerchantRatings,RoleMode,S,Services,SharedCatalog,ShopReport,StoreHours,StorePhoto,academyOwnerCard,alertsCardHTML,closedQueueList,db,doc,emptyState,ensureRatingsSub,esc,flashActive,flashLeft,fmtDate,fmtMoney,getCategory,getDoc,getMerchant,hlCardHTML,merchantContactCard,merchantPaywall,onboardingCard,osOwnerCardHTML,phonesOf,providerBookingsView,providerCodesHTML,renderMain,roundMoney,shopProviderCard,sizeTag,starsRow,storePageCard,storePauseCard,stuIsTeacher,subBanner,subOrderCard,typeLabel;
let ctx=null;
export function init(c){ ctx=c; }
function sync(){ ({FeatureFlags,Kitchen,MERCHANT_STATUS,MerchantPlans,MerchantRatings,RoleMode,S,Services,SharedCatalog,ShopReport,StoreHours,StorePhoto,academyOwnerCard,alertsCardHTML,closedQueueList,db,doc,emptyState,ensureRatingsSub,esc,flashActive,flashLeft,fmtDate,fmtMoney,getCategory,getDoc,getMerchant,hlCardHTML,merchantContactCard,merchantPaywall,onboardingCard,osOwnerCardHTML,phonesOf,providerBookingsView,providerCodesHTML,renderMain,roundMoney,shopProviderCard,sizeTag,starsRow,storePageCard,storePauseCard,stuIsTeacher,subBanner,subOrderCard,typeLabel}=ctx); }
export function renderMerchantDashboard(){ sync();
  { const _pw = merchantPaywall(); if(_pw) return _pw; }
  const m = S.myMerchant;
  if(S.merchantNoLink) return `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><h4>حسابك غير مربوط بأي متجر</h4><p>حسابك اتحدد كتاجر، بس لسه مش مربوط بمتجر. كلّم الإدارة عشان تربطه بمتجرك الصحيح.</p></div>`;
  if(!m&&S.myMerchantMissing) return `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><h4>حسابك مربوط بنشاط مش موجود</h4><p>سجل نشاطك مش لاقيينه. كلّم الدعم علشان يتصلح، وفي الوقت ده تقدر تكمل كعميل.</p>${RoleMode.canShop(S.realRole)?'<button class="btn btn-primary" onclick="switchRoleMode(true)">واجهة العميل</button>':''}</div>`;
  if(!m) return emptyState('fa-hourglass-half','جاري تحميل بيانات نشاطك','');
  if(Services.isAcademy(m)) return academyOwnerCard(); // الأكاديمية: شاشتها الرئيسية هي الفرق، مفيش لوحة حجوزات
  if(m.status==='PENDING') return `<div class="empty-state"><i class="fa-solid fa-clock"></i><h4>طلبك قيد المراجعة</h4><p>الإدارة بتراجع بيانات متجرك. لما توافق وتفعّله هيوصلك إشعار.</p></div>`;
  if(m.status==='REJECTED') return `<div class="empty-state"><i class="fa-solid fa-circle-xmark"></i><h4>طلب انضمام المتجر مرفوض</h4><p>${esc(m.rejectionReason||'كلّم الإدارة عشان تعرف السبب وتطلب مراجعة تانية.')}</p></div>`;
  if(m.status==='SUSPENDED') return `<div class="empty-state"><i class="fa-solid fa-ban"></i><h4>متجرك معلّق حاليًا</h4><p>كلّم الإدارة عشان تعرف السبب.</p></div>`;
  if(Services.isServiceProvider(m)){
    return providerBookingsView();
  }
  if(MerchantPlans.modeOf(m)==='PROFILE') return `<div class="card"><h3>صفحتك التعريفية</h3><p style="line-height:1.8">العملاء يقدروا يشوفوا عنوانك واللوكيشن بس. أرقامك بتفضل عند إدارة على بابك، والتواصل مع العملاء بيتم عن طريقها. لو عايز تعرض منتجات وتستقبل طلبات، اختار باقة الطلبات.</p>${merchantContactCard(m)}<button class="btn btn-primary" onclick="go('m_profile')">تعديل بيانات الصفحة</button><button class="btn btn-ghost" style="margin-top:10px" onclick="go('m_subscription')">اشتراكي والباقات</button></div>${storePageCard(m)}${storePauseCard(m)}`;
  const subs = S.mySubOrders||[];
  const pending = subs.filter(s=>s.status==='SENT_TO_MERCHANT').length;
  const _sb = subBanner();
  const delivered = subs.filter(s=>s.status==='DELIVERED').length;
  const revenue = subs.filter(s=>s.status==='DELIVERED').reduce((a,s)=>a+s.subtotal,0);
  const myProds = S.myProducts||[];
  return `
    ${_sb}
    <div class="stat-grid" style="margin-top:14px">
      <div class="stat-card" style="cursor:pointer" onclick="go('m_orders')"><div class="num">${pending}</div><div class="lbl">طلبات جديدة</div></div>
      <div class="stat-card"><div class="num">${delivered}</div><div class="lbl">طلبات مكتملة</div></div>
      <div class="stat-card"><div class="num">${myProds.length}</div><div class="lbl">منتجاتي</div></div>
      <div class="stat-card"><div class="num">${fmtMoney(revenue)}</div><div class="lbl">إجمالي المبيعات</div></div>
    </div>
    ${osOwnerCardHTML()}
    ${StorePhoto.isOn(S.settings)&&S.myMerchant?StorePhoto.promptHTML(S.myMerchant,Services.isServiceProvider(S.myMerchant),esc):''}
    ${onboardingCard()}
    ${storePageCard(m)}${storePauseCard(m)}
    <div class="section-head"><h3>أحدث الطلبات</h3><span class="more" onclick="go('m_orders')">عرض الكل</span></div>
    ${subs.slice(0,4).length? `<div class="list-gap">${subs.slice(0,4).map(subOrderCard).join('')}</div>` : emptyState('fa-receipt','لا توجد طلبات بعد','')}
  `;
}
export function renderMerchantProducts(){ sync();
  if(MerchantPlans.modeOf(S.myMerchant)==='PROFILE') return emptyState('fa-store','باقتك تعريفية فقط','لوكيشن وأرقام تواصل بدون منتجات أو طلبات');
  { const _pw = merchantPaywall(); if(_pw) return _pw; }
  const m = S.myMerchant;
  if(!m || m.status!=='ACTIVE') return emptyState('fa-lock','متجرك غير مفعّل بعد','لا يمكنك إضافة منتجات حتى تتم الموافقة على متجرك');
  if(S.catalogOpen) return SharedCatalog? `<button class="btn btn-ghost" onclick="SharedCatalog.close()">رجوع لمنتجاتي</button>`+SharedCatalog.render() : '<div class="hint-box">بنحمّل الكتالوج المشترك…</div>';
  const prods = S.myProducts||[];
  // v294: منتجات قسمها اتشال أو مش موجود في الأقسام النشطة — تنبيه واضح للتاجر بدل ما تختفي من غير ما يعرف.
  const activeCatIds = new Set((S.categories||[]).filter(c=>c.isActive!==false).map(c=>c.id||c._id));
  const noCatProds = prods.filter(p=>!activeCatIds.has(p.categoryId));
  return `
    ${noCatProds.length?`<div class="note" style="border-color:#E9C08F;background:#FFF3E2;color:#7A4A12;margin-bottom:12px"><b>${noCatProds.length} منتج محتاج قسم</b><div style="font-size:12.5px;margin-top:4px">قسمهم اتشال أو مش موجود، فمش بيظهروا في أي قسم للعملاء. افتح المنتج واختار قسم: ${noCatProds.slice(0,3).map(p=>esc(p.title)).join('، ')}${noCatProds.length>3?' وغيره':''}</div></div>`:''}
    <button class="btn btn-primary" style="margin-bottom:12px" onclick="SharedCatalog.open()">اختار من كتالوج المنتجات</button>
    <button class="btn btn-primary" style="margin-bottom:12px" onclick="ProductSheet.open()"><i class="fa-solid fa-file-excel"></i> رفع شيت Excel بالمنتجات</button>
    ${FeatureFlags.isOn(S.settings,'pasteProductsEnabled')?`<button class="btn btn-primary" style="margin-bottom:12px" onclick="ProductPaste.open()"><i class="fa-solid fa-paste"></i> إضافة منتجات من رسالة</button>`:''}
    <button class="btn btn-primary" style="margin-bottom:16px" onclick="openProductForm()"><i class="fa-solid fa-plus"></i> إضافة منتج جديد</button>
    ${prods.length? `<div class="mgmt-prod-grid">${prods.map(p=>{
      const cat=(getCategory(p.categoryId)||{});
      const lead=p.imageUrl?`<img class="pl-big" src="${esc(p.imageUrl)}" alt="" loading="lazy">`:`<span class="pl-icon" aria-hidden="true">${esc(cat.iconEmoji||'🛒')}</span>`;
      return `<div class="card mgmt-prod-card"${p.isActive===false?' style="opacity:.55"':''}>
        ${lead}
        <div class="pl-title">${esc(p.title)}</div>
        <div class="pl-meta"><span class="pl-price"><span class="price">${fmtMoney(p.price)}</span>${p.oldPrice&&p.oldPrice>p.price?`<span class="old-price">${fmtMoney(p.oldPrice)}</span>`:''}</span></div>
        <div class="mgmt-prod-meta">${flashActive(p)?`<span style="color:var(--danger);font-weight:700">⏰ ${fmtMoney(p.flashPrice)} (${flashLeft(p)}) · </span>`:''}مخزون <span style="color:${p.stock<=0?'var(--danger)':p.stock<=5?'var(--warning)':'inherit'};font-weight:${p.stock<=5?'800':'400'}">${p.stock}</span>${p.stock<=0?' <span style="color:var(--danger)">(نفذ)</span>':p.stock<=5?' <span style="color:var(--warning)">(منخفض)</span>':''} ${p.isActive===false?' · <span style="color:var(--danger)">متوقف</span>':''}</div>
        <div class="mgmt-prod-actions">
          <button class="icon-btn" style="background:${p.isActive===false?'var(--success-tint);color:var(--success)':'var(--gold-tint);color:var(--warning)'}" onclick="toggleProductActive('${p.id}',${p.isActive!==false})" title="${p.isActive===false?'تفعيل':'إلغاء تفعيل'}" aria-label="${p.isActive===false?'تفعيل المنتج':'إلغاء تفعيل المنتج'}"><i class="fa-solid ${p.isActive===false?'fa-toggle-off':'fa-toggle-on'}"></i></button>
          <button class="icon-btn" style="background:var(--teal-tint);color:var(--teal)" onclick="openProductForm('${p.id}')" aria-label="تعديل المنتج" title="تعديل"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn" style="background:var(--danger-tint);color:var(--danger)" onclick="deleteProduct('${p.id}')" aria-label="حذف المنتج" title="حذف"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`;}).join('')}</div>` : emptyState('fa-box-open','لا توجد منتجات بعد','أضف أول منتج في متجرك')}
  `;
}
export function renderMerchantOrders(){ sync();
  if(MerchantPlans.modeOf(S.myMerchant)==='PROFILE') return emptyState('fa-store','باقتك تعريفية فقط','لوكيشن وأرقام تواصل بدون منتجات أو طلبات');
  { const _pw = merchantPaywall(); if(_pw) return _pw; }
  const subs = S.mySubOrders||[];
  const filter = S.mOrderFilter || 'ALL';
  const fFilter = S.mFulfillFilter || 'ALL';
  const byFul = fFilter==='ALL' ? subs : subs.filter(s=>(s.fulfillment||'DELIVERY')===fFilter);
  const filtered = filter==='ALL' ? byFul : byFul.filter(s=>s.status===filter);
  const waiting = StoreHours.waitingForOpen(byFul, mid=>getMerchant(mid)||S.myMerchant);
  const tabs = [['ALL','الكل'],['WAITING',`قائمة انتظار (${waiting.length})`],['SENT_TO_MERCHANT','جديد'],['ACCEPTED','مقبول'],['PREPARING','تجهيز'],['OUT_FOR_DELIVERY','توصيل'],['DELIVERED','مكتمل']];
  return `
    <div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${filter===k?'active':''}" onclick="S.mOrderFilter='${k}';renderMain()">${l}</button>`).join('')}</div>
    <div class="seg" style="margin-bottom:14px">${[['ALL','كل الطلبات'],['DELIVERY','توصيل'],['PICKUP','استلام'],['DINE_IN','في المكان']].map(([k,l])=>`<button class="${fFilter===k?'active':''}" onclick="S.mFulfillFilter='${k}';renderMain()">${l}</button>`).join('')}</div>
    ${filter==='WAITING' ? (waiting.length? closedQueueList(waiting) : emptyState('fa-clock','مفيش طلبات مستنية','مفيش طلبات اتعملت والمتجر مقفول')) : (filtered.length? `<div class="list-gap">${filtered.map(s=>subOrderCard(s)).join('')}</div>` : emptyState('fa-receipt','لا توجد طلبات في هذا التصنيف',''))}
  `;
}
export function renderKitchen(){ sync();
  if(MerchantPlans.modeOf(S.myMerchant)==='PROFILE') return emptyState('fa-store','باقتك تعريفية فقط','لوكيشن وأرقام تواصل بدون منتجات أو طلبات');
  { const _pw = merchantPaywall(); if(_pw) return _pw; }
  const subs=S.mySubOrders||[], g=Kitchen.group(subs), now=Date.now();
  const col=(key,label,rows)=>`<div class="card" style="flex:1;min-width:250px;margin-bottom:12px">
      <div class="row-between" style="margin-bottom:8px"><b style="font-size:14px"><i class="fa-solid ${key==='NEW'?'fa-bell':key==='COOKING'?'fa-fire':'fa-bell-concierge'}" style="color:var(--teal)"></i> ${label}</b><span class="badge-chip">${rows.length}</span></div>
      ${rows.length?rows.map(s=>{ const a=Kitchen.nextAction(s), age=Kitchen.ageLabel(Kitchen.orderAge(s,now));
        return `<div style="border-top:1px solid var(--line,#eee);padding:8px 0">
          <div class="row-between"><b style="font-size:13px">#${esc(s.id)}</b><span style="font-size:11.5px;color:var(--ink-soft)">${esc(age)}</span></div>
          ${(s.items||[]).map(it=>`<div style="font-size:12.5px;margin-top:3px">${it.quantity}× ${esc(it.productTitle)}${esc(sizeTag(it))}</div>`).join('')}
          ${s.fulfillment&&s.fulfillment!=='DELIVERY'?`<div style="font-size:11.5px;color:var(--teal);margin-top:4px">${s.fulfillment==='PICKUP'?'استلام من المتجر':'في المكان'}${s.tableNo?' · ترابيزة '+esc(s.tableNo):''}</div>`:''}
          ${a?`<button class="btn ${a.cls} btn-sm" style="width:auto;margin-top:8px" onclick="updateSubOrderStatus('${esc(s._id||s.id)}','${a.status}')">${a.label}</button>`:''}
        </div>`;}).join(''):`<p style="font-size:12.5px;color:var(--ink-soft);margin:0">مفيش طلبات هنا دلوقتي.</p>`}
    </div>`;
  return `<div class="section-head"><h3>المطبخ</h3></div><p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 10px;line-height:1.8">الطلبات بتتحرك بين الأعمدة مع كل تغيير حالة. الأقدم فوق.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start">${Kitchen.columns().map(c=>col(c.key,c.label,g[c.key])).join('')}</div>`;
}
export function renderToday(){ sync();
  if(MerchantPlans.modeOf(S.myMerchant)==='PROFILE') return emptyState('fa-store','باقتك تعريفية فقط','لوكيشن وأرقام تواصل بدون منتجات أو طلبات');
  { const _pw = merchantPaywall(); if(_pw) return _pw; }
  const t=Kitchen.todayStats(S.mySubOrders||[], ShopReport.dayOf(Date.now()), ShopReport.dayOf);
  const box=(label,val,sub)=>`<div class="card" style="flex:1;min-width:130px;margin-bottom:12px"><div style="font-size:12px;color:var(--ink-soft)">${label}</div><b style="font-size:20px;color:var(--teal)">${val}</b>${sub?`<div style="font-size:11.5px;color:var(--ink-soft);margin-top:2px">${sub}</div>`:''}</div>`;
  return `<div class="section-head"><h3>اليوم</h3></div><p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 10px;line-height:1.8">من أول اليوم لحد دلوقتي، من طلبات متجرك.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      ${box('طلبات اليوم', t.count, t.open?`${t.open} شغال دلوقتي`:'')}
      ${box('تم تسليمها', t.done)}
      ${box('مرفوضة أو ملغية', t.bad)}
      ${box('مبيعات اليوم', esc(fmtMoney(t.sales)), t.avg?`متوسط الطلب ${esc(fmtMoney(t.avg))}`:'')}
    </div>
    ${t.top?`<div class="card" style="margin-bottom:12px"><div style="font-size:12px;color:var(--ink-soft)">أكثر صنف مبيعًا اليوم</div><b style="font-size:15px">${esc(t.top.title)}</b><span style="font-size:12.5px;color:var(--ink-soft)"> · ${t.top.qty} طلب</span></div>`:''}`;
}
export function renderMerchantProfile(){ sync();
  const m = S.myMerchant; if(!m) return emptyState('fa-hourglass-half','جاري التحميل','');
  if(S.myPrivFor!==m.id){ S.myPrivFor=m.id; getDoc(doc(db,'merchantPrivate',m.id)).then(d=>{ S.myPriv=d.exists()?{...d.data(),id:m.id}:null; renderMain(); }).catch(()=>{}); }
  const st = MERCHANT_STATUS[m.status]||{};
  return `
    <div class="card" style="text-align:center;padding:22px">
      <div class="logo" style="width:70px;height:70px;margin:0 auto 10px">${m.logoUrl?`<img loading="lazy" decoding="async" alt="${esc(m.businessName||"")}" src="${esc(m.logoUrl)}">`:'<i class="fa-solid fa-shop" style="font-size:26px"></i>'}</div>
      <h3 style="margin:0">${esc(m.businessName)}</h3>
      <span class="status-pill ${st.cls}" style="margin-top:8px;display:inline-block">${st.label}</span>
    </div>
    <div class="section-head"><h3>بيانات المتجر</h3></div>
    <div class="card list-gap" style="gap:10px">
      <div class="row-between"><span class="info-lbl"><i class="fa-solid fa-user"></i> المسؤول</span><b style="font-size:13px">${esc(m.managerName)}</b></div>
      <div class="row-between"><span class="info-lbl"><i class="fa-solid fa-phone"></i> الهاتف</span><b style="font-size:13px">${esc(phonesOf(m).phone)}</b></div>
      <div class="row-between"><span class="info-lbl"><i class="fa-brands fa-whatsapp"></i> واتساب</span><b style="font-size:13px">${esc(phonesOf(m).whatsappNumber)}</b></div>
      <div class="row-between"><span class="info-lbl"><i class="fa-solid fa-briefcase"></i> النشاط</span><b style="font-size:13px">${esc(typeLabel(m))}</b></div>
      <div class="row-between"><span class="info-lbl"><i class="fa-solid fa-location-dot"></i> العنوان</span><b style="font-size:13px">${esc(m.address)}</b></div>
    </div>
    ${storePageCard(m)}${storePauseCard(m)}
    ${alertsCardHTML()}
    ${shopProviderCard()}
    ${stuIsTeacher(m)?hlCardHTML():''}
    ${Services.isServiceProvider(m)&&Services.isAcademy(m)?providerCodesHTML():''}
    <button class="btn btn-ghost" style="margin-top:14px" onclick="openMerchantEdit()"><i class="fa-solid fa-pen"></i> تعديل بيانات المتجر</button>
    ${FeatureFlags.isOn(S.settings,'merchantRatingsEnabled')&&!Services.isServiceProvider(m)?`<button class="btn btn-ghost" style="margin-top:10px" onclick="go('m_ratings')"><i class="fa-solid fa-star"></i> تقييمات عملائي${m.ratingCount?' ('+m.ratingCount+')':''}</button>`:''}
    <button class="btn btn-ghost" style="margin-top:10px" onclick="go('m_subscription')"><i class="fa-solid fa-gem"></i> اشتراكي وباقاتي</button>
    <button class="btn btn-ghost" style="margin-top:10px" onclick="openChangePassword()"><i class="fa-solid fa-key"></i> تغيير كلمة المرور</button>
    <button class="btn btn-danger" style="margin-top:10px" onclick="Auth.logout()"><i class="fa-solid fa-arrow-right-from-bracket"></i> تسجيل الخروج</button>
  `;
}
export function renderMerchantReports(){ sync();
  if(MerchantPlans.modeOf(S.myMerchant)==='PROFILE') return emptyState('fa-store','باقتك تعريفية فقط','لوكيشن وأرقام تواصل بدون منتجات أو طلبات');
  { const _pw = merchantPaywall(); if(_pw) return _pw; }
  const subs = S.mySubOrders||[];
  if(!subs.length) return emptyState('fa-chart-pie','لا توجد بيانات كافية بعد','التقرير هيظهر أول ما تستقبل طلبات على متجرك');
  const delivered = subs.filter(s=>s.status==='DELIVERED');
  const badTerminal = subs.filter(s=>s.status==='REJECTED'||s.status==='CANCELLED');
  const revenue = delivered.reduce((a,s)=>a+(s.subtotal||0),0);
  const avgOrderValue = delivered.length ? roundMoney(revenue/delivered.length) : 0;
  const cancelRate = subs.length ? roundMoney((badTerminal.length/subs.length)*100) : 0;

  // تجميع الكمية المباعة لكل منتج من الطلبات المكتملة فقط
  const productSales = {};
  delivered.forEach(s=>(s.items||[]).forEach(it=>{
    const key = it.productId;
    productSales[key] = productSales[key] || {title:it.productTitle, qty:0, revenue:0};
    productSales[key].qty += it.quantity;
    productSales[key].revenue += it.price*it.quantity;
  }));
  const topProducts = Object.values(productSales).sort((a,b)=>b.qty-a.qty).slice(0,5);

  return `
    <div class="stat-grid">
      <div class="stat-card"><i class="stat-ic fa-solid fa-sack-dollar"></i><div class="num">${fmtMoney(revenue)}</div><div class="lbl">إجمالي المبيعات (مكتمل)</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-receipt"></i><div class="num">${fmtMoney(avgOrderValue)}</div><div class="lbl">متوسط قيمة الطلب</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-circle-check"></i><div class="num">${delivered.length}</div><div class="lbl">طلبات مكتملة</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-triangle-exclamation"></i><div class="num" style="color:${cancelRate>15?'var(--danger)':'inherit'}">${cancelRate}%</div><div class="lbl">نسبة الإلغاء/الرفض</div></div>
    </div>
    <div class="section-head"><h3>الأكثر مبيعًا</h3></div>
    ${topProducts.length? `<div class="list-gap">${topProducts.map((p,i)=>`
      <div class="card row-between">
        <div><b style="font-size:13.5px"><span class="rank-chip">${i+1}</span> ${esc(p.title)}</b><div style="font-size:12px;color:var(--ink-soft);margin-top:3px">تم بيع ${p.qty} قطعة</div></div>
        <b style="font-size:13px;color:var(--teal)">${fmtMoney(p.revenue)}</b>
      </div>`).join('')}</div>` : emptyState('fa-box-open','لا توجد طلبات مكتملة بعد','')}
    ${cancelRate>15?`<div class="hint-box" style="border-color:var(--danger);background:var(--danger-tint);color:var(--danger);margin-top:16px"><i class="fa-solid fa-triangle-exclamation"></i> نسبة الإلغاء عندك مرتفعة نسبيًا، حاول تراجع أسباب الإلغاء في تفاصيل الطلبات وتقلل منها.</div>`:''}
  `;
}
export function renderMerchantRatings(){ sync();
  if(!FeatureFlags.isOn(S.settings,'merchantRatingsEnabled')) return emptyState('fa-star','الميزة مش مفتوحة لسه','');
  ensureRatingsSub();
  const back=`<button class="btn-ghost btn btn-sm" style="width:auto;padding:8px 14px;margin-bottom:14px" onclick="goBack()"><i class="fa-solid fa-arrow-right"></i> رجوع</button>`;
  if(S.myRatings===null||S.myRatings===undefined) return back+emptyState('fa-hourglass-half','جاري تحميل التقييمات','');
  const sm=MerchantRatings.summarize(S.myRatings), list=MerchantRatings.sortRatings(S.myRatings);
  if(!sm.count) return back+emptyState('fa-star','لسه مفيش تقييمات','التقييمات بتظهر هنا بعد ما العملاء يستلموا طلباتهم ويقيّموك');
  return `${back}
    <div class="card" style="margin-bottom:14px"><div class="row-between"><div><b style="font-size:26px">${sm.avg}</b> <span style="color:var(--ink-soft);font-size:12.5px">من ٥ · ${sm.count} تقييم</span><div>${starsRow(sm.avg)}</div></div>
      <div style="font-size:12px;color:var(--ink-soft);text-align:left">${[5,4,3,2,1].map(v=>`${v}★ ${sm.dist[v]}`).join('<br>')}</div></div>
      ${sm.waitingReply?`<p style="font-size:12.5px;color:var(--teal);margin:10px 0 0">${sm.waitingReply} تقييم مستني ردك</p>`:''}</div>
    <div class="list-gap">${list.map(r=>`<div class="card">
      <div class="row-between"><span>${starsRow(r.merchantRating)}</span><span style="font-size:11.5px;color:var(--ink-soft)">${r.createdAt?fmtDate(r.createdAt):''}</span></div>
      ${r.comment?`<p style="font-size:13.5px;line-height:1.7;margin:8px 0 0">${esc(r.comment)}</p>`:'<p style="font-size:12px;color:var(--ink-soft);margin:8px 0 0">من غير تعليق</p>'}
      ${r.merchantReply?`<div style="background:var(--teal-tint,#eafaf8);border-radius:10px;padding:8px 10px;margin-top:8px;font-size:13px"><b>ردك:</b> ${esc(r.merchantReply)}</div>`
        :`<div style="margin-top:8px"><textarea id="rr_${esc(r.id)}" rows="2" maxlength="${MerchantRatings.MAX_REPLY}" placeholder="اكتب ردك على العميل (اختياري)" style="width:100%"></textarea><button class="btn btn-primary btn-sm" style="width:auto;margin-top:6px" onclick="replyToRating('${esc(r.id)}')">إرسال الرد</button></div>`}
    </div>`).join('')}</div>`;
}
