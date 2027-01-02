// شاشات الأدمن — بتتحمّل عند الحاجة (import ديناميكي) بدل ما تكون جوّه app.js.
// الرئيسية مش محتاجاها، والأدمن بس هو اللي بيحمّلها.
export function install(C){
  const isAdmin = C.isAdmin || (()=>false);
  const Program = C.Program;
  const memberOverview = C.memberOverview;
  const {AcOwner, Auth, LeadList, OrderStaff, PubAsstMod, Stu, SupportThread, UI, WEEKDAY_NAMES, _marketerPanel, acActive, acAdminCodeRow, acAttendanceRow, acCapPlayerLine, acCapSubscribe, acKidHistoryHTML, acNotesCard, acParSubscribe, acPlayersCard, acSubsCard, acSubscribe, acTeamCodeRow, acWaitlistCard, adminScreen, adminWalkInsSub, attSectionHTML, closedQueueList, clustersOn, contestOn, courseLeadsBlockHTML, ensureSupportThread, exSectionHTML, gdSectionHTML, grSectionHTML, incSectionHTML, managerCard, marketerPanelLoading, mkBalanceOf, needMarketerPanel, orderDepositDue, reminderPrefsHTML, remindersOn, render, renderMonthlyCommissionStatements, scheduleLockHTML, shopsOn, sizeTag, stuClientsOn, stuListHTML, stuSubscribe, stuW, tgGroupsBlockHTML, tjLabelHTML, twErrBox, uid, waBranches, waBranchesText, walkInRows, walkInShopName, wdStatus, wlSectionHTML, AdSlots, CATEGORY_SEED, DeliveryBatch, DeliverySub, Designers, Designs, FeatureFlags, MERCHANT_STATUS, MarketerOffer, MarketerRole, MerchantPlans, ORDER_STATUS, Pager, S, Services, SignupCodes, TJ, TelegramNotify, academiesAdminHTML, canBan, clustersAdminHTML, collection, doc, doormanOn, doormenAdminHTML, emptyState, esc, fmtDate, fmtDay, fmtMoney, reportsPeriod, getCategory, getDoc, getDocs, getMerchant, guestHiddenSet, isBanned, isSuperAdmin, isTestStore, memberRequestsHTML, mkCalc, mkRate, mkSource, mkTier, mkTiers, nowMs, phonesOf, query, renderAdminWithdrawals, renderContestAdmin, renderMain, roundMoney, shopsAdminHTML, subOk, targetedBroadcastFields, teamJoinAdminHTML, teamOn, typeLabel, waLink, weekKeyOf, weekLabelOf} = C;
function renderAdminSettings(){
  if(!S._setFresh || Date.now()-S._setFresh>8000){
    S._setFresh=Date.now();
    getDoc(doc(C.db,'settings','app')).then(d=>{ if(d.exists()){ S.settings=FeatureFlags.withPermanent({...S.settings,...d.data()}); if(!S._settingsDirty && S.tab==='a_settings') renderMain(); } }).catch(()=>{});
  }
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>غير مصرّح لك</h4><p>الإعدادات دي لإدارة الموقع بس.</p></div>`;
  const s = S.settings;
  const sec=['money','notify','support','ops'].includes(S.aSetSec)?S.aSetSec:'money';
  return `
    <div class="admin-subtabs" role="tablist" aria-label="أقسام الإعدادات">${[['money','fa-coins','العمولة والمكافآت'],['notify','fa-bell','الإشعارات والبث'],['support','fa-headset','الدعم والإعلانات'],['signup','fa-user-plus','التسجيل والمصادر'],['ops','fa-toggle-on','مفاتيح الميزات']].map(t=>`<button role="tab" aria-selected="${sec===t[0]}" class="${sec===t[0]?'active':''}" onclick="S.aSetSec='${t[0]}';S._settingsDirty=false;renderMain()"><i class="fa-solid ${t[1]}" aria-hidden="true"></i>${t[2]}</button>`).join('')}</div>
    <div id="aSetSaveBar" class="card" style="display:none;margin-bottom:12px;border-color:var(--gold)">
      <div class="row-between" style="gap:10px;flex-wrap:wrap"><b id="aSetSaveCount" style="font-size:13px"></b><button id="aSetSaveAllBtn" class="btn btn-primary btn-sm" style="width:auto" onclick="saveAllSettings()"><i class="fa-solid fa-floppy-disk"></i> حفظ التعديلات</button></div>
    </div>
    ${(()=>{setTimeout(()=>{try{window.aSetBarSync&&window.aSetBarSync();}catch(e){}},0);return '';})()}
    <div class="card" style="margin-bottom:16px">
      <h3 style="margin:0 0 8px;font-size:15px"><i class="fa-solid fa-globe"></i> البروفايلات العامة</h3>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 10px">بينشر نسخة عامة آمنة (اسم، نوع النشاط، عنوان، صورة، مواعيد) لكل نشاط مفعّل، عشان الزائر يتصفح من غير ما يقرا بيانات الشغل. شغّله مرة واحدة بعد نشر قواعد v31.</p>
      <button class="btn btn-primary btn-sm" style="width:auto" onclick="pubBackfillAll()"><i class="fa-solid fa-cloud-arrow-up"></i> انشر كل البروفايلات العامة</button>
    </div>
    ${sec==='money'?`
    <div class="card" style="margin-bottom:16px">
      <h3 style="margin:0 0 14px;font-size:15px">إعدادات عامة للمنصة</h3>
      <div class="field"><label>نسبة عمولة المنصة الافتراضية (%)</label><input id="setCommission" type="number" step="0.1" min="0" max="100" value="${s.platformCommissionPercent}"></div>
      <div class="field"><label>نسبة المسوّق من عمولة الطلبات (%) — لو المصدر يشمل الطلبات</label><input id="setMkPct" type="number" step="0.1" min="0" max="100" value="${s.marketerCommissionPercent!=null?s.marketerCommissionPercent:20}"></div>
      <div class="field"><label>عمولة المسوّق على طلبات متاجر الموقع (%)</label><input id="setStoreMkPct" type="number" step="0.1" min="0" max="100" value="${s.storeOrderMarketerPercent!=null?s.storeOrderMarketerPercent:10}"><p style="font-size:11.5px;color:var(--ink-soft);margin:4px 0 0">بتتحسب من قيمة الطلب (بدون التوصيل) لحظة التسليم، على الطلبات الجاية من لينك متجر فيه كود مسوّق. الافتراضي 10%.</p></div>
      <div class="field"><label>مدة احتساب نسبة الطلبات بالأشهر (0 = بدون حد)</label><input id="setMkMonths" type="number" step="1" min="0" max="120" value="${s.marketerCommissionMonths||0}"></div>
      <div class="field"><label>رسوم التوصيل لكل تاجر في الطلب (جنيه)</label><input id="setDeliveryFee" type="number" step="1" min="0" value="${s.defaultDeliveryFee}"></div>
      <div class="field"><label>طرق دفع العربون (بتظهر للزبون في السلة والطلب)</label><textarea id="setDepositMethods" rows="3" maxlength="300" placeholder="التحصيل على رقم الدعم 01067666047">${esc(s.depositPayMethods||'')}</textarea></div>
      <div class="field"><label>خصم رسوم التوصيل عند الطلب من أكتر من متجر (%)</label><input id="setMultiStoreDiscount" type="number" step="1" min="0" max="100" value="${DeliveryBatch.discountPercent(s.multiStoreDeliveryDiscountPercent)}"></div>
      <button class="btn btn-primary" onclick="saveAppSettings()">حفظ الإعدادات</button>
    </div>
    <div class="hint-box"><i class="fa-solid fa-circle-info"></i> نسبة العمولة دي هي الافتراضية اللي بتتطبق على أي تاجر ملوش نسبة مخصصة. لتحديد نسبة مختلفة لتاجر معيّن، ادخل صفحة «التجار» واضغط «تعديل» بجانب العمولة.</div>

    <div class="card" style="margin-top:16px">
      <div class="row-between" style="margin-bottom:14px">
        <h3 style="margin:0;font-size:15px">برنامج نقاط الولاء</h3>
      </div>
      <div class="field"><label>معدل الكسب (نقطة لكل 1 جنيه إنفاق)</label><input id="setLoyaltyEarn" type="number" step="0.01" min="0" value="${s.loyaltyEarnRate||0}"></div>
      <div class="field"><label>قيمة النقطة عند الاستبدال (جنيه لكل نقطة)</label><input id="setLoyaltyRedeem" type="number" step="0.01" min="0" value="${s.loyaltyRedeemValue||0}"></div>
      <p style="font-size:12px;color:var(--ink-soft);margin-bottom:12px;line-height:1.7"><i class="fa-solid fa-circle-info"></i> مثال بالإعدادات الحالية: عميل يصرف ${fmtMoney(100)} هياخد ${Math.floor(100*(s.loyaltyEarnRate||0))} نقطة، وكل نقطة تساوي ${fmtMoney(s.loyaltyRedeemValue||0)} عند الاستخدام. النقاط بتتحسب من قيمة الطلب قبل أي خصومات، وبتضاف بعد التسليم الفعلي فقط.</p>
      <button class="btn btn-primary" onclick="saveLoyaltySettings()">حفظ إعدادات النقاط</button>
    </div>

    <div class="card" style="margin-top:16px">
      <h3 style="margin:0 0 14px;font-size:15px">خصم أول طلب</h3>
      <div class="field"><label>نسبة الخصم (%) — 0 يعني مقفول</label><input id="setFirstOrderPct" type="number" step="1" min="0" max="100" value="${Math.round(Number(s.firstOrderDiscountPercent)||0)}"></div>
      <p style="font-size:12px;color:var(--ink-soft);margin-bottom:12px;line-height:1.7"><i class="fa-solid fa-circle-info"></i> بيتطبق مرة واحدة بس على أول طلب للحساب، على قيمة الطلب بدون التوصيل، وبعد أول طلب (بأي حالة) مابيتطبقش تاني. مابيتجمعش مع كوبون: لو العميل طبّق كوبون، الكوبون له الأولوية وخصم أول طلب مابيتطبقش، وبيظهر له ده في السلة.</p>
      <button class="btn btn-primary" onclick="saveFirstOrderSettings()">حفظ إعدادات خصم أول طلب</button>
    </div>

    <div class="card" style="margin-top:16px">
      <h3 style="margin:0 0 14px;font-size:15px">اشتراك التوصيل</h3>
      <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;margin-bottom:10px"><input type="checkbox" id="setDsubOn" ${s.deliverySubOn?'checked':''}> الاشتراك شغال (مقفول افتراضيًا)</label>
      <div class="field"><label>سعر الاشتراك (جنيه)</label><input id="setDsubPrice" type="number" min="0" value="${esc(String(s.deliverySubPrice??100))}"></div>
      <div class="field"><label>الخصم من إجمالي التوصيل في الطلب من أكتر من متجر (جنيه). المندوب بيتحاسب عادي. مرة كل 7 أيام</label><input id="setDsubDiscount" type="number" min="0" value="${esc(String(s.deliverySubDiscount??40))}"></div>
      <div class="field"><label>مبلغ المنصة للمندوب في الطلب من متجر واحد (جنيه): التوصيل مجاني للعميل والمنصة تدفع المبلغ ده للمندوب</label><input id="setDsubCourier" type="number" min="0" value="${esc(String(s.deliverySubCourierPay??25))}"></div>
      <div class="field"><label>أقل قيمة للطلب عشان الخصم يشتغل (جنيه)</label><input id="setDsubMin" type="number" min="0" value="${esc(String(s.deliverySubMinOrder??150))}"></div>
      <div class="field"><label>مدة الاشتراك (يوم)</label><input id="setDsubDays" type="number" min="1" value="${esc(String(s.deliverySubDays||30))}"></div>
      <p style="font-size:12px;color:var(--ink-soft);margin-bottom:12px;line-height:1.7"><i class="fa-solid fa-circle-info"></i> الدفع كاش. بعد ما تستلم فلوس العميل، فعّل اشتراكه من قايمة المستخدمين (زرار «تفعيل اشتراك التوصيل»).</p>
      <button class="btn btn-primary" onclick="saveDeliverySubSettings()">حفظ</button>
    </div>
    <div class="card" style="margin-top:16px">
      <h3 style="margin:0 0 14px;font-size:15px">دعوة صديق</h3>
      <div class="field"><label>عدد النقاط اللي ياخدها العميل الداعي (الصديق الجديد مبياخدش)</label><input id="setReferralBonus" type="number" step="1" min="0" value="${s.referralBonusPoints||0}"></div>
      <p style="font-size:12px;color:var(--ink-soft);margin-bottom:12px;line-height:1.7"><i class="fa-solid fa-circle-info"></i> كل عميل عنده كود دعوة خاص بيه يقدر يشاركه مع أصحابه. لما صديقه يسجّل بالكود ده ويكمّل أول طلب ليه، العميل الداعي بس ياخد النقاط دي تلقائيًا.</p>
      <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;margin:10px 0"><input type="checkbox" id="setInviteOnly" ${s.inviteOnly?'checked':''}> أكواد الدعوة للعملاء (دعوة صاحبك والنقاط)</label>
      <p style="font-size:12px;color:var(--ink-soft);margin:0 0 10px;line-height:1.7"><i class="fa-solid fa-circle-info"></i> التسجيل مفتوح للكل وكل حساب بيتفعّل على طول من غير انتظار. الخيار ده بيشغّل كود الدعوة الشخصي وكارت «ادعو صاحبك» بس.</p>
      <div class="field"><label>عدد الدعوات لكل عميل</label><input id="setInviteLimit" type="number" step="1" min="1" value="${esc(String(s.inviteLimit||10))}"></div>
      <button class="btn btn-ghost btn-sm" style="width:auto;margin-bottom:10px" onclick="showWaitlist()"><i class="fa-solid fa-list"></i> علامة الانتظار القديمة</button><br>
      <button class="btn btn-primary" onclick="saveReferralSettings()">حفظ</button>
    </div>
    `:''}
    ${sec==='notify'?`
    <div class="card" style="margin-bottom:16px">
      <h3 style="margin:0 0 10px;font-size:15px"><i class="fa-solid fa-user-plus" style="color:var(--teal)"></i> تنبيه التسجيلات الجديدة</h3>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 12px">أي حد يسجّل جديد على الموقع يوصلك رسالة على تليجرام (الاسم والموبايل والإيميل والنوع والوقت) وإنت بس. لازم تكون رابط حسابك ببوت تليجرام الأول.</p>
      <div id="signupOwnerBox"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="signupOwnerToggle()">شوف الحالة</button></div>
    </div>
    <div class="card" style="margin-bottom:16px">
      <h3 style="margin:0 0 10px;font-size:15px"><i class="fa-brands fa-telegram" style="color:var(--teal)"></i> إشعارات الطلبات على تليجرام</h3>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 12px">اربط حسابك ببوت «على بابك» على تليجرام عشان يوصلك إشعار فوري بأي طلب جديد على المنصة.</p>
      <button class="btn btn-primary" onclick="openTelegramLink('admin')"><i class="fa-brands fa-telegram"></i> ربط تليجرام</button>
    </div>
    <div class="card" style="margin-bottom:16px">
      <h3 style="margin:0 0 10px;font-size:15px"><i class="fa-solid fa-bullhorn" style="color:var(--teal)"></i> بث إشعار للمستخدمين</h3>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 12px">${FeatureFlags.isOn(s,'broadcastTargetsEnabled')?'ابعت إشعار على تليجرام وعلى الموبايل (لمن فعّل الإشعارات الفورية). بيوصل بس للمربوطين أو اللي فعّلوا الإشعارات، واللي وقف الاشتراك مش بيوصله حاجة.':'ابعت إشعار لكل اللي ربطوا تليجرام بالبوت، أو لدور معيّن بس. بيوصل للمربوطين فقط، واللي وقف الاشتراك مش بيوصله حاجة.'}</p>
      ${FeatureFlags.isOn(s,'broadcastTargetsEnabled')?targetedBroadcastFields():`<div class="field"><label>الجمهور</label><select id="tgBcAudience">${TelegramNotify.BROADCAST_AUDIENCES.map(a=>`<option value="${a.id}">${a.label}</option>`).join('')}</select></div>
      <div class="field"><label>نص الإشعار</label><textarea id="tgBcText" rows="4" maxlength="3500" placeholder="اكتب نص الإشعار..."></textarea></div>
      <button class="btn btn-primary" onclick="previewTelegramBroadcast()"><i class="fa-solid fa-eye"></i> معاينة قبل الإرسال</button>`}
    </div>
    `:''}
    ${sec==='support'?`
    <div class="card" style="margin-bottom:16px">
      <h3 style="margin:0 0 14px;font-size:15px"><i class="fa-brands fa-whatsapp" style="color:var(--teal)"></i> الدعم الفني</h3>
      <div class="field"><label>رقم واتساب الدعم الفني</label><input id="setSupport" type="tel" inputmode="tel" dir="ltr" placeholder="مثال: 01012345678" value="${esc(s.supportWhatsapp||'')}"></div>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 12px">${MerchantPlans.supportPhone(s.supportWhatsapp)?`الرقم الحالي: <b dir="ltr">+${MerchantPlans.supportPhone(s.supportWhatsapp)}</b>. زرار «دعم فني» ظاهر لكل المستخدمين بعد تسجيل الدخول.`:'مفيش رقم دعم محفوظ. زرار «دعم فني» مخفي لحد ما تحفظ رقم صحيح.'}</p>
      <div style="display:flex;gap:8px"><button class="btn btn-primary" onclick="saveSupportPhone()">حفظ رقم الدعم</button>${MerchantPlans.supportPhone(s.supportWhatsapp)?`<button class="btn btn-ghost" style="width:auto" onclick="openSupport('تجربة رقم الدعم')">تجربة الرابط</button>`:''}</div>
    </div>
    <div class="card" style="margin-bottom:16px">
      <h3 style="margin:0 0 10px;font-size:15px"><i class="fa-solid fa-bullhorn" style="color:var(--teal)"></i> بانر المسوقين في الرئيسية</h3>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 10px">بانر «كن مسوق لعلى بابك» ظاهر لكل الزوار في الرئيسية، وزراره بيفتح واتساب على رقم الإدارة برسالة جاهزة. شيل العلامة لو عايز تخفيه من غير كود.</p>
      <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;margin-bottom:10px"><input type="checkbox" id="setMkBanOff" ${s.marketerBannerOff?'checked':''}> إخفاء البانر</label>
      <button class="btn btn-primary btn-sm" style="width:auto" onclick="saveMarketerBanner()">حفظ</button>
    </div>
    <div class="card" style="margin-bottom:16px">
      <h3 style="margin:0 0 10px;font-size:15px"><i class="fa-solid fa-motorcycle" style="color:var(--teal)"></i> بانر المندوبين في الرئيسية</h3>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 10px">بانر «كن مندوب توصيل في على بابك» ظاهر لكل الزوار في الرئيسية. زراره بيفتح طلب الانضمام كمندوب للحسابات المسجلة كعميل، ويفتح واتساب الإدارة برسالة جاهزة للزوار. شيل العلامة لو عايز تخفيه من غير كود.</p>
      <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;margin-bottom:10px"><input type="checkbox" id="setCrBanOff" ${s.courierBannerOff?'checked':''}> إخفاء البانر</label>
      <button class="btn btn-primary btn-sm" style="width:auto" onclick="saveCourierBanner()">حفظ</button>
    </div>
    ${isSuperAdmin()?`<div class="card" style="margin-bottom:16px">
      <h3 style="margin:0 0 10px;font-size:15px"><i class="fa-solid fa-rectangle-ad" style="color:var(--teal)"></i> الإعلانات الثابتة</h3>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 12px">صورة ثابتة بنسبة 3:1 (المقاس المناسب 900×300 بكسل). ارفع الصورة من جهازك أو حط رابط https، ورابط اختيارى لو عايزها تفتح صفحة. كل مكان مقفول لحد ما تفتحه.</p>
      ${AdSlots.AD_SLOTS.map(sl=>{const v=AdSlots.normalizeSlot((s.adSlots||{})[sl.id]);return `<div style="border-top:1px solid var(--line);padding-top:12px;margin-top:12px">
        <div class="row-between" style="margin-bottom:8px"><b style="font-size:13.5px">${esc(sl.label)}</b><label style="display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer"><input type="checkbox" id="ad_${sl.id}_on" ${v.on?'checked':''}> ظاهر</label></div>
        ${(AdSlots.initAd(sl.id,v.imageUrl),'')}<div class="field"><label>صورة البانر <span style="color:var(--ink-soft);font-weight:400">(المقاس المناسب ${AdSlots.AD_W}×${AdSlots.AD_H} بكسل، نسبة 3:1)</span></label>
          <div style="display:flex;align-items:center;gap:12px"><div id="ad_${sl.id}_prev" style="width:150px;height:50px;border-radius:10px;background:var(--teal-tint);overflow:hidden;display:flex;align-items:center;justify-content:center;flex-shrink:0">${AdSlots.isAdData(v.imageUrl)?`<img src="${esc(v.imageUrl)}" alt="" style="width:100%;height:100%;object-fit:cover">`:'<i class="fa-solid fa-image" style="color:var(--ink-soft)"></i>'}</div>
          <div style="display:flex;flex-direction:column;gap:6px"><label class="btn btn-ghost btn-sm" style="width:auto;cursor:pointer;margin:0"><i class="fa-solid fa-camera"></i> رفع صورة<input type="file" accept="image/*" style="display:none" onchange="pickAdImage('${sl.id}',this)"></label><button type="button" class="btn btn-ghost btn-sm" style="width:auto" onclick="clearAdImage('${sl.id}')">شيل الصورة</button></div></div>
          <p style="font-size:11px;color:var(--ink-soft);margin:6px 0 4px">الصورة بتتقص وتتصغّر لوحدها لنسبة 3:1. أو حط رابط صورة بدلها (لازم https):</p>
          <input id="ad_${sl.id}_imageUrl" type="url" dir="ltr" placeholder="https://..." value="${AdSlots.isAdData(v.imageUrl)?'':esc(v.imageUrl)}"></div>
        <div class="field"><label>رابط عند الضغط (اختيارى)</label><input id="ad_${sl.id}_link" type="url" dir="ltr" placeholder="https://..." value="${esc(v.link)}"></div>
        <div class="field"><label>وصف الصورة (اختيارى)</label><input id="ad_${sl.id}_alt" maxlength="120" value="${esc(v.alt)}"></div>
      </div>`;}).join('')}
      <button class="btn btn-primary" style="margin-top:14px" onclick="saveAdSlots()">حفظ الإعلانات</button>
    </div>`:''}
    ${C.SupportChat?C.SupportChat.adminCardHTML({esc, faqs: S.supportFaqRemote||[], unanswered: S.supportUnanswered||[], leads: S.supportGuestLeads||[], waPhone: MerchantPlans.supportPhone(s.supportWhatsapp), fmtDay}):'<div class="hint-box">بنحمّل إعدادات مساعد الدعم…</div>'}
    `:''}
    ${sec==='signup'?SignupCodes.cardHTML(S.settings, S.allUsers, esc):''}
    ${sec==='ops'?`
    ${doormenAdminHTML()}${shopsAdminHTML()}${teamJoinAdminHTML()}${academiesAdminHTML()}${clustersAdminHTML()}
    `:''}
  `;
}
function renderAdminSubscriptions(){
  const plans = S.plans||[], subs = S.allSubs||[];
  const pend = subs.filter(x=>x.status==='PENDING');
  const sa = isSuperAdmin(); const st = S.settings;
  const activeMerchants = S.allMerchants.filter(subOk);
  return `
    ${sa?`<div class="card" style="margin-bottom:14px"><h3>عرض300 · معاينة نظرية</h3><p style="font-size:12px;line-height:1.9">دي معاينة لعرض منفصل، وخانة كود المسوق اختيارية. مفيش عداد أو مناطق أو حجز أماكن. كتابة الكود هنا مش بتغير سعر، ولا بتربط مسوق بمتجر، ولا بتبعت طلب. إعداد عرض ٣٠٠ جنيه مش بيتغير.</p><button class="btn btn-ghost" onclick="previewFoundingOffer()">معاينة مربع عرض300 فقط</button></div>`:''}
    ${pend.length?`<div class="section-head"><h3>طلبات تنتظر الاعتماد (${pend.length})</h3></div><div class="list-gap" style="margin-bottom:16px">${pend.map(x=>{
      const m = S.allMerchants.find(y=>y.id===x.merchantId)||{};
      return `<div class="card" style="border-color:var(--gold)"><div class="row-between"><b style="font-size:13.5px">${esc(x.merchantName||m.businessName||'')}</b><b>${fmtMoney(x.price)}</b></div>
        <div style="font-size:12px;color:var(--ink-soft);margin:4px 0">${x.upgrade?'<b style="color:var(--teal)">طلب ترقية</b> · ':''}${esc(x.planName)} · ${x.months} شهر${x.reference?` · مرجع: ${esc(x.reference)}`:''}${m.marketerId?` · مسوّق: ${esc(m.marketerName||'')}`:''}</div>
        ${sa?`<div style="display:flex;gap:8px"><button class="btn btn-primary btn-sm" style="flex:1" onclick="approveSubscription('${x._id}')">اعتماد</button><button class="btn btn-danger btn-sm" style="width:auto" onclick="rejectSubscription('${x._id}')">رفض</button></div>`:''}</div>`; }).join('')}</div>`:''}
    ${sa?`<div class="card" style="margin-bottom:16px;border-color:var(--teal)"><b>النظام الجديد: تعريفية وطلبات</b><p style="font-size:13px;line-height:1.8">تعريفية: 200 / 400 / 600 جنيه. طلبات: 400 / 800 / 1200 جنيه + 2% على التاجر. المدد: 3 / 6 / 12 شهر. الاشتراكات والعمولات القديمة مش هتتغير.</p><button class="btn btn-ghost" onclick="previewMerchantPlans()">مراجعة الباقات الست قبل الإضافة</button></div>`:''}
    <div class="section-head"><h3>الباقات</h3></div>
    ${sa?`<button class="btn btn-primary" style="margin-bottom:12px" onclick="openPlanForm()"><i class="fa-solid fa-plus"></i> إضافة باقة</button>`:''}
    ${!plans.length && sa ? `<button class="btn btn-ghost" style="margin-bottom:12px" onclick="seedDefaultPlans()"><i class="fa-solid fa-wand-magic-sparkles"></i> إنشاء 3 باقات جاهزة (أساسية / متوسطة / مميزة)</button>` : ''}
    ${plans.length? `<div class="list-gap" style="margin-bottom:16px">${plans.map(p=>`<div class="card" style="${p.active===false?'opacity:.55':''}">
      <div class="row-between"><b style="font-size:14px">${esc(p.name)}</b><b style="color:var(--teal)">${fmtMoney(p.price)}</b></div>
      <div style="font-size:12px;color:var(--ink-soft);margin:4px 0">${p.months} شهر · ${MerchantPlans.isNewPlan(p)?(p.kind==='PROFILE'?'تعريفية فقط':'طلبات + 2% على التاجر'):p.maxProducts>0?`حتى ${p.maxProducts} منتج`:'غير محدود'} · نسبة المسوّق: <b>${MerchantPlans.marketerPercentFor(p,st)}%</b>${p.active===false?' · <b style="color:var(--danger)">موقوفة</b>':''}</div>
      ${sa?`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="openPlanForm('${p._id}')"><i class="fa-solid fa-pen"></i> تعديل</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="togglePlan('${p._id}')">${p.active===false?'تفعيل':'إيقاف'}</button><button class="btn btn-danger btn-sm" style="width:auto" onclick="deletePlan('${p._id}')"><i class="fa-solid fa-trash"></i></button></div>`:''}</div>`).join('')}</div>` : emptyState('fa-box-open','لا توجد باقات بعد','اضغط «إضافة باقة»')}
    ${sa?`<div class="card" style="margin-bottom:16px"><h3 style="margin:0 0 8px;font-size:15px">تنبيهات انتهاء الاشتراك</h3><div style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin-bottom:8px">التاجر: قبل الانتهاء بـ 7 و3 و1 يوم ويوم الانتهاء. المسوّق: بعد الانتهاء بـ 3 و10 أيام لو مفيش تجديد. التجديد بياخد نص نسبة المسوّق.</div><button class="btn btn-ghost btn-sm" style="width:auto" onclick="syncExpiryAll()">مزامنة كل المتاجر (مرة واحدة)</button></div>`:''}
    ${sa?`<div class="card" style="margin-bottom:16px"><h3 style="margin:0 0 12px;font-size:15px">إعدادات الاشتراكات</h3>
      <div class="field"><label>إلزام الاشتراك (إخفاء المتاجر غير المشتركة عن العملاء)</label><select id="ssEnforce"><option value="0" ${!st.subsEnforced?'selected':''}>اختياري (غير مُلزِم حاليًا)</option><option value="1" ${st.subsEnforced?'selected':''}>إلزامي</option></select></div>
      <div class="field"><label>مصدر نسبة المسوّق</label><select id="ssSource"><option value="SUBSCRIPTIONS" ${mkSource()==='SUBSCRIPTIONS'?'selected':''}>من الاشتراكات فقط</option><option value="ORDERS" ${mkSource()==='ORDERS'?'selected':''}>من عمولة الطلبات فقط</option><option value="BOTH" ${mkSource()==='BOTH'?'selected':''}>الاثنين</option></select></div>
      <div class="field"><label>نسبة المسوّق الافتراضية من الاشتراك (%) — لو الباقة ماحددتش نسبتها</label><input id="ssPct" type="number" step="0.1" min="0" max="100" value="${st.marketerSubPercent!=null?st.marketerSubPercent:10}"></div>
      <div class="field"><label>عرض كود المسوّق (واحد فقط يعمل في نفس الوقت)</label><select id="ssOffer"><option value="0" ${!(st.marketerOfferEnabled===true||st.marketerOffer2Enabled===true)?'selected':''}>متوقف</option><option value="2" ${st.marketerOffer2Enabled===true?'selected':''}>العرض الجديد: رسوم تعاقد + باقة الطلبات (للتاجر المسجّل بكود مسوّق، مرة واحدة)</option><option value="1" ${st.marketerOffer2Enabled!==true&&st.marketerOfferEnabled===true?'selected':''}>العرض القديم: 6 شهور بـ 300 جنيه (الباقة التعريفية فقط)</option></select></div>
      ${(()=>{const c=MarketerOffer.offer2Config(st),f=(id,l,v)=>`<div class="field"><label>${l}</label><input id="${id}" type="number" min="0" step="1" value="${v}"></div>`;return `<div class="card" style="margin-bottom:12px"><b>إعدادات العرض الجديد</b>${f('ssO2Fee','رسوم التعاقد (ج)',c.fee)}<div class="field"><label>مدة باقة الطلبات (شهور)</label><select id="ssO2Months">${[3,6,12].map(n=>`<option value="${n}" ${c.months===n?'selected':''}>${n}</option>`).join('')}</select></div>${f('ssO2Flat','مبلغ المسوّق عن كل متجر دفع (ج)',c.flat)}${f('ssO2Bonus','المكافأة (ج)',c.bonus)}${f('ssO2Target','عدد المتاجر المطلوب للمكافأة',c.target)}</div>`;})()}
      <div class="field"><label>الحد الأدنى لسحب المسوّق (جنيه)</label><input id="ssMinW" type="number" min="0" step="1" value="${st.marketerMinWithdraw!=null?st.marketerMinWithdraw:100}"></div>
      <div class="field"><label>مستويات المسوّق — عدد المحلات النشطة للفضي / الذهبي</label>
        <div style="display:flex;gap:8px"><input id="ssT2" type="number" min="1" value="${mkTiers()[1].min}" placeholder="فضي"><input id="ssT3" type="number" min="2" value="${mkTiers()[2].min}" placeholder="ذهبي"></div></div>
      <div class="field"><label>نقاط النسبة الإضافية (%) — برونزي / فضي / ذهبي</label>
        <div style="display:flex;gap:8px"><input id="ssB1" type="number" step="0.1" min="0" value="${mkTiers()[0].bonus}"><input id="ssB2" type="number" step="0.1" min="0" value="${mkTiers()[1].bonus}"><input id="ssB3" type="number" step="0.1" min="0" value="${mkTiers()[2].bonus}"></div></div>
      <div class="hint-box" style="margin-bottom:12px">رقم التحويل مبقاش بيظهر فى الموقع. التاجر بيطلبه من الدعم على واتساب (رقم واتساب الدعم من الإعدادات العامة).</div>
      <button class="btn btn-primary" onclick="saveSubSettings()">حفظ</button></div>`:''}
    <div class="section-head"><h3>المشتركون الحاليون (${activeMerchants.length})</h3></div>
    ${activeMerchants.length?`<div class="list-gap">${activeMerchants.map(m=>`<div class="card row-between"><div><b style="font-size:13px">${esc(m.businessName)}</b><div style="font-size:11.5px;color:var(--ink-soft)">${esc(m.subPlanName||'')} · حتى ${fmtDay(m.subEndsAt)}</div></div></div>`).join('')}</div>`:emptyState('fa-store','لا يوجد مشتركون حاليًا','')}`;
}
function renderAdminUsers(){
  const search=S.aUserSearch||'',q=search.trim().toLocaleLowerCase();
  const head=memberRequestsHTML()+memberOverview(S.allUsers,S.allUsersReady===true)+`<div class="admin-view-switch"><button aria-pressed="${S.aUserView!=='codes'}" onclick="S.aUserView='members';renderMain()">قائمة الأعضاء</button><button aria-pressed="${S.aUserView==='codes'}" onclick="S.aUserView='codes';renderMain()">عملاء ومسوقو كل كود</button></div><label class="admin-search" for="adminMemberSearch">${S.aUserView==='codes'?'ابحث باسم المسوق أو كوده':'ابحث بالاسم أو الكود أو بيانات التواصل'}<input type="search" id="adminMemberSearch" value="${esc(search)}" oninput="searchAdminMembers(this.value)" placeholder="اكتب للبحث..."></label>`;
  if(S.allUsersError)return head+`<section class="card" role="alert">${esc(S.allUsersError)}</section>`;
  if(S.aUserView==='codes')return head+acquisitionHTML({users:S.allUsers,usersReady:S.allUsersReady===true,attributions:isSuperAdmin()?S.adminAttributions||[]:[],status:S.adminAttributionStatus||'loading',search},esc);
  if(S.allUsersReady!==true)return head+'<section class="card" role="status">جاري تحميل الأعضاء...</section>';

  const seg = S.aUserFilter || 'ALL';
  const isProv=u=>(u.role||'').toUpperCase()==='MERCHANT'&&!!u.merchantId&&Services.isServiceProvider((S.allMerchants||[]).find(m=>m.id===u.merchantId));
  const showProv=Services.servicesEnabled(S.settings)||S.allUsers.some(isProv);
  const tabs = [['ALL','الكل'],['CUSTOMER','عملاء'],['MERCHANT','تجار'],...(showProv?[['SERVICE','مقدمو خدمة']]:[]),['DELIVERY','مناديب'],['MARKETER','مسوّقون'],['ADMIN','إدارة'],['BANNED','محظورون']];
  const inSeg=u=>seg==='ALL'||(seg==='BANNED'?isBanned(u):(seg==='SERVICE'?isProv(u):seg==='MERCHANT'?((u.role||'').toUpperCase()==='MERCHANT'&&!isProv(u)):(seg==='MARKETER'?MarketerRole.isMarketerAccount(u):(u.role||'').toUpperCase()===seg)));
  const list = S.allUsers.filter(u=>inSeg(u)&&(!q||[u.firstName,u.lastName,[u.firstName,u.lastName].filter(Boolean).join(' '),u.email,u.phone,u.referralCode].some(v=>String(v||'').toLocaleLowerCase().includes(q))));
  const canManageAdmins = isSuperAdmin();
  const sortedList = Pager.newestFirst(list);
  const userPage = Pager.clampPage(S.aUserPage, sortedList.length);
  const visible = Pager.pageSlice(sortedList, userPage);
  return head+`
    <div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${seg===k?'active':''}" onclick="S.aUserFilter='${k}';S.aUserPage=1;renderMain()">${l}</button>`).join('')}</div>
    ${list.length? `<div class="list-gap">${visible.map(u=>{
      const roleLabel = u.role==='ADMIN' ? (u.adminRole==='STAFF'?'أدمن مساعد':'إدارة الموقع') : u.role==='MERCHANT'?(isProv(u)?'مقدم خدمة':'تاجر'):u.role==='DELIVERY'?'مندوب توصيل':u.role==='MARKETER'?'مسوّق':'عميل';
      const dualMarketer = MarketerRole.hasDualRole(u);
      return `<div class="card">
        <div class="row-between">
          <div><b style="font-size:13.5px">${esc((u.firstName||'')+' '+(u.lastName||''))}</b>
            <div class="admin-member-contact">${esc(u.email||'')} ${u.phone?' · '+esc(u.phone):''}</div>
            <div class="admin-code" dir="ltr">${esc(u.referralCode||'')}</div>
            ${u.role==='CUSTOMER'&&S.settings.deliverySubOn?`<div style="margin-top:6px;font-size:12px">${DeliverySub.subPeriod(u,nowMs())>=0?'<span style="color:var(--success)">اشتراك توصيل حتى '+new Date(u.deliverySubUntil).toLocaleDateString('ar-EG')+'</span> ':''}<button class="btn btn-ghost btn-sm" style="width:auto;font-size:11px;padding:4px 8px" onclick="activateDeliverySub('${u._id}')"><i class="fa-solid fa-crown"></i> ${DeliverySub.subPeriod(u,nowMs())>=0?'تمديد':'تفعيل'} اشتراك التوصيل</button></div>`:''}
          </div>
          <span style="display:flex;gap:4px;align-items:center;flex-wrap:nowrap;justify-content:flex-end;flex-shrink:0"><span class="badge-chip">${roleLabel}</span>${dualMarketer?'<span class="badge-chip">مسوّق</span>':''}${u.doormanId?'<span class="badge-chip">بواب</span>':''}${isBanned(u)?'<span class="badge-chip" style="background:var(--danger-tint);color:var(--danger)">محظور</span>':''}</span>
        </div>
        ${isBanned(u)&&u.bannedReason?`<div style="font-size:12px;color:var(--ink-soft);margin-top:6px">سبب الحظر: ${esc(u.bannedReason)}</div>`:''}
        ${canManageAdmins?`<div style="margin-top:8px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="openMemberAdmin('${u._id}')"><i class="fa-solid fa-sliders" aria-hidden="true"></i> إدارة العضو</button></div>`:''}
      </div>`;
    }).join('')}</div>` : emptyState('fa-users','لا يوجد أعضاء في هذا التصنيف','')}
    ${Pager.pagerHTML({page:userPage,total:sortedList.length,fn:'goUsersPage'})}
    ${!canManageAdmins ? `<div class="hint-box" style="margin-top:16px"><i class="fa-solid fa-lock"></i> تغيير صلاحيات الأعضاء لإدارة الموقع بس.</div>` : ''}
  `;
}
function renderAdminMerchants(providersOnly){
  const filter = S.aMerchFilter || 'ALL';
  const base = providersOnly===true ? S.allMerchants.filter(m=>Services.isServiceProvider(m)) : S.allMerchants;
  const hiddenSet = guestHiddenSet();
  const guestFilter = S.aGuestFilter==='hidden' ? 'hidden' : 'all';
  let list = filter==='ALL' ? base : base.filter(m=>m.status===filter);
  if(guestFilter==='hidden') list = list.filter(m=>hiddenSet.has(String(m.id)));
  const tabs = [['ALL','الكل'],['PENDING','قيد المراجعة'],['ACTIVE','نشط'],['REJECTED','مرفوض'],['SUSPENDED','معلّق']];
  return `
    ${providersOnly===true?'':`<button class="btn btn-primary" style="margin-bottom:14px" onclick="openAdminMerchantForm()"><i class="fa-solid fa-plus"></i> إضافة تاجر جديد</button>`}
    <div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${filter===k?'active':''}" onclick="S.aMerchFilter='${k}';renderMain()">${l}</button>`).join('')}</div>
    ${providersOnly===true?'':(()=>{
      const pub=(S.allMerchants||[]).filter(m=>m.status==='ACTIVE'&&!isTestStore(m));
      const hidN=pub.filter(m=>hiddenSet.has(String(m.id))).length;
      return `<div class="card" style="margin-bottom:14px;padding:12px 14px">
        <div class="row-between" style="gap:10px;flex-wrap:wrap">
          <div style="font-size:13px;line-height:1.9">ظاهر للزوار: <b style="color:var(--success)">${pub.length-hidN}</b> متجر · مخفي عن الزوار: <b style="color:${hidN?'var(--danger)':'var(--ink-soft)'}">${hidN}</b>
            <div style="font-size:11.5px;color:var(--ink-soft)">المخفي مش بيظهر في شاشة الزائر خالص، والمستخدم المسجل بيفضل شايفه عادي.</div></div>
          <div class="seg" style="margin:0">
            <button class="${guestFilter==='all'?'active':''}" onclick="S.aGuestFilter='all';renderMain()">كل المتاجر</button>
            <button class="${guestFilter==='hidden'?'active':''}" onclick="S.aGuestFilter='hidden';renderMain()">المخفي (${hidN})</button>
          </div>
        </div>
      </div>`;})()}
    ${list.length? `<div class="list-gap">${list.map(m=>{
      const st = MERCHANT_STATUS[m.status]||{};
      const hid = hiddenSet.has(String(m.id));
      return `<div class="card mcard">
        <div class="row-between"><b style="font-size:15px">${esc(m.businessName)}</b><span class="status-pill ${st.cls}"><i class="fa-solid ${m.status==='ACTIVE'?'fa-circle-check':m.status==='PENDING'?'fa-clock':'fa-ban'}"></i> ${st.label}</span></div>
        <p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 0">${esc(m.managerName)} · <span dir="ltr">${esc(phonesOf(m).phone)}</span> · ${esc(typeLabel(m))}${(phonesOf(m).whatsappNumber||phonesOf(m).phone)?` · <a href="${waLink(phonesOf(m).whatsappNumber||phonesOf(m).phone,'مرحبًا من إدارة على بابك، بخصوص '+(m.businessName||''))}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> كلّم التاجر</a>`:''}</p>
        <div class="mcard-info">
          <div class="it"><span><i class="fa-solid fa-gem"></i> الاشتراك</span><b style="color:${subOk(m)?'var(--success)':'var(--danger)'}">${MerchantPlans.isSiteStore(m)?'دائم (متجر تابع للموقع)':m.subEndsAt?(esc(m.subPlanName||'')+(subOk(m)?' حتى ':' انتهى ')+fmtDay(m.subEndsAt)):'بدون اشتراك'}</b></div>
          <div class="it"><span><i class="fa-solid fa-key"></i> اسم المستخدم</span><b dir="ltr">${m.ownerUsername?esc(m.ownerUsername):'—'}</b></div>
          <div class="it"><span><i class="fa-solid fa-bullhorn"></i> المسوّق: <b>${m.marketerId?esc(m.marketerName||m.marketerId):'—'}</b></span></div>
          <div class="it"><span><i class="fa-solid fa-percent"></i> عمولة المنصة: <b style="color:var(--ink)">${MerchantPlans.isNewMerchant(m)?(m.subPlanType==='ORDERING'?2:0):(m.commissionPercent!=null?m.commissionPercent:S.settings.platformCommissionPercent)}%</b>${MerchantPlans.isNewMerchant(m)?' (الباقة الجديدة، شهريًا)':m.commissionPercent!=null?'':' (افتراضية)'}</span></div>
          <div class="it"><span><i class="fa-solid fa-eye"></i> ظهوره للزوار: <b style="color:${hid?'var(--danger)':'var(--success)'}">${hid?'مخفي':'ظاهر'}</b></span></div>
        </div>
        ${m.status==='REJECTED' && m.rejectionReason?`<p class="hint-box" style="margin:0 0 10px">سبب الرفض: ${esc(m.rejectionReason)}</p>`:''}
        <div class="mcard-main">
          ${m.status!=='ACTIVE'?`<button class="btn btn-primary" onclick="setMerchantStatus('${m.id}','ACTIVE')">تفعيل</button>`:''}
          ${m.status==='REJECTED'?`<button class="btn btn-ghost" onclick="returnMerchantToReview('${m.id}')">إعادة للمراجعة</button>`:''}
          ${m.status==='PENDING'?`<button class="btn btn-danger" onclick="openRejectMerchant('${m.id}')">رفض الطلب</button>`:''}
          <button class="btn btn-ghost" onclick="openMerchantAdmin('${m.id}')"><i class="fa-solid fa-sliders" aria-hidden="true"></i> إدارة المتجر</button>
        </div>
      </div>`;
    }).join('')}</div>` : emptyState('fa-shop','لا يوجد تجار مسجّلين بعد','اضغط «إضافة تاجر جديد» بالأعلى عشان تقدر تربط منتجات بيهم')}
  `;
}
function renderAdminDashboard(){
  const merchants = S.allMerchants||[];
  const orders = S.allOrders||[];
  const revenue = orders.filter(o=>o.status==='DELIVERED').reduce((a,o)=>a+(Number(o.total)||0),0);
  const pendingMerchants = merchants.filter(m=>m.status==='PENDING').length;
  const pendingAgents = (S.allDeliveryAgents||[]).filter(a=>a.status==='PENDING').length;
  const newOrdersCount = orders.filter(o=>o.status==='PENDING_ADMIN').length;
  const dayKey=ms=>{ try{ return new Date(Number(ms)||0).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'}); }catch(e){ return ''; } };
  const todayKey=dayKey(Date.now());
  const todayOrders=orders.filter(o=>dayKey(o.createdAt)===todayKey);
  const todayRevenue=todayOrders.filter(o=>o.status==='DELIVERED').reduce((a,o)=>a+(Number(o.total)||0),0);
  return `
    <button type="button" class="card jb-entry" style="margin-bottom:14px" onclick="go('a_jobs')"><i class="fa-solid fa-briefcase"></i><span><b>مراجعة الشغل</b><small>${(C.Jobs&&C.Jobs.st.pending||[]).length} إعلان مستني</small></span></button>
    <div class="stat-grid">
      <div class="stat-card"><i class="stat-ic fa-solid fa-receipt"></i><div class="num">${todayOrders.length}</div><div class="lbl">طلبات النهاردة</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-sack-dollar"></i><div class="num">${fmtMoney(todayRevenue)}</div><div class="lbl">مبيعات النهاردة (مسلّمة)</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-shop"></i><div class="num">${merchants.filter(m=>m.status==='ACTIVE').length}</div><div class="lbl">تجار نشطون</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-clock"></i><div class="num">${pendingMerchants}</div><div class="lbl">بانتظار الموافقة</div></div>
    </div>
    <p style="font-size:12px;color:var(--ink-soft);margin:-4px 0 14px">الإجمالي من أول التشغيل: <b>${orders.length}</b> طلب · <b>${fmtMoney(revenue)}</b> مبيعات مسلّمة.</p>
    ${newOrdersCount>0 ? `<div class="card" style="margin-top:16px;border-color:var(--teal);background:var(--teal-tint)" onclick="go('a_new_orders')">
      <b style="font-size:13.5px"><i class="fa-solid fa-bell"></i> ${newOrdersCount} طلب جديد بانتظار المراجعة والإرسال للتاجر</b>
    </div>` : ''}
    ${pendingMerchants>0 ? `<div class="card" style="margin-top:16px;border-color:var(--gold);background:var(--gold-tint)" onclick="go('a_merchants')">
      <b style="font-size:13.5px"><i class="fa-solid fa-triangle-exclamation"></i> ${pendingMerchants} طلب انضمام تاجر بانتظار مراجعتك</b>
    </div>` : ''}
    ${pendingAgents>0 ? `<div class="card" style="margin-top:16px;border-color:var(--gold);background:var(--gold-tint)" onclick="go('a_agents')">
      <b style="font-size:13.5px"><i class="fa-solid fa-triangle-exclamation"></i> ${pendingAgents} طلب انضمام مندوب توصيل بانتظار مراجعتك</b>
    </div>` : ''}
    <div class="section-head"><h3>أحدث الطلبات</h3><span class="more" onclick="go('a_orders')">عرض الكل</span></div>
    ${orders.slice(0,4).length? `<div class="list-gap">${orders.slice(0,4).map(o=>{
      const st=ORDER_STATUS[o.status]||{};
      return `<div class="order-card"><div class="top-row"><span class="oid">#${o.id}</span><span class="status-pill ${st.color==='success'?'status-active':st.color==='danger'?'status-suspended':'status-pending'}"><i class="fa-solid ${o.status==='DELIVERED'?'fa-circle-check':(st.color==='danger')?'fa-circle-xmark':o.status==='OUT_FOR_DELIVERY'?'fa-motorcycle':o.status==='PREPARING'?'fa-box-open':o.status==='ACCEPTED'?'fa-check':'fa-clock'}"></i> ${st.label}</span></div><div class="date">${fmtDate(o.createdAt)} · ${esc(o.customerName)}</div><div class="row-between" style="margin-top:8px"><span style="font-size:13px;color:var(--ink-soft)">الإجمالي</span><b>${fmtMoney(o.total)}</b></div></div>`;
    }).join('')}</div>` : emptyState('fa-receipt','لا توجد طلبات بعد','')}
    <div class="section-head" style="margin-top:20px"><h3>اختصارات سريعة</h3></div><div class="admin-shortcuts">
    <button class="btn btn-primary a-shortcut" style="margin-top:16px" onclick="go('a_settlements')"><i class="fa-solid fa-sack-dollar"></i> الكشوف والتسويات للتجار</button>
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="go('a_recurring')"><i class="fa-solid fa-repeat"></i> الطلبات الأسبوعية</button>
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="go('a_agents')"><i class="fa-solid fa-motorcycle"></i> إدارة مناديب التوصيل</button>
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="go('a_subscriptions')"><i class="fa-solid fa-gem"></i> الاشتراكات والباقات${(S.allSubs||[]).filter(x=>x.status==='PENDING').length?` <span class="badge-chip" style="background:var(--danger);color:#fff">${(S.allSubs||[]).filter(x=>x.status==='PENDING').length}</span>`:''}</button>
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="go('a_marketers')"><i class="fa-solid fa-bullhorn"></i> المسوّقون وعمولاتهم${(S.allWithdrawals||[]).filter(x=>x.status==='PENDING').length?` <span class="badge-chip" style="background:var(--danger);color:#fff">${(S.allWithdrawals||[]).filter(x=>x.status==='PENDING').length}</span>`:''}</button>
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="go('a_coupons')"><i class="fa-solid fa-ticket"></i> أكواد الخصم والكوبونات</button>
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="adminDesignsOpen()"><i class="fa-solid fa-shirt"></i> تصميمات المصممين</button>
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="adminWaOrdersOpen()"><i class="fa-brands fa-whatsapp"></i> الطلب على واتساب</button>
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="adminMenuImportOpen()"><i class="fa-solid fa-file-import"></i> استيراد منيو</button>
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="go('a_reports')"><i class="fa-solid fa-chart-pie"></i> تقارير المنصة الشاملة</button>
    ${isSuperAdmin()?`
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="go('a_settings')"><i class="fa-solid fa-gear"></i> إعدادات العمولة والمنصة</button>
    ${isSuperAdmin()?`<button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="go('a_dbsetup')"><i class="fa-solid fa-database"></i> فحص وتهيئة قاعدة البيانات</button>`:''}
    <button class="btn btn-ghost a-shortcut" style="margin-top:10px" onclick="go('a_audit')"><i class="fa-solid fa-clock-rotate-left"></i> سجل نشاط الإدارة</button>
    ` : `<div class="hint-box" style="margin-top:10px"><i class="fa-solid fa-lock"></i> حسابك «أدمن مساعد» — الإعدادات الحساسة وسجل النشاط متاحين لإدارة الموقع فقط.</div>`}
    </div>
  `;
}
function renderAdminProducts(){
  if(S.catalogOpen&&isSuperAdmin()) return C.SharedCatalog? `<button class="btn btn-ghost" onclick="SharedCatalog.close()">رجوع للمنتجات</button>`+C.SharedCatalog.render() : '<div class="hint-box">بنحمّل الكتالوج المشترك…</div>';
  // أرباح التصميمات: بنقرا مستندات designs مرة واحدة (أدمن بس) ونحسب التكلفة والحصة والربح لكل منتج تصميم.
  if(isAdmin() && !S.adminDesignsById && !S._dzMapBusy){
    S._dzMapBusy=true;
    getDocs(query(collection(C.db,'designs'))).then(sn=>{
      const map={}; sn.docs.forEach(d=>{ map[d.id]={...d.data(),id:d.id}; });
      S.adminDesignsById=map; S._dzMapBusy=false;
      if(S.tab==='a_products') renderMain();
    }).catch(()=>{ S._dzMapBusy=false; });
  }
  const filterM = S.aProdMerchantFilter || 'ALL';
  const list = filterM==='ALL' ? S.products : S.products.filter(p=>p.merchantId===filterM);
  const pageSize = S.aProdPageSize || 20;
  const visible = list.slice(0, pageSize);
  return `
    <div class="field" style="margin-bottom:14px">
      <label>فلترة حسب التاجر</label>
      <select onchange="S.aProdMerchantFilter=this.value;S.aProdPageSize=20;renderMain()">
        <option value="ALL" ${filterM==='ALL'?'selected':''}>كل التجار</option>
        ${S.allMerchants.map(m=>`<option value="${m.id}" ${filterM===m.id?'selected':''}>${esc(m.businessName)}</option>`).join('')}
      </select>
    </div>
    <button class="btn btn-primary" style="margin-bottom:10px" onclick="openAdminProductForm()"><i class="fa-solid fa-plus"></i> إضافة منتج جديد</button>
    ${isSuperAdmin()?`<button class="btn btn-primary" style="margin-bottom:12px" onclick="SharedCatalog.open()">إدارة كتالوج المنتجات المشترك</button>`:''}
    ${list.length? `<div class="mgmt-prod-grid">${visible.map(p=>{
      const m = getMerchant(p.merchantId); const cat=(getCategory(p.categoryId)||{});
      const lead=p.imageUrl?`<img class="pl-big" src="${esc(p.imageUrl)}" alt="" loading="lazy">`:`<span class="pl-icon" aria-hidden="true">${esc(cat.iconEmoji||'🛒')}</span>`;
      return `<div class="card mgmt-prod-card"${p.isActive===false?' style="opacity:.55"':''}>
        ${lead}
        <div class="pl-title">${esc(p.title)}</div>
        <div class="pl-meta"><span class="pl-price"><span class="price">${fmtMoney(p.price)}</span>${p.oldPrice&&p.oldPrice>p.price?`<span class="old-price">${fmtMoney(p.oldPrice)}</span>`:''}</span></div>
        <div class="mgmt-prod-meta">مخزون ${p.stock}${p.isActive===false?' · <span style="color:var(--danger)">متوقف</span>':''}</div>
        <div class="mgmt-prod-meta"><i class="fa-solid fa-shop"></i> ${esc(m?m.businessName:'—')}</div>
        ${(p.designId && S.adminDesignsById && S.adminDesignsById[p.designId])?(()=>{const dz=S.adminDesignsById[p.designId];const sh=Designers.shareOf(dz);const pr=Designs.profitOf({...dz,price:p.price,hoodiePrice:p.garmentType==='hoodie'?p.price:dz.hoodiePrice}, p.garmentType||'tshirt', sh);return `<div class="mgmt-prod-meta" style="color:var(--teal)">تكلفة ${fmtMoney(Designs.costOf(p.garmentType||'tshirt'))} · حصة المصمم ${fmtMoney(sh)} · <b>ربح ${fmtMoney(pr)}</b></div>`;})():''}
        <div class="mgmt-prod-actions">
          <button class="icon-btn" aria-label="${p.isActive===false?'تفعيل المنتج':'إلغاء تفعيل المنتج'}" style="background:${p.isActive===false?'var(--success-tint);color:var(--success)':'var(--gold-tint);color:var(--warning)'}" onclick="toggleProductActive('${p.id}',${p.isActive!==false})" title="${p.isActive===false?'تفعيل':'إلغاء تفعيل'}"><i class="fa-solid ${p.isActive===false?'fa-toggle-off':'fa-toggle-on'}"></i></button>
          <button class="icon-btn" aria-label="تعديل المنتج" style="background:var(--teal-tint);color:var(--teal)" onclick="openAdminProductForm('${p.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn" aria-label="حذف المنتج" style="background:var(--danger-tint);color:var(--danger)" onclick="deleteProduct('${p.id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`;}).join('')}</div>` : emptyState('fa-box-open','لا توجد منتجات بعد','أضف أول منتج من هنا')}
    ${list.length>visible.length ? `<button class="btn btn-ghost" style="margin-top:12px" onclick="S.aProdPageSize=(S.aProdPageSize||20)+20;renderMain()">عرض المزيد (${list.length-visible.length} منتج آخر)</button>` : ''}
  `;
}
function renderLegacyAdminSettlements(){
  const delivered = (S.allSubOrders||[]).filter(s=>s.status==='DELIVERED' && s.commissionModel!==MerchantPlans.MODEL);
  if(!delivered.length) return emptyState('fa-sack-dollar','لا توجد تسويات بعد','التسوية بتتحسب بس من الطلبات اللي وصلت للعميل فعلاً (DELIVERED)');

  const byMerchant = {};
  delivered.forEach(s=>{
    const wk = weekKeyOf(s.createdAt);
    byMerchant[s.merchantId] = byMerchant[s.merchantId] || {};
    byMerchant[s.merchantId][wk] = (byMerchant[s.merchantId][wk]||0) + (s.subtotal||0);
  });

  const filterM = S.aSettleMerchantFilter || 'ALL';
  const merchantIds = Object.keys(byMerchant).filter(id=>filterM==='ALL' || id===filterM);
  const settleById = {}; (S.allSettlements||[]).forEach(d=>{ settleById[d.id]=d; });

  return `
    <div class="field" style="margin-bottom:14px">
      <label>فلترة حسب التاجر</label>
      <select onchange="S.aSettleMerchantFilter=this.value;renderMain()">
        <option value="ALL" ${filterM==='ALL'?'selected':''}>كل التجار</option>
        ${S.allMerchants.map(m=>`<option value="${m.id}" ${filterM===m.id?'selected':''}>${esc(m.businessName)}</option>`).join('')}
      </select>
    </div>
    <div class="hint-box" style="margin-bottom:16px"><i class="fa-solid fa-circle-info"></i> الأسبوع المحاسبي يبدأ يوم السبت وينتهي يوم الجمعة. بيتجمع فيه إجمالي مبيعات كل تاجر من الطلبات المكتملة فقط، وتنقسم تلقائيًا لعمولة المنصة وصافي مستحق التاجر حسب النسبة اللي حددتها.</div>
    ${merchantIds.length? merchantIds.map(mid=>{
      const m = S.allMerchants.find(x=>x.id===mid);
      const defaultPct = (m && m.commissionPercent!=null) ? m.commissionPercent : S.settings.platformCommissionPercent;
      const weeks = Object.keys(byMerchant[mid]).sort().reverse();
      return `<div class="card" style="margin-bottom:16px">
        <div class="row-between" style="margin-bottom:12px"><b style="font-size:14.5px"><i class="fa-solid fa-shop" style="color:var(--teal)"></i> ${esc(m?m.businessName:mid)}</b><span class="badge-chip">عمولة حالية ${defaultPct}%</span></div>
        ${weeks.map(wk=>{
          const gross = roundMoney(byMerchant[mid][wk]);
          const sid = mid+'_'+wk;
          const saved = settleById[sid];
          const pct = saved ? saved.commissionPercent : defaultPct;
          const commissionAmount = saved ? saved.commissionAmount : roundMoney(gross*pct/100);
          const net = saved ? saved.netAmount : roundMoney(gross-commissionAmount);
          const paid = !!(saved && saved.paid);
          return `<div style="border:1px solid var(--line);border-radius:var(--radius-m);padding:12px;margin-bottom:10px;background:var(--paper)">
            <div class="row-between" style="margin-bottom:8px"><b style="font-size:12.5px">${weekLabelOf(wk)}</b><span class="status-pill ${paid?'status-active':'status-pending'}" style="font-size:9.5px"><i class="fa-solid ${paid?'fa-circle-check':'fa-clock'}"></i> ${paid?'تم الدفع':'لم تُدفع بعد'}</span></div>
            <div class="summary-row" style="font-size:12.5px;display:flex;justify-content:space-between;margin-bottom:4px"><span>إجمالي مبيعات التاجر</span><span>${fmtMoney(gross)}</span></div>
            <div class="summary-row" style="font-size:12.5px;display:flex;justify-content:space-between;margin-bottom:4px;color:var(--danger)"><span>عمولة المنصة (${pct}%)</span><span>-${fmtMoney(commissionAmount)}</span></div>
            <div class="summary-row total" style="font-size:13.5px;display:flex;justify-content:space-between;font-weight:800;border-top:1px dashed var(--line);padding-top:6px;margin-top:4px"><span>صافي مستحق التاجر</span><span>${fmtMoney(net)}</span></div>
            ${!paid
              ? `<button class="btn btn-primary btn-sm" style="width:100%;margin-top:10px" onclick="markSettlementPaid('${mid}','${wk}',${gross},${pct})"><i class="fa-solid fa-check"></i> تحديد كمدفوعة</button>`
              : `<button class="btn btn-ghost btn-sm" style="width:100%;margin-top:10px" onclick="unmarkSettlementPaid('${sid}')"><i class="fa-solid fa-rotate-left"></i> تراجع عن الدفع</button>`}
          </div>`;
        }).join('')}
      </div>`;
    }).join('') : emptyState('fa-sack-dollar','لا توجد بيانات لهذا التاجر','')}
  `;
}
// بادج «مربوط بتليجرام» في صفحة المسوقين — الحالة بتيجي من loadTgStatus (نداء واحد للإدارة).
function tgBadge(uid){
  const st=(window.S&&S.tgLinked)||{};
  if(st[uid]===true) return '<span class="badge-chip" style="background:#E8F5EE;color:#1B7A46" title="مربوط بتليجرام">تليجرام ✓</span>';
  if(st[uid]===false) return '<span class="badge-chip" style="background:#F1ECE7;color:#6B5B52" title="مش مربوط بتليجرام">مش مربوط</span>';
  return '';
}
function renderAdminMarketers(){
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>الأرصدة والسحوبات لإدارة الموقع بس</h4><p>تقدر تتابع شغل المسوقين من «متابعة شغل المسوقين».</p></div>`;
  if(Program.enabled()&&!Program.creditsReady())return '<div class="card" role="status">جاري تحميل سجل الأرصدة…</div>';
  const report=Program.enabled()&&isSuperAdmin()?Program.referrals():'';
  const mks = S.allUsers.filter(u=>MarketerRole.isMarketerAccount(u));
  if(window.loadTgStatus) window.loadTgStatus(mks.map(u=>u._id));
  if(!mks.length) return report+(isSuperAdmin()?Program.admin():'')+emptyState('fa-bullhorn','لا يوجد مسوّقون بعد','من «الأعضاء» اختر عضوًا واضغط «تعيين كمسوّق»');
  const pays = S.allMkPayouts||[];
  return `${report}${isSuperAdmin()?Program.admin():''}${renderContestAdmin()}${renderAdminWithdrawals()}<div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-circle-info"></i> مصدر النسبة الحالي: <b>${({SUBSCRIPTIONS:'اشتراكات المحلات (نسبة كل باقة)',ORDERS:'عمولة الطلبات المسلّمة',BOTH:'الاشتراكات + عمولة الطلبات'})[mkSource()]}</b> — يتغير من «الاشتراكات والباقات».</div>
  <div class="list-gap">${mks.map(u=>{
    const ms = S.allMerchants.filter(m=>m.marketerId===u._id);
    const c = mkCalc(mkRate(u), ms, S.allSubOrders||[], S.allSubs||[], u._id);
    const myPays = pays.filter(x=>x.marketerId===u._id);
    const paid = roundMoney(myPays.reduce((a,x)=>a+(x.amount||0),0));
    const programEarn=roundMoney(c.earn+Program.creditTotal(u._id));
    const bal = roundMoney(programEarn-paid);
    return `<div class="card">
      <div class="row-between"><b style="font-size:14px">${esc((u.firstName||'')+' '+(u.lastName||''))}</b><span style="display:flex;gap:4px">${tgBadge(u._id)}${MarketerRole.hasDualRole(u)?`<span class="badge-chip">${esc(MarketerRole.roleLabel(u))}</span>`:''}<span class="badge-chip">${esc(mkTier(ms.filter(m=>m.status==='ACTIVE').length).cur.name)}</span></span></div>
      <div style="font-size:12px;color:var(--ink-soft);margin:4px 0 8px">${esc(u.phone||'')} · كود: <b>${esc(u.referralCode||'')}</b> · محلات: ${ms.length} (${ms.filter(m=>m.status==='ACTIVE').length} نشط)</div>
      ${(()=>{const bs=MarketerOffer.bonusState(S.allSubs||[],u._id,S.settings);return bs.cfg.on||bs.count>0?`<div class="summary-row" style="font-size:12.5px;display:flex;justify-content:space-between;margin-bottom:3px"><span>متاجر العرض الدافعة</span><span>${bs.count} من ${bs.target} · ${bs.credited?'المكافأة اتضافت':bs.reached?'المكافأة متحققة':'المكافأة مقفولة'}</span></div>`:'';})()}<div class="summary-row" style="font-size:12.5px;display:flex;justify-content:space-between;margin-bottom:3px"><span>مبيعات محلاته المسلّمة</span><span>${fmtMoney(c.gross)}</span></div>
      <div class="summary-row" style="font-size:12.5px;display:flex;justify-content:space-between;margin-bottom:3px"><span>إجمالي نسبته</span><span>${fmtMoney(programEarn)}</span></div>
      <div class="summary-row" style="font-size:12.5px;display:flex;justify-content:space-between;margin-bottom:3px"><span>المصروف</span><span>-${fmtMoney(paid)}</span></div>
      ${Program.lockedAdmin(u._id)}
      <div class="summary-row" style="font-size:13.5px;display:flex;justify-content:space-between;font-weight:800;border-top:1px dashed var(--line);padding-top:6px"><span>الرصيد المستحق</span><span style="color:var(--success)">${fmtMoney(bal)}</span></div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="btn btn-primary btn-sm" style="width:auto;flex:1" onclick="openMarketerPayout('${u._id}',${bal})"><i class="fa-solid fa-hand-holding-dollar"></i> تسجيل صرف</button>
        <button class="btn btn-ghost btn-sm" style="width:auto" onclick="openMarketerRate('${u._id}')"><i class="fa-solid fa-percent"></i></button>
      </div>
      ${myPays.length? `<div style="margin-top:10px;font-size:11.5px;color:var(--ink-soft)">${myPays.slice(0,5).map(x=>`<div class="row-between" style="padding:3px 0"><span>${new Date(x.createdAt).toLocaleDateString('ar-EG')} ${x.note?'· '+esc(x.note):''}</span><span>${fmtMoney(x.amount)}</span></div>`).join('')}</div>` : ''}
    </div>`; }).join('')}</div>`;
}
function adminApprovedDesignsHTML(rows, colorMap = {}){
  if(!rows.length) return '<p class="location-note" style="margin:8px 0">مفيش تصميمات معتمدة لسه.</p>';
  return rows.map(d=>`<div class="card" style="margin-bottom:12px">
    <div style="display:flex;gap:10px;align-items:center">${d.imageUrl?`<img src="${esc(d.imageUrl)}" alt="" style="width:48px;height:48px;border-radius:10px;object-fit:cover">`:''}<div><b style="font-size:14px">${esc(d.title||'تصميم')}</b><span style="display:block;font-size:12px;color:var(--ink-soft)">المصمم: ${esc(d.designerName||'—')}</span></div></div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      <div class="field" style="flex:1;min-width:120px;margin:0"><label>السعر</label><input id="dzEPrice_${esc(d.id)}" type="number" inputmode="decimal" min="1" step="1" value="${esc(d.price==null?'':d.price)}"></div>
      <div class="field" style="flex:1;min-width:120px;margin:0"><label>العربون</label><input id="dzEDep_${esc(d.id)}" type="number" inputmode="decimal" min="1" step="1" value="${esc(d.deposit==null?'':d.deposit)}"></div>
      <div class="field" style="flex:1;min-width:120px;margin:0"><label>حصة المصمم/قطعة</label><input id="dzEShare_${esc(d.id)}" type="number" inputmode="decimal" min="1" step="1" value="${esc(Designers.shareOf(d)||'')}"></div>
    </div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">الهودي بينزل بسعره لوحده: <b>${fmtMoney(Designs.HOODIE_DEFAULT_PRICE)}</b> وعربونه <b>${fmtMoney(Designs.HOODIE_DEFAULT_DEPOSIT)}</b> — تكلفة المطبعة ${fmtMoney(Designs.costOf('hoodie'))} + حصة المصمم ${fmtMoney(Designers.shareOf(d))} = ربح ${fmtMoney(Designs.profitOf({...d, hoodiePrice:Designs.HOODIE_DEFAULT_PRICE}, 'hoodie', Designers.shareOf(d)))}.</p>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:4px 0 0">التيشيرت: سعر ${fmtMoney(d.price||0)} − تكلفة ${fmtMoney(Designs.costOf('tshirt'))} − حصة ${fmtMoney(Designers.shareOf(d))} = ربح ${fmtMoney(Designs.profitOf(d, 'tshirt', Designers.shareOf(d)))}.</p>
    <div class="field"><label>المقاسات المتاحة والسعر لكل مقاس</label>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${Designs.SIZE_KEYS.map(k=>`<label style="display:flex;align-items:center;gap:5px;border:1px solid var(--line);border-radius:10px;padding:5px 8px;font-size:12.5px;margin:0"><input type="checkbox" id="dzESize_${esc(d.id)}_${k}"${Designs.sizePriceOf(d,k)>0?" checked":""} onchange="designerESizeToggled('${esc(d.id)}','${k}')"> ${k} <input id="dzESize_P_${esc(d.id)}_${k}" type="number" inputmode="decimal" min="1" step="1" value="${Designs.sizePriceOf(d,k)>0?Designs.sizePriceOf(d,k):""}" style="width:62px;border:1px solid var(--line);border-radius:8px;padding:3px 6px;font-family:inherit" placeholder="السعر"${Designs.sizePriceOf(d,k)>0?"":" disabled"}></label>`).join('')}</div>
      <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">لو سيبت سعر المقاس فاضي، بياخد نفس سعر التصميم. التصميم ما ينزلش للبيع غير بسعر وعربون ومقاس واحد على الأقل.</p>
    </div>
    <div class="field"><label>ألوان التيشيرت المتاحة للعميل</label>
      <input id="dzEColors_${esc(d.id)}_tshirt" maxlength="240" value="${esc(Designs.colorsText(colorMap[Designs.designProductId(d.id,'tshirt')]))}" placeholder="مثال: أبيض، أسود #131313">
      <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">قائمة التيشيرت لوحدها — المطبعة بتوفر للتيشيرت أبيض وأسود بس. افصل بفاصلة، وكود اللون اختياري.</p>
    </div>
    <div class="field"><label>ألوان الهودي المتاحة للعميل</label>
      <input id="dzEColors_${esc(d.id)}_hoodie" maxlength="240" value="${esc(Designs.colorsText(colorMap[Designs.designProductId(d.id,'hoodie')]))}" placeholder="مثال: أسود #131313، أبيض #FFFFFF">
      <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">قائمة الهودي لوحدها (٧ ألوان). لو سيبتها فاضية، العميل مش هيختار لون في القطعة دي.</p>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      <button class="btn btn-ghost btn-sm" style="width:auto" onclick="adminDesignSaveColors('${esc(d.id)}')">حفظ الألوان</button>
      <button class="btn btn-ghost btn-sm" style="width:auto" onclick="adminDesignUpdate('${esc(d.id)}')">حفظ التعديل</button>
    </div>
  </div>`).join('');
}

/* ===== شيتات الإدارة: كل إجراءات الصف في مكان واحد بدل صف أزرار طويل ===== */
const adSheetRow=(icon,label,fn,sub,danger)=>`<button class="btn ${danger?'btn-danger':'btn-ghost'}" style="width:100%;display:flex;align-items:center;gap:10px;justify-content:flex-start;text-align:right;margin-bottom:8px;padding:12px" onclick="${fn}"><i class="fa-solid ${icon}" aria-hidden="true"></i><span style="display:flex;flex-direction:column;gap:2px;align-items:flex-start"><b style="font-size:13.5px">${label}</b>${sub?`<small style="font-size:11.5px;color:var(--ink-soft);font-weight:400">${sub}</small>`:''}</span><i class="fa-solid fa-chevron-left" aria-hidden="true" style="margin-inline-start:auto;font-size:11px;opacity:.35"></i></button>`;
const adSheetGroup=t=>`<h4 style="margin:14px 0 8px;font-size:12px;color:var(--ink-soft);font-weight:600">${t}</h4>`;
function merchantAdminSheet(m){
  if(!m) return '';
  const id=m.id, hid=guestHiddenSet().has(String(id)), sa=isSuperAdmin();
  return `<div class="modal-head"><h3>${esc(m.businessName||'متجر')}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12px;color:var(--ink-soft);margin:0">${esc(typeLabel(m))}${m.managerName?' · '+esc(m.managerName):''}</p>
    ${adSheetGroup('البيانات')}
    ${adSheetRow('fa-pen-to-square','تعديل بيانات المتجر',`openAdminStoreSettings('${id}')`)}
    ${sa?adSheetRow('fa-tags','نوع النشاط',`openMerchantActivity('${id}')`):''}
    ${teamOn()?adSheetRow('fa-user-group','حد الموظفين',`adminStaffLimit('${id}')`,'الحد الحالي: '+TJ.limitOf(m)):''}
    ${adSheetRow('fa-qrcode','رابط المتجر و QR',`openStoreShare('${id}')`)}
    ${adSheetRow('fa-brands fa-facebook','انشر إعلان على الصفحة',`openStoreAd('${id}')`)}
    ${sa?adSheetRow('fa-eye',hid?'إظهار للزوار':'إخفاء عن الزوار',`toggleGuestVisibility('${id}')`,hid?'مخفي عن الزوار دلوقتي':'ظاهر للزوار دلوقتي'):''}
    ${adSheetGroup('الاشتراك والحساب')}
    ${adSheetRow('fa-gem','الاشتراك',`openMerchantSubs('${id}')`,subOk(m)?'ساري':'بدون اشتراك ساري')}
    ${adSheetRow('fa-percent','العمولة',`openMerchantCommission('${id}')`)}
    ${adSheetRow('fa-bullhorn','المسوّق',`openAssignMarketer('${id}')`,m.marketerId?esc(m.marketerName||m.marketerId):'بدون مسوّق')}
    ${adSheetRow('fa-key','يوزر وباسورد',`openMerchantAccount('${id}')`)}
    ${adSheetRow('fa-link','ربط حساب',`openLinkMerchantUser('${id}')`)}
    ${adSheetGroup('إجراءات خطر')}
    ${m.status!=='SUSPENDED'?adSheetRow('fa-circle-pause','تعليق المتجر',`setMerchantStatus('${id}','SUSPENDED')`,'يختفي عن الزوار لحد ما ترجّعه',true):''}
    ${adSheetRow('fa-trash','حذف المتجر',`removeMerchant('${id}')`,'بيشيل المتجر نهائيًا',true)}`;
}
function memberAdminSheet(u){
  if(!u) return '';
  const id=u._id||u.id, sa=isSuperAdmin();
  const prov=x=>(x.role||'').toUpperCase()==='MERCHANT'&&!!x.merchantId&&Services.isServiceProvider((S.allMerchants||[]).find(m=>m.id===x.merchantId));
  const roleLabel=u.role==='ADMIN'?(u.adminRole==='STAFF'?'أدمن مساعد':'إدارة الموقع'):u.role==='MERCHANT'?(prov(u)?'مقدم خدمة':'تاجر'):u.role==='DELIVERY'?'مندوب توصيل':u.role==='MARKETER'?'مسوّق':'عميل';
  const name=((u.firstName||'')+' '+(u.lastName||'')).trim()||'عضو بدون اسم';
  const roles=[];
  if(sa&&u.role==='CUSTOMER'&&!u.merchantId&&!u.deliveryAgentId){
    roles.push(adSheetRow('fa-store','تعيين تاجر',`openAssignMemberRole('${id}','MERCHANT')`));
    roles.push(adSheetRow('fa-motorcycle','تعيين مندوب توصيل',`openAssignMemberRole('${id}','DELIVERY')`));
    if(Services.servicesEnabled(S.settings)) roles.push(adSheetRow('fa-calendar-check','تعيين مقدم خدمة',`openAssignMemberRole('${id}','MERCHANT','service')`));
  }
  if(sa&&MarketerRole.canBeMarketer(u)) roles.push(adSheetRow('fa-bullhorn','تعيين مسوّق',`makeMarketer('${id}')`));
  if(sa&&doormanOn()&&u.role==='CUSTOMER'&&!u.doormanId&&!u.boundDoormanId) roles.push(adSheetRow('fa-building-user','تعيين بواب',`assignDoorman('${id}')`));
  if(sa&&doormanOn()&&u.doormanId) roles.push(adSheetRow('fa-user-minus','إلغاء البواب',`removeDoorman('${id}')`,'',true));
  if(sa&&MarketerRole.isMarketerAccount(u)&&u.role!=='ADMIN') roles.push(adSheetRow('fa-percent','نسبة المسوّق',`openMarketerRate('${id}')`,'النسبة الحالية: '+mkRate(u)+'%'));
  if(sa&&(u.role==='MERCHANT'||u.role==='DELIVERY')) roles.push(adSheetRow('fa-rotate-left','تغيير الصفة لعميل',`resetMemberToCustomer('${id}')`));
  if(sa&&u.role!=='ADMIN'&&u.role!=='MARKETER') roles.push(adSheetRow('fa-user-shield','تعيين أدمن مساعد',`promoteToAdmin('${id}')`));
  if(sa&&u.role==='ADMIN'&&u.adminRole==='STAFF') roles.push(adSheetRow('fa-crown','ترقية لإدارة الموقع',`promoteToSuperAdmin('${id}')`));
  if(sa&&u.role==='ADMIN'&&id!==S.user.uid) roles.push(adSheetRow('fa-user-minus','إلغاء صلاحية الإدارة',`demoteAdmin('${id}')`,'',true));
  if(sa&&MarketerRole.isMarketerAccount(u)&&u.role!=='ADMIN') roles.push(adSheetRow('fa-user-minus','إلغاء المسوّق',`removeMarketer('${id}')`,'',true));
  const sub=[];
  if(u.role==='CUSTOMER'&&S.settings.deliverySubOn){
    const on=DeliverySub.subPeriod(u,nowMs())>=0;
    sub.push(adSheetRow('fa-crown',on?'تمديد اشتراك التوصيل':'تفعيل اشتراك التوصيل',`activateDeliverySub('${id}')`,on?('ساري لحد '+new Date(u.deliverySubUntil).toLocaleDateString('ar-EG')):'مش مفعّل'));
  }
  const danger=[];
  if(canBan(true,u,S.user.uid)) danger.push(isBanned(u)?adSheetRow('fa-unlock','فك الحظر',`unbanMember('${id}')`,'',true):adSheetRow('fa-ban','حظر العضو',`banMember('${id}')`,'',true));
  return `<div class="modal-head"><h3>${esc(name)}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12px;color:var(--ink-soft);margin:0 0 2px">${esc(u.email||'')}${u.phone?' · '+esc(u.phone):''}</p>
    <p style="font-size:12px;color:var(--ink-soft);margin:0">الصفة: <b style="color:var(--ink)">${roleLabel}</b>${u.referralCode?' · كود '+esc(u.referralCode):''}${isBanned(u)?' · محظور':''}</p>
    ${u.bannedReason?`<p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0">سبب الحظر: ${esc(u.bannedReason)}</p>`:''}
    ${roles.length?adSheetGroup('الأدوار والصلاحيات')+roles.join(''):''}
    ${sub.length?adSheetGroup('الاشتراكات')+sub.join(''):''}
    ${danger.length?adSheetGroup('إجراءات خطر')+danger.join(''):''}
    ${(!roles.length&&!sub.length&&!danger.length)?'<p style="font-size:13px;color:var(--ink-soft)">مفيش إجراءات متاحة للحساب ده.</p>':''}`;
}



/* ================= سجل نشاط الإدارة ================= */
function renderAdminAuditLog(){
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>غير مصرّح لك</h4><p>سجل النشاط لإدارة الموقع بس.</p></div>`;
  const logs = S.allAuditLogs||[];
  if(!logs.length) return emptyState('fa-clock-rotate-left','لا يوجد نشاط مسجّل بعد','هيظهر هنا أي إجراء إداري حساس زي تغيير الإعدادات أو حالة تاجر/مندوب');
  return `<div class="list-gap">${logs.map(l=>`
    <div class="card">
      <div class="row-between"><b style="font-size:13px">${esc(l.action)}</b><span style="font-size:11px;color:var(--ink-soft)">${fmtDate(l.createdAt)}</span></div>
      <p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0">${esc(l.details||'')}</p>
      <p style="font-size:11px;color:var(--ink-soft);margin:4px 0 0"><i class="fa-solid fa-user"></i> ${esc(l.actorName||'—')}</p>
    </div>`).join('')}</div>`;
}

/* ================= تقارير المنصة الشاملة ================= */
function renderAdminReports(){
  const subs = S.allSubOrders||[];
  const {days:repDays, since} = reportsPeriod();
  const inP = o => !since || (Number(o.createdAt)||0) >= since;
  const delivered = subs.filter(s=>s.status==='DELIVERED' && inP(s));
  const revenue = delivered.reduce((a,s)=>a+(Number(s.subtotal)||0),0);
  const avgOrder = delivered.length ? revenue/delivered.length : 0;
  const cancelled = subs.filter(s=>(s.status==='REJECTED'||s.status==='CANCELLED') && inP(s)).length;
  const bar = `<div class="seg" style="margin-bottom:14px">${[[7,'آخر ٧ أيام'],[30,'آخر ٣٠ يوم'],[90,'آخر ٩٠ يوم'],[0,'الكل']].map(([d,l])=>`<button class="${repDays===d?'active':''}" onclick="S.aRepDays=${d};renderMain()">${l}</button>`).join('')}</div>`;
  const tools = `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="exportReportsCSV()"><i class="fa-solid fa-file-csv"></i> تصدير CSV</button></div>`;
  if(!delivered.length) return bar+tools+emptyState('fa-chart-pie','لا توجد بيانات في المدة دي','جرّب مدة أطول، أو استنى أول طلبات مكتملة');

  // مبيعات آخر 7 أيام (حسب تاريخ إنشاء كل SubOrder المكتمل)
  const days = [...Array(7)].map((_,i)=>{
    const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-(6-i));
    return {start:d.getTime(), end:d.getTime()+86400000, label:d.toLocaleDateString('ar-EG',{weekday:'short'})};
  });
  const dailyTotals = days.map(d=> delivered.filter(s=>s.createdAt>=d.start && s.createdAt<d.end).reduce((a,s)=>a+(s.subtotal||0),0));
  const maxDaily = Math.max(1, ...dailyTotals);

  // أفضل التجار حسب المبيعات
  const byMerchant = {};
  delivered.forEach(s=>{ byMerchant[s.merchantId] = (byMerchant[s.merchantId]||0) + (s.subtotal||0); });
  const topMerchants = Object.entries(byMerchant).map(([mid,total])=>({name:(getMerchant(mid)||{}).businessName||mid, total})).sort((a,b)=>b.total-a.total).slice(0,5);
  const maxMerchant = Math.max(1, ...topMerchants.map(m=>m.total));

  return `
    ${bar}${tools}
    <div class="stat-grid">
      <div class="stat-card"><i class="stat-ic fa-solid fa-sack-dollar"></i><div class="num">${fmtMoney(revenue)}</div><div class="lbl">مبيعات مكتملة في المدة</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-circle-check"></i><div class="num">${delivered.length}</div><div class="lbl">طلبات مكتملة</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-scale-balanced"></i><div class="num">${fmtMoney(avgOrder)}</div><div class="lbl">متوسط قيمة الطلب</div></div>
      <div class="stat-card"><div class="num">${S.allMerchants.filter(m=>m.status==='ACTIVE').length}</div><div class="lbl">تاجر نشط</div></div>
      <div class="stat-card"><div class="num">${cancelled}</div><div class="lbl">ملغية/مرفوضة في المدة</div></div>
    </div>

    <div class="section-head"><h3>المبيعات آخر ٧ أيام</h3><span class="badge-chip">ثابت ٧ أيام</span></div>
    <div class="card" style="display:flex;align-items:flex-end;gap:8px;height:150px;padding:16px 12px">
      ${days.map((d,i)=>`
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end">
          <div style="font-size:10px;color:var(--ink-soft)">${dailyTotals[i]>0?Math.round(dailyTotals[i]):''}</div>
          <div style="width:100%;background:var(--teal);border-radius:4px 4px 0 0;height:${Math.max(3,(dailyTotals[i]/maxDaily)*90)}px"></div>
          <div style="font-size:10.5px;color:var(--ink-soft)">${d.label}</div>
        </div>`).join('')}
    </div>

    <div class="section-head"><h3>أفضل التجار مبيعًا</h3></div>
    ${topMerchants.length? `<div class="list-gap">${topMerchants.map(m=>`
      <div class="card">
        <div class="row-between" style="margin-bottom:6px"><b style="font-size:12.5px">${esc(m.name)}</b><b style="font-size:12.5px;color:var(--teal)">${fmtMoney(m.total)}</b></div>
        <div style="height:8px;background:var(--line);border-radius:4px;overflow:hidden"><div style="height:100%;width:${(m.total/maxMerchant)*100}%;background:var(--teal)"></div></div>
      </div>`).join('')}</div>` : ''}
  `;
}


/* ===== شاشات بتتحمّل مع لوحة الأدمن عند الحاجة (اتنقلت من app.js) ===== */
function renderAdminSettlements(){
  return renderMonthlyCommissionStatements(S.allSubOrders||[])+adminScreen('renderLegacyAdminSettlements');
}

function renderAdminAgents(){
  const filter = S.aAgentFilter || 'ALL';
  const list = filter==='ALL' ? S.allDeliveryAgents : S.allDeliveryAgents.filter(a=>a.status===filter);
  const tabs = [['ALL','الكل'],['PENDING','قيد المراجعة'],['ACTIVE','نشط'],['SUSPENDED','معلّق']];
  const statusLabel = st => st==='ACTIVE'?'نشط':st==='PENDING'?'قيد المراجعة':'معلّق';
  const statusClass = st => st==='ACTIVE'?'status-active':st==='PENDING'?'status-pending':'status-suspended';
  return `
    ${CourierRefMod.adminSectionHTML({settings:S.settings,agents:S.allDeliveryAgents||[],merchants:S.allMerchants||[],payouts:S.courierPayouts||{},esc,superAdmin:isSuperAdmin()})}
    <button class="btn btn-primary" style="margin-bottom:14px" onclick="openAgentForm()"><i class="fa-solid fa-plus"></i> إضافة مندوب جديد</button>
    <div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${filter===k?'active':''}" onclick="S.aAgentFilter='${k}';renderMain()">${l}${k==='PENDING'&&(S.allDeliveryAgents||[]).filter(a=>a.status==='PENDING').length?' ('+(S.allDeliveryAgents||[]).filter(a=>a.status==='PENDING').length+')':''}</button>`).join('')}</div>
    ${list.length? `<div class="list-gap">${list.map(a=>`
      <div class="card">
        <div class="row-between"><b style="font-size:14px">${esc(a.name)}</b><span class="status-pill ${statusClass(a.status)}"><i class="fa-solid ${a.status==='ACTIVE'?'fa-circle-check':a.status==='PENDING'?'fa-clock':'fa-ban'}"></i> ${statusLabel(a.status)}</span></div>
        <p style="font-size:12px;color:var(--ink-soft);margin:6px 0">${esc(a.phone)}${a.vehicleType?' · '+esc(a.vehicleType):''} · <i class="fa-solid fa-star" style="color:var(--gold)"></i> ${a.rating||'—'} (${a.ratingCount||0})</p>
        ${a.status==='PENDING' ? `<p style="font-size:12px;color:var(--ink-soft);margin:0 0 6px"><i class="fa-solid fa-circle-info"></i> العضو بعت طلبه من التطبيق، ومستني مراجعة الإدارة</p>` : ''}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
          ${a.status!=='ACTIVE'?`<button class="btn btn-primary btn-sm" style="width:auto;flex:1" onclick="setAgentStatus('${a.id}','ACTIVE')">تفعيل</button>`:''}
          ${a.status!=='SUSPENDED'?`<button class="btn btn-ghost btn-sm" style="width:auto;flex:1" onclick="setAgentStatus('${a.id}','SUSPENDED')">${a.status==='PENDING'?'رفض':'تعليق'}</button>`:''}
          ${!a.ownerId ? `<button class="btn btn-ghost btn-sm" style="width:auto" onclick="openLinkAgentUser('${a.id}')"><i class="fa-solid fa-link"></i> ربط حساب</button>` : ''}
          <button class="btn btn-danger btn-sm" style="width:auto" onclick="removeAgent('${a.id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`).join('')}</div>` : emptyState('fa-motorcycle','لا يوجد مناديب مسجّلين بعد','اضغط «إضافة مندوب جديد» بالأعلى')}
  `;
}

function renderAdminCoupons(){
  const list = S.allCoupons||[];
  return `
    <button class="btn btn-primary" style="margin-bottom:14px" onclick="openCouponForm()"><i class="fa-solid fa-plus"></i> إنشاء كوبون جديد</button>
    ${list.length? `<div class="list-gap">${list.map(c=>{
      const expired = c.expiresAt && c.expiresAt < nowMs();
      const usedUp = c.maxUses && (c.usedCount||0) >= c.maxUses;
      const statusLabel = !c.isActive ? 'متوقف' : expired ? 'منتهي' : usedUp ? 'استُنفذ' : 'فعّال';
      const statusCls = (!c.isActive || expired || usedUp) ? 'status-suspended' : 'status-active';
      return `<div class="card">
        <div class="row-between"><b style="font-size:15px;letter-spacing:1px">${esc(c.code)}</b><span class="status-pill ${statusCls}"><i class="fa-solid ${statusCls==='status-active'?'fa-circle-check':'fa-ban'}"></i> ${statusLabel}</span></div>
        <p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">
          ${c.type==='PERCENT' ? `خصم ${c.value}%` : `خصم ثابت ${fmtMoney(c.value)}`}
          ${c.minOrderAmount>0?` · بحد أدنى للطلب ${fmtMoney(c.minOrderAmount)}`:''}
          ${c.maxUses?` · استُخدم ${c.usedCount||0} من ${c.maxUses}`:` · استُخدم ${c.usedCount||0} مرة`}
          ${c.expiresAt?` · ينتهي في ${new Date(c.expiresAt).toLocaleDateString('ar-EG')}`:''}
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${c.isActive?`<button class="btn btn-ghost btn-sm" style="width:auto;flex:1" onclick="setCouponActive('${c.code}',false)">إيقاف</button>`:`<button class="btn btn-primary btn-sm" style="width:auto;flex:1" onclick="setCouponActive('${c.code}',true)">تفعيل</button>`}
          <button class="btn btn-danger btn-sm" style="width:auto" onclick="removeCouponAdmin('${c.code}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`;
    }).join('')}</div>` : emptyState('fa-ticket','لا توجد أكواد خصم بعد','اضغط «إنشاء كوبون جديد» بالأعلى')}
  `;
}

function renderAdminOrders(){
  const filter = S.aOrderFilter || 'ALL';
  const waitingSubs = StoreHours.waitingForOpen(S.allSubOrders||[], mid=>getMerchant(mid));
  const orders = filter==='ALL' ? S.allOrders
    : filter==='DEPOSIT_DUE' ? S.allOrders.filter(o=>o.depositStatus===Designs.DEPOSIT_STATUS.PENDING)
    : S.allOrders.filter(o=>o.status===filter);
  const tabs = [['WAITING',`قائمة انتظار (${waitingSubs.length})`],['DEPOSIT_DUE','مستني عربون'],['ALL','الكل'],['PENDING_ADMIN','جديدة'],['SENT_TO_MERCHANT','مرسلة للتاجر'],['ACCEPTED','مقبولة'],['PREPARING','قيد التجهيز'],['OUT_FOR_DELIVERY','جاري التوصيل'],['DELIVERED','مكتمل'],['REJECTED','مرفوض'],['CANCELLED','ملغي']];
  if(filter==='WAITING') return `<div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${filter===k?'active':''}" onclick="S.aOrderFilter='${k}';S.aOrderPageSize=20;renderMain()">${l}</button>`).join('')}</div>
    ${waitingSubs.length? closedQueueList(waitingSubs,{withStore:true}) : emptyState('fa-clock','مفيش طلبات مستنية','مفيش طلبات اتعملت والمتجر كان مقفول')}`;
  const pageSize = S.aOrderPageSize || 20;
  const visible = orders.slice(0, pageSize);
  return `
    <div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${filter===k?'active':''}" onclick="S.aOrderFilter='${k}';S.aOrderPageSize=20;renderMain()">${l}</button>`).join('')}</div>
    ${orders.length? `<div class="list-gap">${visible.map(o=>{
      const subs = S.allSubOrders.filter(s=>s.parentOrderId===o.id);
      const st = ORDER_STATUS[o.status]||{};
      return `<div class="order-card">
        <div class="top-row"><span class="oid">#${o.id}</span><span class="status-pill ${st.color==='success'?'status-active':st.color==='danger'?'status-suspended':'status-pending'}"><i class="fa-solid ${o.status==='DELIVERED'?'fa-circle-check':(st.color==='danger')?'fa-circle-xmark':o.status==='OUT_FOR_DELIVERY'?'fa-motorcycle':o.status==='PREPARING'?'fa-box-open':o.status==='ACCEPTED'?'fa-check':'fa-clock'}"></i> ${st.label}</span></div>
        <div class="date">${fmtDate(o.createdAt)} · ${esc(o.customerName)} · ${esc(o.customerPhone)}</div>
        <div class="divider" style="margin:10px 0"></div>
        ${subs.map(adminSubOrderCard).join('')}
        ${o.depositStatus===Designs.DEPOSIT_STATUS.PENDING?`<div class="hint-box" style="margin:8px 0"><i class="fa-solid fa-hand-holding-dollar"></i> عربون مستني التحصيل: <b>${fmtMoney(orderDepositDue(o))}</b> — الطلب ما يتنفذش قبل تأكيده.</div><button class="btn btn-primary btn-sm" style="width:auto;margin-bottom:8px" onclick="adminDepositConfirm('${esc(o.id)}')">اتحصّل العربون</button>`:''}
        ${o.depositStatus===Designs.DEPOSIT_STATUS.PAID?`<p style="font-size:12px;color:var(--ink-soft);margin:6px 0">عربون اتحصّل: ${fmtMoney(o.depositPaidAmount||0)} · ${fmtDate(o.depositPaidAt)}${o.depositConfirmedByName?' · أكّده: '+esc(o.depositConfirmedByName):''}${o.depositMethod?' · '+esc(o.depositMethod):''}</p>`:''}
        <div class="summary-row total"><span>الإجمالي</span><span>${fmtMoney(o.total)}</span></div>
      </div>`;
    }).join('')}</div>` : emptyState('fa-receipt','لا توجد طلبات في هذا التصنيف','')}
    ${orders.length>visible.length ? `<button class="btn btn-ghost" style="margin-top:12px" onclick="S.aOrderPageSize=(S.aOrderPageSize||20)+20;renderMain()">عرض المزيد (${orders.length-visible.length} طلب آخر)</button>` : ''}
  `;
}

function renderAdminCategories(){
  return `
    <button class="btn btn-primary" style="margin-bottom:10px" onclick="openCategoryForm()"><i class="fa-solid fa-plus"></i> إضافة قسم جديد</button>
    ${S.categories.length? `<div class="list-gap">${S.categories.map(c=>`
      <div class="card admin-catalog-row" style="${c.isActive===false?'opacity:.55':''}">
        <span class="admin-catalog-thumb" style="font-size:26px">${c.iconEmoji||'🛍️'}</span>
        <div class="admin-catalog-info"><b style="font-size:13.5px">${esc(c.name)}</b><div style="font-size:12px;color:var(--ink-soft)">${esc(c.description||'')}${c.isActive===false?' · <span style="color:var(--danger)">معطّل</span>':''}</div></div>
        <div class="admin-catalog-actions">
        <button class="icon-btn" aria-label="${c.isActive===false?'تفعيل القسم':'تعطيل القسم'}" style="background:${c.isActive===false?'var(--success-tint);color:var(--success)':'var(--gold-tint);color:var(--warning)'}" onclick="toggleCategoryActive('${c.id}',${c.isActive!==false})" title="${c.isActive===false?'تفعيل':'تعطيل'}"><i class="fa-solid ${c.isActive===false?'fa-toggle-off':'fa-toggle-on'}"></i></button>
        <button class="icon-btn" aria-label="تعديل القسم" style="background:var(--teal-tint);color:var(--teal)" onclick="openCategoryForm('${c.id}')"><i class="fa-solid fa-pen"></i></button>
        <button class="icon-btn" aria-label="حذف القسم" style="background:var(--danger-tint);color:var(--danger)" onclick="removeCategory('${c.id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`).join('')}</div>` : emptyState('fa-tags','لا توجد أقسام بعد','')}
  `;
}

function renderAdminProviders(){ return adminScreen('renderAdminMerchants', true); }

function adminSubOrderCard(s){
  const st = ORDER_STATUS[s.status]||{};
  const pillCls = st.color==='success'?'status-active':st.color==='danger'?'status-suspended':'status-pending';
  const canSend = s.status==='PENDING_ADMIN';
  const cancellable = !['DELIVERED','REJECTED','CANCELLED'].includes(s.status);
  return `<div class="card" style="margin-bottom:8px;background:var(--paper)">
    <div class="row-between" style="margin-bottom:6px"><b style="font-size:12.5px"><i class="fa-solid fa-shop" style="color:var(--teal)"></i> ${esc(s.merchantName)}</b><span class="status-pill ${pillCls}" style="font-size:9.5px"><i class="fa-solid ${s.status==='DELIVERED'?'fa-circle-check':(st.color==='danger')?'fa-circle-xmark':s.status==='OUT_FOR_DELIVERY'?'fa-motorcycle':s.status==='PREPARING'?'fa-box-open':s.status==='ACCEPTED'?'fa-check':'fa-clock'}"></i> ${st.label}</span></div>
    ${s.deliveryAgentName?`<p style="font-size:11.5px;color:var(--ink-soft);margin:0 0 6px"><i class="fa-solid fa-motorcycle"></i> مندوب التوصيل: ${esc(s.deliveryAgentName)}</p>`:''}
    ${s.cancelReason?`<p style="font-size:11.5px;color:var(--danger);margin:0 0 6px"><i class="fa-solid fa-circle-info"></i> سبب الإلغاء: ${esc(s.cancelReason)}</p>`:''}
    ${(s.items||[]).map(it=>`<div class="row-between" style="font-size:12px;margin-bottom:3px"><span>${esc(it.productTitle)}${esc(sizeTag(it))} × ${it.quantity}</span><span>${fmtMoney(it.price*it.quantity)}</span></div>`).join('')}
    <div class="summary-row total" style="font-size:12.5px"><span>إجمالي التاجر</span><span>${fmtMoney(s.subtotal)}</span></div>
    ${canSend
      ? `<button class="btn btn-primary btn-sm" style="width:100%;margin-top:8px" onclick="adminSendToMerchant('${s._id||s.id}')"><i class="fa-brands fa-whatsapp"></i> إرسال للتاجر عبر واتساب</button>`
      : `<button class="btn btn-ghost btn-sm" style="width:100%;margin-top:8px" onclick="adminMerchantWa('${s._id||s.id}')"><i class="fa-brands fa-whatsapp"></i> إعادة تواصل مع التاجر</button>`}
    ${cancellable ? `<button class="btn btn-danger btn-sm" style="width:100%;margin-top:8px" onclick="openCancelSubOrder('${s._id||s.id}','ADMIN')"><i class="fa-solid fa-ban"></i> إلغاء الطلب</button>` : ''}
  </div>`;
}

function renderAdminNewOrders(){
  const newOrders = (S.allOrders||[]).filter(o=>o.status==='PENDING_ADMIN');
  if(!newOrders.length) return emptyState('fa-inbox','لا توجد طلبات جديدة حاليًا','كل الطلبات تمت مراجعتها وإرسالها للتجار');
  return `<div class="list-gap">${newOrders.map(o=>{
    const subs = S.allSubOrders.filter(s=>s.parentOrderId===o.id);
    return `<div class="card">
      <div class="top-row"><span class="oid">#${o.id}</span><span class="date">${fmtDate(o.createdAt)}</span></div>
      <p style="font-size:12.5px;margin:6px 0"><i class="fa-solid fa-user"></i> ${esc(o.customerName)} · ${esc(o.customerPhone)}</p>
      <p style="font-size:12px;color:var(--ink-soft);margin:0 0 4px"><i class="fa-solid fa-location-dot"></i> ${esc(o.deliveryAddress)}</p>
      ${o.notes?`<p style="font-size:12px;color:var(--ink-soft);margin:0 0 10px"><i class="fa-solid fa-note-sticky"></i> ${esc(o.notes)}</p>`:''}
      <div class="divider" style="margin:10px 0"></div>
      ${subs.map(adminSubOrderCard).join('')}
      <div class="summary-row total" style="margin-top:8px"><span>إجمالي الطلب</span><span>${fmtMoney(o.total)}</span></div>
    </div>`;
  }).join('')}</div>`;
}

function renderAdminRecurringOrders(){
  if(S.role!=='admin') return '';
  if(!S.adminRecurringLoaded && !S.adminRecurringLoading){
    S.adminRecurringLoading = true; queueMicrotask(()=>loadAdminRecurringOrders());
  }
  const filter = S.aRecurringFilter || 'ALL';
  const list = (S.allRecurringOrders||[]).filter(r=>filter==='ALL' || r.status===filter);
  const tabs = [['ALL','الكل'],['ACTIVE','مفعّل'],['PAUSED','موقّف']];
  return `<div class="section-head" style="margin-top:0"><h3>الطلبات الأسبوعية</h3></div>
    <p class="hint-box" style="padding:12px;margin-bottom:14px">دي تذكيرات أسبوعية للعميل، مش طلبات مؤكدة. الطلب بيتسجل بعد تأكيد العميل فقط، ومفيش إرسال تلقائي للتاجر.</p>
    <button class="btn btn-ghost" style="margin-bottom:14px" onclick="loadAdminRecurringOrders()" ${S.adminRecurringLoading?'disabled':''}><i class="fa-solid fa-rotate"></i> ${S.adminRecurringLoading?'جاري التحميل…':'تحديث القائمة'}</button>
    <div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${filter===k?'active':''}" onclick="S.aRecurringFilter='${k}';renderMain()">${l}</button>`).join('')}</div>
    <p style="font-size:12px;color:var(--ink-soft)">هنا آخر ١٠٠ تذكير بحد أقصى، الأحدث في الأول. الصفحة دي للمتابعة بس، مش لتأكيد الطلبات.</p>
    ${S.adminRecurringLoading?emptyState('fa-hourglass-half','جاري تحميل التذكيرات',''):S.adminRecurringError?`<p class="hint-box" role="alert" style="padding:12px">${esc(S.adminRecurringError)}</p>`:list.length?`<div class="list-gap">${list.map(r=>`<div class="card" style="overflow-wrap:anywhere">
      <div style="display:flex;gap:12px;align-items:flex-start"><b style="flex:1;min-width:0;font-size:14px">${esc(r.productTitle||'منتج غير مسمّى')}</b><span class="status-pill ${r.status==='ACTIVE'?'status-active':'status-suspended'}" style="flex-shrink:0"><i class="fa-solid ${r.status==='ACTIVE'?'fa-circle-check':'fa-pause'}"></i> ${r.status==='ACTIVE'?'مفعّل':r.status==='PAUSED'?'موقّف':esc(r.status||'غير محدد')}</span></div>
      <p style="font-size:13px;margin:10px 0 4px">العميل: ${esc(r.customerName||r.customerId||'غير محدد')}</p>
      <p style="font-size:13px;margin:4px 0">كل ${esc(WEEKDAY_NAMES[r.dayOfWeek]||'يوم غير محدد')} · الكمية ${Number(r.quantity)||0}</p>
      <div style="font-size:11px;color:var(--ink-soft);margin-top:8px">${esc(r._id)}${r.createdAt?' · '+fmtDate(r.createdAt):''}</div>
    </div>`).join('')}</div>`:emptyState('fa-repeat','لا توجد تذكيرات في هذا الفلتر','')}`;
}

function adminDesignersHTML(rows){
  if(!rows||!rows.length) return '<p class="location-note" style="margin:8px 0">مفيش مصممين مسجلين لسه.</p>';
  return rows.map(p=>`<div class="card" style="margin-bottom:10px">
    <div style="display:flex;gap:10px;align-items:center">${p.photoUrl?`<img src="${esc(p.photoUrl)}" alt="" style="width:48px;height:48px;border-radius:12px;object-fit:cover">`:'<span style="width:48px;height:48px;border-radius:12px;background:var(--teal-tint,#eafaf8);color:var(--teal);display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-palette"></i></span>'}
      <div style="min-width:0"><b style="font-size:14px">${esc(p.name||'')}</b>
        <span style="display:block;font-size:12px;color:var(--ink-soft)">${esc(p.city||'')}${p.city?' · ':''}${esc(p.phone||'')}</span>
        <span style="display:block;font-size:11.5px;color:var(--teal)" dir="ltr">3alababk.com/d/${esc(p.code||'')}</span></div></div>
    ${p.bio?`<p style="font-size:12px;color:var(--ink-soft);margin:8px 0 0">${esc(p.bio)}</p>`:''}
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      ${p.status===Designers.STATUS.APPROVED?'<span class="badge-chip" style="background:var(--teal);color:#fff">معتمد</span>':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="adminDesignerSet('${esc(p.uid)}','APPROVED')">موافقة</button>`}
      ${p.status===Designers.STATUS.REJECTED?'<span class="badge-chip">مرفوض</span>':`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="adminDesignerSet('${esc(p.uid)}','REJECTED')">رفض</button>`}
      <a class="btn btn-ghost btn-sm" style="width:auto;text-decoration:none" href="${esc(Designers.publicPath(p.code||''))}" target="_blank" rel="noopener">صفحته</a>
    </div>
  </div>`).join('');
}

function adminDesignsHTML(rows){
  if(!rows.length) return '<p class="location-note" style="margin:8px 0">مفيش تصميمات مستنية المراجعة دلوقتي.</p>';
  return rows.map(d=>`<div class="card" style="margin-bottom:12px">
    <div style="display:flex;gap:10px;align-items:center">${d.imageUrl?`<img src="${esc(d.imageUrl)}" alt="" style="width:64px;height:64px;border-radius:12px;object-fit:cover">`:''}<div><b style="font-size:14px">${esc(d.title||'تصميم')}</b><span style="display:block;font-size:12px;color:var(--ink-soft)">المصمم: ${esc(d.designerName||'—')}</span></div></div>
    <div class="field" style="margin-top:10px"><label>السعر (جنيه)</label><input id="dzPrice_${esc(d.id)}" type="number" inputmode="decimal" min="1" step="1" placeholder="مثال: 450" oninput="designerPriceTyped('${esc(d.id)}')"></div>
    <div class="field"><label>العربون (جنيه) — بيتدفع قبل الطباعة</label><input id="dzDep_${esc(d.id)}" type="number" inputmode="decimal" min="1" step="1" placeholder="نص السعر تلقائيًا" oninput="designerDepositTyped('${esc(d.id)}')"></div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 8px">الهودي بينزل بسعره لوحده: <b>${fmtMoney(Designs.HOODIE_DEFAULT_PRICE)}</b> وعربونه <b>${fmtMoney(Designs.HOODIE_DEFAULT_DEPOSIT)}</b> لكل المقاسات — لأن تكلفة المطبعة للهودي 570.</p>
    <div class="field"><label>المقاسات المتاحة والسعر لكل مقاس</label>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${Designs.SIZE_KEYS.map(k=>`<label style="display:flex;align-items:center;gap:5px;border:1px solid var(--line);border-radius:10px;padding:5px 8px;font-size:12.5px;margin:0"><input type="checkbox" id="dzSize_${esc(d.id)}_${k}"${Designs.sizePriceOf(d,k)>0?" checked":""} onchange="designerSizeToggled('${esc(d.id)}','${k}')"> ${k} <input id="dzSize_P_${esc(d.id)}_${k}" type="number" inputmode="decimal" min="1" step="1" value="${Designs.sizePriceOf(d,k)>0?Designs.sizePriceOf(d,k):""}" style="width:62px;border:1px solid var(--line);border-radius:8px;padding:3px 6px;font-family:inherit" placeholder="السعر"${Designs.sizePriceOf(d,k)>0?"":" disabled"}></label>`).join('')}</div>
      <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">لو سيبت سعر المقاس فاضي، بياخد نفس سعر التصميم. التصميم ما ينزلش للبيع غير بسعر وعربون ومقاس واحد على الأقل.</p>
    </div>
    <div class="field"><label>حصة المصمم لكل قطعة (جنيه)</label><input id="dzShare_${esc(d.id)}" type="number" inputmode="decimal" min="1" step="1" placeholder="مثال: 50"><p style="font-size:11.5px;color:var(--ink-soft);margin:4px 0 0">بتتحدد هنا من الإدارة، والمصمم بيشوفها في شاشته على كل قطعة تتبيع.</p></div>
    <div class="field"><label>ملاحظة للمصمم (اختياري)</label><input id="dzNote_${esc(d.id)}" maxlength="${Designs.LIMITS.note}" placeholder="اتفقنا معاه على …"></div>
    <div style="display:flex;gap:8px"><button class="btn btn-primary btn-sm" style="width:auto" onclick="adminDesignApprove('${esc(d.id)}')">اعتماد ونشر</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="adminDesignReject('${esc(d.id)}')">رفض</button></div>
  </div>`).join('');
}

function adminWaEditorHTML(m){
  if(!m) return '<p class="location-note" style="margin:8px 0">اختار متجر من القايمة فوق.</p>';
  return `<div class="card" style="margin-top:12px">
    <div class="row-between"><b style="font-size:14px">${esc(m.businessName||'متجر')}</b><span style="font-size:12px;color:var(--ink-soft)">${m.waOrders===true?'مفعّل':'مقفول'}</span></div>
    <label style="display:flex;align-items:center;gap:8px;margin:12px 0;font-size:13.5px"><input type="checkbox" id="waOn" ${m.waOrders===true?'checked':''}> استقبال الطلبات على واتساب</label>
    <div class="field"><label>رقم واتساب المتجر (الافتراضي — بالصيغة الدولية بدون +)</label><input id="waNum" dir="ltr" inputmode="numeric" placeholder="201003975944" value="${esc(m.waWhatsapp||'')}"></div>
    <div class="field"><label>الفروع — سطر لكل فرع: اسم الفرع | العنوان | التليفونات (بينهم فاصلة) | رقم واتساب</label>
      <textarea id="waBranches" style="min-height:110px" dir="rtl" placeholder="مدينة نصر | برج الزهراء - شارع السلااب | 24487548، 01016190039 | 201003975944">${esc(waBranchesText(m))}</textarea></div>
    <p style="font-size:11.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 10px">الفرع اللي رقمه فاضي مش هيبعت واتساب خالص — العميل هيشوف زرار «اتصل بالفرع» بأرقام الفرع. رقم المتجر بيتستخدم بس للمتاجر اللي ملهاش فروع.</p>
    <button class="btn btn-primary btn-sm" style="width:auto" onclick="adminWaSave('${esc(m.id)}')">حفظ</button>
  </div>`;
}

function renderProviderSchedule(){
  if(S.role!=='merchant'||!Services.isServiceProvider(S.myMerchant)) return '';
  if(Services.isAcademy(S.myMerchant)) return academyOwnerCard(); // حصص الأكاديمية ثابتة حسب جدول كل فريق: مفيش مواعيد تشغيل ولا حجوزات ولا تذكيرات حجز
  return `${Services.bookedTableHTML(S.providerBookings||[],esc,Date.now(),S.bookedDay,S.bookedGrade)}<div class="section-head"><h3>مواعيد التشغيل</h3></div>${scheduleLockHTML()}${remindersOn()?reminderPrefsHTML():''}${academyOwnerCard()}`;
}

function renderStaffOrders(){
  const st=S.staffOrder||{}, subs=(S.staffSubs||[]).map(OrderStaff.staffOrderView);
  const open=subs.filter(x=>!['DELIVERED','CANCELLED','REJECTED'].includes(x.status));
  const done=subs.filter(x=>['DELIVERED','CANCELLED','REJECTED'].includes(x.status)).slice(0,10);
  const card=(o,closed)=>`<div class="card" style="margin-bottom:10px">
    <div class="row-between"><b style="font-size:14px">طلب #${esc(o.shortId)}</b><span class="bk-grade ${closed?'':'active'}" style="font-size:11.5px">${esc(o.statusLabel)}</span></div>
    <div style="font-size:12.5px;color:var(--ink-soft);margin:4px 0">${esc(o.fulfillmentLabel)}${o.tableNo?' · ترابيزة '+esc(o.tableNo):''}${o.customerName?' · '+esc(o.customerName):''}${o.area?' · '+esc(o.area):''}</div>
    <div style="font-size:13px;margin:6px 0">${o.items.map(i=>`<div>${esc(i.name)} × ${i.qty}${i.note?' — '+esc(i.note):''}</div>`).join('')||'—'}</div>
    ${o.note?`<div style="font-size:12px;color:var(--ink-soft)">ملاحظة: ${esc(o.note)}</div>`:''}
    ${closed?'':`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${o.next?`<button class="btn btn-primary btn-sm" style="width:auto" onclick="osSetStatus('${esc(o.id)}','${esc(o.next)}')">${esc(OrderStaff.staffLabel(o.next))}</button>`:'<span style="font-size:12px;color:var(--ink-soft)">باقي الخطوات من التاجر والمندوب</span>'}</div>`}
  </div>`;
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-bell-concierge"></i> طلبات ${esc(st.storeName||'المحل')}</h3><button class="btn btn-ghost btn-sm" style="width:auto" onclick="Auth.logout()">خروج</button></div>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">بتشوف الطلبات وتغيّر حالتها بس. الفلوس والتقارير وإعدادات المحل مش ظاهرة لك.</p></div>
    ${S.staffOrdersErr?'<p class="hint-box">محتاج تحديث قواعد Firestore (v58) قبل ما الطلبات تظهر.</p>':''}
    ${open.length?open.map(o=>card(o,false)).join(''):'<p class="hint-box">مفيش طلبات جديدة دلوقتي.</p>'}
    ${done.length?`<h3 style="font-size:14px;margin:14px 0 8px">خلصت</h3>${done.map(o=>card(o,true)).join('')}`:''}`;
}

function renderProviderStudents(){
  if(S.role!=='merchant'||!Services.isServiceProvider(S.myMerchant)) return '';
  if(!stuClientsOn(S.myMerchant)) return `<div class="card"><p class="hint-box" style="margin:0">قائمة الطلاب للمدرّسين، والمتدرّبين للمدربين. لو بتدرّس أو بتدرّب، غيّر نوع نشاطك لـ«مدرسين» أو «تدريب بدني شخصي» من صفحتك.</p></div>`;
  const W=stuW(S.myMerchant);
  const mid=S.profile.merchantId;
  stuSubscribe(mid);
  const all=S.students||[], d=S.stuDraft;
  const opt=(list,v)=>list.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
  const form=d?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:12px;margin:10px 0"><b style="font-size:13px">${d.id?'تعديل بيانات '+W.one:W.one+' جديد'}</b>
    <div class="field" style="margin:12px 0 0"><label>اسم ${W.one}</label><input value="${esc(d.name)}" maxlength="${Stu.MAX_NAME}" placeholder="الاسم" oninput="stuField('name',this.value)"></div>
    <div class="field" style="margin:12px 0 0"><label>${W.phone}</label><input type="tel" inputmode="tel" value="${esc(d.phone)}" placeholder="01xxxxxxxxx" dir="ltr" oninput="stuField('phone',this.value)"></div>
    ${W.tr?'':`<div class="field" style="margin:12px 0 0"><label>السنة الدراسية</label><select onchange="stuField('grade',this.value)"><option value="">مش محددة</option>${opt(Stu.studentGrades(),d.grade)}</select></div>`}
    <div class="field" style="margin:12px 0 0"><label>ملاحظة (اختياري)</label><input value="${esc(d.note)}" maxlength="${Stu.MAX_NOTE}" placeholder="${W.tr?'الهدف، الموعد المتفق عليه…':'المادة، الموعد المتفق عليه…'}" oninput="stuField('note',this.value)"></div>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="stuSave()">حفظ</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="stuCancel()">إلغاء</button></div></div>`:'';
  const canImport=Stu.fromBookings(S.providerBookings||[],all).length;
  let tab=S.stuTab==='exams'?'exams':(S.stuTab==='att'?'att':(S.stuTab==='gd'?'gd':(S.stuTab==='gr'?'gr':(S.stuTab==='wl'?'wl':(S.stuTab==='inc'?'inc':('students'))))));
  if(W.tr&&['gd','wl','exams'].includes(tab)) tab='students';
  const tabBtn=(k,label)=>`<button type="button" class="bk-grade ${tab===k?'active':''}" onclick="stuTabSet('${k}')">${label}</button>`;
  const tabs=`<div class="bk-grades" style="margin:8px 0">${tabBtn('students',W.tr?'المتدرّبين':'الطلاب')}${tabBtn('att','الحضور')}${W.tr?'':tabBtn('gd','الأهل')}${tabBtn('gr','المجموعات')}${W.tr?'':tabBtn('wl','الانتظار')}${tabBtn('inc','الدخل')}${W.tr?'':tabBtn('exams','الامتحانات')}</div>`;
  const dueCount=Stu.dueStudents(all,Date.now()).length;
  const body=S.stuErr
    ? `<p class="hint-box" style="margin:8px 0">قسم الطلاب محتاج تحديث قواعد Firestore (v29) قبل ما يشتغل. باقي شاشاتك شغالة عادي.</p>`
    : `<div class="bk-grades" style="margin:0 0 8px"><button type="button" class="bk-grade ${S.stuFilter==='due'?'':'active'}" onclick="stuFilterSet('all')">كل ${W.pl}</button><button type="button" class="bk-grade ${S.stuFilter==='due'?'active':''}" onclick="stuFilterSet('due')">محتاجين متابعة${dueCount?' ('+dueCount+')':''}</button></div><input class="ck-input" value="${esc(S.stuQuery||'')}" placeholder="${W.tr?'ابحث بالاسم أو الرقم':'ابحث بالاسم أو الرقم أو السنة'}" style="margin:8px 0" oninput="stuSearch(this.value)"><div id="stuList">${stuListHTML()}</div>`;
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-user-graduate"></i> ${W.mine} <span style="font-size:12px;color:var(--ink-soft)">(${Stu.activeCount(all)} شغال)</span></h3>${d?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="stuNew()"><i class="fa-solid fa-plus"></i> ${W.one}</button>`}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">${W.tr?`قائمة متدرّبينك عندك انت بس: الاسم، رقم الواتساب، ومدفوع لحد إمتى. حدّد التاريخ وزرار التذكير بيبعت واتساب بالتاريخ بس، من غير أي مبلغ. مش ظاهرة لأي متجر أو عميل تاني.`:`قائمة طلابك عندك انت بس: الاسم، رقم الواتساب، السنة الدراسية، ومدفوع لحد إمتى. حدّد التاريخ وزرار التذكير بيبعت واتساب بالتاريخ بس، من غير أي مبلغ. مش ظاهرة لأي متجر أو عميل تاني.`}</p>
    ${canImport&&!d?`<button class="btn btn-ghost btn-sm" style="width:auto;margin-bottom:8px" onclick="stuImport()"><i class="fa-solid fa-calendar-check"></i> استورد ${canImport} ${W.one} من حجوزاتك</button>`:''}
    ${!d?`<button class="btn btn-ghost btn-sm" style="width:auto;margin-bottom:8px" onclick="stuFileImportOpen()"><i class="fa-solid fa-file-import"></i> استيراد من إكسل / CSV</button>`:''}
    ${tabs}${tab==='exams'?exSectionHTML():tab==='att'?attSectionHTML():tab==='gd'?gdSectionHTML():tab==='gr'?grSectionHTML():tab==='wl'?wlSectionHTML():tab==='inc'?incSectionHTML():form+body}</div>`;
}

function renderAdminApprovals(){
  if(S.role!=='admin') return '<div class="hint-box">الشاشة دي للإدارة بس.</div>';
  const items = S.twItems||[];
  return `${TeamWork.WORK_CSS}${twErrBox()}${TeamWork.countersHTML(items)}
    <div style="display:flex;gap:8px;margin-bottom:12px"><button class="btn btn-primary" style="width:auto" onclick="twNew()">+ عنصر جديد</button></div>
    ${TeamWork.listHTML(items,{admin:true})}`;
}

function renderAdminWalkIns(){
  if(!isSuperAdmin()) return '<div class="card"><p style="font-size:13px;margin:0">الشاشة دي للمشرف العام بس.</p></div>';
  adminWalkInsSub();
  const rows=walkInRows(), total=(S.walkIns||[]).length;
  const sent=rows.filter(r=>WalkIn.inviteState(r)==='sent').length;
  const body=!S.walkIns?'<p style="font-size:13px;color:var(--ink-soft)">بنحمّل...</p>'
    :!rows.length?'<p style="font-size:13px;color:var(--ink-soft)">مفيش زباين مسجلين'+(S.walkQuery?' بالبحث ده':'')+' لسه.</p>'
    :rows.map(r=>{
      const st=WalkIn.inviteState(r), ph=WalkIn.phoneFor(true,r);
      const when=r.at?new Date(Number(r.at)).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'}):'—';
      return `<div class="row-between" style="padding:10px 0;border-top:1px solid var(--line,#eee);gap:8px;align-items:flex-start">
        <span style="font-size:13px"><b>${esc(r.name||'زبون')}</b> <span dir="ltr" style="font-size:12.5px;color:var(--ink-soft)">${esc(ph)}</span>
          <span style="display:block;font-size:12px;color:var(--ink-soft)">${esc(walkInShopName(r.shopId))} · ${esc(when)}</span></span>
        <span style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <span class="badge" style="background:${st==='sent'?'#E8F5E9':'var(--soft)'};color:${st==='sent'?'#2E7D32':'var(--teal)'}">${st==='sent'?'اتبعتت':'لسه'}</span>
          ${st==='sent'?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="walkInInvite('${esc(r.id)}')"><i class="fa-brands fa-whatsapp"></i> ابعت دعوة</button>`}
        </span></div>`;
    }).join('');
  return `<div class="card" style="margin-bottom:14px"><div class="row-between" style="gap:8px;flex-wrap:wrap">
      <b style="font-size:15px"><i class="fa-solid fa-user-plus" style="color:var(--teal)"></i> زباين المحلات (${total})</b>
      <span style="font-size:12px;color:var(--ink-soft)">اتبعتلهم دعوة: ${sent} من ${rows.length}</span></div>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:8px 0">الزباين اللي صاحب المحل سجلهم من غير حساب. الدعوة بتتبعت مرة واحدة لكل رقم، والرقم نفسه مش بيظهر لأي حد غير صاحب المحل والمدير والإدارة.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">
        <input id="walkInQ" value="${esc(S.walkQuery||'')}" oninput="walkInSearch(this.value)" placeholder="ابحث بالاسم أو الرقم أو المحل" style="flex:1;min-width:180px;width:auto">
        <button class="btn btn-ghost btn-sm" style="width:auto" onclick="walkInExport()"><i class="fa-solid fa-file-csv"></i> تصدير CSV</button>
      </div>
      ${S.walkInsErr?`<p style="font-size:12.5px;color:var(--danger)">${esc(S.walkInsErr)}</p>`:''}
      ${body}</div>`;
}

function renderAdminThread(t){
  UI.openModal(`${SupportThread.THREAD_CSS}<div class="modal-head"><h3>${esc(t.name||'محادثة')} · ${esc(SupportThread.roleLabel(t.role))}</h3><button class="modal-close" onclick="closeAdminThread()" aria-label="إغلاق">×</button></div>
    <div id="stAdminBody" class="st-wrap" style="max-height:50vh;overflow:auto;padding:4px 0">${SupportThread.msgsHTML(S.stOpenMsgs||[], 'admin', {loading:S.stOpenMsgsLoading===true, error:S.stOpenMsgsError===true})}</div>
    <div class="field"><textarea id="stAdminReply" rows="3" maxlength="2000" placeholder="اكتب ردك للمستخدم…"></textarea></div>
    <button class="btn btn-primary" onclick="sendSupportReply()">إرسال الرد</button>
    <button class="btn btn-ghost" style="margin-top:8px" onclick="tgCompose('${esc(t.uid||S.stOpenUid||'')}')"><i class="fa-brands fa-telegram"></i> ابعت على تليجرام</button>`);
  const b=document.getElementById('stAdminBody'); if(b) b.scrollTop=b.scrollHeight;
}

function renderAdminSupport(){
  if(S.role!=='admin') return '<div class="hint-box">الشاشة دي للإدارة بس.</div>';
  if(!SupportThread) { ensureSupportThread().then(()=>render()); return '<div class="hint-box">بنحمّل محادثات الدعم…</div>'; }
  if(window.loadTgStatus) loadTgStatus((S.supportThreads||[]).map(t=>t.uid));
  return tgGroupsBlockHTML()+`<div class="card" style="margin-bottom:12px"><b><i class="fa-solid fa-headset"></i> محادثات الدعم</b>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 0">كل رسالة من شات الدعم بتظهر هنا وبتوصلك تنبيه على تليجرام. تقدر ترد من هنا، أو بـReply على تنبيه التليجرام والرد ينزل في نفس المحادثة.</p></div>
    <div id="stAdminList">${SupportThread.adminListHTML({threads:S.supportThreads||[], q:S.stAdminQ||'', tg:S.tgLinked||{}})}</div>`;
}

function renderAdminMarketerLeads(){
  if(!S.allUsersReady) return '<div class="card">جاري تحميل الأعضاء…</div>';
  const mks=S.allUsers.filter(u=>MarketerRole.isMarketerAccount(u));
  const entries=MkPubMod.adminSummary(mks,S.mkSheets||{});
  const noPhone=mks.filter(u=>PhoneGate.needsPhone(u)).map(u=>[u.firstName,u.lastName].filter(Boolean).join(' ')||u.referralCode||u.email||'بدون اسم');
  return tgGroupsBlockHTML()+courseLeadsBlockHTML()+PhoneGate.missingPhoneNote(noPhone)+`<div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-circle-info"></i> عدد الليدز، اللي اتبعت، الفاضل، وآخر نشاط. الشاشة دي متابعة شغل بس، مفيش أرقام فلوس أو عمولات هنا.</div>`
    +MkPubMod.adminListHTML({entries,filter:S.mkLeadFilter||'ALL',dataStatus:S.mkSheetsStatus||'loading'});
}

function renderAdminMarketerLeadsTab(){
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>غير مصرّح لك</h4><p>الصفحة دي لإدارة الموقع بس.</p></div>`;
  if(!LeadList) return `<div id="adminLeadsRoot"><div class="card" style="text-align:center;padding:24px"><p style="margin:0;font-size:13px">بنحمّل ليدز الإرسال…</p></div></div>`;
  return `${tgGroupsBlockHTML()}${courseLeadsBlockHTML()}<div id="adminLeadsRoot">${AdminLeads.html()}</div>`;
}

function renderAdminStoreCommissions(){
  const rows = StoreMk.adminRows(S.allSubOrders||[], S.allStoreCommissions||[], S.allMerchants||[]);
  const t = StoreMk.adminTotals(rows);
  const rate = StoreMk.rateOf(S.settings);
  return `<div class="section-head"><h3>عمولة متاجر الموقع للمسوّقين</h3><span class="badge-chip">${rate}%</span></div>
    <div class="hint-box" style="margin-bottom:12px;line-height:1.8">العمولة بتتحسب على الطلبات المسلّمة بس، من الطلبات الجاية من لينك متجر فيه كود مسوّق. النسبة بتتغير من الإعدادات العامة، والعمولة بتضاف لرصيد المسوّق ويتصرف من شاشة السحب العادية.</div>
    <div class="stat-grid">
      <div class="stat-card"><div class="num">${t.count}</div><div class="lbl">طلبات بكود مسوّق</div></div>
      <div class="stat-card"><div class="num">${fmtMoney(t.credited)}</div><div class="lbl">اتحسبت في الأرصدة</div></div>
      <div class="stat-card"><div class="num">${fmtMoney(t.due)}</div><div class="lbl">مستحقة (محتاجة اعتماد)</div></div>
      <div class="stat-card"><div class="num">${t.missing}</div><div class="lbl">مسلّمة من غير سجل عمولة</div></div>
    </div>
    ${rows.length? `<div class="list-gap">${rows.map(r=>`<div class="card">
      <div class="row-between"><b style="font-size:13px">#${esc(r.orderId)}</b><span class="badge-chip">${esc(r.storeName||r.storeId)}</span></div>
      <div style="font-size:12px;color:var(--ink-soft);margin-top:6px;line-height:1.9">
        كود المسوّق: <b dir="ltr">${esc(r.code)}</b>${r.marketerName?' · '+esc(r.marketerName):''}<br>
        قيمة الطلب: ${fmtMoney(r.value)} · العمولة (${r.rate}%): <b>${fmtMoney(r.amount)}</b><br>
        الحالة: <b>${esc(r.statusLabel)}</b>${r.at?' · '+new Date(r.at).toLocaleDateString('ar-EG'):''}
      </div>
      ${r.delivered && r.status==='NONE'? `<button class="btn btn-primary btn-sm" style="width:auto;margin-top:8px" onclick="adminCreditStoreCommission('${esc(r.subId)}')">احتساب العمولة</button>`:''}
    </div>`).join('')}</div>` : emptyState('fa-percent','مفيش طلبات بكود مسوّق لسه','لما عميل يفتح لينك متجر بكود مسوّق ويعمل طلب، هيظهر هنا')}`;
}

function renderAdminPublish(){
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>غير مصرّح لك</h4><p>الصفحة دي لإدارة الموقع بس.</p></div>`;
  const mks=S.allUsersReady?S.allUsers.filter(u=>MarketerRole.isMarketerAccount(u)):[];
  const marketers=MkPubMod.adminSummary(mks,S.mkSheets||{});
  const state=PubAsst.load();
  // المعاينات بتيجي من الملفات المحفوظة (IndexedDB) فبترسم بعد أول رسم مباشرة.
  setTimeout(()=>{ try{ PubAsst.paint(); }catch(e){} },0);
  return `<div id="pubAsstRoot">${PubAsstMod.pageHTML({state,marketers,esc})}</div>`;
}

function renderAdminOutreach(){
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>غير مصرّح لك</h4><p>الصفحة دي لإدارة الموقع بس.</p></div>`;
  const store=(()=>{try{return window.localStorage;}catch{return {getItem(){return null;},setItem(){throw 0;}};}})();
  return `<div id="outreachRoot">${Outreach.pageHTML(Outreach.load(store),esc)}</div>`;
}

function renderAdminWithdrawals(){
  const ws = S.allWithdrawals||[]; const pend = ws.filter(x=>x.status==='PENDING'); const sa = isSuperAdmin();
  const done = ws.filter(x=>x.status!=='PENDING').slice(0,6);
  if(!ws.length) return '';
  return `${pend.length?`<div class="section-head"><h3>طلبات السحب (${pend.length})</h3></div><div class="list-gap" style="margin-bottom:16px">${pend.map(x=>{ const u=S.allUsers.find(y=>y._id===x.marketerId); const bal=u?mkBalanceOf(u).balance:0;
    return `<div class="card" style="border-color:var(--gold)"><div class="row-between"><b>${esc(x.marketerName||'')}</b><b style="color:var(--teal)">${fmtMoney(x.amount)}</b></div>
      <div style="font-size:12px;color:var(--ink-soft);margin:4px 0">${esc(x.method)} · <b dir="ltr">${esc(x.account)}</b> · ${new Date(x.createdAt).toLocaleDateString('ar-EG')}<br>رصيده المحسوب: ${fmtMoney(bal)}</div>
      ${sa?`<div style="display:flex;gap:8px"><button class="btn btn-primary btn-sm" style="flex:1" onclick="payWithdrawal('${x._id}')">تم التحويل — تسجيل الصرف</button><button class="btn btn-danger btn-sm" style="width:auto" onclick="rejectWithdrawal('${x._id}')">رفض</button></div>`:''}</div>`; }).join('')}</div>`:''}
    ${done.length?`<div style="font-size:12px;color:var(--ink-soft);margin-bottom:14px"><b>آخر الطلبات المعالجة:</b>${done.map(x=>{const [l]=wdStatus(x);return `<div class="row-between" style="padding:3px 0"><span>${esc(x.marketerName||'')} — ${fmtMoney(x.amount)}</span><span>${l}</span></div>`;}).join('')}</div>`:''}`;
}

function renderAdminCourse(){
  if(!isSuperAdmin()) return '<div class="hint-box">الشاشة دي للسوبر أدمن بس.</div>';
  const users=(S.allUsers||[]).filter(u=>String(u.role||'').toUpperCase()==='MARKETER');
  if(!users.length) return emptyState('fa-graduation-cap','مفيش مسوقين','أضف مسوقين الأول من شاشة الأعضاء');
  const rows=users.map(u=>{
    const views=u.courseViews||{}, extra=u.courseExtra||{}, done=Array.isArray(u.courseDone)?u.courseDone:[];
    const opened=u.courseOpenedAt?fmtDate(u.courseOpenedAt):'لسه مفتحش';
    const lessons=Object.keys(COURSE_LESSONS||{});
    const cells=lessons.map(id=>{
      const used=Number(views[id]||0), lim=courseLimitFor(id, extra);
      return `<span style="display:inline-flex;align-items:center;gap:4px;margin:2px 4px 2px 0;font-size:11px;background:var(--teal-tint);border-radius:8px;padding:3px 6px">
        ${esc(id)} ${used}/${lim}
        <button class="icon-btn" style="width:22px;height:22px;min-width:22px;min-height:22px" title="زوّد مرة" onclick="courseGrant('${esc(u.id||u.uid)}','${esc(id)}')">+</button>
      </span>`;
    }).join('');
    return `<div class="card" style="margin-bottom:10px">
      <b style="font-size:14px">${esc([u.firstName,u.lastName].filter(Boolean).join(' ')||'مسوق بدون اسم')}</b>
      <div style="font-size:11.5px;color:var(--ink-soft);margin:3px 0 6px">كود: ${esc(u.referralCode||'—')} · فتح الكورس: ${esc(opened)} · خلّص ${done.length} درس</div>
      <div style="line-height:2">${cells||'<span style="font-size:11.5px;color:var(--ink-soft)">مفيش دروس</span>'}</div>
    </div>`;
  }).join('');
  return `<div class="section-head"><h3>متابعة كورس المسوقين (${users.length})</h3></div>${rows}`;
}

function renderContestAdmin(){
  if(!contestOn()||!isSuperAdmin()) return '';
  const month=MarketerContest.monthKey(Date.now()), st=MarketerContest.standings(S.allSubs||[],month);
  const nm=id=>{const u=(S.allUsers||[]).find(x=>x._id===id);return u?((u.firstName||'')+' '+(u.lastName||'')).trim():id;};
  const cur=S.settings.marketerContest&&S.settings.marketerContest.month===month?S.settings.marketerContest:null;
  return `<div class="card" style="margin-bottom:14px;border-color:var(--gold)"><b>مسابقة المسوّقين — ${month}</b>
    <p style="font-size:12px;color:var(--ink-soft);line-height:1.8;margin:6px 0">بتتحسب لكل مسوّق عدد المحلات اللي دفعت أول اشتراك ليها واتعتمد في الشهر. الجوائز بتتصرف يدويًا من عندك.</p>
    ${st.length?`<div style="font-size:13px;margin-bottom:10px">${st.map((r,i)=>`<div class="row-between"><span>${i+1}. ${esc(nm(r.marketerId))}</span><b>${r.count}</b></div>`).join('')}</div>`:'<p style="font-size:12.5px">لسه مفيش محلات دفعت أول اشتراك الشهر ده.</p>'}
    <div class="field"><label>الجائزة (نص يظهر للمسوّقين)</label><input id="ctPrize" maxlength="200" value="${esc(cur?cur.prize:'')}" placeholder="مثال: ٥٠٠ جنيه لأول مركز"></div>
    <button class="btn btn-primary" onclick="publishContest()">نشر الترتيب للمسوّقين</button>
    ${cur?`<div style="font-size:11.5px;color:var(--ink-soft);margin-top:6px">آخر نشر: ${fmtDate(cur.publishedAt)}</div>`:''}</div>`;
}

function renderMarketerWork(){ if(!_marketerPanel){ needMarketerPanel(); return marketerPanelLoading(); } return _marketerPanel.renderMarketerWork(); }

function renderMarketerEarnings(){ if(!_marketerPanel){ needMarketerPanel(); return marketerPanelLoading(); } return _marketerPanel.renderMarketerEarnings(); }

function renderMarketerMerchants(){ if(!_marketerPanel){ needMarketerPanel(); return marketerPanelLoading(); } return _marketerPanel.renderMarketerMerchants(); }

function renderMarketerLeads(){ if(!_marketerPanel){ needMarketerPanel(); return marketerPanelLoading(); } return _marketerPanel.renderMarketerLeads(); }

function renderMarketerDashboard(){ if(!_marketerPanel){ needMarketerPanel(); return marketerPanelLoading(); } return _marketerPanel.renderMarketerDashboard(); }

function renderMarketerInsights(){ if(!_marketerPanel){ needMarketerPanel(); return marketerPanelLoading(); } return _marketerPanel.renderMarketerInsights(); }

function renderMarketerContestCard(){ if(!_marketerPanel){ needMarketerPanel(); return marketerPanelLoading(); } return _marketerPanel.renderMarketerContestCard(); }

function renderAdminDbSetup(){
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>غير مصرّح لك</h4><p>متاحة لإدارة الموقع فقط.</p></div>`;
  const sc = S.dbScan;
  const fixable = sc ? sc.items.filter(x=>x.status==='fix') : [];
  const rawPhones=(S.allMerchants||[]).filter(m=>m.phone!==undefined||m.whatsappNumber!==undefined).length;
  return `
    <div class="card" style="margin-bottom:14px;border-color:var(--gold)">
      <h3 style="margin:0 0 6px;font-size:15px"><i class="fa-solid fa-wand-magic-sparkles"></i> أدوات تهيئة (تتنفذ مرة واحدة)</h3>
      <p style="font-size:12px;color:var(--ink-soft);line-height:1.8;margin:0 0 12px">أدوات بتتستخدم وقت التجهيز أو بعد إضافة حاجة جديدة، مش شغل يومي. مفيش حاجة هنا بتمسح بيانات؛ كلها بتضيف الناقص.</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button class="btn btn-ghost" onclick="syncCategories()"><i class="fa-solid fa-tags"></i> إضافة/تحديث الأقسام المقترحة (${CATEGORY_SEED.length} قسم)</button>
        <button class="btn btn-ghost" onclick="seedDemoProducts()"><i class="fa-solid fa-box"></i> تحميل منتجات تجريبية لكل الأقسام</button>
        <button class="btn btn-ghost" onclick="seedBasmaStore()"><i class="fa-solid fa-fingerprint"></i> إنشاء متجر «بصمة» التابع للموقع</button>
        ${rawPhones?`<button class="btn btn-ghost" onclick="sealAllMerchantNumbers()"><i class="fa-solid fa-lock"></i> تأمين أرقام ${rawPhones} تاجر (نقل لمكان خاص)</button>`:''}
      </div>
    </div>
    <button class="btn btn-ghost" style="margin-bottom:14px" onclick="previewCatalogRepair()">مراجعة دمج الأقسام وتنظيف المنتجات التجريبية</button>
    <div class="card" style="margin-bottom:14px">
      <h3 style="margin:0 0 8px;font-size:15px"><i class="fa-solid fa-database"></i> فحص وتهيئة قاعدة البيانات</h3>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 12px">الفحص بيقرأ بيانات المستخدمين والمتاجر والمنتجات، ويكمل الإعدادات والأقسام والباقات والحقول الناقصة. مش بيمسح البيانات الموجودة أو يغيرها. استخدمه بعد تحديث التطبيق لو محتاج تكمل التجهيز.</p>
      <button class="btn btn-primary" id="dbScanBtn" onclick="runDbScan()"><i class="fa-solid fa-magnifying-glass"></i> ${sc?'إعادة الفحص':'ابدأ الفحص'}</button>
    </div>
    ${sc?`
      <div style="font-size:11.5px;color:var(--ink-soft);margin-bottom:10px">آخر فحص: ${new Date(sc.at).toLocaleTimeString('ar-EG')} · ${sc.totals.users} مستخدم · ${sc.totals.merchants} متجر · ${sc.totals.products} منتج</div>
      <div class="list-gap">${sc.items.map(x=>`<div class="card" style="border-color:${x.status==='ok'?'var(--line)':x.status==='fix'?'var(--gold)':'var(--danger)'}">
        <div class="row-between"><b style="font-size:13.5px"><i class="fa-solid ${x.status==='ok'?'fa-circle-check':x.status==='fix'?'fa-wrench':'fa-triangle-exclamation'}" style="color:${x.status==='ok'?'var(--success)':x.status==='fix'?'var(--gold)':'var(--danger)'};margin-left:6px"></i>${esc(x.title)}</b>
          ${x.fixable?`<button class="btn btn-primary btn-sm" style="width:auto" onclick="runDbFix('${x.key}')">إصلاح</button>`:''}</div>
        <div style="font-size:12px;color:var(--ink-soft);margin-top:6px;line-height:1.7">${esc(x.detail)}</div></div>`).join('')}</div>
      ${fixable.length>1?`<button class="btn btn-primary" style="margin-top:14px" onclick="runDbFixAll()"><i class="fa-solid fa-wand-magic-sparkles"></i> إصلاح كل الناقص (${fixable.length})</button>`:''}
      <div style="font-size:11.5px;color:var(--ink-soft);margin-top:12px;line-height:1.7">الأيقونة الحمراء = مشكلة محتاجة قرار منك (مش بتتصلح تلقائيًا عشان ماتخسرش بيانات).</div>`:''}`;
}

function clustersAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=clustersOn(),list=S.clusters||[];
  const rows=on?list.map(c=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee);gap:8px"><div style="min-width:0"><b style="font-size:13.5px">${esc(c.name)}</b> <span class="badge-chip">${esc(Clusters.CLUSTER_TYPES[c.type]||'')}</span><div style="font-size:12px;color:var(--ink-soft)">${esc(c.area||'')} · ${esc(c.neighborhood||'')} · ${Clusters.storesOf(S.allMerchants,c.id).length} متجر</div></div><div style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="openClusterStores('${esc(c.id)}')">المتاجر</button><button class="btn btn-ghost btn-sm" style="width:auto;color:var(--danger)" onclick="deleteCluster('${esc(c.id)}')"><i class="fa-solid fa-trash"></i></button></div></div>`).join(''):'';
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>تجمعات المحلات (مول، سوق، شارع)</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: الإدارة تنشئ التجمعات وتربط المتاجر. شاشة العميل لسه مش موجودة.':'مقفولة: مفيش حاجة ظاهرة.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleClusters(${!on})">${on?'قفل':'تفعيل'}</button></div>${on?`${rows||'<div style="font-size:12.5px;color:var(--ink-soft);margin-top:8px">لا توجد تجمعات بعد.</div>'}<button class="btn btn-primary btn-sm" style="margin-top:10px" onclick="openClusterForm()">تجمع جديد</button>`:''}</div>`;
}

function shopsAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=shopsOn();
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>ميزة الكراسي والخدمات (المحلات)</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: كارت الفريق والخدمات ظاهر لمقدمي الخدمة.':'مقفولة: مفيش حاجة ظاهرة.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleShops(${!on})">${on?'قفل':'تفعيل'}</button></div></div>`;
}

function teamJoinAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=teamOn();
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>صفحة انضمام الفريق وحد الموظفين</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: الزائر بيشوف اسم النشاط، والموظفين لحد الحد (الافتراضي 2). محتاجة قواعد v46 منشورة.':'مقفولة.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleTeamJoin(${!on})">${on?'إيقاف':'تفعيل'}</button></div>${on?'<button class="btn btn-ghost btn-sm" style="width:auto;margin-top:8px" onclick="tjRecompute()">إعادة حساب العدد وتأمين الدعوات</button>':''}</div>`;
}

function academiesAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=Services.academiesEnabled(S.settings);
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>الأكاديميات الرياضية (المرحلة 1)</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: نوع «أكاديميات رياضية» ظاهر في الخدمات وفي اختيار نوع النشاط (يحتاج قواعد v18 منشورة).':'مقفولة: النوع مش ظاهر لأي حد. لا تفتحها قبل نشر قواعد v18.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleAcademies(${!on})">${on?'قفل':'تفعيل'}</button></div></div>`;
}

function academyParentCard(){
  if(!S.user||!Services.academiesEnabled(S.settings)||!S.profile) return '';
  acParSubscribe(S.user.uid);
  const e=S.acEnroll,kids=S.acKids||[];
  if(!kids.length&&!S.acEnroll&&!S.acParErr) return ''; // مفيش أطفال مقيدين: الكارت مش بيظهر
  const kidRows=kids.map(k=>{const t=(S.acKidTeams||{})[k.teamId],m=getMerchant(k.academyId);
    return `<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><b style="font-size:13.5px">${esc(k.firstName)}</b> <span style="font-size:12px;color:var(--ink-soft)">(${esc(k.ageGroup)})${k.status==='ACTIVE'?'':' · '+(k.status==='SUSPENDED'?'موقوف':'اتشال')}</span><div style="font-size:12.5px;color:var(--ink-soft);margin-top:2px">${esc((m&&m.businessName)||'الأكاديمية')}${t?' · '+esc(t.name)+((t.schedule||[]).length?' · '+esc(AcOwner.scheduleLabel(t.schedule)):''):''}</div>${acKidHistoryHTML(k)}</div>`;}).join('');
  const opt=(list,v)=>list.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
  const body=S.acParErr?'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">الميزة لسه مش جاهزة على السيرفر.</p>'
   :e?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:10px;margin:10px 0"><b style="font-size:13px">قيد لاعب في ${esc((getMerchant(e.inv.academyId)||{}).businessName||'الأكاديمية')}</b>
    <input value="${esc(e.firstName)}" maxlength="30" placeholder="الاسم الأول للاعب بس" style="margin-top:8px" oninput="acEnrollField('firstName',this.value)">
    <select style="margin-top:6px" onchange="acEnrollField('ageGroup',this.value)"><option value="">فئة السن</option>${opt(Services.ACADEMY_AGES,e.ageGroup)}</select>
    <p style="font-size:12px;line-height:1.8;margin:8px 0;color:var(--ink-soft)">اللي بيتسجل: الاسم الأول وفئة السن وحسابك كولي أمر. مفيش صور ولا تاريخ ميلاد.</p>
    <label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.7"><input type="checkbox" ${e.consent?'checked':''} style="width:auto;margin-top:4px" onchange="acEnrollField('consent',this.checked)"> أنا ولي أمر اللاعب وأوافق على تسجيل اسمه الأول وفئة سنه عند الأكاديمية.</label>
    <div style="display:flex;gap:8px;margin-top:8px"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acEnrollSubmit()">قيّد اللاعب</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acEnrollCancel()">إلغاء</button></div></div>`
   :'';
  return `<div class="card" style="margin-bottom:16px"><h3><i class="fa-solid fa-child-reaching"></i> أكاديميات: لاعبيني</h3>${body}${kidRows}</div>`;
}

function academyCaptainCard(){
  if(!S.user||!Services.academiesEnabled(S.settings)||!S.profile) return '';
  acCapSubscribe(S.user.uid);
  const mine=S.acMyStaff||[];
  if(!mine.some(x=>x.active===true)&&!S.acCapErr) return ''; // مفيش دور طاقم فعلي: الكارت مش بيظهر
  const rows=mine.map(x=>{
    const m=getMerchant(x.academyId),nm=(m&&m.businessName)||'الأكاديمية';
    const roleLbl=AcOwner.STAFF_ROLE_LABEL[AcOwner.normInviteRole(x.role)];
    if(x.active!==true) return `<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><b style="font-size:13.5px">${esc(nm)}</b> <span style="font-size:11.5px;color:var(--ink-soft)">${roleLbl} · اتوقفت صلاحيتك</span></div>`;
    const teams=(S.acCapTeams||{})[x.academyId]||[],pl=(S.acCapPlayers||{})[x.academyId]||[];
    if(x.role==='admin') return `<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><b style="font-size:13.5px">${esc(nm)}</b> <span style="font-size:11.5px;color:var(--ink-soft)">${roleLbl}</span>${acAdminTeamsHTML(x.academyId,teams,pl)}</div>`;
    const tr=teams.filter(t=>t.active).map(t=>{const ro=AcOwner.captainRoster(pl,t.id);return `<div style="margin-top:8px"><b style="font-size:13px">${esc(t.name)}</b> <span style="font-size:12px;color:var(--ink-soft)">${esc(t.sport)} · ${esc(t.ageGroup)}${(t.schedule||[]).length?' · '+esc(AcOwner.scheduleLabel(t.schedule)):''}</span><div style="font-size:12.5px;margin-top:4px;line-height:1.9">${ro.length?ro.map(r=>acCapPlayerLine(r,x.academyId,t.id)).join(''):'<span style="color:var(--ink-soft)">لسه مفيش لاعبين</span>'}</div>${acAttendanceRow(t,[],pl,x.academyId)}</div>`;}).join('');
    return `<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><b style="font-size:13.5px">${esc(nm)}</b> <span style="font-size:11.5px;color:var(--ink-soft)">${roleLbl}</span>${tr||'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">مفيش فرق شغالة.</p>'}</div>`;
  }).join('');
  return `<div class="card" style="margin-bottom:16px"><h3><i class="fa-solid fa-user-tie"></i> طاقم الأكاديمية</h3>${S.acCapErr?'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">الميزة لسه مش جاهزة على السيرفر.</p>':''}${rows}</div>`;
}

function acAdminTeamsHTML(aid,teams,pl){
  const now=Date.now(),d=S.acAdmDraft&&S.acAdmDraft.academyId===aid?S.acAdmDraft:null;
  const opt=(list,v)=>list.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
  const slotRows=d?d.schedule.map((x,i)=>`<div style="display:flex;gap:6px;margin:6px 0"><select style="flex:2;min-width:0;width:auto" onchange="acAdmSlot(${i},'day',this.value)"><option value="">اليوم</option>${opt(AcOwner.DAYS,x.day)}</select><input type="time" value="${esc(x.from)}" style="flex:1;min-width:0;width:auto" onchange="acAdmSlot(${i},'from',this.value)"><input type="time" value="${esc(x.to)}" style="flex:1;min-width:0;width:auto" onchange="acAdmSlot(${i},'to',this.value)"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acAdmSlotDel(${i})" aria-label="حذف"><i class="fa-solid fa-xmark"></i></button></div>`).join(''):'';
  const form=d?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:10px;margin:10px 0"><b style="font-size:13px">${d.id?'تعديل الفريق':'فريق جديد'}</b>
    <input value="${esc(d.name)}" maxlength="40" placeholder="اسم الفريق" style="margin-top:8px" oninput="acAdmField('name',this.value)">
    <select style="margin-top:6px" onchange="acAdmField('sport',this.value)"><option value="">الرياضة</option>${opt(Services.ACADEMY_SPORTS,d.sport)}</select>
    <select style="margin-top:6px" onchange="acAdmField('ageGroup',this.value)"><option value="">فئة السن</option>${opt(Services.ACADEMY_AGES,d.ageGroup)}</select>
    <input type="number" inputmode="numeric" min="1" max="200" value="${esc(d.capacity)}" placeholder="سعة الفريق (عدد اللاعبين)" style="margin-top:6px" oninput="acAdmField('capacity',this.value)">
    <div style="font-size:12.5px;margin-top:8px">أيام وساعات التدريب</div>${slotRows}
    <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acAdmSlotAdd()"><i class="fa-solid fa-plus"></i> ميعاد</button><button class="btn btn-primary btn-sm" style="width:auto" onclick="acAdmSaveTeam()">حفظ</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acAdmCancel()">إلغاء</button></div></div>`:'';
  const rows=teams.map(t=>`<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><div class="row-between"><b style="font-size:13.5px">${esc(t.name)}${t.active?'':' <span style="font-size:11px;color:var(--ink-soft)">(موقوف)</span>'}</b><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acAdmEditTeam('${esc(aid)}','${esc(t.id)}')">تعديل</button></div><div style="font-size:12px;color:var(--ink-soft);margin-top:2px">${esc(t.sport)} · ${esc(t.ageGroup)} · سعة ${esc(t.capacity)}${(t.schedule||[]).length?' · '+esc(AcOwner.scheduleLabel(t.schedule)):''}</div>${acAdminCodeRow(t,aid,now)}${acAttendanceRow(t,[],pl,aid)}</div>`).join('');
  return `<div style="margin-top:8px"><div class="row-between"><b style="font-size:13px">الفرق والجداول</b>${d?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="acAdmNewTeam('${esc(aid)}')"><i class="fa-solid fa-plus"></i> فريق</button>`}</div>${form}${rows||(d?'':'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">لسه مفيش فرق.</p>')}</div>`;
}

function academyOwnerCard(){
  if(!acActive()) return '';
  const mid=S.profile.merchantId; acSubscribe(mid);
  if(S.acErr) return `<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-people-group"></i> الفرق والكباتن</h3><p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">الميزة لسه مش جاهزة على السيرفر. جرب بعدين.</p></div>`;
  const now=Date.now(),d=S.acDraft;
  const opt=(list,v)=>list.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
  const slotRows=d?d.schedule.map((x,i)=>`<div style="display:flex;gap:6px;margin:6px 0"><select style="flex:2;min-width:0;width:auto" onchange="acSlot(${i},'day',this.value)"><option value="">اليوم</option>${opt(AcOwner.DAYS,x.day)}</select><input type="time" value="${esc(x.from)}" style="flex:1;min-width:0;width:auto" onchange="acSlot(${i},'from',this.value)"><input type="time" value="${esc(x.to)}" style="flex:1;min-width:0;width:auto" onchange="acSlot(${i},'to',this.value)"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acSlotDel(${i})" aria-label="حذف"><i class="fa-solid fa-xmark"></i></button></div>`).join(''):'';
  const form=d?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:10px;margin:10px 0"><b style="font-size:13px">${d.id?'تعديل الفريق':'فريق جديد'}</b>
    <input value="${esc(d.name)}" maxlength="40" placeholder="اسم الفريق (مثلاً براعم ٢٠١٥)" style="margin-top:8px" oninput="acField('name',this.value)">
    <select style="margin-top:6px" onchange="acField('sport',this.value)"><option value="">الرياضة</option>${opt(Services.ACADEMY_SPORTS,d.sport)}</select>
    <select style="margin-top:6px" onchange="acField('ageGroup',this.value)"><option value="">فئة السن</option>${opt(Services.ACADEMY_AGES,d.ageGroup)}</select>
    <input type="number" inputmode="numeric" min="1" max="200" value="${esc(d.capacity)}" placeholder="سعة الفريق (عدد اللاعبين)" style="margin-top:6px" oninput="acField('capacity',this.value)">
    <div style="font-size:12.5px;margin-top:8px">أيام وساعات التدريب</div>${slotRows}
    <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acSlotAdd()"><i class="fa-solid fa-plus"></i> ميعاد</button><button class="btn btn-primary btn-sm" style="width:auto" onclick="acSaveTeam()">حفظ</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acCancel()">إلغاء</button></div></div>`:'';
  const teams=S.acTeams.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar'));
  const teamRows=teams.map(t=>`<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><div class="row-between"><b style="font-size:13.5px">${esc(t.name)}${t.active?'':' <span style="font-size:11px;color:var(--ink-soft)">(موقوف)</span>'}</b><span style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acEditTeam('${esc(t.id)}')">تعديل</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acToggleTeam('${esc(t.id)}')">${t.active?'إيقاف':'تشغيل'}</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acDelTeam('${esc(t.id)}')" aria-label="حذف"><i class="fa-solid fa-trash"></i></button></span></div><div style="font-size:12px;color:var(--ink-soft);margin-top:2px">${esc(t.sport)} · ${esc(t.ageGroup)} · سعة ${esc(t.capacity)}${(t.schedule||[]).length?' · '+esc(AcOwner.scheduleLabel(t.schedule)):''}</div>${acTeamCodeRow(t,now)}${acAttendanceRow(t,S.acSessions,S.acPlayers,S.profile.merchantId)}</div>`).join('');
  const start=(!teams.length&&!d)?`<div style="border:1px dashed var(--line,#eee);border-radius:12px;padding:12px;margin:10px 0"><b style="font-size:13px">ابدأ في ٣ خطوات</b><ol style="font-size:12.5px;line-height:2;margin:6px 18px 0;padding:0"><li>اعمل فريق واكتب أيام وساعات التدريب.</li><li>ابعت كود قيد اللاعبين لأولياء الأمور على واتساب.</li><li>الكابتن بيسجّل الحضور من شاشته، وانت بتشوف النسب والاشتراكات والملاحظات.</li></ol><button class="btn btn-primary btn-sm" style="width:100%;margin-top:10px" onclick="acNewTeam()"><i class="fa-solid fa-plus"></i> اعمل أول فريق</button></div>`:'';
  const teamCard=`<div class="card" style="margin-bottom:14px"><div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-people-group"></i> فرق الأكاديمية</h3>${d?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="acNewTeam()"><i class="fa-solid fa-plus"></i> فريق</button>`}</div>${form}${start}${teamRows||(d?'':'<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">لسه مفيش فرق.</p>')}</div>`;
  const staffRows=S.acStaff.map(x=>{const rl=AcOwner.STAFF_ROLE_LABEL[AcOwner.normInviteRole(x.role)];const roleBtn=AcOwner.normInviteRole(x.role)==='coach'
    ? `<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acSetStaffRole('${esc(x.id)}','admin')">خليه إداري</button>`
    : `<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acSetStaffRole('${esc(x.id)}','coach')">خليه كابتن</button>`;
  return `<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee)"><span style="font-size:13px"><b>${esc(x.name||rl)}</b> <span style="font-size:11px;color:var(--ink-soft)">${rl} · ${x.active?'شغال':'موقوف'}</span></span><span style="display:flex;gap:6px">${roleBtn}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acToggleStaff('${esc(x.id)}')">${x.active?'إيقاف':'تشغيل'}</button></span></div>`;}).join('');
  const invAll=(S.acInvites||[]).filter(i=>AcOwner.inviteState(i,now)==='ACTIVE');
  const invOld=(S.acInvites||[]).length-invAll.length;
  const invRows=invAll.slice(0,10).map(i=>`<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><div class="row-between"><span><b class="admin-code" dir="ltr" style="display:inline-block">${esc(i.id)}</b> <span style="font-size:11.5px;color:var(--ink-soft)">${esc(AcOwner.STAFF_ROLE_LABEL[AcOwner.normInviteRole(i.role)])} · باقي ${AcOwner.daysLeft(i,now)} يوم</span></span></div><div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acCopyInviteLink('${esc(i.id)}')"><i class="fa-solid fa-link"></i> رابط الدعوة</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acCopyCode('${esc(i.id)}')">نسخ الكود</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acRevokeInvite('${esc(i.id)}')">إلغاء</button></div></div>`).join('');
  const staffCard=`<div class="card" style="margin-bottom:14px"><div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-user-tie"></i> الطاقم</h3><span style="display:flex;gap:6px"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acNewInvite()">كود كابتن</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acNewAdminInvite()">كود إداري</button></span></div>${tjLabelHTML()}<p style="font-size:12.5px;line-height:1.8;margin:6px 0">كل كود مرة واحدة وصالح ٧ أيام، وتقدر تعمل كذا كود شغال في نفس الوقت لكل واحد في الطاقم. ابعته للشخص بنفسك. الكابتن بيسجّل حضور اللاعبين وحضوره هو، والإداري بيدير الفرق والجداول ويأكد حضور الكباتن. تقدر تلغي الكود أو توقف أي حد في أي وقت.</p>${invRows||'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">مفيش أكواد شغالة دلوقتي.</p>'}${invOld?'<p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0">فيه '+invOld+' كود قديم (مستخدم أو ملغي) متشال من القائمة.</p>':''}${staffRows}</div>`;
  return teamCard+acSubsCard()+acPlayersCard()+acWaitlistCard()+acNotesCard()+staffCard;
}

function shopProviderCard(){
  if(!shopsOn()||S.role!=='merchant'||!S.myMerchant||!Services.isShopType(S.myMerchant)) return ''; // الكراسي والخدمات بالدقيقة للحلاقة والسالون بس
  const mid=S.profile.merchantId,sh=S.myShop,ch=S.myChair,mine=S.shopChairsMine||[];
  const items=S.svcDraft||(S.myServiceItems&&S.myServiceItems.items)||[];
  const svcRows=items.map((x,i)=>`<div style="display:flex;gap:6px;margin:6px 0"><input value="${esc(x.name)}" placeholder="اسم الخدمة" style="flex:2;min-width:0;width:auto" oninput="svcEdit(${i},'name',this.value)"><input value="${esc(x.minutes)}" type="number" inputmode="numeric" placeholder="دقيقة" style="flex:1;min-width:0;width:auto" oninput="svcEdit(${i},'minutes',this.value)"><input value="${esc(x.price==null?'':x.price)}" type="number" inputmode="decimal" min="0" step="0.5" placeholder="السعر" style="flex:1;min-width:0;width:auto" oninput="svcEdit(${i},'price',this.value)"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="svcDel(${i})" aria-label="حذف"><i class="fa-solid fa-xmark"></i></button></div>`).join('');
  const svcCard=`<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-scissors"></i> خدماتي والمدة</h3><p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">اكتب اسم كل خدمة ومدتها بالدقيقة، وسعرها لو حابب. السعر اختياري وبيتحط لوحده في خانة التحصيل.</p>${svcRows||'<p style="font-size:12.5px;color:var(--ink-soft)">لسه مفيش خدمات.</p>'}<div style="display:flex;gap:8px;margin-top:8px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="svcAdd()"><i class="fa-solid fa-plus"></i> خدمة</button><button class="btn btn-primary btn-sm" style="width:auto" onclick="svcSave()">حفظ</button></div></div>`;
  const pend=Shop.pendingChairs(mine,mid),act=Shop.activeChairs(mine,mid);
  const row=(c,btns)=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee)"><b style="font-size:13px">${esc(c.name||'حلاق')}</b><span style="display:flex;gap:6px">${btns}</span></div>`;
  const pre=Shop.codeFromSearch(location.search)||((TJ.loadInvite(localStorage)||{}).kind==='shop'?TJ.loadInvite(localStorage).code:'');
  const joinCard=ch?`<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-link"></i> انضمامي لمحل</h3><p style="margin:6px 0;font-size:13px">${ch.status==='ACTIVE'?'انت شغال في: <b>'+esc((getMerchant(ch.shopId)||{}).businessName||'المحل')+'</b>':ch.status==='REMOVED'?'صاحب المحل شالك من الفريق. مش هتقدر ترجع بنفس الكود — كلّم صاحب المحل.':'طلبك مستني موافقة صاحب المحل.'}</p>${ch.status==='REMOVED'?'':`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="chairRemove('${esc(mid)}')">${ch.status==='ACTIVE'?'سيب المحل':'إلغاء الطلب'}</button>`}</div>`
    :`<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-link"></i> انضمام لمحل</h3><p style="font-size:12.5px;margin:6px 0">لو شغال مع محل، اكتب كود الفريق اللي صاحب المحل بعتهولك.</p><div style="display:flex;gap:6px"><input id="shopJoinCode" dir="ltr" value="${esc(pre)}" placeholder="ST-XXXXXX" style="flex:1;min-width:0;text-transform:uppercase"><button class="btn btn-primary btn-sm" style="width:auto" onclick="chairRequest()">إرسال</button></div></div>`;
  // الموظف (ليه كرسي شغال في محل) مايشوفش عدّاد الفريق ولا كود الفريق ولا طلبات الانضمام: دول لصاحب المحل. وصاحب المحل اللي كود فريقه شغال مايشوفش «انضمام لمحل».
  const emp=!!(ch&&ch.status==='ACTIVE'), ownerWithTeam=!!sh&&!ch; // عنده محل خاص بيه = صاحب محل، مش حلاق بيدور على محل
  // فريق المحل بقى شاشة مستقلة (m_team) لصاحب المحل — هنا بس الخدمات و«انضمامي لمحل» للحلاق
  const teamLink=ownerWithTeam?`<button class="btn btn-ghost" style="margin-top:10px" onclick="go('m_team')"><i class="fa-solid fa-chair"></i> إدارة فريق المحل</button>`:'';
  return managerCard()+svcCard+(ownerWithTeam?'':joinCard)+teamLink;
}

function doormenAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=doormanOn();
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>ميزة البواب</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: زرار التعيين وكارت البواب ظاهرين.':'مقفولة: مفيش حاجة ظاهرة للمستخدمين.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleDoormen(${!on})">${on?'قفل':'تفعيل'}</button></div></div>`;
}
  return {renderAdminSettings, renderAdminSubscriptions, renderAdminUsers, renderAdminMerchants, renderAdminDashboard, renderAdminProducts, renderLegacyAdminSettlements, renderAdminMarketers, renderAdminSettlements, renderAdminAgents, renderAdminCoupons, renderAdminOrders, renderAdminCategories, renderAdminProviders, adminSubOrderCard, renderAdminNewOrders, renderAdminRecurringOrders, adminDesignersHTML, adminDesignsHTML, adminWaEditorHTML, renderProviderSchedule, renderStaffOrders, renderProviderStudents, renderAdminApprovals, renderAdminWalkIns, renderAdminThread, renderAdminSupport, renderAdminMarketerLeads, renderAdminMarketerLeadsTab, renderAdminStoreCommissions, renderAdminPublish, renderAdminOutreach, renderAdminWithdrawals, renderAdminCourse, renderContestAdmin, renderMarketerWork, renderMarketerEarnings, renderMarketerMerchants, renderMarketerLeads, renderMarketerDashboard, renderMarketerInsights, renderMarketerContestCard, renderAdminDbSetup, clustersAdminHTML, shopsAdminHTML, teamJoinAdminHTML, academiesAdminHTML, academyParentCard, academyCaptainCard, acAdminTeamsHTML, academyOwnerCard, shopProviderCard, doormenAdminHTML, renderAdminReports, renderAdminAuditLog, adminApprovedDesignsHTML, merchantAdminSheet, memberAdminSheet};
}
