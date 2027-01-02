// شاشات الأدمن — بتتحمّل عند الحاجة (import ديناميكي) بدل ما تكون جوّه app.js.
// الرئيسية مش محتاجاها، والأدمن بس هو اللي بيحمّلها.
export function install(C){
  const isAdmin = C.isAdmin || (()=>false);
  const Program = C.Program;
  const memberOverview = C.memberOverview;
  const {AdSlots, CATEGORY_SEED, DeliveryBatch, DeliverySub, Designers, Designs, FeatureFlags, MERCHANT_STATUS, MarketerOffer, MarketerRole, MerchantPlans, ORDER_STATUS, Pager, S, Services, SignupCodes, TJ, TelegramNotify, academiesAdminHTML, canBan, clustersAdminHTML, collection, doc, doormanOn, doormenAdminHTML, emptyState, esc, fmtDate, fmtDay, fmtMoney, reportsPeriod, getCategory, getDoc, getDocs, getMerchant, guestHiddenSet, isBanned, isSuperAdmin, isTestStore, memberRequestsHTML, mkCalc, mkRate, mkSource, mkTier, mkTiers, nowMs, phonesOf, query, renderAdminWithdrawals, renderContestAdmin, renderMain, roundMoney, shopsAdminHTML, subOk, targetedBroadcastFields, teamJoinAdminHTML, teamOn, typeLabel, waLink, weekKeyOf, weekLabelOf} = C;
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
  return {renderAdminSettings, renderAdminSubscriptions, renderAdminUsers, renderAdminMerchants, renderAdminDashboard, renderAdminProducts, renderLegacyAdminSettlements, renderAdminMarketers, renderAdminReports, renderAdminAuditLog, adminApprovedDesignsHTML, merchantAdminSheet, memberAdminSheet};
}
