import * as MarketerOffer from '/marketer-offer.js?v=offer2-1';
import * as AdSlots from '/ad-slots.js?v=ads-3';
import * as Outreach from '/outreach.js?v=out-1';
import * as Favorites from '/favorites.js?v=fav-1';
import * as FeatureFlags from '/feature-flags.js?v=flags-4';
import * as StorePhoto from '/store-photo.js?v=photo-3';
import * as RoleMode from '/role-mode.js?v=rm-2';
import * as MarketerRole from '/marketer-role.js?v=mkrole-1';
import * as MerchantRatings from '/merchant-ratings.js?v=rat-1';
import * as OrderTimeline from '/order-timeline.js?v=tl-1';
import * as MarketerInsights from '/marketer-insights.js?v=mki-1';
import * as MarketerContest from '/marketer-contest.js?v=ctst-1';
import {marketerBenefits} from '/marketer-benefits.js?v=marketer-join-2';
import {productRow} from '/product-list.js?v=list-4';
import * as TrialOnce from '/trial-once.js?v=trial-1';
import {orderFacts,returnPolicyText,similarProducts} from '/product-page.js?v=ppage-1';
import * as BrowseTools from '/browse-tools.js?v=browse-1';
import {installSheet} from '/product-sheet-ui.js?v=sheet-1';
import {installPaste} from '/product-paste-ui.js?v=paste-1';
import {referralReport,referralReportHTML} from '/referral-report.js?v=report-1';
import {installProgram} from '/marketer-program-ui.js?v=program-5';
import * as MkPubMod from '/marketer-publisher.js?v=mkpub-3';
import { renderFoundingOffer } from '/founding-merchants.js?v=review-3';
import { routeFromLocation, routeURL, authRoute, normalizeLegacy, publicJobsPath } from '/app-routes.js?v=clean-8';
import * as GuestBrowse from '/guest-browse.js?v=guest-15';
import * as SignupCodes from '/signup-codes.js?v=sc-2';
import * as Designs from '/designs.js?v=designs-5';
import * as BasmaStore from '/basma-store.js?v=basma-2';
import * as Designers from '/designers.js?v=designers-1';
import * as Options from '/options.js?v=options-1';
import * as JobAlertsMod from '/job-alerts.js?v=jalert-2';
import * as Theme from '/dark-mode.js?v=dark-1';
// الوضع الليلي: بنربط زرار التبديل مرة واحدة، وبنطبّق الاختيار المحفوظ على الصفحة
window.Theme = Theme; Theme.install();
const legacyURL=normalizeLegacy(location);if(legacyURL)history.replaceState(null,'',legacyURL);
// رابط دعوة الطاقم: ?staff=CODE — بنحفظ الكود ونستخدمه في صندوق التعيين بعد الدخول
const pendingStaffCode=()=>{try{return String(localStorage.getItem('alababk.staffCode')||'').toUpperCase();}catch(e){return '';}};
// بنمسح الكود المحفوظ بعد أي محاولة تفعيل (نجحت أو فشلت) عشان مايفضلش كود قديم عالق يفتح الصندوق كل مرة
const clearPendingStaffCode=()=>{try{localStorage.removeItem('alababk.staffCode');}catch(e){}};
try{const sc=String(new URLSearchParams(location.search).get('staff')||'').trim().toUpperCase();if(/^[A-Z0-9]{4,10}$/.test(sc))localStorage.setItem('alababk.staffCode',sc);}catch(e){}
// رابط تتبع الجروب: ?src=اسم-الجروب — بنحفظ أول مصدر بس (حروف إنجليزي وأرقام و - و _ لحد ٤٠) ويتبعت مع تنبيه التسجيل. مفيش أي صلاحية بتتغير.
// لوحات الأدوار (أكاديمية/مقدّم خدمة/تاجر/مسوّق) مش محتاجة تتحمّل مع زيارة الزائر العادي:
// الموديولات دي بتتحمّل أول ما يفتح حساب بصلاحية لوحة، مش مع كل فتحة للموقع.
const _panelMods=[];
function lazyNS(url){
  const box={m:null,p:null};
  const load=()=>{ if(!box.p) box.p=import(url).then(x=>{box.m=x;}).catch(()=>{box.p=null;}); return box.p; };
  _panelMods.push(load);
  return new Proxy(Object.create(null),{get(_,k){ if(box.m) return box.m[k]; if(k==='then'||k===Symbol.toStringTag) return undefined; load(); return ()=>''; },has(){return true;}});
}
let _panelPreloaded=false;
function preloadPanelModules(){
  const r=String((S&&(S.realRole||S.role))||'').toLowerCase();
  if(_panelPreloaded||!r||r==='customer') return;
  _panelPreloaded=true;
  Promise.all(_panelMods.map(f=>f())).then(()=>{ try{ renderMain(); }catch(e){} });
}
const Staff=lazyNS('/staff-attendance.js?v=sa-1');
const AcOwner=lazyNS('/academy-owner.js?v=ac-10');
const AcSubs=lazyNS('/academy-subs.js?v=acsubs-1');
const AcNotes=lazyNS('/academy-notes.js?v=acn-1');
const AcWait=lazyNS('/academy-waitlist.js?v=acw-1');
const AcPlayers=lazyNS('/academy-players.js?v=acp-1');
const Stu=lazyNS('/provider-students.js?v=stu-3');
const ImportMod=lazyNS('/student-import.js?v=imp-1');
const Ex=lazyNS('/provider-exams.js?v=ex-4');
const Hl=lazyNS('/provider-helpers.js?v=hl-1');
const Inc=lazyNS('/provider-income.js?v=inc-1');
const Wl=lazyNS('/provider-waitlist.js?v=wl-1');
const Nt=lazyNS('/provider-notes.js?v=nt-1');
const Gr=lazyNS('/provider-groups.js?v=gr-1');
const Gd=lazyNS('/provider-guardians.js?v=gd-1');
const Att=lazyNS('/provider-attendance.js?v=att-1');
const PubAsstMod=lazyNS('/publish-assistant.js?v=pub-4');
const PubMedia=lazyNS('/pub-media.js?v=pub-1');
const Kitchen=lazyNS('/kitchen.js?v=k-1');
const OrderStaff=lazyNS('/order-staff.js?v=os-3');
try{const sr=String(new URLSearchParams(location.search).get('src')||'').trim().toLowerCase();if(/^[a-z0-9_-]{1,40}$/.test(sr)&&!localStorage.getItem('alababk.src'))localStorage.setItem('alababk.src',sr);}catch(e){}
// كود التسجيل من لينك (?code=Tm101): بيتخزن على الجهاز ويفضل معاه لحد ما يسجّل، وحسابه بيتعمل مفعّل على طول.
try{const sc=String(new URLSearchParams(location.search).get('code')||'').trim();if(sc)SignupCodes.remember(localStorage,sc);}catch(e){}
// خانة «كود» في التسجيل بتتعبى لوحدها من لينك ?code=، والباقي بيكتبه المستخدم.
try{const _sc=SignupCodes.remembered(localStorage);const _si=document.getElementById('regSignupCode');if(_sc&&_si&&!_si.value){_si.value=_sc;}}catch(e){}
// رابط قيد اللاعبين: ?ac=CODE — بنحفظ الكود وبيتعرض متعبّي في كارت «أكاديميات: لاعبيني»
const pendingAcCode=()=>{try{return String(localStorage.getItem('alababk.acCode')||'').trim();}catch(e){return '';}};
try{if(new URLSearchParams(location.search).get('ac')){const ac=AcOwner.codeFromSearch(location.search);if(ac){localStorage.setItem('alababk.acCode',ac);const u=new URL(location.href);u.searchParams.delete('ac');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}}}catch(e){}
import * as StoreSearch from '/store-search.js?v=search-1';
import { MARKETING_CONFIG } from "/marketing-config.js";
import { initializeAppCheck, ReCaptchaV3Provider } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app-check.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut, updateProfile, sendPasswordResetEmail, sendEmailVerification, reload,
  updatePassword, reauthenticateWithCredential, EmailAuthProvider, GoogleAuthProvider, signInWithPopup, deleteUser
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import {
  getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, getDocFromCache, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  collection, query, where, orderBy, onSnapshot, serverTimestamp,
  writeBatch, runTransaction, increment, limit, startAfter, documentId, deleteField, getCountFromServer, getDocsFromServer
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";

import {isBanned,canBan,banPatch,unbanPatch,BANNED_MESSAGE} from '/member-ban.js?v=ban-1';
import { assignmentType, createMemberRecord, memberRecordForm, parseMemberRequest } from '/member-roles.js?v=member-svc-4';
import { locationPicker, installLocations, GOVERNORATES as EG_GOVS, normalize as locNorm, nearestGovernorate } from '/egypt-locations.js?v=eg-4';
installLocations();
// منطقة الزائر أول ما يدخل الموقع: بنحفظها على الجهاز، وبنستخدمها في تصفح الزوار وفي التسجيل.
const ENTRY_AREA_KEY='alababk.entryArea';
window.EntryArea={
  get(){ try{ const raw=localStorage.getItem(ENTRY_AREA_KEY); if(!raw) return null; const v=JSON.parse(raw); return (v&&v.governorate&&v.area)?v:null; }catch(e){ return null; } },
  set(loc){ try{ localStorage.setItem(ENTRY_AREA_KEY, JSON.stringify({governorate:String(loc.governorate||''),area:String(loc.area||'')})); }catch(e){} },
  fillPicker(prefix,loc){
    try{
      const gov=document.getElementById(prefix+'Gov'); if(!gov||!loc||!loc.governorate) return;
      gov.value=loc.governorate; EgyptLocations.changeGovernorate(prefix);
      const area=document.getElementById(prefix+'Area');
      if([...area.options].some(o=>o.value===loc.area)) area.value=loc.area;
      else { area.value='__other__'; document.getElementById(prefix+'Other').value=loc.area||''; }
      EgyptLocations.changeArea(prefix);
    }catch(e){}
  }
};
document.getElementById('regLocation').innerHTML=locationPicker('regLoc',{required:true});
EntryArea.fillPicker('regLoc',EntryArea.get());
import {seedHistory,previousOr} from '/navigation-history.js?v=back-1';
import {publicStoreUrl as namedStoreUrl,installStoreShare,qrSvg as storeQrSvg} from '/store-sharing.js?v=share-3';installStoreShare();
import * as WalkIn from '/walkin.js?v=wi-1';
import {typePicker,typeLabel,isFoodStore,installStoreTypes} from '/store-types.js?v=types-7';installStoreTypes();
import * as Services from '/services.js?v=svc-11';
import * as Doorman from '/doorman.js?v=bw-1';
import * as Shop from '/shop.js?v=shop-3';
import * as Q from '/queue.js?v=q-5';
import * as QAlert from '/queue-alerts.js?v=q-2';
import * as QSum from '/queue-summary.js?v=q-1';
import * as ShopReport from '/shop-report.js?v=sr-1';
import * as QueuePay from '/queue-pay.js?v=qp-1';
import * as QueuePayout from '/queue-payout.js?v=po-1';
import * as QP from '/queue-presence.js?v=qp-1';
import * as Pager from '/list-pager.js?v=pg-1';
import * as AttQuick from '/att-quick.js?v=attq-1';
import * as TJ from '/team-join.js?v=tj-1';
import * as Pub from '/public-profiles.js?v=pub-4';
import * as FastBoot from '/fast-boot.js?v=fast-1';
import * as OrderMoney from '/order-money.js?v=money-2';
import * as StoreHours from '/store-hours.js?v=hours-1';
import * as OrderTx from '/order-tx.js?v=money-2';
import * as PointsTx from '/order-points-tx.js?v=points-2';
import * as StorePoints from '/store-points.js?v=sp-1';
import * as Clusters from '/store-clusters.js?v=clusters-1';
import { nearbyStores } from '/nearby-stores.js?v=nearby-4';
import * as TermsConsent from '/terms-consent.js?v=terms-1';
import * as PushClient from '/push-client.js';
import * as CartReminder from '/cart-reminder.js?v=cr-1';
import * as TelegramNotify from '/telegram-notify.js?v=tg-7';
import * as SubExpiry from '/sub-expiry.js?v=exp-1';
import * as SubCancel from '/sub-cancel.js?v=cancel-1';
import { PASSWORD_HINT, passwordError, passwordChecklist, generateAccountPassword } from '/password-policy.js?v=policy-1';
import { requestMessage, requestForm } from '/support-requests.js?v=svc-join-4';
import * as MemberId from '/member-id.js?v=id-1';
import * as RefCodes from '/referral-codes.js?v=ref-2';
import * as CourierRefMod from '/courier-referral.js?v=courier-1';
import { needsEmailVerification, googleProfile, googleError, accountLoadError, INTERNAL_EMAIL, bootWithRetry } from '/auth-policy.js?v=boot-retry';

import * as MerchantPlans from '/merchant-plans.js?v=mp-3';
import * as MerchantContact from '/merchant-contact.js?v=ar-3';
import * as QuickAssistant from '/quick-assistant.js?v=qa-1';
import * as MAlerts from '/merchant-alerts.js?v=ma-1';
import * as MBar from '/merchant-bar.js?v=mb-1';
import * as DeliveryBatch from '/delivery-batch.js?v=multistore-1';
import * as DeliverySub from '/delivery-sub.js?v=dsub-1';
import * as PhoneGate from '/phone-gate.js?v=pg-1';

// ---- شاشات الأدمن: تحميل عند الحاجة ----
let AdminUI=null, _adminUIP=null;
function ensureAdminUI(){
  if(!_adminUIP) _adminUIP=import('/admin-ui.js?v=admin-1').then(m=>{
    AdminUI=m.install({
      get db(){return db}, get Jobs(){return Jobs}, get SharedCatalog(){return SharedCatalog}, get SupportChat(){return SupportChat},
      S, esc, renderMain, isSuperAdmin, isBanned, canBan, getMerchant, getCategory, typeLabel, emptyState,
      fmtDate, fmtDay, fmtMoney, nowMs, roundMoney, weekKeyOf, weekLabelOf, phonesOf, subOk, guestHiddenSet,
      targetedBroadcastFields, memberRequestsHTML, teamOn, doormanOn, waLink, mkCalc, mkRate, mkSource, mkTier, mkTiers,
      MERCHANT_STATUS, ORDER_STATUS, CATEGORY_SEED, collection, doc, getDoc, getDocs, query,
      FeatureFlags, MerchantPlans, MarketerRole, MarketerOffer, SignupCodes, TelegramNotify, Services, Designs,
      Designers, AdSlots, DeliveryBatch, DeliverySub, Pager, TJ, academiesAdminHTML, clustersAdminHTML,
      doormenAdminHTML, shopsAdminHTML, teamJoinAdminHTML, renderAdminWithdrawals, renderContestAdmin,
      isTestStore, isAdmin:()=>S.role==='admin', memberOverview, Program:(typeof window!=='undefined'?window.Program:undefined)
    });
    return AdminUI;
  }).catch(()=>{ _adminUIP=null; return null; });
  return _adminUIP;
}
function adminScreen(name,...a){
  if(!AdminUI){
    ensureAdminUI().then(ok=>{ if(ok){ try{ renderMain(); }catch(e){} } });
    return '<div style="padding:28px;text-align:center;color:#667">جاري تحميل لوحة التحكم…</div>';
  }
  const f=AdminUI[name];
  return typeof f==='function' ? f.apply(null,a) : '';
}


// الأدمن بس: موديولات لوحة الأدمن بتتحمّل عند الحاجة، مش مع كل زيارة للموقع.
let adminNavigation=()=>'', adminMenu=()=>'', adminPageHeading=()=>'', acquisitionHTML=()=>'', memberOverview=()=>'';
let BcAud={personLabel:()=>'',resolve:()=>({names:[],keys:[]}),labelOf:()=>'',chunk:()=>[],sumResults:()=>''};
let buildAdminStorePatch=()=>({errors:[],patch:{}}), adminStoreSummary=()=>'', buildAdminStoreContact=()=>({}), parseAdminStoreAddress=()=>'', adminStoreAddressParts=()=>({});
let _adminUI=null;
function loadAdminUI(){
  if(_adminUI) return _adminUI;
  _adminUI=Promise.all([
    import('/admin-panel.js?v=admin-11'),
    import('/broadcast-audience.js'),
    import('/admin-store-settings.js?v=ast-2')
  ]).then(([p,b,s])=>{
    ({adminNavigation,adminMenu,adminPageHeading,acquisitionHTML,memberOverview}=p);
    BcAud=b;
    ({buildPatch:buildAdminStorePatch,summary:adminStoreSummary,buildContact:buildAdminStoreContact,parseAddress:parseAdminStoreAddress,addressParts:adminStoreAddressParts}=s);
    return true;
  }).catch(()=>{ _adminUI=null; return false; });
  return _adminUI;
}
function needAdminUI(){ if(S.role!=='admin'||_adminUI) return; loadAdminUI().then(ok=>{ if(ok){ try{ renderMain(); }catch(e){} } }); }


const firebaseConfig = {
  apiKey: "AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE",
  authDomain: "ala-babk.firebaseapp.com",
  projectId: "ala-babk",
  storageBucket: "ala-babk.firebasestorage.app",
  messagingSenderId: "728631367880",
  appId: "1:728631367880:web:0d7b7e6be6131914e72dfd",
  measurementId: "G-G32T5QWRLD"
};
const fbApp = initializeApp(firebaseConfig);
if(MARKETING_CONFIG.backendEnabled && MARKETING_CONFIG.appCheckSiteKey){
  initializeAppCheck(fbApp, {provider:new ReCaptchaV3Provider(MARKETING_CONFIG.appCheckSiteKey),isTokenAutoRefreshEnabled:true});
}
const auth = getAuth(fbApp);
auth.languageCode = 'ar';
const BACKEND_REGION = 'europe-west1';   // لازم تطابق REGION في functions/index.js
// مكتبة الدوال بتتحمل أول مرة تتنادى فيها دالة بس (مش عند فتح الصفحة)
let _fnsLib=null;
// رسالة موحدة لرفض الصلاحيات (permission-denied): السبب ممكن يكون قواعد ناقصة أو حقل مش مسموح، فمنقولش "نشر قواعد" للمستخدم. التفصيل في الكونسول.
const permMsg=(e,fallback,ver)=>{ if(e&&e.code==='permission-denied'){ try{ console.warn('[permission-denied] مش مسموح. لو الميزة جديدة اتأكد إن القواعد v'+ver+' منشورة، وإلا اتأكد من الحقول المكتوبة. ',e.message); }catch(_){} return 'مش مسموحلك بالعملية دي دلوقتي. حاول تاني، ولو فضلت كده بلّغ الدعم.'; } return fallback; };
// نافذة تأكيد بنفس شكل الموقع بدل confirm() بتاعة المتصفح (بترجّع Promise<boolean>)
const uiConfirm=(msg,{ok='تأكيد',cancel='إلغاء'}={})=>new Promise(res=>{
  const prev=document.activeElement, ov=document.createElement('div'); ov.className='cf-ov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  ov.innerHTML='<div class="cf-box"><p></p><div class="cf-acts"><button type="button" class="btn btn-primary" data-ok="1"></button><button type="button" class="btn btn-ghost" data-ok="0"></button></div></div>';
  ov.querySelector('p').textContent=String(msg); const [b1,b2]=ov.querySelectorAll('button'); b1.textContent=ok; b2.textContent=cancel;
  const done=v=>{ document.removeEventListener('keydown',key,true); ov.remove(); try{prev&&prev.focus&&prev.focus();}catch(_){} res(v); };
  const key=e=>{ if(e.key==='Escape'){ e.preventDefault(); done(false); } };
  b1.onclick=()=>done(true); b2.onclick=()=>done(false); ov.onclick=e=>{ if(e.target===ov) done(false); };
  document.addEventListener('keydown',key,true); document.body.appendChild(ov); b1.focus();
});
const callCloud = async (name,data)=>{ _fnsLib=_fnsLib||import("https://www.gstatic.com/firebasejs/10.13.2/firebase-functions.js").then(m=>({m,fns:m.getFunctions(fbApp,BACKEND_REGION)})); const {m,fns}=await _fnsLib; return m.httpsCallable(fns,name)(data||{}); };
const useBackend = () => !!(S.settings && S.settings.useBackend);
// بينادي دالة الباك إند ويرجّع رسالة عربية مفهومة لو فشلت
async function callFn(name, data){
  try{ const r = await callCloud(name,data); return r.data; }
  catch(e){ throw new Error(e && e.message ? e.message : 'تعذّر الاتصال بالباك إند'); }
}
// كاش دائم في المتصفح: الزيارات التالية بتقرأ من الجهاز وتحسب بس اللي اتغيّر (توفير كبير في القراءات)
let db;
try{ db = initializeFirestore(fbApp, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch(e){ db = getFirestore(fbApp); }

const uid = () => crypto.randomUUID();
// 12 uniform base32 characters provide 60 random bits without I, O, 0 or 1.
// All checkout paths use this generator; existing order IDs stay unchanged.
// قبول الطلبات تلقائيًا: لما الأدمن يشغّل الإعداد، الطلب الجديد بيروح للتاجر على طول من غير مراجعة الإدارة.
// الإعداد مقفول افتراضيًا (settings/app.autoApproveOrders) ومحتاج تحديث قواعد Firestore (firestore.auto-approve.proposed.rules).
const autoApprove = () => !!(window.S && window.S.settings && window.S.settings.autoApproveOrders===true);
const orderInit = () => autoApprove()
  ? {status:'SENT_TO_MERCHANT', sub:{merchantContactStatus:'AUTO', merchantContactedAt:Date.now(), sentByAdminId:'AUTO'}}
  : {status:'PENDING_ADMIN', sub:{merchantContactStatus:null, merchantContactedAt:null, sentByAdminId:null}};
async function notifyMerchantAuto(orderId, merchantId, text){
  if(!autoApprove()) return;
  try{ await pushNotification('MERCHANT', merchantId, 'لديك طلب جديد من على بابك', text||`رقم الطلب: #${orderId}`, orderId); }catch(e){}
  try{ TelegramNotify.send([TelegramNotify.merchantKey(merchantId)], 'لديك طلب جديد من على بابك 🔔', text||`رقم الطلب: #${orderId}`); }catch(e){}
}
const newOrderId = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return 'ORD-' + Array.from(bytes, b=>alphabet[b & 31]).join('');
};
const nowMs = () => Date.now();
const fmtMoney = n => { const v=Math.round((Number(n)||0)*100)/100; return v.toLocaleString('ar-EG',{maximumFractionDigits: Number.isInteger(v)?0:2}) + ' ج.م'; };

/* ===== عروض محدودة بالوقت (يحددها التاجر): flashPrice + flashEndsAt (ms) =====
   السعر الفعّال يُحسب لحظة العرض/الطلب، وبينتهي العرض تلقائيًا بدون أي تدخل. */
const flashActive = p => !!(p && p.flashPrice>0 && p.flashEndsAt>Date.now() && p.flashPrice < p.price);
const effPrice = p => flashActive(p) ? p.flashPrice : (p ? p.price : 0);
function flashLeft(p){
  const m = Math.max(0, Math.floor((p.flashEndsAt-Date.now())/60000)), h = Math.floor(m/60);
  return h>=24 ? Math.floor(h/24)+' يوم '+(h%24)+' س' : h>0 ? h+' س '+(m%60)+' د' : m+' د';
}
function priceRowHtml(p, big, size){
  const fs = big ? 'font-size:20px;' : '';
  if(flashActive(p)) return `<span class="price" style="${fs}color:var(--danger)">${fmtMoney(p.flashPrice)}</span><span class="old-price">${fmtMoney(p.price)}</span>`;
  // لو العميل اختار مقاس، السعر المعروض هو سعر المقاس ده — مش سعر أصغر مقاس.
  const sizePrice = size ? (Options.optionPrice(p, size) || Designs.sizePriceOf(p, size)) : 0;
  if(sizePrice > 0) return `<span class="price"${big?' style="font-size:20px"':''}>${fmtMoney(sizePrice)}</span>`;
  // منتج بخيارات من غير اختيار: نعرض أرخص خيار بعلامة «من»
  if(Options.hasOptions(p)) return `<span class="price"${big?' style="font-size:20px"':''}>من ${fmtMoney(Options.minOptionPrice(p))}</span>`;
  return `<span class="price"${big?' style="font-size:20px"':''}>${fmtMoney(p.price)}</span>${p.oldPrice?`<span class="old-price">${fmtMoney(p.oldPrice)}</span>`:''}`;
}
const fmtDate = ts => { const d = new Date(ts); return d.toLocaleDateString('ar-EG',{day:'numeric',month:'short'}) + ' - ' + d.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}); };
/* ---- حساب الأسبوع المحاسبي (يبدأ السبت وينتهي الجمعة) لتجميع مستحقات كل تاجر ---- */
function weekStartOf(ts){
  const d = new Date(ts);
  const day = d.getDay(); // 0=أحد ... 6=سبت
  const diffToSaturday = (day + 1) % 7;
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - diffToSaturday);
  start.setHours(0,0,0,0);
  return start.getTime();
}
function weekKeyOf(ts){
  const d = new Date(weekStartOf(ts));
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function weekLabelOf(wk){
  const start = new Date(wk+'T00:00:00').getTime();
  const end = start + 6*86400000;
  const fmt = ts => new Date(ts).toLocaleDateString('ar-EG',{day:'numeric',month:'short'});
  return fmt(start) + ' → ' + fmt(end);
}
function roundMoney(n){ return Math.round((n||0)*100)/100; }
/* ---- هل المتجر مفتوح الآن؟ بناءً على ساعات العمل المحددة من التاجر (openTime/closeTime بصيغة HH:MM) ---- */
function isMerchantOpenNow(m){ return StoreHours.storeStatus(m).open; }
function merchantClosedLabel(m){
  const st=StoreHours.storeStatus(m),label=StoreHours.REASON_LABEL[st.reason]||'مغلق حاليًا';
  // مقفول بس هيفتح النهاردة: نقول للعميل امتى يفتح بدل «مغلق حاليًا» بس.
  if(st.reason==='HOURS'&&m&&m.openTime){ const t=Services.fmtTime(m.openTime); if(t) return label+' · يفتح '+t; }
  return label;
}
const esc = s => (s==null?'':String(s)).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const ORDER_STATUS = {
  PENDING_ADMIN:{label:'قيد مراجعة الإدارة', step:0, color:'gold'},
  SENT_TO_MERCHANT:{label:'تم الإرسال للتاجر', step:1, color:'gold'},
  ACCEPTED:{label:'تم القبول', step:2, color:'teal'},
  PREPARING:{label:'قيد التجهيز', step:3, color:'teal'},
  OUT_FOR_DELIVERY:{label:'جاري التوصيل', step:4, color:'teal'},
  DELIVERED:{label:'تم التسليم', step:5, color:'success'},
  REJECTED:{label:'مرفوض', step:-1, color:'danger'},
  CANCELLED:{label:'ملغي', step:-1, color:'danger'}
};
/* تتبع مبسّط يظهر للعميل فقط، بدون أي ذكر لاسم التاجر */
const CUSTOMER_TRACK_STEPS = [
  ['PENDING_ADMIN','تم استلام الطلب'],
  ['SENT_TO_MERCHANT','تمت مراجعة الطلب'],
  ['ACCEPTED','تم إرسال الطلب للتنفيذ'],
  ['PREPARING','جاري التجهيز'],
  ['OUT_FOR_DELIVERY','خرج للتوصيل'],
  ['DELIVERED','تم التسليم']
];
/* يحسب حالة الطلب الرئيسي تلقائيًا من حالات كل SubOrders التابعة له.
   القاعدة: الطلب يوصل لأي خطوة لما كل الأجزاء النشطة (غير المرفوضة) توصل لنفس الخطوة على الأقل،
   وبالتالي بيتقدم صح خطوة خطوة لحد "تم التسليم"، وبيتحول لـ"ملغي" لو كل الأجزاء اتلغت/اترفضت. */
const ORDER_STEP_SEQUENCE = ['PENDING_ADMIN','SENT_TO_MERCHANT','ACCEPTED','PREPARING','OUT_FOR_DELIVERY','DELIVERED'];
async function recomputeOrderStatus(orderId){
  try{
    const snap = await getDocs(query(collection(db,'subOrders'), where('parentOrderId','==',orderId)));
    const subs = snap.docs.map(d=>d.data());
    if(!subs.length) return;
    const isTerminalBad = s => s.status==='REJECTED' || s.status==='CANCELLED';
    const active = subs.filter(s=>!isTerminalBad(s));
    let status;
    if(!active.length){
      status = 'CANCELLED';
    } else {
      const indices = active.map(s=>ORDER_STEP_SEQUENCE.indexOf(s.status)).filter(i=>i>=0);
      const minIdx = indices.length ? Math.min(...indices) : 0;
      status = ORDER_STEP_SEQUENCE[minIdx];
    }
    await updateDoc(doc(db,'orders',orderId), {status});
  }catch(e){ console.error('recomputeOrderStatus failed', e); UI.toast('تم تحديث الطلب الفرعي لكن حالة الطلب الأساسي ماتحدّثتش، حدّث الصفحة وحاول تاني'); }
}
const MERCHANT_STATUS = {
  PENDING:{label:'قيد المراجعة', cls:'status-pending'},
  ACTIVE:{label:'نشط ومعتمد', cls:'status-active'},
  SUSPENDED:{label:'معلّق', cls:'status-suspended'},
  REJECTED:{label:'مرفوض', cls:'status-suspended'}
};

/* ================= STATE ================= */
const S = {
  user:null, profile:null, role:'customer',
  categories:[], merchants:[], products:[], banners:[], catalogOpen:false,
  myAddresses:[], myOrders:[], myOrdersLoaded:false, mySubOrders:[], myRecurringOrders:[], openGroupBuys:[], myGroupBuys:[],
  allMerchants:[], allCategories:[], allOrders:[], allSubOrders:[], allUsers:[], allSettlements:[], allDeliveryAgents:[], allCoupons:[], allAuditLogs:[],
  allRecurringOrders:[], adminRecurringLoaded:false, adminRecurringLoading:false, adminRecurringError:'',
  myAgent:null, myAgentSubOrders:[], agentNoLink:false, activeAgents:[], myRatings:[], appliedCoupon:null, appliedPoints:null,
  notifications:[],
  settings:{ appNameArabic:'على بابك', supportWhatsapp:'', defaultDeliveryFee:25, deliverySubOn:false, deliverySubPrice:100, deliverySubDiscount:40, deliverySubCourierPay:25, deliverySubMinOrder:150, deliverySubDays:30, multiStoreDeliveryDiscountPercent:30, firstOrderDiscountPercent:0, platformCommissionPercent:10, marketerCommissionPercent:20, marketerCommissionMonths:0, marketerMinWithdraw:100, marketerTiers:[{name:'برونزي',min:0,bonus:0},{name:'فضي',min:10,bonus:2},{name:'ذهبي',min:30,bonus:5}], subsEnforced:false, useBackend:false, adminServerUrl:'', marketerCommissionSource:'SUBSCRIPTIONS', marketerSubPercent:10, subPaymentInstructions:'', depositPayMethods:'التحصيل على رقم الدعم 01067666047', loyaltyEnabled:true, loyaltyEarnRate:0.1, loyaltyRedeemValue:0.05, referralBonusPoints:50, inviteOnly:false, inviteLimit:10 },
  cart:[], // {productId, quantity}
  favStores:[], // [storeId, ...] — المتاجر المفضلة (بتتزامن مع الحساب لما الميزة تتفتح)
  wishlist:[], // [productId, ...] — قائمة المفضلة الخاصة بكل عميل، محفوظة محليًا زي السلة
  browseSort:'NEWEST', browsePage:1, browseFilter:'ALL',
  tab:'home', selectedCategory:null, activeMerchantId:null, searchQuery:'', merchantNoLink:false,
  adminLeads:[], adminLeadsStatus:'loading', leadFilters:{kind:'all',gov:'all',status:'all'}, // ليدز الإرسال (شيت الباحثين والمسوقين)
  mkPub:{status:'loading',rows:[]}, mkSheets:{}, mkSheetsStatus:'loading', mkLeadFilter:'ALL', // مساعد النشر ٢: ليدز المسوق على حسابه، وملخصات الأدمن
  myDesigner:null, myDesigns:[], dzSold:{}, dzLoaded:false, dzLoading:false, // قسم المصممين: بيانات المصمم وتصميماته ومبيعاتها
  unsubs:[]
};

const INITIAL_STATE = JSON.parse(JSON.stringify(S));
S.settings = FeatureFlags.withPermanent(S.settings); // الميزات الأساسية شغالة دايمًا حتى قبل ما الإعدادات توصل
window.S = S; // لازم تتعرض على window عشان أي onclick="S...." في الـ HTML يقدر يوصلها (السكريبت type="module" فمتغيرات المستوى الأعلى مش بتبقى على window تلقائيًا)

const cartSync = CartReminder.makeScheduler({send: async summary=>{
  try{ if(S.user) await CartReminder.post({summary, token:await S.user.getIdToken(), workerUrl:TelegramNotify.WORKER_URL, fetchImpl:fetch.bind(window)}); }catch(e){ console.warn('cart reminder sync failed', e); }
}});
// تذكير السلة المتروكة: مقفول بمفتاح cartReminderEnabled. بيبعت ملخص صغير للـ Worker بعد كل تغيير في السلة.
function saveCart(){ if(S.user){ localStorage.setItem('mosh_cart_'+S.user.uid, JSON.stringify(S.cart)); if(S.role==='customer' && FeatureFlags.isOn(S.settings,'cartReminderEnabled')) cartSync(CartReminder.summarize(cartLines(), effPrice)); } }
function loadCart(){ if(S.user){ try{ S.cart = JSON.parse(localStorage.getItem('mosh_cart_'+S.user.uid)||'[]'); }catch(e){ S.cart=[]; } } }
function saveWishlist(){ if(S.user) localStorage.setItem('mosh_wishlist_'+S.user.uid, JSON.stringify(S.wishlist)); }
function loadWishlist(){ if(S.user){ try{ S.wishlist = JSON.parse(localStorage.getItem('mosh_wishlist_'+S.user.uid)||'[]'); }catch(e){ S.wishlist=[]; } try{ S.favStores = JSON.parse(localStorage.getItem('mosh_favstores_'+S.user.uid)||'[]'); }catch(e){ S.favStores=[]; } S._favSynced=false; syncFavoritesFromAccount(); } }
/* المفضلة على الحساب: لما الميزة تتفتح من الإدارة، قائمة المتاجر والمنتجات بتتجمع مع اللي على الحساب وبتتحفظ فيه، فتتبعه على أي موبايل. */
function favOn(){ return S.role==='customer' && FeatureFlags.isOn(S.settings,'favoriteStoresEnabled'); }
function saveFavStores(){ if(S.user) localStorage.setItem('mosh_favstores_'+S.user.uid, JSON.stringify(S.favStores)); }
async function pushFavoritesToAccount(){
  if(!favOn()||!S.user) return;
  try{
    await updateDoc(doc(db,'users',S.user.uid), {favoriteMerchantIds:S.favStores, favoriteProductIds:S.wishlist});
    S.profile={...S.profile, favoriteMerchantIds:S.favStores, favoriteProductIds:S.wishlist};
  }catch(e){ console.warn('favorites sync failed', e.code||e); }
}
function syncFavoritesFromAccount(){
  if(!favOn()||!S.user||S._favSynced||!S.profile) return;
  S._favSynced=true;
  const rs=S.profile.favoriteMerchantIds, rp=S.profile.favoriteProductIds;
  S.favStores=Favorites.mergeIds(S.favStores,rs); S.wishlist=Favorites.mergeIds(S.wishlist,rp);
  saveFavStores(); saveWishlist();
  if(!Favorites.sameIds(S.favStores,rs)||!Favorites.sameIds(S.wishlist,rp)) pushFavoritesToAccount();
  render();
}
function isWishlisted(pid){ return (S.wishlist||[]).includes(pid); }
function sortProducts(list, sortKey){ return BrowseTools.sortList(list, sortKey, effPrice); }
window.setBrowseSort = (v)=>{ S.browseSort=v; S.browsePage=1; renderMain(); };
window.setBrowseFilter = (v)=>{ S.browseFilter=v; S.browsePage=1; renderMain(); };
window.setBrowsePage = (p)=>{ S.browsePage=Math.max(1,Number(p)||1); renderMain(); try{window.scrollTo({top:0,behavior:'smooth'});}catch(e){window.scrollTo(0,0);} };
/* ---- صلاحيات الأدمن: إدارة الموقع (SUPER) يقدر يوصل لكل حاجة، أدمن مساعد (STAFF) محروم من الإعدادات الحساسة وتحريك الفلوس ---- */
function isSuperAdmin(){ return S.role==='admin' && S.profile.adminRole!=='STAFF'; }
/* ===== سيرفر الإدارة (اختياري) =====
   لو الإعدادات فيها adminServerUrl، اعتماد الاشتراكات وصرف المسوّقين بيتم على السيرفر: بيتحقق من صلاحية الأدمن
   جوه الـWorker ويحسب المبالغ ويكتبها. لو الرابط مش متظبط أو الشبكة وقعت، بيرجع للمسار القديم في المتصفح
   (نفس الأرقام ونفس القواعد)، فمفيش أي تعطيل للموقع قبل نشر السيرفر. */
function adminServerUrl(){ return String((S.settings&&S.settings.adminServerUrl)||'').replace(/\/+$/,''); }
async function adminServerCall(path, body){
  const base=adminServerUrl(); if(!base || !S.user) return {skip:true};
  try{
    const token = await S.user.getIdToken();
    const res = await fetch(base+path,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(body||{})});
    const data = await res.json().catch(()=>({}));
    if(res.ok) return {ok:true, data};
    return {ok:false, status:res.status, message:data.message||data.error||''};
  }catch(e){ return {skip:true}; }
}
/* ---- سجل نشاط الأدمن: بيسجّل أي إجراء إداري حساس (تغيير حالة، حذف، تعديل إعدادات...) للرجوع له لاحقًا ---- */
async function logAudit(action, details){
  try{
    await addDoc(collection(db,'auditLogs'), {
      action, details, actorId: S.user?S.user.uid:null,
      actorName: S.profile?((S.profile.firstName||'')+' '+(S.profile.lastName||'')).trim():'',
      actorRole: S.role, createdAt: nowMs()
    });
  }catch(e){ console.error('logAudit failed', e); }
}
window.toggleFavStore = (mid,ev)=>{
  if(ev&&ev.stopPropagation) ev.stopPropagation();
  if(!favOn()) return;
  const r=Favorites.toggleId(S.favStores,mid); S.favStores=r.list;
  UI.toast(r.added?'تمت إضافة المتجر لمفضلتك ❤️':'تمت إزالة المتجر من مفضلتك');
  saveFavStores(); pushFavoritesToAccount(); renderMain(); renderShell();
};
const isFavStore = mid => (S.favStores||[]).includes(mid);
const favStoreBtn = (mid,extra='') => favOn()?`<button class="fav-store-btn" aria-label="مفضلة" onclick="toggleFavStore('${mid}',event)" style="border:none;background:none;cursor:pointer;font-size:19px;padding:6px;color:${isFavStore(mid)?'var(--danger)':'var(--ink-soft)'};${extra}"><i class="fa-${isFavStore(mid)?'solid':'regular'} fa-heart"></i></button>`:'';
window.toggleWishlist = (pid)=>{
  const i = (S.wishlist||[]).indexOf(pid);
  if(i>=0){ S.wishlist.splice(i,1); UI.toast('تمت الإزالة من المفضلة'); }
  else { S.wishlist = S.wishlist||[]; S.wishlist.push(pid); UI.toast('تمت الإضافة للمفضلة ❤️'); }
  saveWishlist(); pushFavoritesToAccount(); renderMain(); renderShell();
};

/* ================= TOAST / MODAL ================= */
const UI = {
  toast(msg){
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 2400);
  },
  openModal(html){
    document.getElementById('modalSheet').innerHTML = (typeof S!=='undefined'&&S&&S.role==='merchant'&&Services.isServiceProvider(S.myMerchant)) ? Services.providerWords(html) : html;
    document.getElementById('modalRoot').classList.remove('hidden');
    // نضيف خطوة في تاريخ المتصفح عشان زرار الرجوع في الموبايل يقفل المودال بدل ما يقفل الصفحة أو يغيّر التاب
    try{ if(!history.state?.modal)history.pushState({...history.state,modal:true,localDepth:(history.state?.localDepth||0)+1}, ''); }catch(e){}
  },
  closeModal(){
    // لو المودال ده اللي فاتح آخر خطوة في التاريخ، نرجع خطوة (history.back) بدل ما نقفله يدوي،
    // عشان تاريخ المتصفح يفضل متزامن مع اللي العميل شايفه فعليًا
    if(history.state && history.state.modal){
      history.back();
      // لو التاريخ اتأخر أو ما رجعش، نتأكد إن الطبقة الشفافة ما تفضلش فوق الصفحة وتمنع الضغط
      setTimeout(()=>{ const r=document.getElementById('modalRoot'); if(r&&!r.classList.contains('hidden')&&!history.state?.modal){ r.classList.add('hidden'); document.getElementById('modalSheet').innerHTML=''; } },500);
    } else {
      document.getElementById('modalRoot').classList.add('hidden');
      document.getElementById('modalSheet').innerHTML='';
    }
  }
};
window.UI = UI;
// عناصر role=button بتشتغل بالكيبورد (Enter / مسافة)
document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.getAttribute&&e.target.getAttribute('role')==='button'&&e.target.tagName!=='BUTTON'){ e.preventDefault(); e.target.click(); } });

/* أي خطأ غير ملتقط (زي permission-denied من Firestore) هيظهر كـ toast بدل ما يفشل بصمت */
window.addEventListener('unhandledrejection', (e)=>{
  console.error('Unhandled error:', e.reason);
  const raw = String((e && e.reason && (e.reason.code || e.reason.message)) || '');
  // رسائل Firebase بالإنجليزي مش بتتعرض للمستخدم: نترجمها لعربي بسيط
  const msg = /permission|insufficient/i.test(raw) ? 'مش مسموح لك بالإجراء ده دلوقتي. لو محتاج باقة فعّلها الأول من «اشتراكي».'
    : /network|unavailable|offline/i.test(raw) ? 'فيه مشكلة في النت، جرّب تاني.'
    : 'حصلت مشكلة، جرّب تاني.';
  // نفس الرسالة متتكررش خلال ثانيتين (مستمعين مكررين كانوا بيطلعوها مرتين)
  const now = Date.now(); if(window.__lastRejToast && window.__lastRejToast.m===msg && now-window.__lastRejToast.t<2000) return;
  window.__lastRejToast = {m:msg,t:now};
  UI.toast('⚠️ ' + msg);
});

/* ================= AUTH ================= */
const Auth = {
  registering:false,
  googleBusy:false,
  verificationBusy:false,
  verificationSentAt:0,
  verificationNotice:'',
  showVerification(){
    document.getElementById('loadingScreen').classList.add('hidden');
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('appShell').classList.add('hidden');
    document.getElementById('verifyScreen').classList.remove('hidden');
    document.getElementById('supportBtn').classList.add('hidden');
    document.getElementById('verifyAddress').textContent = auth.currentUser?.email || '';
    document.getElementById('verifyStatus').textContent = Auth.verificationNotice || 'لسه محتاجين تأكيد البريد. تقدر تطلب رابط من الزرار تحت.';
  },
  async sendVerification(silent=false){
    const user = auth.currentUser;
    if(!user || Auth.verificationBusy) return false;
    const wait = Math.ceil((Auth.verificationSentAt + 60000 - Date.now())/1000);
    if(wait > 0){ Auth.verificationNotice = 'استنى '+wait+' ثانية قبل طلب رابط جديد.'; if(silent) UI.toast(Auth.verificationNotice); else Auth.showVerification(); return false; }
    Auth.verificationBusy = true;
    const button = document.getElementById('verifyResendBtn'); button.disabled = true;
    try{
      await sendEmailVerification(user);
      if(auth.currentUser?.uid !== user.uid) return;
      Auth.verificationSentAt = Date.now();
      Auth.verificationNotice = 'بعتنا رابط التأكيد. راجع بريدك وSpam ثم اضغط «تحققت من بريدي».';
      if(silent) return true;
    }catch(e){
      Auth.verificationNotice = e.code==='auth/too-many-requests' ? 'طلبات كتير. استنى شوية قبل المحاولة تاني.' : 'الحساب اتعمل، لكن تعذّر إرسال رابط التأكيد. راجع الاتصال واضغط إرسال الرابط مرة تانية.';
    }finally{
      Auth.verificationBusy = false; button.disabled = false;
      if(auth.currentUser?.uid === user.uid && !silent) Auth.showVerification();
    }
  },
  async checkEmail(){
    const user = auth.currentUser;
    if(!user || Auth.checkingEmail) return;
    Auth.checkingEmail = true;
    const button = document.getElementById('verifyCheckBtn'); button.disabled = true;
    try{
      await reload(user);
      if(auth.currentUser?.uid !== user.uid) return;
      if(!user.emailVerified){ Auth.verificationNotice = 'لسه البريد مش مؤكد. افتح أحدث رابط وصلك، وبعدين ارجع هنا.'; Auth.showVerification(); return; }
      await user.getIdToken(true);
      await bootAuthUser(user);
    }catch(e){ Auth.verificationNotice = 'تعذّر التأكد من حالة البريد. راجع الاتصال وحاول تاني.'; if(auth.currentUser?.uid===user.uid) Auth.showVerification(); }
    finally{ Auth.checkingEmail = false; button.disabled = false; }
  },
  async retryAccount(){
    if(!auth.currentUser || Auth.retryingAccount) return;
    Auth.retryingAccount=true;
    document.getElementById('accountRetryBtn').disabled=true;
    try{ const cu=auth.currentUser; await bootWithRetry(()=>bootAuthUser(cu),{stillCurrent:()=>auth.currentUser?.uid===cu.uid}); document.getElementById('accountRecovery').classList.add('hidden'); }
    catch(e){ showAccountLoadFailure(e); }
    finally{ Auth.retryingAccount=false; document.getElementById('accountRetryBtn').disabled=false; }
  },
  async googleLogin(){
    if(Auth.googleBusy || Auth.registering || Auth.loginBusy) return;
    Auth.googleBusy = true;
    // Capture this attempt only. New Google profiles consume it; existing accounts never reattribute.
    Auth.googleReferralCode=''; // كود الدعوة/المسوّق من اللينك، مش من خانة التسجيل
    // كود التسجيل اللي المستخدم كتبه قبل ما يدوس جوجل — بيتثبت على الحساب الجديد بعد ما يرجع.
    const typed=SignupCodes.resolve(S.settings, Auth.signupCodeValue());
    if(typed.status==='invalid'){ Auth.showError('الكود بحروف إنجليزي وأرقام بس، من غير مسافات. شيله أو صحّحه.'); Auth.googleBusy=false; return; }
    Auth.googleSignupCode=SignupCodes.recordable(typed)?typed.code:'';
    Auth.googleSignupCaptured=true; // الخانة اتقرأت: حتى لو فاضية، مفيش رجوع لكود قديم من اللينك
    const button = document.getElementById('googleLoginBtn'); button.disabled = true;
    try{
      // A direct user click opens the popup. No extra Google API scopes or token storage.
      const result=await signInWithPopup(auth, new GoogleAuthProvider());
      // Own the bootstrap so the captured code outlives the popup promise.
      if(result?.user){try{await bootAuthUser(result.user);}catch(e){showAccountLoadFailure(e);}}
    }catch(e){ Auth.showError(googleError(e.code)); }
    finally{ Auth.googleReferralCode=''; Auth.googleSignupCode=''; Auth.googleSignupCaptured=false; Auth.googleBusy = false; button.disabled = false; }
  },
  // كود التسجيل في شاشة التسجيل: الخانة هي المصدر الوحيد للكود اللي بيتكتب على الحساب.
  signupCodeValue(){ return SignupCodes.clean((document.getElementById('regSignupCode')||{}).value||''); },
  fillSignupCode(){
    const el=document.getElementById('regSignupCode'); if(!el) return;
    if(!el.value){ const saved=SignupCodes.remembered(localStorage); if(saved) el.value=saved; }
    Auth.signupCodeHint();
  },
  signupCodeHint(){
    const el=document.getElementById('regSignupCodeHint'); if(!el) return;
    const r=SignupCodes.resolve(S.settings, Auth.signupCodeValue());
    let text='لو حد بعتلك كود، اكتبه هنا. لو مفيش، سيبها فاضية.', state='';
    if(r.status==='known'){ text='✓ كود '+(r.label||r.code); state='ok'; }
    else if(r.status==='unknown'){ text='الكود ده مش متعرّف عندنا. شيله لو مش متأكد، أو كمّل عادي.'; state='warn'; }
    else if(r.status==='off'){ text='الكود ده مقفول دلوقتي. تقدر تكمل عادي.'; state='warn'; }
    else if(r.status==='invalid'){ text='الكود بحروف إنجليزي وأرقام بس، من غير مسافات.'; state='warn'; }
    el.textContent=text;
    if(state) el.dataset.state=state; else el.removeAttribute('data-state');
  },
  switchTab(t){
    document.getElementById('tabLogin').classList.toggle('active', t==='login');
    document.getElementById('tabRegister').classList.toggle('active', t==='register');
    document.getElementById('loginForm').classList.toggle('hidden', t!=='login');
    document.getElementById('registerForm').classList.toggle('hidden', t!=='register');
    document.getElementById('authError').classList.add('hidden');
    if(t==='register'){ Auth.regBack(); Auth.fillSignupCode(); }
  },
  regStep1Error(){
    const first=(document.getElementById('regFirst')?.value||'').trim();
    if(first.length<2) return 'اكتب اسمك الأول.';
    const phoneProblem=PhoneGate.phoneError(document.getElementById('regPhone')?.value||'');
    if(phoneProblem) return phoneProblem;
    try{ EgyptLocations.read('regLoc',{required:true}); }catch(e){ return e.message; }
    return '';
  },
  regNext(){
    const problem=Auth.regStep1Error();
    if(problem){ Auth.showError(problem); return; }
    document.getElementById('regStep1').classList.add('hidden');
    document.getElementById('regStep2').classList.remove('hidden');
    document.getElementById('regStepLabel').textContent='خطوة ٢ من ٢';
    const bar=document.getElementById('regBarFill'); if(bar) bar.style.width='100%';
    document.getElementById('authError').classList.add('hidden');
    try{ document.getElementById('regEmail').focus(); }catch(e){}
  },
  regBack(){
    const one=document.getElementById('regStep1'), two=document.getElementById('regStep2');
    if(!one||!two) return;
    two.classList.add('hidden'); one.classList.remove('hidden');
    const label=document.getElementById('regStepLabel'); if(label) label.textContent='خطوة ١ من ٢';
    const bar=document.getElementById('regBarFill'); if(bar) bar.style.width='50%';
  },
  showError(msg){
    const e = document.getElementById('authError');
    e.textContent = msg; e.classList.remove('hidden');
  },
  async login(ev){
    ev.preventDefault();
    if(Auth.googleBusy || Auth.registering || Auth.loginBusy) return;
    Auth.loginBusy = true;
    const btn = document.getElementById('loginBtn'); btn.disabled = true;
    try{
      await signInWithEmailAndPassword(auth, toLoginEmail(document.getElementById('loginEmail').value), document.getElementById('loginPassword').value);
    }catch(err){
      Auth.showError(Auth.friendlyError(err));
    } finally{ btn.disabled = false; Auth.loginBusy = false; }
  },
  async forgotPassword(ev){
    ev.preventDefault();
    const field=document.getElementById('loginEmail');
    const email = field.value.trim();
    const status=document.getElementById('resetStatus');
    if(status){ status.classList.add('hidden'); status.textContent=''; }
    if(!email){
      // بنوديه على خانة البريد بدل ما نسيب الرسالة لوحدها: أول حاجة يعملها هي كتابة بريده.
      try{ field.focus(); }catch(e){}
      Auth.showError('اكتب بريدك الإلكتروني في الخانة اللي فوق الأول، وبعدين اضغط «نسيت كلمة السر؟» — الرابط بيتبعت على البريد.');
      return;
    }
    if(!email.includes('@')){ Auth.showError('حسابك بيدخل باسم مستخدم من الإدارة، تواصل مع الإدارة لتغيير كلمة المرور.'); return; }
    try{
      await sendPasswordResetEmail(auth, email);
      document.getElementById('authError').classList.add('hidden');
      // رسالة واضحة جوه الشاشة (مش توست بيطير) فيها البريد اللي اتبعت عليه + تنبيه السبام.
      if(status){ status.textContent='بعتنا رابط استعادة كلمة السر على '+email+'. راجع بريدك وSpam، وافتح الرابط واعمل كلمة سر جديدة.'; status.classList.remove('hidden'); }
      UI.toast('تم إرسال رابط استعادة كلمة السر ✅');
    }catch(err){
      Auth.showError(Auth.friendlyError(err));
    }
  },
  async register(ev){
    ev.preventDefault();
    if(!TermsConsent.requireSignupConsent(document)){ Auth.showError('لازم توافق على شروط الاستخدام قبل إنشاء الحساب.'); document.getElementById('regTerms').focus(); return; }
    const btn = document.getElementById('registerBtn'); if(Auth.registering || Auth.googleBusy || Auth.loginBusy) return; btn.disabled = true; Auth.registering = true; document.getElementById('googleLoginBtn').disabled = true;
    try{
      const email = document.getElementById('regEmail').value.trim();
      if(INTERNAL_EMAIL.test(email)){ Auth.showError('استخدم بريد حقيقي تقدر تفتح عليه رابط التأكيد، مش بريد داخلي.'); return; }
      const password = document.getElementById('regPassword').value;
      const policyError=passwordError(password);if(policyError){Auth.showError(policyError);return;}
      const stepProblem=Auth.regStep1Error();
      if(stepProblem){ Auth.regBack(); Auth.showError(stepProblem); return; }
      let preferredLocation;try{preferredLocation=EgyptLocations.read('regLoc',{required:true});}catch(e){Auth.regBack();Auth.showError(e.message);return;}
      const first = document.getElementById('regFirst').value.trim();
      const last = document.getElementById('regLast').value.trim();
      const phone = PhoneGate.normalizeEgPhone(document.getElementById('regPhone').value) || document.getElementById('regPhone').value.trim();
      // كود التسجيل: من خانة «كود» في الشاشة (وبتتعبى لوحدها من لينك ?code=). بيتسجل على الحساب كمصدر بس — التسجيل مفتوح وكل حساب بيتفعّل على طول.
      const signupCode = SignupCodes.resolve(S.settings, Auth.signupCodeValue());
      if(signupCode.status==='invalid'){ Auth.showError('الكود بحروف إنجليزي وأرقام بس، من غير مسافات. شيله أو صحّحه.'); return; }
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // قائمة الانتظار اتشالت: الحساب بيتفعّل على طول، والكود بيتسجل كمصدر بس. كود المسوّق/الإحالة بيتفحص بعد الدخول (القواعد).
      await updateProfile(cred.user, { displayName: (first+' '+last).trim() });
      Auth.verificationNotice = '';
      // onAuthStateChanged waits until the customer profile has been saved below.


      const newCode = await newReferralCode(cred.user.uid);
      const profileDoc = code => ({
        id: cred.user.uid, firstName:first, lastName:last, phone, email,
        role: 'CUSTOMER',
        merchantId:null, deliveryAgentId:null, ...userDefaults(cred.user.uid,{},code), createdAt: nowMs()
      });
      try{ await setDoc(doc(db,'users',cred.user.uid), profileDoc(newCode)); }
      catch(e){
        // القواعد لسه على النسخة القديمة؟ التسجيل بيكمل بالكود الطويل بدل مايفشل.
        if(newCode.startsWith('MK-')) throw e;
        await setDoc(doc(db,'users',cred.user.uid), profileDoc(''));
      }

      await saveTermsConsent(cred.user.uid, 'email');
      try{ TelegramNotify.signupNotify(); }catch(e){} // تنبيه تليجرام لصاحب الموقع بس (fire-and-forget)

      // Keep the exact create-user schema allowed by the owner's rules. Preference is a separate self-update.
      try{await updateDoc(doc(db,'users',cred.user.uid),{preferredLocation});}
      catch(e){UI.toast('الحساب اتعمل، لكن منطقتك ما اتحفظتش. اختارها من متاجر منطقتك بعد الدخول.');}
      // الكود: بنسجّل المصدر على الحساب ونمسحه من الجهاز (بيتسجل على أول حساب بس). الكود المش معروف بيتسجل برضه عشان الإدارة تشوفه.
      if(SignupCodes.recordable(signupCode)){
        try{
          await updateDoc(doc(db,'users',cred.user.uid),{signupCode:signupCode.code, signupSource:signupCode.label||'', signupCodeAt:nowMs()});
          SignupCodes.forget(localStorage);
        }catch(e){ console.error('signup code save failed', e); }
      }

      // كود المسوّق من لينك (?marketer=) بيتسجل للطلب بعدين، وكود الدعوة بيتسجل على الحساب كمصدر.
      try{ const urlCode=(new URLSearchParams(location.search).get('marketer')||'').trim().toUpperCase(); if(/^[A-Z0-9-]{4,64}$/.test(urlCode)) localStorage.setItem('bk_signup_code',urlCode); }catch(e){}
      try{ await window.Program?.recordSignup((new URLSearchParams(location.search).get('marketer')||'')); }catch(e){}

      try{
        await sendEmailVerification(cred.user); Auth.verificationSentAt = Date.now();
        Auth.verificationNotice = 'بعتنا رابط التأكيد على بريدك. راجع Inbox وSpam.';
      }catch(e){ Auth.verificationNotice = 'الحساب اتعمل، لكن تعذّر إرسال رابط التأكيد. استخدم زر إرسال الرابط للمحاولة تاني.'; }
      try{ sessionStorage.setItem('inviteStepPending','1'); }catch(e){}
      UI.toast('تم إنشاء حسابك بنجاح 🎉');
    }catch(err){
      Auth.showError(Auth.friendlyError(err));
    } finally{
      btn.disabled = false; Auth.registering = false; document.getElementById('googleLoginBtn').disabled = false;
      // A partial signup is not silently converted to a customer: retain the error for admin repair.
      if(auth.currentUser){
        const profile = await getDoc(doc(db,'users',auth.currentUser.uid)).catch(()=>null);
        if(profile?.exists()){
          try{ await bootAuthUser(auth.currentUser); }
          catch(e){ Auth.showError('الحساب اتعمل، لكن تعذّر تحميله. راجع الاتصال وأعد الدخول.'); }
        }
        else Auth.showError('حساب الدخول اتعمل، لكن بيانات التسجيل لم تكتمل. لا تسجل حسابًا جديدًا؛ تواصل مع الإدارة لإكماله.');
      }
    }
  },
  friendlyError(err){
    const c = err.code || '';
    if(c.includes('email-already-in-use')) return 'البريد الإلكتروني مستخدم بالفعل';
    if(c.includes('invalid-email')) return 'صيغة البريد الإلكتروني غير صحيحة';
    if(c.includes('weak-password') || c.includes('password-does-not-meet-requirements')) return 'كلمة المرور لا تطابق شروط الأمان. '+PASSWORD_HINT;
    if(c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
    if(c.includes('too-many-requests')) return 'محاولات كثيرة، حاول بعد قليل';
    return 'حدث خطأ، حاول مرة أخرى';
  },
  logout(){
    if(Auth.signingOut) return;
    UI.openModal(`<div class="modal-head"><h3>تسجيل الخروج</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إلغاء">×</button></div>
      <p>متأكد إنك عايز تخرج من حسابك؟</p>
      <button class="btn btn-danger" id="confirmLogout" onclick="Auth.confirmLogout()">تسجيل الخروج</button>
      <button class="btn btn-ghost" style="margin-top:8px" onclick="UI.closeModal()">إلغاء</button>`);
  },
  async confirmLogout(){
    if(Auth.signingOut) return;
    Auth.signingOut = true;
    const button = document.getElementById('confirmLogout');
    if(button){ button.disabled = true; button.textContent = 'جاري تسجيل الخروج...'; }
    try{
      await signOut(auth);
      resetSession();
      showSignedOut(true);
    }catch(e){
      UI.toast('تعذّر تسجيل الخروج، حاول مرة تانية');
      if(button){ button.disabled = false; button.textContent = 'تسجيل الخروج'; }
    }finally{ Auth.signingOut = false; }
  }
};
// رقم الموبايل: خطوة إلزامية للحساب الجديد اللي داخل بجوجل، وتنبيه هادي للقديم.
window.PhoneGateUI={
  open({mandatory=false}={}){
    const allowSkip=!mandatory||PhoneGate.isTestAccount(S.user&&S.user.email);
    UI.openModal(PhoneGate.phoneStepHTML({esc,value:(S.profile&&S.profile.phone)||'',allowSkip}));
  },
  async save(){
    const el=document.getElementById('pgPhone'), box=document.getElementById('pgErr');
    const problem=PhoneGate.phoneError(el?el.value:'');
    if(problem){ if(box){ box.textContent=problem; box.classList.remove('hidden'); } return; }
    const phone=PhoneGate.normalizeEgPhone(el.value);
    const btn=document.getElementById('pgSave');
    if(btn){ btn.disabled=true; btn.textContent='جاري الحفظ…'; }
    try{
      await updateDoc(doc(db,'users',S.user.uid),{phone});
      S.profile.phone=phone;
      UI.closeModal();
      UI.toast('الرقم اتحفظ ✓');
      render();
    }catch(e){
      if(box){ box.textContent='تعذّر حفظ الرقم دلوقتي. جرّب تاني.'; box.classList.remove('hidden'); }
      if(btn){ btn.disabled=false; btn.textContent='احفظ الرقم وكمّل'; }
    }
  },
  later(){ UI.closeModal(); }
};
window.Auth = Auth;

/* ================= تصفح الزوار (من غير حساب) ================= */
const GuestUI = GuestBrowse.install({db,getDocs,collection,query,where,limit,doc,getDoc,esc,money:fmtMoney,getArea:()=>window.EntryArea?EntryArea.get():null,isBasmaStore:m=>isBasmaStore(m),designImage:d=>BasmaStore.designImage(d,'hoodie'),designView:d=>BasmaStore.designView(d)});
// كود إحالة المندوب: النسخ والمشاركة وحفظ مبالغ المشرف العام.
const CourierRef = CourierRefMod.install({state:()=>S,ui:UI,db,esc,audit:logAudit,
  api:{doc,getDoc,setDoc,updateDoc}});
/* شاشة الوظايف (٤٦ كيلو) بتتحمّل عند أول فتحة للتاب بس — العميل مش بينزّلها وهو بيفتح الموقع.
   نفس الحاجة في مساعد الدعم. لو التحميل فشل، بنعرض رسالة ونحاول تاني عند الضغط. */
let JobsMod = null;
let Jobs = window.Jobs = null;
let _jobsLoading = null;
function ensureJobs(){
  if(Jobs) return Promise.resolve(JobsMod);
  if(_jobsLoading) return _jobsLoading;
  _jobsLoading = import('/jobs.js?v=jobs-18').then(mod=>{
    JobsMod = mod;
    Jobs = window.Jobs = mod.install({db, fs:{collection,query,where,limit,getDocs,doc,setDoc,addDoc,updateDoc,deleteDoc,serverTimestamp,deleteField}, S, esc, UI,
      uid:()=>S.user&&S.user.uid, isAdmin:()=>S.role==='admin', render:()=>{ if(S.tab==='jobs'||S.tab==='a_jobs') renderMain(); },
      confirm:uiConfirm,
      notifyAdmin:(t,m)=>{ try{ TelegramNotify.send([TelegramNotify.ADMIN_KEY],t,m); }catch(e){} try{ pushNotification('ADMIN','ALL',t,m).catch(()=>{}); }catch(e){} },
      pushAdmin:(toUid,t,m)=>{ pushNotification('CUSTOMER',toUid,t,m).catch(()=>{}); },
      onApproved:(job)=>JobAlerts.notifyFor(job) });
    return JobsMod;
  }).catch(e=>{ _jobsLoading=null; console.warn('jobs load', e); return null; });
  return _jobsLoading;
}
function jobsLoadingHTML(){
  return `<div class="card" style="text-align:center;padding:24px"><i class="fa-solid fa-briefcase" style="font-size:22px;color:var(--teal)"></i><p style="margin:10px 0 0;font-size:13px">بنحمّل شاشة الوظايف…</p><p style="margin:6px 0 0;font-size:12px;color:var(--ink-soft)">لو طولت، اضغط «تحديث الصفحة» من قايمة الإدارة.</p></div>`;
}
const JobAlerts = window.JobAlerts = JobAlertsMod.install({db, fs:{collection,doc,getDoc,setDoc,getDocs,serverTimestamp}, S, esc, UI,
  uid:()=>S.user&&S.user.uid, render:()=>{ if(S.tab==='jobs') renderMain(); }, nowMs,
  pushApi:{ on:()=>FeatureFlags.isOn(S.settings,'pushNotificationsEnabled'),
    state:async()=>(await pushEnv()).state,
    enable:async()=>{ const e=await pushEnv(); return PushClient.enable({keys:[],reg:e.reg,token:await S.user.getIdToken(),workerUrl:TelegramNotify.WORKER_URL,fetchImpl:(u,o)=>fetch(u,o),requestPermission:()=>Notification.requestPermission()}); },
    send:async(uids,text)=>{ const r=await fetch(TelegramNotify.WORKER_URL+'/broadcast',{method:'POST',headers:{authorization:'Bearer '+await S.user.getIdToken(),'content-type':'application/json'},body:JSON.stringify({text,keys:uids.map(u=>'uid:'+u)})}); if(!r.ok) throw new Error('broadcast '+r.status); } } });
window.Guest = {
  search(v){ GuestUI.search(v); },
  pickType(t){ GuestUI.pickType(t); },
  open(){
    const g=document.getElementById('guestScreen'); if(!g) return;
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('loadingScreen').classList.add('hidden');
    document.getElementById('pendingScreen')?.classList.add('hidden');
    document.getElementById('verifyScreen').classList.add('hidden');
    g.classList.remove('hidden');
    try{ history.replaceState({guest:true},'','/guest'); }catch(e){}
    GuestUI.home();
    window.scrollTo(0,0);
    // أول زيارة: نسأله منطقته مرة واحدة بس على الجهاز
    try{ if(!EntryArea.get() && !localStorage.getItem('alababk.entryAsked')){ localStorage.setItem('alababk.entryAsked','1'); setTimeout(()=>openEntryArea(),500); } }catch(e){}
  },
  home(){ GuestUI.home(); window.scrollTo(0,0); },
  areaPrompt(){ openEntryArea(); },
  openStore(id){ GuestUI.openStore(id); window.scrollTo(0,0); },
  openProduct(id){ GuestUI.openProduct(id); window.scrollTo(0,0); },
  openDesign(id){ GuestUI.openDesign(id); window.scrollTo(0,0); },
  basma(){ GuestUI.basma(); window.scrollTo(0,0); },
  basmaBack(){ GuestUI.basmaBack(); window.scrollTo(0,0); },
  close(){ document.getElementById('guestScreen')?.classList.add('hidden'); },
  needLogin(){
    this.close();
    document.getElementById('authScreen').classList.remove('hidden');
    try{ history.replaceState(null,'','/login'); }catch(e){}
    Auth.switchTab('login');
    UI.toast('سجل دخولك أو اعمل حساب علشان تكمل الطلب');
  }
};

/* ================= AUTH STATE / BOOT ================= */
let authEpoch = 0;
function resetSession(){
  clearSubs();
  FastBoot.clear(localStorage);
  window.MarketerTools?.reset();
  Object.keys(S).forEach(key=>delete S[key]);
  Object.assign(S, JSON.parse(JSON.stringify(INITIAL_STATE)));
  document.getElementById('modalRoot').classList.add('hidden');
  document.getElementById('modalSheet').innerHTML='';
  document.getElementById('mainContent').innerHTML='';
}
/* بعد الدخول نرجّع الواحد على الصفحة اللي كان رايحها (لينك وظيفة جاي من فيسبوك مثلا) بدل ما نوديه اللوحة. */
const AFTER_LOGIN_KEY='bk_after_login';
function rememberAfterLogin(url){
  try{
    const u=String(url||'');
    if(!/^\/(customer|merchant|delivery|marketer|admin)\//.test(u) && !/^\/jobs(\/|$)/.test(u)) return;
    sessionStorage.setItem(AFTER_LOGIN_KEY,u);
  }catch(e){}
}
function takeAfterLogin(){
  try{ const v=sessionStorage.getItem(AFTER_LOGIN_KEY); if(!v) return ''; sessionStorage.removeItem(AFTER_LOGIN_KEY); return v; }catch(e){ return ''; }
}
function showSignedOut(forceAuth){
  rememberAfterLogin(location.pathname+location.search);
  try{ if(/^\/(customer|merchant|delivery|marketer|admin)(\/|$)/.test(location.pathname)) history.replaceState({},'','/login'); }catch(_){} // بعد الخروج اللينك يبقى /login مش آخر شاشة كان فيها
  document.getElementById('loadingScreen').classList.add('hidden');
  document.getElementById('appShell').classList.add('hidden');
  document.getElementById('verifyScreen').classList.add('hidden');
  document.getElementById('pendingScreen')?.classList.add('hidden');
  document.getElementById('accountRecovery').classList.add('hidden');
  // المساعد الذكي متاح للزائر على صفحة البداية — نجيب الإعدادات العامة (قراءة عامة) عشان نعرف لو المفتاح مفتوح
  getDoc(doc(db,'settings','app')).then(d=>{ if(!auth.currentUser && d.exists()){ S.settings=FeatureFlags.withPermanent({...S.settings,...d.data()}); } updateSupportBtn(); applyInviteUi(); }).catch(()=>updateSupportBtn());
  Auth.verificationNotice = ''; Auth.verificationSentAt = 0;
  // تصفح الزوار: الزائر يشوف المتاجر والمنتجات من غير حساب، والدخول مطلوب وقت الطلب بس.
  if(GuestBrowse.shouldShowGuestBrowse(location.pathname,location.search,!!forceAuth)){ updateCartBar(); window.Guest.open(); return; }
  document.getElementById('authScreen').classList.remove('hidden');
  updateCartBar();
  Auth.switchTab(authRoute(location));
  applyMarketerLanding();
  const drawTeam=()=>{let team=document.getElementById('teamLanding');if(!team){team=document.createElement('div');team.id='teamLanding';document.getElementById('authScreen').prepend(team);}team.innerHTML=Program.joinLanding();};drawTeam();
  if(new URLSearchParams(location.search).has('team'))getDoc(doc(db,'settings','app')).then(d=>{if(!auth.currentUser&&d.exists()){S.settings=FeatureFlags.withPermanent({...S.settings,...d.data()});drawTeam();}}).catch(()=>{});
  tjLanding();
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
}
// صفحة الدعوة: الزائر اللي جاي من لينك دعوة (?shop / ?helper / ?staff) يشوف اسم النشاط قبل ما يسجل. الدعوة بتتحفظ وبتتفعّل بعد الدخول
function tjLanding(){
  const inv=TJ.parseInvite(location.search); if(!inv) return;
  TJ.saveInvite(localStorage,inv);
  getDoc(doc(db,'settings','app')).then(async st=>{
    if(auth.currentUser||!st.exists()||st.data().teamJoinEnabled!==true) return;
    let name='',state='ok';
    try{ const d=await getDoc(doc(db,'teamInvites',inv.code)); if(d.exists()){ name=d.data().name||''; if(d.data().active===false) state='bad'; } }catch(e){}
    let box=document.getElementById('inviteLandingBox'); if(!box){ box=document.createElement('div'); box.id='inviteLandingBox'; document.getElementById('authScreen').prepend(box); }
    box.innerHTML=TJ.landingHTML(inv,name,state);
    if(state==='ok'){ try{ Auth.switchTab('register'); const h=document.getElementById('regCustomerHint'); if(h) h.textContent='بعد ما تعمل الحساب، الدعوة هتتفعّل لوحدها.'; }catch(e){} }
  }).catch(()=>{});
}
// بعد الدخول: الدعوة المحفوظة بتتفعّل (المساعد والكابتن بالمسار الحالي، وموظف المحل بطلب انضمام)
async function tjRedeem(){
  if(!S.user||S._tjDone) return; S._tjDone=true;
  const inv=TJ.parseInvite(location.search)||TJ.loadInvite(localStorage); if(!inv) return;
  try{
    if(inv.kind==='helper'){ if(!/[?&]helper=/.test(location.search)) await helperJoin(inv.code); TJ.clearInvite(localStorage); return; }
    if(inv.kind==='staff'){ try{ if(!pendingStaffCode()) localStorage.setItem('alababk.staffCode',inv.code); }catch(e){} TJ.clearInvite(localStorage); return; }
    // رابط كود المحل على حساب عميل: الطلب بيتبعت لصاحب النشاط على طول عشان يظهر في «فريق المحل» عنده،
    // والكرسي والحجوزات لسه محتاجين حساب مقدم خدمة، فبنقوله يسجل. الكود بيفضل محفوظ ويتكتب لوحده بعد التسجيل.
    if(inv.kind==='shop'&&S.profile&&String(S.profile.role||'').toUpperCase()==='CUSTOMER'){
      const sent=await tjSendJoin(inv.code);
      UI.openModal(`<div class="modal-head"><h3>سجّل كحلاق الأول</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div><p style="font-size:13.5px;line-height:1.9;margin:6px 0 10px">علشان تشتغل في المحل ويبقى ليك كرسي وطابور وحجوزات، لازم تسجّل حسابك كمقدم خدمة نوعه «حلاقة رجالي». بعد ما الإدارة توافق على حسابك، ادخل على «انضمام لمحل» والكود هيكون جاهز.</p>${sent?'<p style="font-size:12.5px;line-height:1.8;margin:0 0 14px;color:var(--teal)">بعتنا طلب انضمام باسمك لصاحب النشاط، وهو هيلاقيه في «فريق المحل».</p>':'<p style="font-size:12.5px;line-height:1.8;margin:0 0 14px;color:var(--ink-soft)">لو الكود مش شغال، اطلب من صاحب النشاط كود جديد.</p>'}<button class="btn btn-primary" onclick="UI.closeModal();profileMoreOpen('partner')">سجّل كمقدم خدمة</button>`);
      return;
    }
    if(S.profile&&String(S.profile.role||'').toUpperCase()==='MERCHANT'){ UI.toast('افتح صفحتي وابعت طلب الانضمام للمحل'); return; }
    if(await tjSendJoin(inv.code)){ TJ.clearInvite(localStorage); UI.toast('اتبعت طلبك لصاحب المحل ✅'); }
    else UI.toast('كود المحل مش شغال');
  }catch(e){}
  tjLoadMine();
}
// بيبعت طلب انضمام لصاحب النشاط (teamJoins) بكود المحل، ويرجّع true لو الطلب اتبعت.
async function tjSendJoin(code){
  try{
    if(!S.user||!S.profile) return false;
    const st=await getDoc(doc(db,'settings','app')); if(!st.exists()||st.data().teamJoinEnabled!==true) return false;
    const c=Shop.normCode(code); if(!Shop.isCode(c)) return false;
    const r=await getDocs(query(collection(db,'shops'),where('code','==',c)));
    const sh=r.docs.map(d=>d.data()).find(x=>x.status==='ACTIVE'); if(!sh) return false;
    if(S.profile.merchantId===sh.merchantId) return false;
    const nm=((S.profile.firstName||'')+' '+(S.profile.lastName||'')).trim()||'موظف';
    await setDoc(doc(db,'teamJoins',sh.merchantId+'_'+S.user.uid),{ownerId:sh.merchantId,uid:S.user.uid,name:nm.slice(0,80),code:c,status:'PENDING',createdAt:serverTimestamp()});
    // تنبيه لصاحب النشاط (من غير ما يوقف الطلب لو الإشعار فشل)
    pushNotification('MERCHANT',sh.merchantId,'طلب انضمام موظف',nm+' عايز ينضم لفريقك').catch(()=>{});
    return true;
  }catch(e){ return false; }
}
async function tjLoadMine(){ if(!S.user) return; try{ const r=await getDocs(query(collection(db,'teamJoins'),where('uid','==',S.user.uid))); S.myTJ=r.docs.map(d=>({...d.data(),id:d.id})); render(); }catch(e){} }
function openAppShell(user){
  S.role = (S.profile.role||'CUSTOMER').toLowerCase();
  S.realRole = S.role; S.shopping = false;
  // الحساب ممكن يكون ليه صفتين: تاجر أو مندوب (أو مقدم خدمة) وكمان مسوّق.
  // الصفة الأساسية بتفضل في users.role، والمسوّق علامة زيادة، ولوحة المسوّق بتتفتح من «حسابك التاني».
  S.hasMarketer = MarketerRole.isMarketerAccount(S.profile);
  if(S.hasMarketer && S.realRole!=='marketer' && /^\/marketer(\/|$)/.test(location.pathname)){ S.role='marketer'; S.shopping=false; }
  else if(RoleMode.canShop(S.realRole) && !RoleMode.startsInPanel(S.realRole,location.pathname)){ S.role='customer'; S.shopping=true; }
  preloadPanelModules();
  loadCart();
  loadWishlist();
  document.getElementById('authScreen').classList.add('hidden');
  document.getElementById('loadingScreen').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  // /jobs بتفتح للكل زي بعض: مفيش تحويل على اللوحة، وبنرجّع اللي جاي من لينك وظيفة على نفس الوظيفة بعد الدخول.
  const backTo=takeAfterLogin();
  const backSearch=backTo?(backTo.includes('?')?'?'+backTo.split('?').slice(1).join('?'):''):'';
  const backTab=backTo?routeFromLocation({pathname:backTo.split('?')[0],search:backSearch,hash:''},S.role):null;
  const jobsTab=publicJobsPath(location)?(S.role==='customer'?'jobs':(S.role==='admin'?'a_jobs':'')):'';
  // /designers: لينك قسم المصممين اللي يتشارك — بيفتح القسم على طول للعميل المسجل
  const designersTab=/^\/designers\/?$/.test(String(location.pathname||''))?(S.role==='customer'?'designers':''):'';
  const basmaTab=/^\/basma\/?$/.test(String(location.pathname||''))?(S.role==='customer'?'basma':''):'';
  const wantedSearch=backTab?backSearch:location.search;
  S.tab = guardAcademyTab(backTab || jobsTab || designersTab || basmaTab || routeFromLocation(location,S.role) || defaultTabForRole());
  try{const current=routeURL(S.tab,S.role,wantedSearch)||location.pathname+location.search;seedHistory(routeURL(defaultTabForRole(),S.role,wantedSearch),current);history.replaceState({...history.state,tab:S.tab},'',current);}catch(e){}
  // جاي من لينك وظيفة (?job=...): بنفتح تبويب الشغل ونركّز على نفس الوظيفة — سواء كان داخل ولا لسه داخل.
  try{
    const jid=new URLSearchParams(wantedSearch||'').get('job');
    if(jid){
      const jt=(S.role==='admin'?'a_jobs':(S.role==='customer'?'jobs':''));
      if(jt) S.tab=jt;
      if(S.tab==='jobs'||S.tab==='a_jobs') ensureJobs().then(()=>{ if(Jobs) Jobs.st.focusId=jid; });
    }
  }catch(e){}
  // جاي من صفحة الوظايف العامة بزرار «ضيف وظيفة» (?newjob=1): نفتح تبويب الشغل والفورم على طول بعد الدخول.
  try{
    if(new URLSearchParams(wantedSearch||'').get('newjob')){
      const jt=(S.role==='admin'?'a_jobs':(S.role==='customer'?'jobs':''));
      if(jt) S.tab=jt;
      // الفورم بيتفتح بعد ما الشل يجهز: بنحاول كام مرة لحد ما يظهر (محاولة واحدة بدري كانت بتضيع).
      if(jt){
        let tries=0;
        const openIt=()=>{
          if(document.getElementById('jbTitle')) return;
          try{ if(!Jobs){ ensureJobs().then(()=>{ try{ if(jt==='a_jobs') Jobs.adminForm(); else Jobs.openForm(); }catch(e){} }); } else if(jt==='a_jobs') Jobs.adminForm(); else Jobs.openForm(); }catch(e){}
          if(++tries<6 && !document.getElementById('jbTitle')) setTimeout(openIt, 700);
        };
        setTimeout(openIt, 900);
      }
      try{ history.replaceState({...history.state,tab:S.tab},'',location.pathname); }catch(e){}
    }
  }catch(e){}
  window.Program?.subscribe();
  subscribeShared();
  if(S.role==='customer'){ subscribeCustomer(); subscribeRoleBadge(); loadDoorman(); }
  if(S.role==='merchant') subscribeMerchant();
  if(S.role==='marketer') subscribeMarketer();
  if(S.role==='delivery') subscribeDeliveryAgent();
  if(S.role==='admin') subscribeAdmin();
  renderShell();
  // موظف الطلبات: لو الحساب متسجل كموظف لمحل، بيفتح شاشة الطلبات بس
  // موظف الطلبات: لو الحساب متسجل كموظف لمحل، بيفتح شاشة الطلبات بس — موقوف مؤقتًا (شوف OS_STAFF_PAUSED)
  if(!OS_STAFF_PAUSED) try{ getDoc(doc(db,'orderStaff',user.uid)).then(x=>{
        if(!x.exists()||x.data().active!==true) return;
        S.staffOrder={...x.data(),id:x.id}; S.role='orderstaff'; S.realRole='orderstaff'; S.shopping=false;
        S.tab='os_orders'; subscribeStaffOrders(); renderShell();
      }).catch(()=>{}); }catch(e){}
  // لينك كود موظف طلبات (?orders=CODE) — موقوف مؤقتًا (شوف OS_STAFF_PAUSED)
  try{ const _osCode=new URLSearchParams(location.search).get('orders'); if(_osCode&&!OS_STAFF_PAUSED){ setTimeout(()=>{ import('/order-staff.js?v=os-3').then(m=>{ const oc=m.normCode(_osCode); if(m.validCode(oc)) osJoinOpen(oc); }).catch(()=>{}); },800); } }catch(e){}
  // لينك امتحان (?exam=CODE): الطالب بيفتحه على طول بعد الدخول
  try{ const ec=String(new URLSearchParams(location.search).get('exam')||'').trim().toUpperCase(); if(/^[A-Z0-9]{4,10}$/.test(ec)) exLoadStudent(ec).then(()=>go('exam')).catch(()=>{}); }catch(e){}
  // لينك مساعد (?helper=CODE): بيدخل كمساعد لصاحب الكود
  try{ const hc=String(new URLSearchParams(location.search).get('helper')||'').trim().toUpperCase(); if(/^[A-Z0-9]{6}$/.test(hc)) helperJoin(hc).catch(()=>{}); }catch(e){}
  tjRedeem().then(()=>tjLoadMine()).catch(()=>{});
}
// بدء سريع: لو عندنا نسخة حساب في كاش Firestore (وعدّى عليها أقل من 7 أيام، ومش أدمن)، نفتح بيها فورًا ونتأكد من السيرفر في الخلفية.
async function verifyFastBoot(user,epoch,cached){
  try{
    const fresh=await getDoc(doc(db,'users',user.uid));
    if(epoch!==authEpoch||auth.currentUser?.uid!==user.uid) return;
    if(fresh.exists()&&FastBoot.profileOk(fresh.data(),isBanned)&&FastBoot.sameAccess(cached,fresh.data())){
      S.profile={...S.profile,...fresh.data()}; FastBoot.stamp(localStorage,user.uid,fresh.data().role,Date.now()); render(); return;
    }
  }catch(e){ if(!FastBoot.isAccessError(e)) return; }
  // الدور أو الربط أو الحظر اتغير (أو الحساب اتقفل): نفتح من الأول من السيرفر، ومن غير النسخة المحفوظة.
  FastBoot.clear(localStorage);
  Auth.noFast=true;
  try{ await bootAuthUser(user); }catch(e){ showAccountLoadFailure(e); }
  finally{ Auth.noFast=false; }
}
async function bootAuthUser(user) {
  const googleSignupCode=Auth.googleReferralCode||new URLSearchParams(location.search).get('marketer')||'';
  S.showAllStores=false;
  const epoch = ++authEpoch;
  clearSubs();
  if(!user){ resetSession(); showSignedOut(); return; }
  S.user = user;
  // البريد مش مؤكد؟ بندخل التطبيق عادي وبانعرض شريط «أكّد بريدك» جوه الشل، بدل ما نوقف الدخول على شاشة التأكيد.
  // سياسة التأكيد (EMAIL_VERIFICATION_START) لسه مقفولة، فالشريط بيتبع حالة الحساب نفسه:
  // أي حساب إيميل لسه مأكدش بريده بيشوف شريط «أكّد بريدك» — تنبيه مش منع دخول.
  S.emailUnverified = !user.emailVerified && !INTERNAL_EMAIL.test(user.email || '');
  document.getElementById('verifyScreen').classList.add('hidden');
  let bootStage='profile-read';
  try{
  if(!Auth.noFast && FastBoot.eligible(localStorage,user.uid,Date.now())){
    let cs=null; try{ cs=await getDocFromCache(doc(db,'users',user.uid)); }catch(e){}
    if(cs&&cs.exists()&&FastBoot.profileOk(cs.data(),isBanned)){
      if(epoch!==authEpoch || auth.currentUser?.uid!==user.uid) return;
      S.profile=cs.data();
      bootStage='app-open-fast';
      openAppShell(user);
      document.getElementById('accountRecovery').classList.add('hidden');
      verifyFastBoot(user,epoch,cs.data());
      return;
    }
  }
  const psnap = await getDoc(doc(db,'users',user.uid));
  if(!psnap.exists()){
    if(!user.providerData?.some(provider=>provider.providerId==='google.com')) throw new Error('profile-needs-admin-repair');
    if(epoch!==authEpoch || auth.currentUser?.uid!==user.uid) return;
    let gInv=null;
    // كود التسجيل اللي المستخدم كتبه قبل جوجل (أو اللي جه من لينك ?code=) — بيتثبت على الحساب الجديد كمصدر بس.
    if(window.InviteGate){
      try{ await window.InviteGate.fresh(); }catch(e){}
      if(googleSignupCode) gInv = await window.InviteGate.lookupAny(googleSignupCode);
    }
    const gSignup = SignupCodes.resolve(S.settings, Auth.googleSignupCaptured ? Auth.googleSignupCode : SignupCodes.remembered(localStorage));
    const consented = await TermsConsent.askGoogleConsent();
    if(!consented){ await signOut(auth); resetSession(); showSignedOut(true); return; }
    if(epoch!==authEpoch || auth.currentUser?.uid!==user.uid) return;
    // Create only when absent; preserve an existing UID, role and balances on Google login.
    bootStage='profile-create';
    // حساب جديد بجوجل: الرقم مطلوب بعد الدخول (خطوة إلزامية، ومش بنطلعه برّه الموقع).
    S._phoneGateNew = true;
    const newCode = await newReferralCode(user.uid);
    const writeProfile = code => runTransaction(db, async tx=>{
      const ref = doc(db,'users',user.uid); const existing = await tx.get(ref);
      if(!existing.exists()) tx.set(ref, googleProfile(user, userDefaults(user.uid,{},code), nowMs()));
    });
    try{ await writeProfile(newCode); }
    catch(e){
      // القواعد لسه على النسخة القديمة؟ الدخول بيكمل بالكود الطويل بدل مايفشل.
      if(newCode.startsWith('MK-')) throw e;
      await writeProfile('');
    }
    await saveTermsConsent(user.uid, 'google');
    if(SignupCodes.recordable(gSignup)){
      try{
        await updateDoc(doc(db,'users',user.uid),{signupCode:gSignup.code, signupSource:gSignup.label||'', signupCodeAt:nowMs()});
        SignupCodes.forget(localStorage);
      }catch(e){ console.error('signup code save failed', e); }
    }
    try{ sessionStorage.setItem('inviteStepPending','1'); }catch(e){}
    if(gInv && gInv.kind==='friend'){ try{ await window.InviteGate.redeem(user.uid, gInv, user.displayName||''); }catch(e){ console.error('invite redeem failed', e); } }
    try{ const gc=String(googleSignupCode).toUpperCase(); if(!(gInv&&gInv.kind==='friend') && /^[A-Z0-9-]{4,64}$/.test(gc) && !gc.startsWith('WL-')) localStorage.setItem('bk_signup_code',gc); }catch(e){}
    await window.Program?.recordSignup(String(googleSignupCode).toUpperCase().startsWith('WL-')?'':googleSignupCode);
  }
  bootStage='profile-read-back';
  const finalSnap = psnap.exists() ? psnap : await getDoc(doc(db,'users',user.uid));
  if(epoch!==authEpoch || auth.currentUser?.uid!==user.uid) return;
  bootStage='profile-prepare';
  if(!finalSnap.exists()) throw new Error('profile-missing-after-create');
  S.profile = finalSnap.data();
  if(isBanned(S.profile)){
    // بنحتفظ بالاسم والإيميل قبل تسجيل الخروج عشان رسالة الدعم تتجهز لوحدها (من غير uid ولا أي بيانات حساسة)
    const bannedWho = { name:((S.profile.firstName||'')+' '+(S.profile.lastName||'')).trim(), email:String(S.profile.email||user.email||'') };
    await signOut(auth); resetSession(); showSignedOut(true);
    window.__bannedWho = bannedWho;
    let bsHref = '';
    try{ const st = await getDoc(doc(db,'settings','app')); bsHref = st.exists() ? bannedSupportHref(st.data().supportWhatsapp, bannedWho) : ''; }catch(e){ bsHref = ''; }
    if(!bsHref) bsHref = bannedSupportHref(S.settings.supportWhatsapp, bannedWho);
    window.__bannedHref = bsHref;
    UI.openModal(`<div class="modal-head"><h3>الحساب محظور</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div><p style="line-height:1.9">${esc(BANNED_MESSAGE)}</p>${bsHref?`<button class="btn btn-primary" style="width:100%;margin-top:12px;background:var(--whatsapp)" onclick="openBannedSupport()"><i class="fa-brands fa-whatsapp"></i> كلّم الدعم الفني</button>`:''}`);
    return;
  }
  const missing = userDefaults(user.uid, S.profile);
  if(!S.profile.referralCode) missing.referralCode = await newReferralCode(user.uid);
  if(Object.keys(missing).length){
    try{ await updateDoc(doc(db,'users',user.uid), missing); Object.assign(S.profile, missing); }
    catch(e){ console.warn('User defaults need admin repair', e.code); }
  }
  RefCodes.ensureMine({doc,getDoc,setDoc},db,user.uid,S.profile).catch(e=>console.warn('referral code mirror',e&&e.code));
  if(epoch!==authEpoch || auth.currentUser?.uid!==user.uid) return;
  if(S.profile.waitlisted===true){
    // قائمة الانتظار اتشالت (١٦ ديسمبر ٢٠٢٦): التسجيل مفتوح وكل حساب بيتفعّل على طول.
    // أي حساب قديم لسه عليه العلامة بيدخل عادي، وبنحاول نشيل العلامة بهدوء (القواعد بتسمح بعد ٦٠ دقيقة).
    try{ await updateDoc(doc(db,'users',user.uid),{waitlisted:false}); S.profile.waitlisted=false; }catch(e){}
  }
  bootStage='app-open';
  openAppShell(user);
  FastBoot.stamp(localStorage,user.uid,S.profile.role,Date.now());
  document.getElementById('accountRecovery').classList.add('hidden');
  if(S._phoneGateNew){ S._phoneGateNew=false; setTimeout(()=>{ try{ PhoneGateUI.open({mandatory:true}); }catch(e){} },500); }
  }catch(e){
    if(epoch!==authEpoch || auth.currentUser?.uid!==user.uid) return;
    e.bootStage=bootStage; throw e;
  }
}
// Separate self-update preserves the exact create-user schema in deployed Firestore rules.
// This is a UI acceptance record, not an immutable legal audit trail.
async function saveTermsConsent(uid, method){
  try{
    await updateDoc(doc(db,'users',uid), {termsConsent:{version:TermsConsent.TERMS_VERSION,acceptedAt:serverTimestamp(),method}});
  }catch(e){
    console.warn('Terms consent record not saved',e.code);
    UI.toast('وافقت على الشروط، لكن تعذّر حفظ سجل الموافقة. تواصل مع الدعم لو المشكلة استمرت.');
  }
}
function showAccountLoadFailure(e){
  clearSubs();
  const problem=accountLoadError(e);
  console.error('Account boot failed', {stage:problem.stage,code:problem.code});
  document.getElementById('loadingScreen').classList.add('hidden');
  document.getElementById('appShell').classList.add('hidden');
  document.getElementById('supportBtn').classList.add('hidden');
  document.getElementById('authScreen').classList.remove('hidden');
  updateCartBar();
  document.getElementById('accountRecovery').classList.remove('hidden');
  Auth.showError(problem.message);
}
onAuthStateChanged(auth, async user=>{
  if(Auth.registering || Auth.googleBusy) return;
  try{ await bootWithRetry(()=>bootAuthUser(user),{stillCurrent:()=>auth.currentUser?.uid===user?.uid}); if(user) queueAutoTake(); }
  catch(e){ showAccountLoadFailure(e);
  }
});
TelegramNotify.setTokenProvider(()=>auth.currentUser?auth.currentUser.getIdToken():null);

installProgram({state:()=>S,db,auth,api:{doc,collection,query,where,onSnapshot,getDoc,getDocs,setDoc,runTransaction,serverTimestamp},ui:UI,esc,superAdmin:isSuperAdmin,logAudit,render,totals:mkMyTotals,referralReport,referralReportHTML,refCodes:RefCodes});

function userDefaults(id, profile={}, code=''){
  const patch = {};
  if(!profile.referralCode) patch.referralCode = code || ('MK-' + id.toUpperCase());
  if(profile.loyaltyPoints===undefined) patch.loyaltyPoints = 0;
  return patch;
}
// كود الإحالة الجديد: ٦ حروف/أرقام زي كود الدعوة، ومتأكد إنه مش مستخدم قبل كده.
// لو الشبكة أو الصلاحيات منعت البحث، بنرجع للكود الطويل القديم عشان التسجيل مايفشلش.
async function newReferralCode(id){
  try{ const code = await RefCodes.pick({doc,getDoc},db); if(code) return code; }catch(e){ console.warn('referral code pick failed', e && e.code); }
  return 'MK-' + String(id).toUpperCase();
}
function clearSubs(){ S.unsubs.forEach(u=>{try{u()}catch(e){}}); S.unsubs=[]; S.acCapSub=null; S.acParSub=null; }


/* ===== تحميل المنتجات على الطلب (بدل تحميل الكل لكل مستخدم) ===== */
const PROD_TTL = 10*60*1000, HOME_LIMIT = 60, STORE_LIMIT = 120;
/* ===== كاش المتصفح: أقل قراءات من Firestore =====
   كل حاجة عامة (أقسام، أسئلة، متاجر، منتجات، خدمات حلاقين) بتتخزن في المتصفح لمدة قصيرة.
   طول ما النسخة طازة مفيش مستمع ومفيش قراءة خالص، وأول ما المدة تخلص بنجيب نسخة جديدة في الخلفية. */
const RD = {
  key:k=>'rd1_'+k,
  entry(k){ try{ const raw=localStorage.getItem(RD.key(k)); if(!raw) return null; const o=JSON.parse(raw); return o&&typeof o.at==='number'?o:null; }catch(e){ return null; } },
  get(k,ttl){ const e=RD.entry(k); return e&&Date.now()-e.at<=ttl?e.v:null; },
  set(k,v){ try{ localStorage.setItem(RD.key(k),JSON.stringify({at:Date.now(),v})); }catch(e){} },
  // طلب واحد بس شغال لنفس المفتاح في نفس اللحظة (منع التزاحم: عشرة يفتحوا الصفحة مع بعض = قراءة واحدة)
  inflight:new Map(),
  once(k,fn){ const cur=RD.inflight.get(k); if(cur) return cur; const p=Promise.resolve().then(fn).finally(()=>RD.inflight.delete(k)); RD.inflight.set(k,p); return p; }
};
const RD_TTL = {cats:6*60*60*1000, faq:6*60*60*1000, merchants:10*60*1000, products:10*60*1000, chairSvc:5*60*1000, gbCount:10*60*1000};
// بنبني من النسخة الطازة فورًا، وبنأجل التحديث لبعد ما المدة تخلص (مش بنقرا كل مرة)
function rdLater(key,ttl,attach){
  const e=RD.entry(key); if(!e){ attach(); return; }
  const left=Math.max(30000, ttl-(Date.now()-e.at));
  setTimeout(()=>{ if(auth.currentUser && S.user) attach(); }, left);
}
function mergeProducts(list){
  const map = new Map((S.products||[]).map(p=>[p.id,p]));
  list.forEach(p=>{ if(p && p.id) map.set(p.id,p); });
  S.products = [...map.values()];
}
window.loadProductsFor = async (kind, id)=>{
  if(S.role==='admin') return;
  const requestEpoch = authEpoch;
  const key = kind+':'+(id||''); const now = Date.now();
  if(S._pTs && S._pTs[key] && now - S._pTs[key] < PROD_TTL) return;
  (S._pTs = S._pTs||{})[key] = now;
  // الرئيسية: لو عندنا نسخة في المتصفح لسه طازة، مفيش قراءة خالص
  if(kind==='home'){
    const cached=RD.get('products',RD_TTL.products);
    if(cached&&cached.length){ const before=(S.products||[]).length; mergeProducts(cached); if((S.products||[]).length!==before) render(); return; }
  }
  if(S._pBusy&&S._pBusy[key]) return; (S._pBusy=S._pBusy||{})[key]=true;
  try{
    let q;
    if(kind==='merchant'){if(!MerchantPlans.canOrder(getMerchant(id),S.settings.subsEnforced)) return; q = query(collection(db,'products'), where('merchantId','==',id), where('isActive','==',true),orderBy(documentId()), limit(STORE_LIMIT));}
    else if(kind==='category'){
      const snapshots = await Promise.all(categoryIdsFor(id).map(cid=>getDocs(query(collection(db,'products'), where('categoryId','==',cid), where('isActive','==',true), limit(STORE_LIMIT)))));
      if(requestEpoch!==authEpoch || !S.user) return;
      mergeProducts(snapshots.flatMap(s=>s.docs.map(d=>d.data()))); render(); return;
    }
    else q = query(collection(db,'products'), where('isActive','==',true), limit(HOME_LIMIT));
    const snap = await getDocs(q);
    if(requestEpoch!==authEpoch || !S.user) return;
    const list=snap.docs.map(d=>d.data());
    mergeProducts(list);
    if(kind==='home') RD.set('products', list);
    if(kind==='merchant'){S.storePages=S.storePages||{};S.storePages[id]={last:snap.docs.at(-1),more:snap.docs.length===STORE_LIMIT,busy:false};}
    render();
  }catch(e){ delete S._pTs[key]; console.warn('products load', e); }
  finally{ if(S._pBusy) S._pBusy[key]=false; }
};
// منتجات محتاجها (سلة/مفضلة/طلبات متكررة) مش محمّلة: نجيبها بالـ id مرة واحدة
function needProducts(){
  if(S.role==='admin' || !S.user) return;
  const ids = new Set([...(S.cart||[]).map(c=>c.productId), ...(S.wishlist||[])]);
  (S.myRecurringOrders||[]).forEach(r=>r.productId && ids.add(r.productId));
  const have = new Set((S.products||[]).map(p=>p.id)); S._pFetch = S._pFetch||new Set();
  const miss = [...ids].filter(i=>i && !have.has(i) && !S._pFetch.has(i)).slice(0,30);
  if(!miss.length) return;
  miss.forEach(i=>S._pFetch.add(i));
  const requestEpoch = authEpoch;
  Promise.all(miss.map(i=>getDoc(doc(db,'products',i)).then(d=>d.exists()?d.data():null).catch(()=>null))).then(arr=>{
    if(requestEpoch!==authEpoch || !S.user) return;
    const got = arr.filter(Boolean); if(got.length){ mergeProducts(got); render(); }
  });
}

function subscribeShared(){
  S.unsubs.push(onSnapshot(doc(db,'settings','app'), d=>{
    const programWasEnabled=window.Program?.enabled();
    S.settings = FeatureFlags.withPermanent({...S.settings, ...(d.exists()?d.data():{})});
    if(window.Program?.enabled()!==programWasEnabled) window.Program.subscribe();
    syncFavoritesFromAccount();
    if(S._rawMerchants){ recomputeMerchants(); openRequestedStore(); }
    render();
  }));
  const catsAttach=()=>S.unsubs.push(onSnapshot(collection(db,'categories'), snap=>{
    S.categories = snap.docs.map(d=>d.data()).sort((a,b)=>(a.displayOrder||0)-(b.displayOrder||0));
    RD.set('cats', S.categories);
    render();
  }));
  const catsCached=RD.get('cats',RD_TTL.cats);
  if(catsCached&&catsCached.length){ S.categories=catsCached; rdLater('cats',RD_TTL.cats,catsAttach); } else catsAttach();
  // v294: لو المستمع رجّع كاش فاضي (شاشة «اختار القسم» بتطلع فاضية)، بنجيب الأقسام من السيرفر مرة واحدة.
  setTimeout(async()=>{
    if((S.categories||[]).length) return;
    try{
      const snap=await getDocsFromServer(collection(db,'categories'));
      if(snap.size){ S.categories=snap.docs.map(d=>d.data()).sort((a,b)=>(a.displayOrder||0)-(b.displayOrder||0)); RD.set('cats',S.categories); render(); }
    }catch(e){}
  }, 4000);
  // أسئلة مساعد الدعم اللي الأدمن بيضيفها (قراءة عامة، وبتفشل بهدوء لو القواعد لسه مش منشورة)
  const faqAttach=()=>S.unsubs.push(onSnapshot(collection(db,'supportFaq'), snap=>{ S.supportFaqRemote=snap.docs.map(d=>({...d.data(),_id:d.id})); RD.set('faq',S.supportFaqRemote); }, ()=>{ S.supportFaqRemote=[]; }));
  const faqCached=RD.get('faq',RD_TTL.faq);
  if(faqCached&&faqCached.length){ S.supportFaqRemote=faqCached; rdLater('faq',RD_TTL.faq,faqAttach); } else faqAttach();
  const mAttach=()=>S.unsubs.push(onSnapshot(query(collection(db,'merchants'), where('status','==','ACTIVE')), snap=>{
    S._rawMerchants = snap.docs.map(d=>d.data());
    RD.set('merchants', S._rawMerchants);
    recomputeMerchants();
    openRequestedStore();
    render();
  }));
  const mCached=RD.get('merchants',RD_TTL.merchants);
  if(mCached&&mCached.length){ S._rawMerchants=mCached; recomputeMerchants(); openRequestedStore(); rdLater('merchants',RD_TTL.merchants,mAttach); } else mAttach();
  if(S.role==='admin'){
    S.unsubs.push(onSnapshot(collection(db,'products'), snap=>{
      S.products = snap.docs.map(d=>d.data());
      render();
    }));
  } else {
    // العميل مابيحمّلش المنتجات في الفتحة: بتتحمّل لما يبحث أو يفتح الأقسام، ومعاها كاش في المتصفح
    S._pTs = {}; S._pFetch = new Set(); S.products = [];
  }
  // التجميعات المفتوحة: العدد بس (قراءة واحدة) في الرئيسية، والتفاصيل لما يفتح تبويبها
  if(S.role==='customer') loadOpenGroupBuysCount();
}
// عدد التجميعات المفتوحة بـ getCountFromServer: قراءة واحدة لكل ألف مستند، وبتتخزن ١٠ دقايق في المتصفح
async function loadOpenGroupBuysCount(){
  const cached=RD.get('gbCount',RD_TTL.gbCount);
  if(cached!=null){ S.gbCount=cached; return; }
  try{
    const s=await RD.once('gbCount',()=>getCountFromServer(query(collection(db,'groupBuys'), where('status','==','OPEN'))));
    const n=s.data().count; S.gbCount=n; RD.set('gbCount',n); render();
  }catch(e){}
}
// التجميعات المفتوحة بتتحمّل لما تبويبها يفتح بس
function subscribeOpenGroupBuys(){
  if(!S.user||S._gbSub) return; S._gbSub=true;
  S.unsubs.push(onSnapshot(query(collection(db,'groupBuys'), where('status','==','OPEN'), limit(80)), snap=>{
    S.openGroupBuys = snap.docs.map(d=>({...d.data(), _id:d.id}));
    render();
  },()=>{}));
}


/* ===== البواب: حساب عميل عليه doormanId، والسكان بيتربطوا بكوده ===== */
const doormanOn=()=>Doorman.enabled(S.settings);
async function doormanBind(uid,rawCode,loc){
  const id=Doorman.idOf(rawCode); if(!id) return false;
  const dm=await getDoc(doc(db,'doormen',id));
  if(!dm.exists()||dm.data().status!=='ACTIVE'||dm.data().ownerId===uid) return false;
  const me=await getDoc(doc(db,'users',uid)); if(!me.exists()||me.data().boundDoormanId) return false;
  const b=writeBatch(db);
  b.update(doc(db,'users',uid),{boundDoormanId:id});
  b.set(doc(db,'doormanResidents',uid),Doorman.residentDoc(me.data(),uid,id,loc,nowMs()));
  await b.commit(); return true;
}
function loadDoorman(){
  S.doorman=null;S.doormanBound=null;S.doormanResidents=[];
  const p=S.profile||{};
  if(p.doormanId){
    getDoc(doc(db,'doormen',p.doormanId)).then(d=>{S.doorman=d.exists()?d.data():null;render();}).catch(()=>{});
    S.unsubs.push(onSnapshot(query(collection(db,'doormanResidents'),where('doormanId','==',p.doormanId)),snap=>{S.doormanResidents=Doorman.sortResidents(snap.docs.map(d=>d.data()));render();},()=>{}));
  }
  if(p.boundDoormanId){
    getDoc(doc(db,'doormen',p.boundDoormanId)).then(d=>{S.doormanBound=d.exists()?d.data():null;render();}).catch(()=>{});
    getDoc(doc(db,'doormanResidents',S.user.uid)).then(d=>{S.myResidency=d.exists()?d.data():null;render();}).catch(()=>{});
  }
}
function doormanCard(){
  if(!doormanOn()||S.role!=='customer'||!S.profile) return '';
  const p=S.profile, dm=S.doorman;
  if(p.doormanId&&dm){
    const link=Doorman.linkFor(dm.id);
    const rows=(S.doormanResidents||[]).map(r=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee)"><div><b style="font-size:13px">${esc(r.name)}</b><div style="font-size:12px;color:var(--ink-soft)" dir="ltr">${esc(r.phone)}</div></div><div style="font-size:12px;text-align:end">${[r.building&&'عمارة '+esc(r.building),r.floor&&'دور '+esc(r.floor),r.apt&&'شقة '+esc(r.apt)].filter(Boolean).join(' · ')||'—'}</div></div>`).join('');
    return `<div class="card" style="margin-bottom:16px"><h3><i class="fa-solid fa-building-user"></i> حساب البواب</h3><p style="font-size:13px;line-height:1.8;margin:8px 0">شارك الكود أو الرابط مع السكان. كل ساكن بيسجل بيه بيتربط بيك.</p><div class="admin-code" dir="ltr" style="margin-bottom:8px">${esc(dm.code)}</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="copyText('${esc(link)}')"><i class="fa-regular fa-copy"></i> نسخ الرابط</button><a class="btn btn-ghost btn-sm" style="width:auto" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('سجّل في على بابك واتربط بيّا: '+link)}"><i class="fa-brands fa-whatsapp"></i> مشاركة واتساب</a></div><h4 style="margin:14px 0 4px">السكان (${(S.doormanResidents||[]).length})</h4>${rows||'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">لسه مفيش سكان اتربطوا.</p>'}</div>`;
  }
  if(p.boundDoormanId){
    const b=S.doormanBound,l=S.myResidency||{};
    return `<div class="card" style="margin-bottom:16px"><h3><i class="fa-solid fa-building-user"></i> البواب بتاعك</h3>${b?`<p style="margin:8px 0;font-size:13.5px"><b>${esc(b.name)}</b> <span dir="ltr" style="color:var(--ink-soft)">${esc(b.phone)}</span></p>`:''}<div style="display:flex;gap:6px;margin:8px 0"><input id="dmBuilding" style="flex:1;min-width:0;width:auto" placeholder="العمارة" value="${esc(l.building||'')}"><input id="dmFloor" style="flex:1;min-width:0;width:auto" placeholder="الدور" value="${esc(l.floor||'')}"><input id="dmApt" style="flex:1;min-width:0;width:auto" placeholder="الشقة" value="${esc(l.apt||'')}"></div><button class="btn btn-primary btn-sm" style="width:auto" onclick="saveDoormanLoc()">حفظ العنوان</button><p style="font-size:11.5px;color:var(--ink-soft);margin:8px 0 0">البواب بس هو اللي بيشوف عنوانك. مفيش ساكن بيشوف ساكن تاني.</p></div>`;
  }
  return `<details class="card" style="margin-bottom:16px" ${S._dmOpen?'open':''} ontoggle="S._dmOpen=this.open"><summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-weight:700"><span><i class="fa-solid fa-building-user"></i> ربط ببواب</span><i class="fa-solid fa-chevron-down" aria-hidden="true" style="font-size:12px;color:var(--ink-soft)"></i></summary><p style="font-size:13px;margin:8px 0">لو البواب عندك على على بابك، اكتب كوده.</p><div style="display:flex;gap:6px;margin:8px 0"><input id="dmCode" style="flex:1;min-width:0" dir="ltr" placeholder="BW-XXXXXX" style="text-transform:uppercase"></div><div style="display:flex;gap:6px;margin:8px 0"><input id="dmBuilding" style="flex:1;min-width:0;width:auto" placeholder="العمارة"><input id="dmFloor" style="flex:1;min-width:0;width:auto" placeholder="الدور"><input id="dmApt" style="flex:1;min-width:0;width:auto" placeholder="الشقة"></div><button class="btn btn-primary btn-sm" style="width:auto" onclick="bindMyDoorman()">ربط</button></details>`;
}
window.bindMyDoorman=async()=>{
  const code=(document.getElementById('dmCode')?.value||'').trim().toUpperCase();
  if(!Doorman.isCode(code)){UI.toast('الكود مش صحيح');return;}
  const loc={building:document.getElementById('dmBuilding')?.value,floor:document.getElementById('dmFloor')?.value,apt:document.getElementById('dmApt')?.value};
  try{ if(await doormanBind(S.user.uid,code,loc)){ S.profile={...S.profile,boundDoormanId:Doorman.idOf(code)}; loadDoorman(); UI.toast('تم الربط ✅'); } else UI.toast('الكود مش شغال أو حسابك مربوط قبل كده'); }
  catch(e){ UI.toast('تعذّر الربط، حاول تاني.'); }
};
window.saveDoormanLoc=async()=>{
  const loc=Doorman.cleanLoc({building:document.getElementById('dmBuilding')?.value,floor:document.getElementById('dmFloor')?.value,apt:document.getElementById('dmApt')?.value});
  try{ await updateDoc(doc(db,'doormanResidents',S.user.uid),loc); S.myResidency={...(S.myResidency||{}),...loc}; UI.toast('تم الحفظ ✅'); }catch(e){ UI.toast('تعذّر الحفظ، حاول تاني.'); }
};
window.assignDoorman=async uid=>{
  if(!isSuperAdmin()) return;
  const m=await getDoc(doc(db,'users',uid)); if(!m.exists()||m.data().role!=='CUSTOMER'||m.data().doormanId){UI.toast('مينفعش تعيينه بواب');return;}
  if(!await uiConfirm('تعيين هذا العميل بواب؟ هيتعمله كود ورابط لربط السكان.')) return;
  const id=Doorman.newId();
  const b=writeBatch(db);
  b.set(doc(db,'doormen',id),Doorman.recordFor(m.data(),uid,id,nowMs()));
  b.update(doc(db,'users',uid),{doormanId:id});
  b.set(doc(db,'referralCodes',Doorman.codeOf(id)),{uid});
  try{ await b.commit(); await logAudit('تعيين بواب',uid); UI.toast('تم التعيين ✅ الكود: '+Doorman.codeOf(id)); }catch(e){ UI.toast('تعذّر التعيين'); }
};
window.removeDoorman=async uid=>{
  if(!isSuperAdmin()) return;
  const m=await getDoc(doc(db,'users',uid)); const id=m.exists()&&m.data().doormanId; if(!id) return;
  if(!await uiConfirm('إلغاء صفة البواب؟ السكان المربوطين بيفضلوا في سجلاتهم لكن الكود بيقف.')) return;
  const b=writeBatch(db);
  b.update(doc(db,'doormen',id),{status:'DISABLED'});
  b.update(doc(db,'users',uid),{doormanId:deleteField()});
  b.delete(doc(db,'referralCodes',Doorman.codeOf(id)));
  try{ await b.commit(); await logAudit('إلغاء بواب',uid); UI.toast('تم إلغاء البواب'); }catch(e){ UI.toast('تعذّر الإلغاء'); }
};
window.toggleDoormen=async on=>{
  if(!isSuperAdmin()) return;
  try{ await setDoc(doc(db,'settings','app'),{doormenEnabled:!!on},{merge:true}); S.settings={...S.settings,doormenEnabled:!!on}; await logAudit('تبديل ميزة البواب',String(!!on)); render(); UI.toast(on?'ميزة البواب اتفعلت':'ميزة البواب اتقفلت'); }catch(e){ UI.toast('تعذّر الحفظ'); }
};
function doormenAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=doormanOn();
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>ميزة البواب</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: زرار التعيين وكارت البواب ظاهرين.':'مقفولة: مفيش حاجة ظاهرة للمستخدمين.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleDoormen(${!on})">${on?'قفل':'تفعيل'}</button></div></div>`;
}

/* ===== المحل والكراسي (حلاق/صالون): كود فريق + موافقة صاحب المحل + خدمات بالاسم والمدة (من غير أسعار) ===== */
const shopsOn=()=>Shop.enabled(S.settings);
/* ===== انضمام الفريق وحد الموظفين (ورا teamJoinEnabled) ===== */
const teamOn=()=>!!(S.settings&&S.settings.teamJoinEnabled===true);
function tjMirror(kind,code,ownerId,name,active=true){
  if(!teamOn()||!code||!ownerId) return;
  const d=TJ.inviteDoc({ownerId,kind,name,active,now:nowMs()}); if(!d) return;
  setDoc(doc(db,'teamInvites',code),d).catch(()=>{});
}
// عملية واحدة (batch): الكتابة الأساسية + تعديل العدّاد. بترجع false لو الميزة مقفولة عشان يتنفذ المسار القديم
async function tjApply(mid,fn,delta){
  if(!teamOn()||!mid) return false;
  const b=writeBatch(db); fn(b);
  b.set(doc(db,'teamCounts',mid),{active:increment(delta),updatedAt:nowMs()},{merge:true});
  await b.commit(); return true;
}
function tjFullGuard(){
  if(teamOn()&&S.myMerchant&&!TJ.canApprove(S.myMerchant,S.teamCount)){ UI.toast(TJ.fullMsg(S.myMerchant)); return true; }
  return false;
}
function tjLabelHTML(){
  if(!teamOn()||!S.myMerchant) return '';
  const full=!TJ.canApprove(S.myMerchant,S.teamCount);
  return `<div style="font-size:12.5px;margin:8px 0"><b>${TJ.label(S.myMerchant,S.teamCount)}</b>${full?`<div style="color:var(--danger);margin:4px 0">${esc(TJ.fullMsg(S.myMerchant))}</div><button class="btn btn-ghost btn-sm" style="width:auto" onclick="openSupport('محتاج أزوّد حد الموظفين')">كلّم إدارة على بابك</button>`:''}</div>`;
}
function tjTeamCard(){
  if(!teamOn()) return '';
  const rows=(S.teamJoinsMine||[]).filter(x=>x.status!=='REJECTED'); if(!rows.length) return '';
  const pend=rows.filter(x=>x.status==='PENDING'),act=rows.filter(x=>x.status==='ACTIVE');
  const row=(x,btns)=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee)"><b style="font-size:13px">${esc(x.name||'موظف')}</b><span style="display:flex;gap:6px">${btns}</span></div>`;
  return `<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-user-group"></i> موظفين المحل</h3>${pend.map(x=>row(x,`<button class="btn btn-primary btn-sm" style="width:auto" onclick="tjApprove('${x.id}')">قبول</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="tjRemove('${x.id}')">رفض</button>`)).join('')}${act.map(x=>row(x,`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="tjRemove('${x.id}')">شيل</button>`)).join('')}</div>`;
}
window.tjApprove=async jid=>{
  if(tjFullGuard()) return; const mid=S.profile.merchantId;
  try{ await tjApply(mid,b=>b.update(doc(db,'teamJoins',jid),{status:'ACTIVE',decidedAt:nowMs()}),1); UI.toast('تم القبول ✅'); }catch(e){ UI.toast('تعذّر القبول'); }
};
window.tjRemove=async jid=>{
  if(!await uiConfirm('متأكد؟')) return; const mid=S.profile.merchantId,x=(S.teamJoinsMine||[]).find(y=>y.id===jid);
  try{ if(x&&x.status==='ACTIVE'){ try{ await tjApply(mid,b=>b.delete(doc(db,'teamJoins',jid)),-1); UI.toast('تم'); return; }catch(e){} } await deleteDoc(doc(db,'teamJoins',jid)); UI.toast('تم'); }catch(e){ UI.toast('تعذّر التنفيذ'); }
};
function loadShopData(mId){
  S.myShop=null;S.myChair=null;S.myServiceItems=null;S.shopChairsMine=[];S.teamCount=null;S.teamJoinsMine=[];
  S.acSub=null;S.acTeams=[];S.acInvites=[];S.acStaff=[];S.acTInv=[];S.acPlayers=[];S.acSessions=[];S.acSess=null;S.acErr=false;S.acDraft=null;
  const q=(ref,fn)=>S.unsubs.push(onSnapshot(ref,fn,()=>{}));
  q(doc(db,'shops',mId),d=>{S.myShop=d.exists()?d.data():null; if(S.myShop&&S.myShop.status==='ACTIVE'&&S.myMerchant&&S.myMerchant.businessName&&!S._tjShopSync){S._tjShopSync=1;tjMirror('shop',S.myShop.code,mId,S.myMerchant.businessName);} render();});
  q(doc(db,'teamCounts',mId),d=>{S.teamCount=d.exists()?d.data():null;render();});
  q(query(collection(db,'teamJoins'),where('ownerId','==',mId)),snap=>{S.teamJoinsMine=snap.docs.map(d=>({...d.data(),id:d.id}));render();});
  q(doc(db,'shopChairs',mId),d=>{S.myChair=d.exists()?d.data():null;render();});
  q(doc(db,'serviceItems',mId),d=>{S.myServiceItems=d.exists()?d.data():null;render();});
  q(query(collection(db,'shopChairs'),where('shopId','==',mId)),snap=>{S.shopChairsMine=snap.docs.map(d=>d.data());render();});
}
/* ===== طابور الكرسي: البيانات (مرحلة أ، من غير شاشات) =====
   queueDays/{كرسي_تاريخ}: عدّاد الدور اليومي {next}. queueTickets/{كرسي_تاريخ_رقم}: تذكرة الزبون (من غير اسم). queueNames/{نفس المعرّف}: اسم الزبون للحلاق وصاحب المحل والزبون نفسه بس. queueChairs/{كرسي}: حالة الكرسي {paused,prepUntil,gap}.
   محتاجين قواعد v47 (firestore.v47.full.rules). الميزة مقفولة لحد settings/app.queueEnabled = true (كل المحلات) أو لستة أرقام محلات (محل بعينه). */
async function queueTakeTurnInner(chairId,shopId,serviceName){
  if(!Q.enabled(S.settings,chairId)||!S.user||!chairId) throw new Error('الطابور مش متاح دلوقتي');
  const date=Services.cairoNow().date, uid=S.user.uid;
  const sd=await getDoc(doc(db,'serviceItems',chairId));
  let svcItems=sd.exists()?sd.data().items:[];
  // الحلاق اللي ماضافش خدمات بنفسه بياخد خدمات المحل (نفس الخدمات لكل الحلاقين)
  if(!(Array.isArray(svcItems)&&svcItems.length)&&shopId&&shopId!==chairId){ const ss=await getDoc(doc(db,'serviceItems',shopId)); if(ss.exists()) svcItems=ss.data().items||[]; }
  const svc=Q.pickService(svcItems,serviceName);
  if(!svc) throw new Error('الخدمة دي مش عند الحلاق ده');
  // مواعيد التشغيل: لو الحلاق حافظ مواعيد وهو مقفول دلوقتي، الدور مش بيتاخد. ولو القراءة فشلت أو مفيش مواعيد نكمل عادي.
  try{ const sc=await getDoc(doc(db,'serviceSchedules',chairId)); const os=Q.openState(sc.exists()?sc.data():null,Services.cairoNow()); if(!os.open) throw Object.assign(new Error('الحلاق '+Q.closedLabel(os)),{closed:true}); }catch(e){ if(e&&e.closed) throw e; }
  try{ const cs0=await getDoc(doc(db,'queueChairs',chairId)); if(cs0.exists()&&!QP.canTakeTurn(cs0.data())) throw Object.assign(new Error(QP.awayLabel),{closed:true}); }catch(e){ if(e&&e.closed) throw e; }
  const mine=await getDocs(query(collection(db,'queueTickets'),where('customerId','==',uid)));
  const mineToday=mine.docs.map(d=>d.data());
  const phone=(S.profile&&(S.profile.phone||S.profile.mobile))||'';
  // تذكرة نشطة واحدة لكل زبون في نفس المحل في اليوم (التذكرة نفسها من غير أي بيانات شخصية)
  const sameShop=Q.activeInShop(mineToday,shopId,date,{customerId:uid});
  // نفس الكرسي: بنرجّعله دوره الموجود بدل ما نطلّع له خطأ
  if(sameShop&&sameShop.chairId===chairId) return {id:sameShop.id,number:sameShop.number,already:true};
  if(sameShop) throw Object.assign(new Error('عندك دور شغال في المحل ده النهارده — رقم '+sameShop.number),{ticket:sameShop});
  if(mineToday.some(t=>t.chairId===chairId&&t.date===date&&Q.isActive(t))) throw new Error('عندك دور شغال على الكرسي ده النهارده');
  if(!Q.canTakeMore(mineToday,uid,date)) throw new Error('عندك '+Q.MAX_ACTIVE_PER_CUSTOMER+' أدوار شغالة النهارده، خلّص واحد أو الغيه الأول');
  const dref=doc(db,'queueDays',Q.dayId(chairId,date)); let number=0;
  await runTransaction(db,async tx=>{
    const d=await tx.get(dref), now=nowMs(); number=(d.exists()?Number(d.data().next)||0:0)+1;
    if(number>Q.MAX_PER_DAY) throw new Error('الطابور اتملى النهارده');
    tx.set(dref,{chairId,shopId,date,next:number,updatedAt:now});
    tx.set(doc(db,'queueTickets',Q.ticketId(chairId,date,number)),Q.newTicket({chairId,shopId,customerId:uid,serviceName:svc.name,minutes:svc.minutes,number,date,now}));
    tx.set(doc(db,'queueNames',Q.ticketId(chairId,date,number)),Q.newName({chairId,shopId,customerId:uid,name:(S.profile&&S.profile.name)||''}));
  });
  const tid=Q.ticketId(chairId,date,number);
  // الزبون المسجّل بيدخل «زباين المحلات» عند السوبر أدمن زي الزبون الجاي المحل (لو فشل مش بيوقف الدور)
  try{
    const nm=((S.profile&&S.profile.name)||'').trim();
    if(nm.length>=2&&WalkIn.normPhone(phone)) setDoc(doc(db,'queueWalkIns',tid),WalkIn.walkInDoc({shopId,chairId,name:nm,phone,by:uid,now:nowMs()}),{merge:true}).catch(()=>{});
  }catch(e){}
  return {id:tid,number};
}
let _takeRun=false;
async function queueTakeTurn(chairId,shopId,serviceName){
  if(_takeRun) throw new Error('استنى لحظة، بنسجل دورك…');
  _takeRun=true;
  try{ return await queueTakeTurnInner(chairId,shopId,serviceName); }
  catch(e){
    // ضغطتين ورا بعض: الطلب التاني بيترفض من القواعد، فمنقولش للزبون «صلاحيات»
    if(e&&(e.code==='permission-denied'||/insufficient permissions/i.test(e.message||''))){
      try{
        const date=Services.cairoNow().date, snap=await getDocs(query(collection(db,'queueTickets'),where('customerId','==',S.user.uid)));
        const mine=snap.docs.map(d=>({...d.data(),id:d.id})).find(t=>t.chairId===chairId&&t.date===date&&Q.isActive(t));
        if(mine) return {id:mine.id,number:mine.number,already:true};
      }catch(_){}
      // محل اشتراكه مش ساري: نقول للزبون السبب الحقيقي بدل «تعارض بسيط»
      const mm=getMerchant(shopId)||getMerchant(chairId);
      if(mm&&!merchantSubOk(mm)) throw new Error('الحجز مش متاح دلوقتي — اشتراك المحل مش ساري');
      throw new Error('حصل تعارض بسيط، جرّب تاني');
    }
    throw e;
  }
  finally{ _takeRun=false; }
}
async function queueCancelMine(tid){
  const ref=doc(db,'queueTickets',tid), d=await getDoc(ref);
  if(!d.exists()||d.data().customerId!==(S.user&&S.user.uid)||!Q.canMove(d.data().status,'cancelled','customer')) throw new Error('مينفعش تلغي الدور ده');
  await updateDoc(ref,{status:'cancelled',updatedAt:nowMs()});
}
window.queueTakeTurn=queueTakeTurn; window.queueCancelMine=queueCancelMine;
/* ===== طابور الكرسي (ب): شاشة الزبون وطابور الحلاق ===== */
// تقفيل أدوار الأيام اللي فاتت اللي فضلت مفتوحة (مرة واحدة في اليوم لكل شاشة). مستعلم بالتساوي بس عشان مايحتاجش فهرس جديد.
async function queueSweepStale(field,id){
  if(S.role!=='merchant') return;
  const today=Services.cairoNow().date, key=field+id+today;
  S._qSwept=S._qSwept||{}; if(S._qSwept[key]) return; S._qSwept[key]=true;
  try{
    const snap=await getDocs(query(collection(db,'queueTickets'),where(field,'==',id),where('status','in',Q.ACTIVE)));
    const old=Q.staleActive(snap.docs.map(d=>({...d.data(),id:d.id})),today);
    for(let i=0;i<old.length;i+=400){ const b=writeBatch(db); old.slice(i,i+400).forEach(t=>b.update(doc(db,'queueTickets',t.id),{status:'cancelled',updatedAt:nowMs()})); await b.commit(); }
  }catch(e){}
}
function queueSub(kind,chairId,withNames){
  const date=Services.cairoNow().date, key=chairId+date, K='q'+kind;
  if(S[K+'Key']===key) return; S[K+'Key']=key;
  if(kind==='Own') queueSweepStale('chairId',chairId);
  (S[K+'Un']||[]).forEach(u=>{try{u()}catch(e){}});
  S[K+'T']=[]; S[K+'C']=null; S[K+'N']={}; S[K+'P']=null;
  const un=[
    onSnapshot(query(collection(db,'queueTickets'),where('chairId','==',chairId),where('date','==',date)),snap=>{ const list=snap.docs.map(d=>({...d.data(),id:d.id})), prev=S[K+'P']; S[K+'T']=list; S[K+'P']=list; if(prev) queueAlertsFire(kind,prev,list); render(); },()=>{}),
    onSnapshot(doc(db,'queueChairs',chairId),d=>{ S[K+'C']=d.exists()?d.data():null; render(); },()=>{})];
  if(withNames) un.push(onSnapshot(query(collection(db,'queueNames'),where('chairId','==',chairId)),snap=>{ const o={}; snap.docs.forEach(d=>{ if(d.id.startsWith(chairId+'_'+date)) o[d.id]=d.data().name||''; }); S[K+'N']=o; render(); },()=>{}));
  S[K+'Un']=un;
}
/* ===== طابور الكرسي (هـ): تنبيهات =====
   بنقارن الطابور اللي فات بالجديد: الزبون يتنبّه لما دوره ييجي أو يتنقل، والحلاق لما زبون جديد يدخل.
   التنبيه في التطبيق (شريط + توست)، ولو الصفحة في الخلفية ومسموح للمتصفح بيتبعت إشعار كمان.
   ولما الحلاق ينادي زبون، بنسجّل تنبيه في notifications للزبون (نفس تنبيهات الحجوزات) عشان يلاقيه حتى لو قفل الصفحة. */
function queueAlertShow(text,toBrowser){
  if(!text) return;
  S.qAlert=text;
  try{ UI.toast(text); }catch(e){}
  try{ if(toBrowser&&typeof Notification!=='undefined'&&Notification.permission==='granted'&&document.hidden) new Notification('على بابك',{body:text}); }catch(e){}
}
function queueAlertsFire(kind,prev,next){
  const uid=S.user&&S.user.uid;
  QAlert.alerts(prev,next).forEach(a=>{
    if(kind==='Own'){ if(QAlert.forBarber(a)) queueAlertShow(QAlert.text(a,(S.myMerchant&&S.myMerchant.businessName)||''),false); return; }
    if(a.ticket.customerId!==uid||!QAlert.forCustomer(a)) return;
    const m=getMerchant(a.ticket.chairId);
    queueAlertShow(QAlert.text(a,(m&&m.businessName)||''),true);
  });
}
function queueAlertHTML(){
  if(!S.qAlert) return '';
  return `<div class="hint-box" style="margin:8px 0;display:flex;gap:8px;align-items:center;justify-content:space-between"><b style="font-size:13px">${esc(S.qAlert)}</b><button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueAlertOff()">تم</button></div>`;
}
window.queueAlertOff=()=>{ S.qAlert=''; render(); };
window.queueAskNotify=async()=>{ try{ await Notification.requestPermission(); renderMain(); }catch(e){} };
const queueNotifyBtn=()=>{ try{ return typeof Notification!=='undefined'&&Notification.permission==='default'?`<button class="btn btn-ghost btn-sm" style="width:auto;margin-top:8px" onclick="queueAskNotify()"><i class="fa-regular fa-bell"></i> شغّل التنبيهات</button>`:''; }catch(e){ return ''; } };
// شاشة الزبون: احجز دوري، ودورك رقم كام وقدامك كام والوقت المتوقع (لحظيًا)
function queuePanelHTML(m){
  if(S._shopCardsMid===m.id) return ''; // كروت الحلاقين في صفحة المحل بقت بتعرض كرسي صاحب المحل كمان، فمفيش لوحة تانية تحته
  const chairId=m.id; queueSub('Cust',chairId,false);
  const all=S.qCustT||[], uid=S.user&&S.user.uid;
  const p=(S.shopPub||{})[m.id];
  const shopId=(p&&p.chair&&p.chair.shopId)||m.id;
  // الحلاق اللي في محل وماضافش خدمات بنفسه: بنعرض خدمات المحل (نفس الخدمات لكل الحلاقين)
  let items=p?p.items:[];
  if(!items.length&&shopId!==chairId){ const sp=(S.shopPub||{})[shopId]; if(sp&&sp.items&&sp.items.length) items=sp.items; else loadShopPublic(shopId); }
  const mine=uid?all.find(t=>t.customerId===uid&&Q.isActive(t)):null, alert=queueAlertHTML();
  const card=inner=>`<div class="card" style="margin-bottom:16px"><h3><i class="fa-solid fa-chair"></i> دورك عند ${esc(m.businessName||'الحلاق')}</h3>${inner}</div>`;
  if(mine){
    return alert+card(`<div style="text-align:center;padding:10px 0"><div style="font-size:13px;color:var(--ink-soft)">رقم دورك</div><div style="font-size:44px;font-weight:700;color:var(--teal)">${mine.number}</div><div style="font-size:14px"><b>${Q.LABEL[mine.status]}</b> · ${esc(mine.serviceName)}</div><div style="font-size:13.5px;margin-top:6px">${mine.status==='in_service'?'':Q.turnLabel(all,mine)}</div></div>${Q.canMove(mine.status,'cancelled','customer')?`<button class="btn btn-ghost" onclick="queueCancel('${esc(mine.id)}')">إلغاء دوري</button>`:''}${queueNotifyBtn()}`);
  }
  const active=Q.activeOf(all,chairId,Services.cairoNow().date);
  const sel=S.qSvc&&items.some(x=>x.name===S.qSvc)?S.qSvc:(items[0]&&items[0].name)||'';
  const hint=`${active.length?'في الطابور دلوقتي '+active.length:'مفيش حد في الطابور دلوقتي'}`;
  if(!merchantSubOk(m)) return alert+card('<p style="font-size:13px;margin:6px 0">الحجز مش متاح دلوقتي — اشتراك المحل مش ساري.</p>');
  if(!S.user) return alert+card('<p style="font-size:13px;margin:6px 0">سجّل دخولك الأول عشان تاخد دور.</p>');
  if(!items.length) return alert+card('<p style="font-size:13px;margin:6px 0">الحلاق لسه ماضافش خدماته.</p>');
  return alert+card(`<p style="font-size:13px;margin:6px 0">${hint}</p><select id="qSvc" onchange="queueSvc(this.value)" style="width:100%;margin:8px 0">${items.map(x=>`<option value="${esc(x.name)}" ${x.name===sel?'selected':''}>${esc(x.name)}${x.price?` · ${esc(fmtMoney(x.price))}`:''}</option>`).join('')}</select><button class="btn btn-primary" onclick="queueTake('${esc(chairId)}','${esc(shopId)}')">احجز دوري</button>`);
}
window.queueSvc=v=>{ S.qSvc=v; };
window.queueTake=async(chairId,shopId)=>{
  const name=(document.getElementById('qSvc')||{}).value||S.qSvc;
  try{ const r=await queueTakeTurn(chairId,shopId,name); UI.toast('دورك رقم '+r.number+' ✅'); }catch(e){ UI.toast(e&&e.message?e.message:'تعذّر أخذ الدور'); }
};
window.queueCancel=async tid=>{ if(!await uiConfirm('تلغي دورك؟')) return; try{ await queueCancelMine(tid); UI.toast('اتلغى دورك'); }catch(e){ UI.toast(e&&e.message?e.message:'تعذّر الإلغاء'); } };
// طابور كرسي الحلاق (في «الحجوزات»)
// أرباحي (للحلاق): مدفوعات كرسيه هو بس، من queuePayments مقفولة على chairId بتاعه.
function queueMyPaySub(mid){
  if(S.qMyPayKey===mid) return; S.qMyPayKey=mid;
  if(S.qMyPayUn) try{S.qMyPayUn.forEach(u=>{try{u()}catch(e){}});}catch(e){}
  S.qMyPay={};
  S.qMyPayUn=[onSnapshot(query(collection(db,'queuePayments'),where('chairId','==',mid)),snap=>{ const o={}; snap.docs.forEach(d=>{o[d.id]={...d.data(),id:d.id};}); S.qMyPay=o; render(); },()=>{})];
}
function queueEarnHTML(){
  const mid=S.profile.merchantId, ch=S.myChair;
  if(!ch||ch.status!=='ACTIVE'||!ch.shopId) return '';
  queueMyPaySub(mid);
  const shopId=ch.shopId;
  if(S._earnShopId!==shopId){
    S._earnShopId=shopId;
    if(S._earnShopUn) try{S._earnShopUn()}catch(e){}
    S._earnShop=null;
    S._earnShopUn=onSnapshot(doc(db,'shops',shopId),d=>{ S._earnShop=d.exists()?d.data():null; render(); },()=>{});
  }
  const raw=Number((S._earnShop||{}).commissionPct);
  const rate=isFinite(raw)&&raw>0&&raw<=100?raw:0;
  const pays=S.qMyPay||{}, today=ShopReport.dayOf(Date.now()), ym=ShopReport.monthOf(Date.now());
  const daySum=ShopReport.sumOn(pays,today), r=ShopReport.report(pays,ym), netSum=ShopReport.net(r.total,rate);
  // حلاق لسه من غير أي تحصيل: كارت صغير بسطر واحد بدل أرقام ٠ ج.م وعمولة ودفعات — الشكل ده كان بيحبط في أول دخول.
  if(!r.count&&!daySum) return `<div class="card" style="margin-bottom:14px"><b style="font-size:14.5px"><i class="fa-solid fa-wallet" style="color:var(--teal)"></i> أرباحي</b><div style="font-size:12.5px;color:var(--ink-soft);margin-top:6px;line-height:1.8">${rate?'عمولة المحل '+rate+'%.':'مفيش عمولة على المحل.'} أول تحصيل تتسجله هيظهر هنا.</div></div>`;
  return `<div class="card" style="margin-bottom:14px">
      <b style="font-size:14.5px"><i class="fa-solid fa-wallet" style="color:var(--teal)"></i> أرباحي</b>
      <div class="row-between" style="margin-top:8px;gap:8px"><div><div style="font-size:12px;color:var(--ink-soft)">النهارده</div><b style="font-size:17px;color:var(--teal)">${esc(fmtMoney(daySum))}</b></div><div style="text-align:left"><div style="font-size:12px;color:var(--ink-soft)">${esc(ShopReport.monthLabel(ym))}</div><b style="font-size:17px">${esc(fmtMoney(r.total))}</b></div></div>
      ${rate?`<div style="font-size:12.5px;color:var(--ink-soft);margin-top:8px;line-height:1.9">عمولة المحل ${rate}% = ${esc(fmtMoney(Math.round((r.total-netSum)*100)/100))}<br>صافي الشهر: <b style="color:var(--ink)">${esc(fmtMoney(netSum))}</b></div>`:`<div style="font-size:12.5px;color:var(--ink-soft);margin-top:8px">مفيش عمولة على المحل، فإجمالي الشهر لك.</div>`}
      ${r.count?`<div style="font-size:11.5px;color:var(--ink-soft);margin-top:6px">${r.count} دفعة متسجلة الشهر ده</div>`:''}
    </div>`;
}
function queueBarberHTML(){
  const mid=S.profile.merchantId;
  if(!Q.enabled(S.settings,mid)||S.role!=='merchant'||!S.myMerchant||!Services.isShopType(S.myMerchant)) return '';
  queueSub('Own',mid,true);
  const date=Services.cairoNow().date, act=Q.activeOf(S.qOwnT||[],mid,date), names=S.qOwnN||{}, alert=queueAlertHTML();
  const row=t=>`<div class="row-between" style="padding:10px 0;border-top:1px solid var(--line,#eee);gap:8px"><span style="font-size:13.5px"><b>${t.number}</b> · ${esc(names[t.id]||'زبون')}<span style="display:block;font-size:12px;color:var(--ink-soft)">${esc(t.serviceName)} · ${esc(Shop.durationLabel(t.minutes))} · ${Q.LABEL[t.status]}${QueuePay.paidOf(S.qMyPay,t.id)?` · دفع ${esc(fmtMoney(QueuePay.paidOf(S.qMyPay,t.id)))}`:''}</span></span><span style="display:flex;gap:6px">${t.status==='waiting'?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueMove('${esc(t.id)}','ready')">نادي</button>`:''}${t.status==='in_service'?`<button class="btn btn-primary btn-sm" style="width:auto" onclick="queueFinishAsk('${esc(t.id)}')">خلصت</button>`:''}${(t.status==='waiting'||t.status==='ready')?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueNoShow('${esc(t.id)}')">لم يحضر</button>`:''}${(t.status==='waiting'||t.status==='ready')?`<button class="btn btn-primary btn-sm" style="width:auto" onclick="queueMove('${esc(t.id)}','in_service')">ابدأ</button>`:''}</span></div>`;
  const ch=S.qOwnC||{}, prep=S.qPrepFor&&act.find(x=>x.id===S.qPrepFor&&x.status==='in_service')?`<div class="hint-box" style="margin:8px 0"><b style="font-size:13px">وقت تجهيز الكرسي قبل اللي بعده؟</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${Q.PREP_OPTIONS.map(n=>`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueFinish('${esc(S.qPrepFor)}',${n})">${n?n+' د':'من غير'}</button>`).join('')}<input id="qPrepCustom" type="number" inputmode="numeric" min="1" max="${Q.MAX_PREP}" placeholder="دقايق" style="width:80px"><button class="btn btn-primary btn-sm" style="width:auto" onclick="queueFinish('${esc(S.qPrepFor)}',document.getElementById('qPrepCustom').value)">تأكيد</button></div></div>`:'';
  const sm=QSum.daySummary(S.qOwnT||[],mid,date), daySumHTML=(sm.done||sm.noShow||sm.cancelled)?`<div class="hint-box" style="margin:10px 0 0;font-size:12.5px;line-height:1.9"><b>ملخص النهارده</b><br>خلص ${sm.done} زبون${sm.done?' · '+esc(QSum.minutesLabel(sm.minutes))+' شغل':''}${sm.noShow?' · لم يحضر '+sm.noShow:''}${sm.cancelled?' · ملغي '+sm.cancelled:''}</div>`:'';
  const pauseBtn=`<button class="btn ${ch.paused?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="queuePause(${ch.paused?'false':'true'})"><i class="fa-solid ${ch.paused?'fa-play':'fa-mug-hot'}"></i> ${ch.paused?'رجعت من الاستراحة':'استراحة'}</button>`;
  const stt=QP.stateOf(ch), stCol=stt==='here'?'var(--success,#2E7D32)':'var(--danger)';
  const bB=(on,label,fn,icon)=>`<button class="btn ${on?'btn-primary':'btn-ghost'}" style="width:auto;min-height:46px;padding:6px 4px;font-size:13px;line-height:1.3" onclick="${fn}"><i class="fa-solid ${icon}"></i><br>${label}</button>`;
  const statusBar=`<div style="display:flex;align-items:center;gap:8px;margin:10px 0 8px"><span style="width:10px;height:10px;border-radius:50%;background:${stCol};display:inline-block"></span><b style="font-size:14px">${QP.STATE_LABEL[stt]}</b></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">${bB(stt==='here',stt==='here'?'في المحل':'وصلت المحل',"queuePresence('here')",'fa-store')}${bB(stt==='break',stt==='break'?'رجعت من الاستراحة':'استراحة',`queuePause(${stt==='break'?'false':'true'})`,stt==='break'?'fa-play':'fa-mug-hot')}${bB(stt==='away','مشيت من المحل',"queuePresence('away')",'fa-door-open')}</div>`;
  const na=QP.nextAction(S.qOwnT||[],mid,date), naOff=stt==='away'||na.kind==='none';
  const naFn=na.kind==='call'?`queueMove('${esc(na.ticket.id)}','ready')`:na.kind==='start'?`queueMove('${esc(na.ticket.id)}','in_service')`:na.kind==='finish'?`queueFinishAsk('${esc(na.ticket.id)}')`:'';
  const nextBtn=`<button class="btn btn-primary" style="width:100%;min-height:54px;font-size:16px;margin:0 0 10px"${naOff?' disabled':''} onclick="${naFn}">${esc(stt==='away'?'قول وصلت المحل الأول':QP.ACTION_LABEL[na.kind](na.ticket&&na.ticket.number))}</button>`;
  const earnHTML=queueEarnHTML(), staffHTML=staffBarberCard();
  return alert+earnHTML+staffHTML+`<div class="card" style="margin-bottom:14px"><h3 style="margin:0"><i class="fa-solid fa-list-ol"></i> طابور كرسيك النهارده (${act.length})</h3>${statusBar}${stt==='away'?'<p style="font-size:12.5px;color:var(--danger);margin:0 0 8px">الزباين شايفين إنك مش في المحل ومش بياخدوا دور جديد.</p>':stt==='break'?'<p style="font-size:12.5px;color:var(--danger);margin:0 0 8px">الزباين شايفين إنك في استراحة، ولسه بيقدروا ياخدوا دور.</p>':''}${nextBtn}${prep}${act.length?act.map(row).join(''):'<p style="font-size:13px;color:var(--ink-soft);margin:8px 0">مفيش حد في الطابور دلوقتي.</p>'}${daySumHTML}</div>`;
}
window.queueFinishAsk=tid=>{ S.qPrepFor=tid; renderMain(); };
window.queueFinish=async(tid,prepRaw)=>{
  const t=(S.qOwnT||[]).find(x=>x.id===tid); if(!t||!Q.canMove(t.status,'done','barber')) return;
  const prep=Q.prepMinutes(prepRaw), mid=S.profile.merchantId, now=nowMs();
  try{
    const b=writeBatch(db);
    b.update(doc(db,'queueTickets',tid),{status:'done',updatedAt:now,doneAt:now,prepMinutes:prep});
    b.set(doc(db,'queueChairs',mid),{shopId:(S.myChair&&S.myChair.status==='ACTIVE'&&S.myChair.shopId)||mid,prepUntil:prep?now+prep*60000:0,gap:prep,updatedAt:now},{merge:true});
    await b.commit(); S.qPrepFor=null; UI.toast('تم ✅'); queueNotifyNext(S.qOwnT||[],tid,'done');
  }catch(e){ UI.toast('تعذّر التحديث'); }
};
window.queueNoShow=async tid=>{
  const t=(S.qOwnT||[]).find(x=>x.id===tid); if(!t||!Q.canMove(t.status,'no_show','barber')) return;
  if(!await uiConfirm('الزبون ماجاش؟ دوره هيتقفل ويتقدم اللي بعده.')) return;
  try{ await updateDoc(doc(db,'queueTickets',tid),{status:'no_show',updatedAt:nowMs()}); }catch(e){ UI.toast('تعذّر التحديث'); }
};
window.queuePresence=async val=>{
  const mid=S.profile.merchantId, date=Services.cairoNow().date;
  const left=Q.activeOf(S.qOwnT||[],mid,date).length;
  if(val==='away'&&left&&!await uiConfirm('عندك '+left+' في الطابور. لو مشيت هيشوفوا إنك مش في المحل. تمشي؟')) return;
  try{ await setDoc(doc(db,'queueChairs',mid),{shopId:(S.myChair&&S.myChair.status==='ACTIVE'&&S.myChair.shopId)||mid,presence:val,...(val==='here'?{paused:false}:{}),updatedAt:nowMs()},{merge:true}); UI.toast(val==='here'?'تمام، انت في المحل':'سجّلنا إنك مشيت من المحل'); }catch(e){ UI.toast('تعذّر التحديث'); }
};
window.queuePause=async on=>{
  const mid=S.profile.merchantId;
  if(on&&QP.isAway(S.qOwnC)){ UI.toast('انت مش في المحل. دوس «وصلت المحل» الأول'); return; }
  try{ await setDoc(doc(db,'queueChairs',mid),{shopId:(S.myChair&&S.myChair.status==='ACTIVE'&&S.myChair.shopId)||mid,paused:!!on,updatedAt:nowMs()},{merge:true}); UI.toast(on?'الطابور واقف':'الطابور رجع'); }catch(e){ UI.toast('تعذّر التحديث'); }
};
// لوحة صاحب المحل: طوابير كل الكراسي ونقل زبون من كرسي لكرسي
function queueSubShop(mid){
  const date=Services.cairoNow().date, key=mid+date;
  if(S.qShopKey===key) return; S.qShopKey=key;
  queueSweepStale('shopId',mid);
  (S.qShopUn||[]).forEach(u=>{try{u()}catch(e){}}); S.qShopT=[]; S.qShopN={}; S.qShopC={};
  S.qShopUn=[
    onSnapshot(query(collection(db,'queueTickets'),where('shopId','==',mid),where('date','==',date)),snap=>{ S.qShopT=snap.docs.map(d=>({...d.data(),id:d.id})); render(); },()=>{}),
    onSnapshot(query(collection(db,'queueNames'),where('shopId','==',mid)),snap=>{ const o={}; snap.docs.forEach(d=>{ if(d.id.includes('_'+date+'_')) o[d.id]=d.data().name||''; }); S.qShopN=o; render(); },()=>{}),
    onSnapshot(query(collection(db,'queueChairs'),where('shopId','==',mid)),snap=>{ const o={}; snap.docs.forEach(d=>{ o[d.id]=d.data(); }); S.qShopC=o; render(); },()=>{}),
    onSnapshot(query(collection(db,'queueWalkIns'),where('shopId','==',mid)),snap=>{ const o={}; snap.docs.forEach(d=>{ o[d.id]=d.data(); }); S.qWalkIn=o; render(); },()=>{})];
}
const chairPublicDone=new Set();
// v63: نسجّل اسم الكرسي في queueChairs عشان صفحة الطابور العامة (/q) تعرض الأسماء للزائر
function chairPublicEnsure(chairId,name){ const id=String(chairId||''); if(!id||chairPublicDone.has(id)) return; chairPublicDone.add(id);
  const nm=String(name||'حلاق').slice(0,60); const cur=(S.qShopC||{})[id]; if(cur&&cur.name===nm) return;
  setDoc(doc(db,'queueChairs',id),{shopId:S.profile.merchantId,name:nm,updatedAt:nowMs()},{merge:true}).catch(()=>{}); }
function queueShopHTML(opts={}){
  const mid=S.profile.merchantId;
  if(!Q.enabled(S.settings,mid)||S.role!=='merchant'||!S.myMerchant||!Services.isShopType(S.myMerchant)) return '';
  const sh=S.myShop;
  if(!(sh&&sh.status==='ACTIVE')) return ''; // صاحب محل بكود فريق شغال بس
  const date=Services.cairoNow().date, all=S.qShopT||[], names=S.qShopN||{};
  const bars=Shop.activeChairs(S.shopChairsMine||[],mid).map(c=>({id:c.barberId,name:c.name||'حلاق'}));
  // في شاشة «فريق المحل» بنعرض كرسي صاحب المحل بس لو عنده زباين النهارده
  const showOwner=opts.ownerChair!==false||Q.activeOf(all,mid,date).length>0;
  const chairs=[...(showOwner?[{id:mid,name:'كرسيك'}]:[]),...bars];
  bars.forEach(b=>chairPublicEnsure(b.id,b.name));
  if(!chairs.length) return '';
  queueSubShop(mid);
  const col=c=>{
    const act=Q.activeOf(all,c.id,date), st=(S.qShopC||{})[c.id]||{};
    const others=chairs.filter(x=>x.id!==c.id);
    const wiPhone=t=>{ if(!t.walkIn) return ''; const p=WalkIn.phoneFor(true,(S.qWalkIn||{})[t.id]); return p?` · <span dir="ltr" style="font-size:12px;color:var(--ink-soft)">${esc(p)}</span>`:''; };
    const row=t=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee);gap:8px"><span style="font-size:13px"><b>${t.number}</b> · ${esc(names[t.id]||'زبون')}${wiPhone(t)}<span style="display:block;font-size:12px;color:var(--ink-soft)">${esc(t.serviceName)} · ${Q.LABEL[t.status]}</span></span>${(t.status==='waiting'||t.status==='ready')?`<select onchange="queueMoveChair('${esc(t.id)}',this.value);this.value=''" style="width:auto;font-size:12px"><option value="">انقل لـ…</option>${others.map(o=>`<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('')}</select>`:''}${(S.qWalkIn||{})[t.id]?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueWa('${esc(t.id)}','${esc(t.chairId)}')" title="ابعت واتساب"><i class="fa-brands fa-whatsapp"></i> واتساب</button>`:''}</div>`;
    return `<div id="chairQ_${esc(c.id)}" style="margin-top:10px"><b style="font-size:13.5px">${esc(c.name)}</b> <span style="font-size:12px;color:var(--ink-soft)">(${act.length})${st.paused?' · في استراحة':''}</span><button class="btn btn-ghost btn-sm" style="width:auto;font-size:11px;padding:4px 8px;margin-inline-start:6px" onclick="queueWalkInOpen('${esc(c.id)}')"><i class="fa-solid fa-user-plus"></i> زبون جاي المحل</button>${act.length?act.map(row).join(''):'<p style="font-size:12.5px;color:var(--ink-soft);margin:4px 0">فاضي.</p>'}</div>`;
  };
  const qrBtn=`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueQr()"><i class="fa-solid fa-qrcode"></i> QR للطابور</button>`;
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-people-roof"></i> طوابير المحل النهارده</h3>${qrBtn}</div>${chairs.map(col).join('')}</div>`;
}
// نقل زبون مستني لكرسي تاني: بياخد آخر رقم عند الكرسي الجديد، والدور القديم بيتقفل (ملغي) ومربوط بالجديد
window.queueMoveChair=async(tid,toChair)=>{
  if(!toChair) return;
  const t=(S.qShopT||[]).find(x=>x.id===tid); if(!t||!Q.canMove(t.status,'cancelled','barber')||t.chairId===toChair) return;
  if(!await uiConfirm('تنقل الزبون ده لكرسي تاني؟ هياخد آخر رقم هناك.')) return;
  const mid=S.profile.merchantId, name=(S.qShopN||{})[tid]||'', date=t.date;
  const dref=doc(db,'queueDays',Q.dayId(toChair,date));
  try{
    await runTransaction(db,async tx=>{
      const d=await tx.get(dref), now=nowMs(), n=(d.exists()?Number(d.data().next)||0:0)+1;
      if(n>Q.MAX_PER_DAY) throw new Error('طابور الكرسي ده اتملى');
      const nid=Q.ticketId(toChair,date,n);
      tx.set(dref,{chairId:toChair,shopId:mid,date,next:n,updatedAt:now});
      tx.set(doc(db,'queueTickets',nid),{...Q.newTicket({chairId:toChair,shopId:mid,customerId:t.customerId,serviceName:t.serviceName,minutes:t.minutes,number:n,date,now}),movedFrom:t.chairId});
      tx.set(doc(db,'queueNames',nid),Q.newName({chairId:toChair,shopId:mid,customerId:t.customerId,name}));
      tx.update(doc(db,'queueTickets',tid),{status:'cancelled',updatedAt:now,movedTo:nid});
    });
    UI.toast('اتنقل ✅');
  }catch(e){ UI.toast(e&&e.message?e.message:'تعذّر النقل'); }
};
/* QR الطابور: كود واحد للمحل، الزبون يمسحه ويفتح صفحة المحل وياخد دوره عند الحلاق اللي يختاره. */
window.queueQr=()=>{
  const mid=S.profile.merchantId, m={...(S.myMerchant||{}),id:mid};
  let url='',svg='';
  try{ url=namedStoreUrl(m).replace('/s/','/q/'); svg=storeQrSvg(url).replace('<svg ','<svg role="img" aria-label="QR صفحة المحل" style="width:100%;height:auto;display:block" '); }catch(e){}
  S.qQrUrl=url;
  UI.openModal(`<div class="modal-head"><h3>QR الطابور</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div><p style="font-size:13px;line-height:1.8;margin:6px 0">اطبع الكود وعلّقه عند المحل. الزبون يمسحه فيشوف كراسي المحل وحالة كل حلاق من غير ما يسجّل دخول، ولما يدوس «خد دورك» يسجّل دخوله وياخد دوره.</p>${svg?`<div style="max-width:260px;margin:14px auto;background:white;padding:8px">${svg}</div>`:`<p style="font-size:13px;color:var(--danger)">تعذّر تجهيز الكود.</p>`}<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" onclick="queueQrPrint()">طباعة</button></div>`);
};
window.queueWalkInOpen=(chairId)=>{
  S.wiChair=chairId;
  const items=((S.myServiceItems&&S.myServiceItems.items)||[]).filter(x=>x&&x.name);
  const opts=items.map((x,i)=>`<option value="${i}">${esc(x.name)}${x.minutes?' · '+esc(String(x.minutes))+' د':''}</option>`).join('');
  UI.openModal(`<div class="modal-head"><h3>زبون جاي المحل</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:4px 0 10px">سجّل اسمه ورقمه، وهو هياخد دور في الطابور على طول. الرقم بيظهر لصاحب المحل والمدير بس.</p>
    <div class="field"><label for="wiName">اسم الزبون</label><input id="wiName" type="text" placeholder="مثال: محمود" maxlength="60"></div>
    <div class="field"><label for="wiPhone">رقم الموبايل</label><input id="wiPhone" type="tel" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" maxlength="15"></div>
    ${items.length?`<div class="field"><label for="wiSvc">الخدمة</label><select id="wiSvc">${opts}</select></div>`:''}
    <button class="btn btn-primary" onclick="queueWalkInSave()">سجّله في الدور</button>`);
  setTimeout(()=>{ const el=document.getElementById('wiName'); if(el) el.focus(); },150);
};
window.queueWalkInSave=async()=>{
  const chairId=S.wiChair; if(!chairId) return;
  const nameEl=document.getElementById('wiName'), phoneEl=document.getElementById('wiPhone'), svcEl=document.getElementById('wiSvc');
  const v=WalkIn.validate({name:nameEl?nameEl.value:'',phone:phoneEl?phoneEl.value:''});
  if(!v.ok){ UI.toast(v.error); (v.field==='phone'?phoneEl:nameEl)?.focus(); return; }
  const items=((S.myServiceItems&&S.myServiceItems.items)||[]).filter(x=>x&&x.name);
  const pick=items.length&&svcEl?items[Number(svcEl.value)||0]:null;
  const svcName=(pick&&pick.name||'').slice(0,40), minutes=(pick&&Number(pick.minutes))||30;
  const mid=S.profile.merchantId, date=Services.cairoNow().date, now=nowMs();
  const dref=doc(db,'queueDays',chairId+'_'+date);
  try{
    await runTransaction(db, async tx=>{
      const d=await tx.get(dref);
      const number=d.exists()?Number(d.data().next||1):1;
      if(number>60) throw new Error('الطابور كامل النهاردة');
      const id=chairId+'_'+date+'_'+number;
      tx.set(dref,{chairId,shopId:mid,date,next:number+1,updatedAt:now},{merge:true});
      tx.set(doc(db,'queueTickets',id),{chairId,shopId:mid,customerId:'',serviceName:svcName,minutes,number,date,status:'waiting',createdAt:now,updatedAt:now,walkIn:true});
      tx.set(doc(db,'queueNames',id),{chairId,shopId:mid,customerId:'',name:v.name});
      tx.set(doc(db,'queueWalkIns',id),WalkIn.walkInDoc({shopId:mid,chairId,name:v.name,phone:v.phone,by:(S.user&&S.user.uid)||'',now}));
    });
    UI.closeModal(); UI.toast('الزبون اتسجل في الدور ✅');
  }catch(e){ UI.toast(e&&e.message?e.message:'تعذّر التسجيل، جرّب تاني.'); }
};
// زرار واتساب لزبون جاي المحل: بيفتح واتساب برسالة جاهزة (مفيش إرسال أوتوماتيك). صاحب المحل والمدير بس.
window.queueWa=(tid,chairId)=>{
  const rec=(S.qWalkIn||{})[tid];
  if(!rec){ UI.toast('مفيش رقم مسجّل للزبون ده.'); return; }
  const chair=String(chairId||rec.chairId||''), mid=(S.profile&&S.profile.merchantId)||'';
  const chairName=chair&&chair===mid?((S.myMerchant&&S.myMerchant.chairName)||''):(((S.shopChairsMine||[]).find(c=>c.barberId===chair))||{}).name||'';
  const url=WalkIn.waLink({phone:rec.phone,name:rec.name,shop:(S.myMerchant&&S.myMerchant.businessName)||'',barber:chairName});
  if(!url){ UI.toast('رقم الزبون مش مظبوط.'); return; }
  window.open(url,'_blank','noopener');
};
window.queueQrPrint=()=>{
  const url=S.qQrUrl||'', w=window.open('','_blank');
  if(!w){ UI.toast('اسمح بفتح نافذة الطباعة وجرّب تاني'); return; }
  const doc=w.document; doc.title='QR الطابور'; doc.documentElement.dir='rtl';
  const h=doc.createElement('h1'); h.textContent=(S.myMerchant&&S.myMerchant.businessName)||'المحل';
  const p=doc.createElement('p'); p.textContent='امسح الكود وخد دورك'; p.style.cssText='font-size:20px;margin:0 0 10px';
  const box=doc.createElement('div'); box.innerHTML=storeQrSvg(url); box.style.cssText='width:90mm;max-width:100%;margin:16px auto';
  const style=doc.createElement('style'); style.textContent='body{text-align:center;font:18px sans-serif;padding:12mm}svg{width:100%;height:auto}';
  doc.head.append(style); doc.body.append(h,p,box); w.focus(); w.print();
};
// دوري النهارده في «حجوزاتي»
// سجل أدوار الزبون (آخر ١٥): بيتحمّل مرة لما يدوس عليه
window.queueHistToggle=async()=>{
  S.qHistOpen=!S.qHistOpen; render();
  if(!S.qHistOpen||S.qHist||!S.user) return;
  try{ const snap=await getDocs(query(collection(db,'queueTickets'),where('customerId','==',S.user.uid))); S.qHist=QSum.historyRows(snap.docs.map(d=>({...d.data(),id:d.id})),15); }catch(e){ S.qHist=[]; UI.toast('تعذّر تحميل السجل'); }
  render();
};
function queueHistoryHTML(){
  if(!Q.enabledAny(S.settings)||!S.user) return '';
  const btn=`<button class="btn btn-ghost btn-sm" style="width:auto;margin:0 0 12px" onclick="queueHistToggle()"><i class="fa-solid fa-clock-rotate-left"></i> ${S.qHistOpen?'اقفل سجل أدواري':'سجل أدواري'}</button>`;
  if(!S.qHistOpen) return btn;
  const rows=S.qHist;
  const body=!rows?'<p style="font-size:13px;margin:6px 0">بنحمّل...</p>':!rows.length?'<p style="font-size:13px;color:var(--ink-soft);margin:6px 0">لسه ماخدتش أدوار.</p>':rows.map(t=>{const m=getMerchant(t.chairId);return `<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee);gap:8px"><span style="font-size:13px"><b>${esc((m&&m.businessName)||'الحلاق')}</b><span style="display:block;font-size:12px;color:var(--ink-soft)">${esc(t.date)} · ${esc(t.serviceName||'')} · رقم ${esc(String(t.number))}</span></span><span style="font-size:12px">${esc(Q.LABEL[t.status]||'')}</span></div>`;}).join('');
  return btn+`<div class="card" style="margin-bottom:14px"><h3 style="margin:0 0 4px"><i class="fa-solid fa-clock-rotate-left"></i> سجل أدواري</h3>${body}</div>`;
}
function queueMyHTML(){
  if(!Q.enabledAny(S.settings)||!S.user) return '';
  const date=Services.cairoNow().date, key=S.user.uid+date;
  if(S.qMineKey!==key){ S.qMineKey=key; try{ S.qMineUn&&S.qMineUn(); }catch(e){} S.qMine=[]; S.qMineUn=onSnapshot(query(collection(db,'queueTickets'),where('customerId','==',S.user.uid),where('date','==',date)),snap=>{ S.qMine=snap.docs.map(d=>({...d.data(),id:d.id})); render(); },()=>{}); }
  const mine=(S.qMine||[]).filter(Q.isActive); if(!mine.length) return '';
  return queueAlertHTML()+`<div class="list-gap" style="margin-bottom:14px">${mine.map(t=>{const m=getMerchant(t.chairId);return `<div class="card" style="border-color:var(--teal)"><div class="row-between"><span><b>دورك رقم ${t.number}</b> عند ${esc((m&&m.businessName)||'الحلاق')}<span style="display:block;font-size:12.5px;color:var(--ink-soft)">${esc(t.serviceName)} · ${Q.LABEL[t.status]}</span></span><button class="btn btn-primary btn-sm" style="width:auto" onclick="openMerchant('${esc(t.chairId)}')">تابع دورك</button></div></div>`;}).join('')}</div>`;
}
// «فاضل واحد قدامك»: لما الحلاق ينادي أو يخلّص، اللي بقى التاني في الطابور ياخد إشعار (مرة واحدة لأن الحالة بتتغير مرة).
function queueNotifyNext(list,tid,to){
  try{
    const m=S.myMerchant, name=(m&&m.businessName)||'الحلاق';
    QAlert.becameNext(list,tid,to).forEach(t=>pushNotification('CUSTOMER',t.customerId,'فاضل واحد قدامك',`${name} · رقمك ${t.number}`).catch(()=>{}));
  }catch(e){}
}
window.queueMove=async(tid,to)=>{
  const t=(S.qOwnT||[]).find(x=>x.id===tid); if(!t||!Q.canMove(t.status,to,'barber')) return;
  if(to==='in_service'&&(S.qOwnT||[]).some(x=>Q.isActive(x)&&x.status==='in_service')){ UI.toast('خلّص الزبون اللي شغال الأول'); return; }
  try{
    await updateDoc(doc(db,'queueTickets',tid),{status:to,updatedAt:nowMs(),...(to==='in_service'?{startedAt:nowMs()}:{})});
    queueNotifyNext(S.qOwnT||[],tid,to);
    if(to==='ready') pushNotification('CUSTOMER',t.customerId,'دورك جه',`${(S.myMerchant&&S.myMerchant.businessName)||'الحلاق'} · رقم ${t.number}`).catch(()=>{});
  }catch(e){ UI.toast('تعذّر التحديث'); }
};
/* ===== «فريق المحل» لصاحب المحل: كود الفريق + الطلبات المستنية + الحلاقين بحالتهم + طوابير النهارده ===== */
// v294: صاحب محل عنده كرسي في محل تاني بيفضل صاحب محله. الكرسي في محل حد تاني مش بيلغي فريقه ولا اشتراكه.
// ownsShop = عنده محل مسجل باسمه (shops/{merchantId} نشط). chairInOtherShop = كرسي نشط في محل مش محل صاحب الحساب.
// «حلاق بس» = chairInOtherShop && !ownsShop — ده اللي بيشيل تاب الاشتراك وبيقول «اشتراكك على المحل».
function ownsShop(){
  const sh=S.myShop;
  return !!(sh&&sh.status==='ACTIVE');
}
function chairInOtherShop(){
  const ch=S.myChair, mine=S.profile&&S.profile.merchantId;
  return !!(ch&&ch.status==='ACTIVE'&&ch.shopId&&mine&&String(ch.shopId)!==String(mine));
}
function barberOnly(){ return chairInOtherShop()&&!ownsShop(); }
function shopTeamTab(){
  if(S.role!=='merchant'||!S.myMerchant||!Services.isShopType(S.myMerchant)) return false;
  return ownsShop(); // صاحب محل بيفضل عنده تاب فريقه حتى لو شغال على كرسي في محل تاني
}
function chairLiveState(barberId){
  const mid=S.profile.merchantId, date=Services.cairoNow().date;
  const st=(S.qShopC||{})[barberId]||{};
  const list=Q.enabled(S.settings,mid)?Q.activeOf(S.qShopT||[],barberId,date):[];
  const inSvc=list.filter(t=>t.status==='in_service').length;
  if(QP.isAway(st)) return {label:'مش في المحل', color:'var(--danger)'};
  if(st.paused) return {label:'في استراحة', color:'var(--danger)'};
  if(inSvc) return {label:'بيشتغل دلوقتي', color:'var(--teal)'};
  if(list.length) return {label:list.length+' في الطابور', color:'var(--ink-soft)'};
  return {label:'متاح', color:'var(--success,#2E7D32)'};
}
function shopTeamHTML(){
  if(!shopsOn()||S.role!=='merchant'||!S.myMerchant||!Services.isShopType(S.myMerchant)) return '';
  const mid=S.profile.merchantId, sh=S.myShop, ch=S.myChair;
  const emp=!!(ch&&ch.status==='ACTIVE'&&ch.shopId&&ch.shopId!==mid); // حلاق شغال في محل تاني — شاشته في «الحجوزات»، بس شاشة فريقه لسه بتتفتح
  const mine=S.shopChairsMine||[], pend=Shop.pendingChairs(mine,mid), act=Shop.activeChairs(mine,mid);
  if(Q.enabled(S.settings,mid)) queueSubShop(mid);
  const codeCard = sh&&sh.status==='ACTIVE'
    ? `<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-chair"></i> كود الفريق</h3><p style="font-size:12.5px;line-height:1.8;margin:6px 0">ابعت الكود أو الرابط للحلاقين اللي شغالين معاك. هيبعتوا طلب وانت اللي بتوافق. ده غير لينك الزبائن.</p><div class="admin-code" dir="ltr" style="margin-bottom:8px">${esc(sh.code)}</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="copyText('${esc(Shop.linkFor(sh.code))}')"><i class="fa-regular fa-copy"></i> نسخ الرابط</button><a class="btn btn-ghost btn-sm" style="width:auto" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('اشتغل معانا على على بابك. كود الفريق '+sh.code+' أو الرابط: '+Shop.linkFor(sh.code))}"><i class="fa-brands fa-whatsapp"></i> مشاركة واتساب</a><button class="btn btn-ghost btn-sm" style="width:auto" onclick="shopToggle(false)">إيقاف الكود</button></div></div>`
    : `<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-chair"></i> كود الفريق</h3><p style="font-size:12.5px;line-height:1.8;margin:6px 0">لو عندك حلاقين شغالين معاك، فعّل كود الفريق وابعته لهم.</p><button class="btn btn-primary btn-sm" style="width:auto" onclick="shopToggle(true)">${sh?'تفعيل الكود تاني':'تفعيل كود الفريق'}</button></div>`;
  const commCard=(sh&&sh.status==='ACTIVE')?`<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-percent"></i> عمولة المحل</h3><p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">نسبة تتخصم من أرباح كل حلاق وتظهرله في «أرباحي» عنده. سيبها فاضية لو مفيش عمولة.</p><div style="display:flex;gap:8px;align-items:center"><input id="shopCommPct" type="number" inputmode="decimal" min="0" max="100" step="1" value="${Number(sh.commissionPct)>0?Number(sh.commissionPct):''}" placeholder="مثال: 20" style="max-width:120px"><span style="font-size:13px">%</span><button class="btn btn-primary btn-sm" style="width:auto" onclick="saveShopCommission()">حفظ</button></div></div>`:'';
  const pendRows=pend.length?`<h4 style="margin:14px 0 2px">طلبات مستنية (${pend.length})</h4>`+pend.map(c=>`<div class="row-between" style="padding:10px 0;border-top:1px solid var(--line,#eee);gap:8px;flex-wrap:wrap"><b style="font-size:13.5px">${esc(c.name||'حلاق')}</b><span style="display:flex;gap:6px"><button class="btn btn-primary btn-sm" style="width:auto" onclick="chairApprove('${esc(c.barberId)}')">قبول</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="chairRemove('${esc(c.barberId)}')">رفض</button></span></div>`).join(''):'';
  const rem=Shop.removedChairs(mine,mid);
  const remRows=rem.length?`<h4 style="margin:14px 0 2px">مش مسموح لهم (${rem.length})</h4>`+rem.map(c=>`<div class="row-between" style="padding:10px 0;border-top:1px solid var(--line,#eee);gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:120px"><b style="font-size:13.5px">${esc(c.name||'حلاق')}</b><span style="display:block;font-size:12px;color:var(--ink-soft)">اتشال من الفريق — مش هيقدر ينضم بنفس الكود</span></div><button class="btn btn-ghost btn-sm" style="width:auto" onclick="chairAllow('${esc(c.barberId)}')">سماح بالانضمام تاني</button></div>`).join(''):'';
  const mgrId=(sh&&sh.managerId)||'';
  const actRows=act.length?`<h4 style="margin:14px 0 2px">الحلاقين (${act.length})</h4>`+act.map(c=>{const st=chairLiveState(c.barberId),paused=!!((S.qShopC||{})[c.barberId]||{}).paused,away=QP.isAway((S.qShopC||{})[c.barberId]),isMgr=c.barberId===mgrId;return `<div class="row-between" style="padding:10px 0;border-top:1px solid var(--line,#eee);gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:120px"><b style="font-size:13.5px">${esc(c.name||'حلاق')}${isMgr?' <span class="status-pill status-active" style="font-size:10.5px">مدير المحل</span>':''}</b><span style="display:block;font-size:12px;color:${st.color}">${esc(st.label)}</span></div><span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn ${paused?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="chairPause('${esc(c.barberId)}',${paused?'false':'true'})">${paused?'رجع من الاستراحة':'استراحة'}</button><button class="btn ${away?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="chairPresence('${esc(c.barberId)}','${esc(S.profile.merchantId)}','${away?'here':'away'}')">${away?'وصل المحل':'مش في المحل'}</button><button class="btn ${isMgr?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="shopSetManager('${esc(c.barberId)}',${isMgr?'false':'true'})">${isMgr?'شيل الإدارة':'خليه مدير المحل'}</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="chairSee('${esc(c.barberId)}')">طابوره</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="chairRemove('${esc(c.barberId)}')">إزالة</button></span></div>`;}).join(''):'<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">لسه مفيش حلاقين انضموا. ابعت كود الفريق للحلاقين اللي شغالين معاك.</p>';
  // تجهيز الفريق مش محتاج باقة — الباقة هي اللي بتفتح للزباين إنهم ياخدوا دور
  const planOk=subOk(S.myMerchant);
  const planCard=planOk
    ? `<div class="hint-box" style="margin-bottom:14px;font-size:12.5px;line-height:1.8">باقة المحل سارية، فالزباين يقدروا ياخدوا دور عند حلاقينك.</div>`
    : `<div class="hint-box" style="margin-bottom:14px;font-size:12.5px;line-height:1.8">تجهيز الفريق مش محتاج باقة، تقدر تضيف حلاقينك براحتك. عشان الزباين ياخدوا دور لازم باقة سارية للمحل.<div style="margin-top:8px"><button class="btn btn-primary btn-sm" style="width:auto" onclick="go('m_subscription')">اختار باقة</button></div></div>`;
  // طلبات الموظفين اللي جاية من لينك الفريق (?shop=) — منفصلة عن الحلاقين اللي ليهم كرسي
  const jr=(S.teamJoinsMine||[]).filter(x=>x.status!=='REJECTED');
  const jp=jr.filter(x=>x.status==='PENDING'), ja=jr.filter(x=>x.status==='ACTIVE');
  const jrow=(x,btns)=>`<div class="row-between" style="padding:10px 0;border-top:1px solid var(--line,#eee);gap:8px"><div style="flex:1;min-width:120px"><b style="font-size:13.5px">${esc(x.name||'موظف')}</b><span style="display:block;font-size:12px;color:var(--ink-soft)">${x.status==='ACTIVE'?'في الفريق':'مستني موافقتك'}</span></div><span style="display:flex;gap:6px">${btns}</span></div>`;
  const teamBlock=(jp.length||ja.length)?`<h4 style="margin:14px 0 2px">طلبات الموظفين${jp.length?' ('+jp.length+')':''}</h4>${jp.map(x=>jrow(x,`<button class="btn btn-primary btn-sm" style="width:auto" onclick="tjApprove('${esc(x.id)}')">قبول</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="tjRemove('${esc(x.id)}')">رفض</button>`)).join('')}${ja.map(x=>jrow(x,`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="tjRemove('${esc(x.id)}')">شيل</button>`)).join('')}<p style="font-size:12px;line-height:1.8;color:var(--ink-soft);margin:8px 0 0">الموظف بيشتغل بحساب مقدم خدمة. لو لسه مسجلش، خليه يسجل كمقدم خدمة (حلاقة رجالي) وبعدين يبعت كود الفريق من «صفحتي» عشان ياخد كرسي وحجوزات.</p>`:'';
  const empNote=emp?`<div class="hint-box" style="margin-bottom:14px;font-size:12.5px;line-height:1.8">انت شغال عند <b>${esc((getMerchant(ch.shopId)||{}).businessName||'محل')}</b> كحلاق. الشاشة دي بتاعتك انت كصاحب نشاط: فعّل «كود الفريق» لو عندك محل وعايز تضيف حلاقين.</div>`:'';
  return `<div class="section-head"><h3>فريق المحل</h3></div>`
    +empNote+planCard+codeCard+commCard
    +`<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-user-group"></i> الموظفين</h3>${tjLabelHTML()}${pendRows}${actRows}${remRows}${teamBlock}</div>`
    +queueShopHTML({ownerChair:false});
}
function renderMerchantTeam(){ return shopTeamHTML()+osOwnerCardHTML(); }
window.chairPresence=async(bid,shopId,val)=>{
  if(!bid||!shopId||!['here','away'].includes(val)) return;
  try{ await setDoc(doc(db,'queueChairs',bid),{shopId,presence:val,...(val==='here'?{paused:false}:{}),updatedAt:nowMs()},{merge:true}); UI.toast(val==='here'?'الحلاق في المحل':'الحلاق مش في المحل'); }catch(e){ UI.toast('تعذّر التحديث'); }
};
window.chairPause=async(bid,on)=>{
  if(!bid) return;
  const mid=S.profile.merchantId;
  try{ await setDoc(doc(db,'queueChairs',bid),{shopId:mid,paused:!!on,updatedAt:nowMs()},{merge:true}); UI.toast(on?'الحلاق في استراحة':'الحلاق رجع'); }catch(e){ UI.toast('تعذّر التحديث'); }
};
window.chairSee=bid=>{ const el=document.getElementById('chairQ_'+bid); if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); return; } go('m_dashboard'); };
// المدير: بيوصله كارت يفتح منه شاشة المحل اللي هو مدير فيه
function loadMyManagerShop(){
  if(S.role!=='merchant'||!S.myMerchant||!S.myChair||!S.myChair.shopId) return;
  const sid=S.myChair.shopId;
  if(S._mgrShop&&S._mgrShop.id===sid&&S._mgrShop.at>Date.now()-60000) return;
  S._mgrShop={id:sid,at:Date.now(),data:null};
  getDoc(doc(db,'shops',sid)).then(d=>{ S._mgrShop={id:sid,at:Date.now(),data:d.exists()?d.data():null}; render(); }).catch(()=>{});
}
function managerCard(){
  if(S.role!=='merchant'||!S.myMerchant||!S.myChair||!S.myChair.shopId) return '';
  loadMyManagerShop();
  const d=(S._mgrShop&&S._mgrShop.data)||null;
  if(!d||!d.managerId||d.managerId!==S.myMerchant.id) return '';
  const sm=getMerchant(S.myChair.shopId);
  return `<div class="card" style="margin-bottom:14px"><h3><i class="fa-solid fa-user-tie"></i> انت مدير المحل</h3><p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">صاحب المحل خلاك مدير في <b>${esc((sm&&sm.businessName)||'المحل')}</b>. من هنا تفتح طوابير المحل وتسجل المدفوعات.</p><button class="btn btn-primary btn-sm" style="width:auto" onclick="openMerchant('${esc(S.myChair.shopId)}')">افتح شاشة المحل</button></div>`;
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
window.svcAdd=()=>{S.svcDraft=[...(S.svcDraft||(S.myServiceItems&&S.myServiceItems.items)||[]),{name:'',minutes:30,price:''}];renderMain();};
window.svcDel=i=>{const l=[...(S.svcDraft||(S.myServiceItems&&S.myServiceItems.items)||[])];l.splice(i,1);S.svcDraft=l;renderMain();};
window.svcEdit=(i,k,v)=>{const l=(S.svcDraft=[...(S.svcDraft||(S.myServiceItems&&S.myServiceItems.items)||[])].map(x=>({...x})));if(l[i])l[i][k]=v;};
window.svcSave=async()=>{
  const mid=S.profile.merchantId,items=Shop.cleanServices(S.svcDraft||(S.myServiceItems&&S.myServiceItems.items)||[]);
  try{ await setDoc(doc(db,'serviceItems',mid),{merchantId:mid,items,updatedAt:nowMs()}); S.svcDraft=null; UI.toast('تم حفظ الخدمات ✅'); renderMain(); }catch(e){ UI.toast('تعذّر الحفظ، حاول تاني.'); }
};
window.shopToggle=async on=>{
  const mid=S.profile.merchantId;
  const shopCode=(S.myShop&&S.myShop.code)||Shop.newCode();
  try{ await setDoc(doc(db,'shops',mid),{merchantId:mid,code:shopCode,status:on?'ACTIVE':'DISABLED',updatedAt:nowMs()}); tjMirror('shop',shopCode,mid,(S.myMerchant&&S.myMerchant.businessName)||'',!!on); UI.toast(on?'كود الفريق اشتغل ✅':'كود الفريق اتوقف'); }catch(e){ UI.toast('تعذّر الحفظ، حاول تاني.'); }
};
window.chairRequest=async()=>{
  const code=Shop.normCode(document.getElementById('shopJoinCode')?.value);
  if(!Shop.isCode(code)){UI.toast('الكود مش صحيح');return;}
  const me=S.profile.merchantId;
  try{
    const r=await getDocs(query(collection(db,'shops'),where('code','==',code)));
    const sh=r.docs.map(d=>d.data()).find(x=>x.status==='ACTIVE');
    if(!sh||sh.merchantId===me){UI.toast('الكود مش شغال');return;}
    // حلاق جديد بكود الفريق: بيتضاف على طول من غير موافقة. اللي صاحب المحل شاله بيتقفل عليه بنفس الكود.
    let cur=null;
    try{ const d=await getDoc(doc(db,'shopChairs',me)); cur=d.exists()?d.data():null; }catch(e){}
    const dec=Shop.joinDecision(cur,code);
    if(dec.action==='block'){
      UI.toast(dec.reason==='already'?'انت في فريق محل بالفعل':dec.reason==='pending'?'طلبك مستني موافقة صاحب المحل':'صاحب المحل شالك من الفريق، مش هتقدر ترجع بنفس الكود. كلّم صاحب المحل.');
      return;
    }
    if(dec.action==='rejoin') await deleteDoc(doc(db,'shopChairs',me));
    const myName=(S.myMerchant&&S.myMerchant.businessName)||'';
    let joined=true;
    try{ await setDoc(doc(db,'shopChairs',me),Shop.chairJoin(me,sh.merchantId,code,myName,nowMs())); }
    catch(err){
      // لو قواعد v64 لسه منتشرة لأ: بنرجع للطريقة القديمة (طلب مستني موافقة) بدل ما الانضمام يبوظ
      await setDoc(doc(db,'shopChairs',me),Shop.chairRequest(me,sh.merchantId,code,myName,nowMs()));
      joined=false;
    }
    // إشعار لصاحب المحل (من غير ما يوقف الانضمام لو الإشعار فشل)
    pushNotification('MERCHANT',sh.merchantId,joined?'حلاق جديد انضم بكود الفريق':'طلب انضمام حلاق',(myName||'حلاق')+(joined?' انضم لفريقك على على بابك':' عايز ينضم لمحلك')).catch(()=>{});
    UI.toast(joined?'اتضفت لفريق المحل ✅':'اتبعت الطلب لصاحب المحل ✅');
  }catch(e){ UI.toast(permMsg(e,'تعذّر الانضمام، حاول تاني.',34)); }
};
window.chairApprove=async bid=>{
  if(tjFullGuard()) return;
  try{
    if(teamOn()){ try{ await tjApply(S.profile.merchantId,b=>b.update(doc(db,'shopChairs',bid),{status:'ACTIVE',decidedAt:nowMs()}),1); UI.toast('تم القبول ✅'); return; }catch(e){} }
    await updateDoc(doc(db,'shopChairs',bid),{status:'ACTIVE',decidedAt:nowMs()}); UI.toast('تم القبول ✅');
  }catch(e){ UI.toast('تعذّر القبول'); }
};
window.chairRemove=async bid=>{
  const x=(S.shopChairsMine||[]).find(c=>c.barberId===bid||c.id===bid);
  const active=!!(x&&x.status==='ACTIVE');
  if(!await uiConfirm(active?'تشيل الحلاق ده من فريق المحل؟ مش هيرجع ينضم بنفس الكود غير لما تسمح له.':'متأكد؟')) return;
  try{
    // الحلاق الشغال بيتسجّل «مشال» بدل الحذف، عشان ميقدرش يرجع بنفس الكود لوحده
    if(active){
      if(teamOn()){ try{ await tjApply(S.profile.merchantId,b=>b.update(doc(db,'shopChairs',bid),Shop.chairRemoval(x.code,nowMs())),-1); UI.toast('اتشال من الفريق'); return; }catch(e){} }
      try{ await updateDoc(doc(db,'shopChairs',bid),Shop.chairRemoval(x.code,nowMs())); UI.toast('اتشال من الفريق'); return; }
      catch(e){ /* قواعد v64 لسه منتشرة لأ: بنحذف زي الأول */ }
      await deleteDoc(doc(db,'shopChairs',bid)); UI.toast('اتشال من الفريق');
      return;
    }
    await deleteDoc(doc(db,'shopChairs',bid)); UI.toast('تم');
  }catch(e){ UI.toast(permMsg(e,'تعذّر التنفيذ',35)); }
};
// صاحب المحل يسمح لحلاق شاله إنه ينضم تاني بنفس الكود
window.chairAllow=async bid=>{
  if(!await uiConfirm('تسمح له ينضم تاني بنفس الكود؟')) return;
  try{ await deleteDoc(doc(db,'shopChairs',bid)); UI.toast('مسموح له ينضم تاني ✅'); }
  catch(e){ UI.toast(permMsg(e,'تعذّر التنفيذ',36)); }
};

/* ===== أكاديمية رياضية (مالك): فرق + أكواد تعيين الكباتن. مخفية لحد ما academiesEnabled يتفتح، وبتحتاج قواعد v22 منشورة ===== */
function acActive(){ return S.role==='merchant'&&S.myMerchant&&Services.isAcademy(S.myMerchant)&&Services.academiesEnabled(S.settings)&&!!S.profile.merchantId; }
function acSubscribe(mid){
  if(S.acSub===mid) return; S.acSub=mid;
  const q=(ref,fn)=>S.unsubs.push(onSnapshot(ref,fn,()=>{S.acErr=true;render();}));
  q(query(collection(db,'academyTeams'),where('academyId','==',mid)),snap=>{S.acTeams=snap.docs.map(d=>({...d.data(),id:d.id}));S.acErr=false;render();});
  q(query(collection(db,'staffInvites'),where('academyId','==',mid)),snap=>{S.acInvites=snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.expiresAt||0)-(a.expiresAt||0));render();});
  q(query(collection(db,'academyStaff'),where('academyId','==',mid)),snap=>{S.acStaff=snap.docs.map(d=>({...d.data(),id:d.id}));render();});
  q(query(collection(db,'teamInvites'),where('academyId','==',mid)),snap=>{S.acTInv=snap.docs.map(d=>({...d.data(),id:d.id}));render();});
  q(query(collection(db,'academyPlayers'),where('academyId','==',mid)),snap=>{S.acPlayers=snap.docs.map(d=>({id:d.id,teamId:d.data().teamId,status:d.data().status,firstName:d.data().firstName,ageGroup:d.data().ageGroup}));render();});
  q(query(collection(db,'academyAttendance'),where('academyId','==',mid)),snap=>{S.acSessions=snap.docs.map(d=>({...d.data(),id:d.id}));render();});
  acSubsSubscribe(mid);
}
// اشتراكات اللاعبين (تاريخ مدفوع لحد + تليفون ولي الأمر). مجموعة academySubs محتاجة قواعد v26.
function acSubsSubscribe(mid){
  if(S.acSubsMid===mid) return; S.acSubsMid=mid;
  (S.acSubsUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.acSubsUnsub=[];
  S.acSubsUnsub.push(onSnapshot(query(collection(db,'academySubs'),where('academyId','==',mid)),
    snap=>{ S.acSubs={}; snap.docs.forEach(d=>{S.acSubs[d.id]={...d.data(),id:d.id};}); S.acSubsErr=false; render(); },
    ()=>{ S.acSubs=S.acSubs||{}; S.acSubsErr=true; render(); }));
}
// قائمة انتظار الفرق (مجموعة academyWaitlist — محتاجة قواعد v41). لو القواعد لسه قديمة، الكارت بيقول كده وبس.
function acWaitlistSubscribe(mid){
  if(S.acWlMid===mid) return; S.acWlMid=mid;
  (S.acWlUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.acWlUnsub=[];
  S.acWlUnsub.push(onSnapshot(query(collection(db,'academyWaitlist'),where('academyId','==',mid)),
    snap=>{ S.acWait=snap.docs.map(d=>({...d.data(),id:d.id})); S.acWaitErr=false; render(); },
    ()=>{ S.acWait=S.acWait||[]; S.acWaitErr=true; render(); }));
}
// ملاحظات اللاعبين (مجموعة academyNotes — محتاجة قواعد v41). لو القواعد قديمة، الكارت بيقول كده وبس.
function acNotesSubscribe(mid){
  if(S.acNoteMid===mid) return; S.acNoteMid=mid;
  (S.acNoteUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.acNoteUnsub=[];
  S.acNoteUnsub.push(onSnapshot(query(collection(db,'academyNotes'),where('academyId','==',mid)),
    snap=>{ S.acNotes=snap.docs.map(d=>({...d.data(),id:d.id})); S.acNoteErr=false; render(); },
    ()=>{ S.acNotes=S.acNotes||[]; S.acNoteErr=true; render(); }));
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
/* ===== أكاديمية: اشتراكات اللاعبين — مدفوع لحد + تذكير واتساب بضغطة (تاريخ بس، من غير أي مبلغ) ===== */
function acSubsCard(){
  if(!acActive()) return '';
  const now=Date.now(), players=(S.acPlayers||[]).filter(p=>p.status==='ACTIVE');
  const teamName=id=>((S.acTeams||[]).find(t=>t.id===id)||{}).name||'';
  const rows=players.map(p=>{const sub=(S.acSubs||{})[p.id]||{};return {id:p.id,name:p.firstName,teamId:p.teamId,team:teamName(p.teamId),paidUntil:sub.paidUntil||'',parentPhone:sub.parentPhone||''};});
  const due=AcSubs.dueSoon(rows,now);
  const draft=(r,k)=>{const d=(S.acSubDraft||{})[r.id]; return d&&d[k]!==undefined?d[k]:r[k];};
  const chip=st=>{const c=st==='EXPIRED'?'var(--danger)':st==='SOON'?'#b8860b':'var(--ink-soft)';return `<span style="font-size:11px;color:${c};white-space:nowrap">${esc(AcSubs.SUB_STATE_LABEL[st])}</span>`;};
  const rowHTML=r=>{
    const st=AcSubs.subState(draft(r,'paidUntil'),now);
    const link=AcSubs.waLink(draft(r,'parentPhone'),AcSubs.reminderText({playerName:r.name,academyName:(S.myMerchant&&S.myMerchant.businessName)||'',paidUntil:draft(r,'paidUntil')}));
    return `<div style="padding:8px 0;border-top:1px solid var(--line,#eee)">
      <div class="row-between"><span style="font-size:13px"><b>${esc(r.name)}</b>${r.team?` <span style="font-size:11px;color:var(--ink-soft)">${esc(r.team)}</span>`:''}${r.paidUntil?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">مدفوع لحد <bdi dir="ltr">${esc(r.paidUntil.split('-').reverse().join('/'))}</bdi></span>`:''}</span>${chip(st)}</div>
      <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">
        <input type="text" inputmode="numeric" dir="ltr" placeholder="يوم/شهر/سنة" value="${esc(arDateText(draft(r,'paidUntil')))}" style="flex:1;min-width:0;width:auto" oninput="acSubDate('${esc(r.id)}',this.value)" aria-label="مدفوع لحد — يوم/شهر/سنة">
        <input type="tel" inputmode="tel" value="${esc(draft(r,'parentPhone'))}" placeholder="واتساب ولي الأمر" style="flex:1;min-width:0;width:auto" oninput="acSubDraft('${esc(r.id)}','parentPhone',this.value)" aria-label="تليفون ولي الأمر">
      </div>
      <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;align-items:center">
        <button class="btn btn-primary btn-sm" style="width:auto" onclick="acSubSave('${esc(r.id)}')">حفظ</button>
        ${link?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(link)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> تذكير واتساب</a>`:'<span style="font-size:11.5px;color:var(--ink-soft)">اكتب رقم واتساب صحيح، وبعد الحفظ يظهر زرار التذكير</span>'}
      </div></div>`;
  };
  const list=S.acSubsAll?rows:due;
  const body=S.acSubsErr?`<p class="hint-box" style="margin:8px 0">قسم الاشتراكات محتاج تحديث قواعد Firestore (v26) قبل ما يشتغل. باقي الأكاديمية شغالة عادي.</p>`
    :(players.length?(list.length?list.map(rowHTML).join(''):`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">مفيش اشتراكات محتاجة متابعة دلوقتي.</p>`):`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">لسه مفيش لاعبين مقيدين.</p>`);
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-hourglass-half"></i> اشتراكات قربت تخلص</h3>${players.length>due.length?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acSubsToggleAll()">${S.acSubsAll?'قربت تخلص بس':'كل اللاعبين'}</button>`:''}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">حدّد مدفوع لحد إمتى ورقم واتساب ولي الأمر، والتذكير بيتبعت بضغطة واحدة. نص الرسالة فيه التاريخ بس، من غير أي مبلغ أو طلب دفع.</p>
    ${body}</div>`;
}
window.acSubsToggleAll=()=>{ S.acSubsAll=!S.acSubsAll; renderMain(); };
window.acSubDraft=(pid,k,v)=>{ S.acSubDraft=S.acSubDraft||{}; S.acSubDraft[pid]=S.acSubDraft[pid]||{}; S.acSubDraft[pid][k]=v; };
// خانة التاريخ: بنحفظ النص زي ما المستخدم كتبه، والتحويل لـYYYY-MM-DD بيحصل وقت الحفظ
window.acSubDate=(pid,v)=>{ S.acSubDraft=S.acSubDraft||{}; S.acSubDraft[pid]=S.acSubDraft[pid]||{}; S.acSubDraft[pid].paidUntil=v; };
window.acSubSave=async pid=>{
  const mid=S.profile.merchantId; if(!acActive()||!mid||!S.user) return;
  const p=(S.acPlayers||[]).find(x=>x.id===pid); if(!p){UI.toast('اللاعب مش موجود');return;}
  const d=(S.acSubDraft||{})[pid]||{}, cur=(S.acSubs||{})[pid]||{};
  const rawPaid=d.paidUntil!==undefined?d.paidUntil:(cur.paidUntil||'');
  const paid=arDateParse(rawPaid);
  if(paid===null){ UI.toast('التاريخ مش صحيح — اكتبه يوم/شهر/سنة، مثال 30/11/2026'); return; }
  const r=AcSubs.buildSubDoc({academyId:mid,playerId:pid,teamId:p.teamId,paidUntil:paid,parentPhone:d.parentPhone!==undefined?d.parentPhone:(cur.parentPhone||'')},S.user.uid);
  if(!r.ok){UI.toast(r.error);return;}
  try{ await setDoc(doc(db,'academySubs',pid),{...r.data,updatedAt:serverTimestamp()}); if(S.acSubDraft) delete S.acSubDraft[pid]; UI.toast('تم الحفظ ✅'); renderMain(); }
  catch(e){ UI.toast(e.code==='permission-denied'?'لازم قواعد v26 تتشال الأول':'تعذّر الحفظ، حاول تاني.'); }
};
/* ===== أكاديمية: قائمة انتظار الفرق — اللي مستني مكان، وكود القيد يتنبعتله بواتساب (من غير أي مبالغ) ===== */
function acWaitlistCard(){
  if(!acActive()) return '';
  const teams=(S.acTeams||[]).filter(t=>t.active!==false);
  if(!teams.length) return '';
  const mid=S.profile.merchantId; acWaitlistSubscribe(mid);
  const now=Date.now();
  const teamId=(S.acWlTeam&&teams.some(t=>t.id===S.acWlTeam))?S.acWlTeam:teams[0].id;
  const team=teams.find(t=>t.id===teamId)||teams[0];
  const all=(S.acWait||[]).filter(e=>e&&e.teamId===team.id);
  const cnt=AcWait.countByStatus(all), left=AcWait.placesLeft(team,S.acPlayers||[]);
  const inv=AcOwner.activeTeamInvite(S.acTInv,team.id,now);
  const d=S.acWlDraft;
  const chips=teams.map(t=>`<button type="button" class="bk-grade ${t.id===team.id?'active':''}" style="width:auto" onclick="acWlTeamSet('${esc(t.id)}')">${esc(t.name)}</button>`).join('');
  const form=d?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:10px;margin:8px 0">
    <div class="field" style="margin:0"><label>اسم اللاعب</label><input value="${esc(d.name||'')}" maxlength="${AcWait.MAX_NAME}" placeholder="الاسم" oninput="acWlField('name',this.value)"></div>
    <div class="field" style="margin:8px 0 0"><label>واتساب ولي الأمر</label><input type="tel" inputmode="tel" dir="ltr" value="${esc(d.phone||'')}" placeholder="01xxxxxxxxx" oninput="acWlField('phone',this.value)"></div>
    <div class="field" style="margin:8px 0 0"><label>ملاحظة (اختياري)</label><input value="${esc(d.note||'')}" maxlength="${AcWait.MAX_NOTE}" placeholder="مثلاً: مستني مكان في فريق السن ده" oninput="acWlField('note',this.value)"></div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acWlAdd()">إضافة للانتظار</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acWlCancel()">إلغاء</button></div></div>`:'';
  const statusChip=e=>{ const c=e.status==='WAITING'?'#b8860b':'var(--ink-soft)';
    return `<span style="font-size:11px;color:${c};white-space:nowrap">${esc(AcWait.STATUS_LABEL[e.status]||'')}</span>`; };
  const rowHTML=e=>{
    const wa=(e.status!=='JOINED'&&inv)?AcSubs.waLink(e.phone,AcWait.inviteText({playerName:e.name,academyName:(S.myMerchant&&S.myMerchant.businessName)||'',teamName:team.name,code:inv.id})):'';
    return `<div style="padding:8px 0;border-top:1px solid var(--line,#eee)">
      <div class="row-between"><span style="font-size:13px"><b>${esc(e.name)}</b> ${statusChip(e)}<span style="display:block;font-size:11.5px;color:var(--ink-soft)" dir="ltr">${esc(e.phone)}</span>${e.note?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(e.note)}</span>`:''}</span>
        <span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${wa?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(wa)}" target="_blank" rel="noopener" onclick="acWlMarkInvited('${esc(e.id)}')"><i class="fa-brands fa-whatsapp"></i> كود القيد</a>`:''}${e.status==='WAITING'?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acWlStatus('${esc(e.id)}','JOINED')">بقى لاعب</button>`:''}${e.status!=='WAITING'?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acWlStatus('${esc(e.id)}','WAITING')">رجّعه للانتظار</button>`:''}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acWlDel('${esc(e.id)}')"><i class="fa-solid fa-trash"></i></button></span></div></div>`;
  };
  const rows=AcWait.sortEntries(AcWait.filterEntries(all,S.acWlQ||''));
  let body;
  if(S.acWaitErr) body=`<p class="hint-box" style="margin:8px 0">قائمة الانتظار محتاجة قواعد Firestore v41 تتنشر الأول. باقي الأكاديمية شغالة عادي.</p>`;
  else if(!all.length) body=`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">مفيش حد مستني في الفريق ده. لما الفريق يبقى مليان سجّل اللي مستني هنا.</p>`;
  else body=(rows.length?rows.map(rowHTML).join(''):`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">مفيش حد بالاسم أو الرقم ده.</p>`);
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-hourglass-start"></i> قائمة الانتظار <span style="font-size:12px;color:var(--ink-soft)">(${cnt.WAITING} مستني)</span></h3>${d?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="acWlNew()"><i class="fa-solid fa-plus"></i> مستني</button>`}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">اللي مستني مكان في فريق مليان. لما يتفضى مكان، ابعتله كود القيد بضغطة واتساب. الرسالة فيها الاسم والفريق والكود بس — من غير أي مبالغ.</p>
    <div class="bk-grades" style="margin:8px 0">${chips}</div>
    <div class="hint-box" style="margin:8px 0">${left>0?`فاضل <b>${left}</b> مكان في الفريق`:`الفريق مليان (${esc(team.capacity)})`}${inv?` · كود القيد الشغال <b class="admin-code" dir="ltr">${esc(inv.id)}</b>`:' · مفيش كود قيد شغال — اعمله من كارت الفرق فوق'}</div>
    ${all.length?`<input class="ck-input" value="${esc(S.acWlQ||'')}" placeholder="ابحث بالاسم أو الرقم" style="margin:0 0 8px" oninput="acWlSearch(this.value)">`:''}
    ${form}${body}</div>`;
}
window.acWlTeamSet=id=>{ S.acWlTeam=id; S.acWlQ=''; S.acWlDraft=null; renderMain(); };
window.acWlSearch=v=>{ S.acWlQ=v; renderMain(); };
window.acWlNew=()=>{ S.acWlDraft={name:'',phone:'',note:''}; renderMain(); };
window.acWlCancel=()=>{ S.acWlDraft=null; renderMain(); };
window.acWlField=(k,v)=>{ if(S.acWlDraft) S.acWlDraft[k]=v; };
window.acWlAdd=async()=>{
  const mid=S.profile.merchantId, teams=(S.acTeams||[]).filter(t=>t.active!==false);
  if(!acActive()||!mid||!S.user||!teams.length) return;
  const teamId=(S.acWlTeam&&teams.some(t=>t.id===S.acWlTeam))?S.acWlTeam:teams[0].id;
  const d=S.acWlDraft||{};
  const r=AcWait.buildEntry({academyId:mid,teamId,name:d.name,phone:d.phone,note:d.note},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{ await addDoc(collection(db,'academyWaitlist'),{...r.data,createdAt:serverTimestamp()}); S.acWlDraft=null; UI.toast('اتضاف للانتظار ✅'); renderMain(); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',41)); }
};
window.acWlStatus=async(id,st)=>{
  if(!acActive()) return;
  try{ await updateDoc(doc(db,'academyWaitlist',id),{status:st,updatedAt:serverTimestamp()}); UI.toast('اتحدّث ✅'); }
  catch(e){ UI.toast(permMsg(e,'تعذّر التحديث',41)); }
};
window.acWlMarkInvited=id=>{ if(!acActive()) return; updateDoc(doc(db,'academyWaitlist',id),{status:'INVITED',updatedAt:serverTimestamp()}).catch(()=>{}); };
window.acWlDel=async id=>{ if(!acActive()||!await uiConfirm('تحذف الاسم من قائمة الانتظار؟')) return;
  try{ await deleteDoc(doc(db,'academyWaitlist',id)); UI.toast('اتحذف'); }catch(e){ UI.toast('تعذّر الحذف'); } };
/* ===== أكاديمية: متابعة اللاعبين — نسبة الحضور من آخر حصص مسجّلة + متابعة غياب بواتساب (من غير أي مبالغ) ===== */
function acAttMapFor(teamId){ return (S.acAttMaps||{})[teamId]||null; }
async function acAttLoad(teamId){
  if(!acActive()||!S.user||S.acAttLoading) return;
  S.acAttLoading=teamId; S.acAttErr=false; renderMain();
  const sess=AcPlayers.sessionsFor(S.acSessions||[],teamId,AcPlayers.CYCLE_WINDOW);
  let err=false;
  const got=await Promise.all(sess.map(s=>getDocs(collection(db,'academyAttendance',s.id,'records')).then(sn=>{
    const rec={}; sn.docs.forEach(d=>{ rec[d.id]=d.data().present===true; });
    return {date:s.date,records:rec};
  }).catch(()=>{ err=true; return null; })));
  const entries=got.filter(Boolean);
  S.acAttMaps=S.acAttMaps||{}; S.acAttMaps[teamId]=AcPlayers.collect(entries);
  S.acAttErr=err; S.acAttLoading=false; renderMain();
}
// الفريق الافتراضي في شاشات الأكاديمية: أول فريق فيه لاعبين مقيدين، ولو مفيش، أول فريق
function acDefaultTeamId(teams,players){
  const ps=(players||[]).filter(p=>p&&p.status==='ACTIVE');
  const withPlayers=(teams||[]).find(t=>ps.some(p=>p.teamId===t.id));
  return ((withPlayers||(teams||[])[0])||{id:''}).id;
}
// إدخال تاريخ بالعربي: بيتعرض ويتقرا يوم/شهر/سنة، وبيتخزن YYYY-MM-DD (نفس صيغة باقي التطبيق)
function arDateText(v){
  const t=String(v||'').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(t)?t.split('-').reverse().join('/'):t;
}
function arDateParse(v){
  const t=String(v||'').trim();
  if(!t) return '';
  const m=/^(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{4})$/.exec(t);
  if(!m) return null;
  const dd=+m[1],mm=+m[2],yy=+m[3];
  if(mm<1||mm>12||dd<1||dd>31) return null;
  const d=new Date(Date.UTC(yy,mm-1,dd));
  if(d.getUTCDate()!==dd||d.getUTCMonth()!==mm-1) return null;
  return `${yy}-${String(mm).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;
}
function acPlayersCard(){
  if(!acActive()) return '';
  const teams=(S.acTeams||[]).filter(t=>t.active!==false);
  if(!teams.length) return '';
  const now=Date.now();
  const teamId=(S.acAttTeam&&teams.some(t=>t.id===S.acAttTeam))?S.acAttTeam:acDefaultTeamId(teams,S.acPlayers);
  const map=acAttMapFor(teamId);
  if(!map&&S.acAttLoading!==teamId&&S.acAttReq!==teamId){ S.acAttReq=teamId; setTimeout(()=>acAttLoad(teamId),0); }
  const base=AcPlayers.filterPlayers((S.acPlayers||[]).filter(p=>p.status==='ACTIVE'&&p.teamId===teamId).map(p=>({id:p.id,name:p.firstName||''})),S.acAttQ||'');
  const rows=AcPlayers.sortPlayers(base.map(p=>({...p,sum:AcPlayers.summaryFor((map||{})[p.id]||[]),sub:(S.acSubs||{})[p.id]||{}})));
  const chips=teams.map(t=>`<button type="button" class="bk-grade ${t.id===teamId?'active':''}" style="width:auto" onclick="acAttTeamSet('${esc(t.id)}')">${esc(t.name)}</button>`).join('');
  const stateChip=sum=>{ const st=AcPlayers.stateOf(sum), c=st==='LOW'?'var(--danger)':st==='GOOD'?'var(--ink-soft)':'var(--ink-soft)';
    return `<span style="font-size:11px;color:${c};white-space:nowrap">${esc(AcPlayers.STATE_LABEL[st])}</span>`; };
  const rowHTML=r=>{
    const wa=(r.sum.lastAbsent&&AcSubs.phoneOk(r.sub.parentPhone))
      ?AcSubs.waLink(r.sub.parentPhone,AcPlayers.followupText({playerName:r.name,academyName:(S.myMerchant&&S.myMerchant.businessName)||'',date:r.sum.lastAbsent,rate:r.sum.rate}))
      :'';
    const subSt=AcSubs.subState(r.sub.paidUntil,now);
    return `<div style="padding:8px 0;border-top:1px solid var(--line,#eee)">
      <div class="row-between"><span style="font-size:13px"><b>${esc(r.name)}</b> ${stateChip(r.sum)}${cycLine(AcPlayers.cycleOf((map||{})[r.id]||[]))}${subSt!=='OK'?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">اشتراك: ${esc(AcSubs.SUB_STATE_LABEL[subSt])}</span>`:''}</span>
        <span style="font-size:12px;color:var(--ink-soft);white-space:nowrap">${r.sum.days?`حضر ${r.sum.present} من ${r.sum.days} · ${r.sum.rate}%`:'مفيش حصص'}</span></div>
      ${r.sum.lastAbsent?`<div style="font-size:11.5px;color:var(--ink-soft)">آخر غياب <bdi dir="ltr">${esc(AcPlayers.fmtDate(r.sum.lastAbsent))}</bdi></div>`:''}
      ${wa?`<div style="margin-top:6px"><a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(wa)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> متابعة غياب</a></div>`:''}
    </div>`;
  };
  let body;
  if(S.acAttErr) body=`<p class="hint-box" style="margin:8px 0">حضور اللاعبين محتاج قواعد Firestore محدثة. باقي الأكاديمية شغالة عادي.</p>`;
  else if(S.acAttLoading===teamId) body=`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">بنحمّل حضور آخر الحصص…</p>`;
  else if(!base.length) body=`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">${(S.acAttQ||'').trim()?'مفيش لاعب بالاسم ده في الفريق.':'مفيش لاعبين مقيدين في الفريق ده لسه. كود القيد في كارت الفرق فوق.'}</p>`;
  else if(!rows.some(r=>r.sum.days)) body=`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">لسه مفيش حصص مسجّلة للفريق ده. الكابتن بيسجّل الحضور من شاشته، وبعدها النسب هتظهر هنا.</p>`;
  else body=rows.map(rowHTML).join('');
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-user-check"></i> متابعة اللاعبين</h3>${(S.acAttMaps||{})[teamId]?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acAttRefresh()"><i class="fa-solid fa-rotate"></i> تحديث</button>`:''}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">كل ٨ حصص = دورة لكل لاعب، والمربعات بتوضح الحصص اللي اتسجلت في الدورة الحالية، ولما تكمل ٨ بتبدأ دورة جديدة لوحدها. النسبة من آخر ٨ حصص مسجّلة. زرار الواتساب بيبعت لولي الأمر رسالة غياب فيها الاسم والتاريخ والنسبة — من غير أي مبالغ.</p>
    <div class="bk-grades" style="margin:8px 0">${chips}</div>
    ${base.length>1?`<input class="ck-input" value="${esc(S.acAttQ||'')}" placeholder="ابحث باسم اللاعب" style="margin:0 0 8px" oninput="acAttSearch(this.value)">`:''}
    ${body}</div>`;
}
window.acAttTeamSet=id=>{ S.acAttTeam=id; S.acAttQ=''; renderMain(); };
window.acAttSearch=v=>{ S.acAttQ=v; renderMain(); };
window.acAttRefresh=()=>{ const t=S.acAttTeam; S.acAttMaps={}; S.acAttReq=''; S.acAttLoading=false; S.acAttTeam=t; renderMain(); };
/* ===== أكاديمية: ملاحظات اللاعبين — تقدم/سلوك/انتظام لكل لاعب، عند المالك والطاقم بس (من غير أي مبالغ) ===== */
function acNotesCard(){
  if(!acActive()) return '';
  const teams=(S.acTeams||[]).filter(t=>t.active!==false);
  if(!teams.length) return '';
  const mid=S.profile.merchantId; acNotesSubscribe(mid);
  const teamId=(S.acNoteTeam&&teams.some(t=>t.id===S.acNoteTeam))?S.acNoteTeam:acDefaultTeamId(teams,S.acPlayers);
  const players=(S.acPlayers||[]).filter(p=>p&&p.status==='ACTIVE'&&p.teamId===teamId);
  const pid=S.acNotePlayer&&players.some(p=>p.id===S.acNotePlayer)?S.acNotePlayer:'';
  const nameOf=id=>{const p=(S.acPlayers||[]).find(x=>x&&x.id===id); return (p&&p.firstName)||'';};
  const all=(S.acNotes||[]).filter(n=>n&&players.some(p=>p.id===n.playerId));
  const rows=AcNotes.sortNotes(AcNotes.filterNotes(all,pid,S.acNoteQ||''));
  const cnt=AcNotes.countByPlayer(all);
  const d=S.acNoteDraft||{};
  const chips=teams.map(t=>`<button type="button" class="bk-grade ${t.id===teamId?'active':''}" style="width:auto" onclick="acNoteTeamSet('${esc(t.id)}')">${esc(t.name)}</button>`).join('');
  const opts=`<option value="">كل اللاعبين</option>`+players.map(p=>`<option value="${esc(p.id)}"${p.id===pid?' selected':''}>${esc(p.firstName||'')}${cnt[p.id]?` (${cnt[p.id]})`:''}</option>`).join('');
  const form=players.length?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:10px;margin:8px 0">
    <div class="field" style="margin:0"><label>اللاعب</label><select onchange="acNoteField('playerId',this.value)"><option value="">اختار لاعب</option>${players.map(p=>`<option value="${esc(p.id)}"${p.id===(d.playerId||pid)?' selected':''}>${esc(p.firstName||'')}</option>`).join('')}</select></div>
    <div class="field" style="margin:8px 0 0"><label>نوع الملاحظة</label><select onchange="acNoteField('kind',this.value)">${AcNotes.KINDS.map(k=>`<option value="${k}"${k===(d.kind||'PROGRESS')?' selected':''}>${esc(AcNotes.KIND_LABEL[k])}</option>`).join('')}</select></div>
    <div class="field" style="margin:8px 0 0"><label>الملاحظة</label><input value="${esc(d.text||'')}" maxlength="${AcNotes.MAX_TEXT}" placeholder="مثلاً: اتحسن في السباحة، محتاج ياخد باله من التمرين" oninput="acNoteField('text',this.value)"></div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acNoteAdd()">حفظ الملاحظة</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acNoteCancel()">إلغاء</button></div></div>`:'';
  const rowHTML=n=>`<div style="padding:8px 0;border-top:1px solid var(--line,#eee)">
    <div class="row-between"><span style="font-size:13px"><b>${esc(nameOf(n.playerId)||'لاعب')}</b> <span style="font-size:11px;color:var(--ink-soft)">${esc(AcNotes.KIND_LABEL[n.kind]||'')}</span>
      <span style="display:block;font-size:12.5px;color:var(--ink)">${esc(n.text||'')}</span></span>
      <button class="btn btn-ghost btn-sm" style="width:auto" onclick="acNoteDel('${esc(n.id)}')"><i class="fa-solid fa-trash"></i></button></div></div>`;
  let body;
  if(S.acNoteErr) body=`<p class="hint-box" style="margin:8px 0">ملاحظات اللاعبين محتاجة قواعد Firestore v41 تتنشر الأول. باقي الأكاديمية شغالة عادي.</p>`;
  else if(!players.length) body=`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">مفيش لاعبين مقيدين في الفريق ده لسه.</p>`;
  else if(!all.length) body=`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">لسه مفيش ملاحظات. اكتب أول ملاحظة عن لاعب وهتظهر هنا.</p>`;
  else body=(rows.length?rows.map(rowHTML).join(''):`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0">مفيش ملاحظة بالكلام ده.</p>`);
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-note-sticky"></i> ملاحظات اللاعبين <span style="font-size:12px;color:var(--ink-soft)">(${all.length})</span></h3></div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">ملاحظات التقدم والسلوك لكل لاعب، بتشوفها انت والطاقم بس — مش ظاهرة لولي الأمر ولا لأي أكاديمية تانية. من غير أي مبالغ.</p>
    <div class="bk-grades" style="margin:8px 0">${chips}</div>
    ${players.length?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px"><select style="flex:1;min-width:0" onchange="acNotePlayer(this.value)">${opts}</select><input class="ck-input" value="${esc(S.acNoteQ||'')}" placeholder="ابحث في الملاحظات" style="flex:1;min-width:0" oninput="acNoteSearch(this.value)"></div>`:''}
    ${form}${body}</div>`;
}
window.acNoteTeamSet=id=>{ S.acNoteTeam=id; S.acNotePlayer=''; S.acNoteQ=''; S.acNoteDraft=null; renderMain(); };
window.acNotePlayer=id=>{ S.acNotePlayer=id; renderMain(); };
window.acNoteSearch=v=>{ S.acNoteQ=v; renderMain(); };
window.acNoteField=(k,v)=>{ S.acNoteDraft=S.acNoteDraft||{}; S.acNoteDraft[k]=v; renderMain(); };
window.acNoteCancel=()=>{ S.acNoteDraft=null; renderMain(); };
window.acNoteAdd=async()=>{
  const mid=S.profile.merchantId; if(!acActive()||!mid||!S.user) return;
  const d=S.acNoteDraft||{};
  const pid=d.playerId||S.acNotePlayer;
  const p=(S.acPlayers||[]).find(x=>x&&x.id===pid);
  if(!p){ UI.toast('اختار اللاعب الأول'); return; }
  const r=AcNotes.buildNote({academyId:mid,teamId:p.teamId,playerId:p.id,kind:d.kind,text:d.text},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{ await addDoc(collection(db,'academyNotes'),{...r.data,createdAt:serverTimestamp()}); S.acNoteDraft=null; UI.toast('اتحفظت الملاحظة ✅'); renderMain(); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',41)); }
};
window.acNoteDel=async id=>{ if(!acActive()||!await uiConfirm('تحذف الملاحظة؟')) return;
  try{ await deleteDoc(doc(db,'academyNotes',id)); UI.toast('اتحذفت'); }catch(e){ UI.toast('تعذّر الحذف'); } };
function acTeamCodeRow(t,now){
  const n=AcOwner.enrolledCount(S.acPlayers,t.id),inv=AcOwner.activeTeamInvite(S.acTInv,t.id,now);
  const head=`<div style="font-size:12px;margin-top:4px">المقيدين: <b>${n}</b> من ${esc(t.capacity)}</div>`;
  if(!t.active) return head;
  if(!inv) return head+`<div style="margin-top:6px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acNewTeamCode('${esc(t.id)}')">كود قيد اللاعبين</button></div>`;
  const share=AcOwner.enrollShareText({code:inv.id,academyName:(S.myMerchant&&S.myMerchant.businessName)||'',teamName:t.name});
  return head+`<div style="margin-top:6px"><b class="admin-code" dir="ltr" style="display:inline-block">${esc(inv.id)}</b> <span style="font-size:11.5px;color:var(--ink-soft)">أماكن ${AcOwner.placesLeft(inv)} · باقي ${AcOwner.daysLeft(inv,now)} يوم</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><a class="btn btn-primary btn-sm" style="width:auto;display:inline-flex" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(share)}"><i class="fa-brands fa-whatsapp"></i> مشاركة واتساب</a><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acCopyCode('${esc(inv.id)}')">نسخ الكود</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acRevokeTeamCode('${esc(inv.id)}')">إلغاء</button></div><div style="font-size:11.5px;color:var(--ink-soft);margin-top:4px">الرابط بيفتح التطبيق والكود متعبّي — زرار «رابط الدعوة» بينسخه.</div>`;
}
window.acNewTeamCode=async tid=>{
  const t=S.acTeams.find(x=>x.id===tid); if(!t||!acActive()) return;
  if(AcOwner.activeTeamInvite(S.acTInv,tid,Date.now())){UI.toast('في كود شغال للفريق ده');return;}
  const r=AcOwner.buildTeamInvite(t,S.profile.merchantId,S.user.uid,Date.now(),AcOwner.suggestedPlaces(t,S.acPlayers));
  if(!r.ok){UI.toast(r.error);return;}
  const code=AcOwner.newCode();
  try{ await setDoc(doc(db,'teamInvites',code),{...r.data,createdAt:serverTimestamp()}); UI.toast('كود القيد: '+code+' (لحد ٣٠ يوم)'); }catch(e){ UI.toast('تعذّر إنشاء الكود، حاول تاني.'); }
};
window.acRevokeTeamCode=async code=>{ if(!acActive()||!await uiConfirm('إلغاء كود القيد؟')) return; try{ await updateDoc(doc(db,'teamInvites',code),{revoked:true}); UI.toast('الكود اتلغى'); }catch(e){ UI.toast('تعذّر الإلغاء'); } };
window.acNewTeam=()=>{S.acDraft={id:'',name:'',sport:'',ageGroup:'',capacity:'20',schedule:[{day:'',from:'17:00',to:'18:30'}]};renderMain();};
window.acEditTeam=id=>{const t=S.acTeams.find(x=>x.id===id);if(!t)return;S.acDraft={id,name:t.name,sport:t.sport,ageGroup:t.ageGroup,capacity:String(t.capacity),schedule:(t.schedule||[]).map(x=>({...x})),createdAt:t.createdAt};renderMain();};
window.acCancel=()=>{S.acDraft=null;renderMain();};
window.acField=(k,v)=>{if(S.acDraft)S.acDraft[k]=v;};
window.acSlot=(i,k,v)=>{if(S.acDraft&&S.acDraft.schedule[i])S.acDraft.schedule[i][k]=v;};
window.acSlotAdd=()=>{if(S.acDraft&&S.acDraft.schedule.length<AcOwner.MAX_SLOTS){S.acDraft.schedule.push({day:'',from:'17:00',to:'18:30'});renderMain();}};
window.acSlotDel=i=>{if(S.acDraft){S.acDraft.schedule.splice(i,1);renderMain();}};
window.acSaveTeam=async()=>{
  const d=S.acDraft,mid=S.profile.merchantId; if(!d||!acActive()) return;
  const cur=d.id?S.acTeams.find(x=>x.id===d.id):null;
  const r=AcOwner.buildTeam(d,mid,cur?cur.active:true);
  if(!r.ok){UI.toast(r.error);return;}
  try{
    if(cur) await setDoc(doc(db,'academyTeams',d.id),{...r.data,createdAt:cur.createdAt});
    else{ const ref=doc(collection(db,'academyTeams')); await setDoc(ref,{...r.data,createdAt:serverTimestamp()}); }
    S.acDraft=null; UI.toast('تم حفظ الفريق ✅'); renderMain();
  }catch(e){ UI.toast('تعذّر الحفظ، حاول تاني.'); }
};
window.acToggleTeam=async id=>{
  const t=S.acTeams.find(x=>x.id===id); if(!t||!acActive()) return;
  const {id:_i,...rest}=t;
  try{ await setDoc(doc(db,'academyTeams',id),{...rest,active:!t.active}); UI.toast(t.active?'الفريق اتوقف':'الفريق اشتغل'); }catch(e){ UI.toast('تعذّر التنفيذ'); }
};
window.acDelTeam=async id=>{ if(!acActive()||!await uiConfirm('حذف الفريق؟')) return; try{ await deleteDoc(doc(db,'academyTeams',id)); UI.toast('تم الحذف'); }catch(e){ UI.toast('تعذّر الحذف'); } };
// أكتر من كود شغال في نفس الوقت مسموح: كل كود مرة واحدة وصالح ٧ أيام، وإلغاء كود مش بيلغي غيره.
// (كان هنا acRevokeOldInvites بيلغي الكود القديم مع كل كود جديد — اتشال عشان كذا كابتن يستخدموا أكوادهم في نفس الوقت)
window.acNewInvite=async()=>{
  if(!acActive()) return;
  const body=AcOwner.buildStaffInvite(S.profile.merchantId,S.user.uid,Date.now());
  const code=AcOwner.newCode();
  try{
    await setDoc(doc(db,'staffInvites',code),{...body,createdAt:serverTimestamp()});
    tjMirror('staff',code,S.profile.merchantId,(S.myMerchant&&S.myMerchant.businessName)||'');
    UI.toast('الكود: '+code+' (صالح ٧ أيام)');
  }catch(e){ UI.toast('تعذّر إنشاء الكود، حاول تاني.'); }
};
// كود تعيين إداري
window.acNewAdminInvite=async()=>{
  if(!acActive()) return;
  const body=AcOwner.buildAdminInvite(S.profile.merchantId,S.user.uid,Date.now());
  const code=AcOwner.newCode();
  try{
    await setDoc(doc(db,'staffInvites',code),{...body,createdAt:serverTimestamp()});
    tjMirror('staff',code,S.profile.merchantId,(S.myMerchant&&S.myMerchant.businessName)||'');
    UI.toast('كود الإداري: '+code+' (صالح ٧ أيام)');
  }catch(e){ UI.toast('تعذّر إنشاء الكود. ممكن قواعد السيرفر محتاجة تحديث.'); }
};
window.acRevokeInvite=async code=>{ if(!acActive()||!await uiConfirm('إلغاء الكود؟')) return; try{ await updateDoc(doc(db,'staffInvites',code),{revoked:true}); UI.toast('الكود اتلغى'); }catch(e){ UI.toast('تعذّر الإلغاء'); } };
window.acCopyInviteLink=async code=>{ const link=location.origin+'/?staff='+encodeURIComponent(code); try{ await navigator.clipboard.writeText(link); UI.toast('اتنسخ رابط الدعوة ✅'); }catch(e){ UI.toast(link); } };
window.acCopyCode=async code=>{ try{ await navigator.clipboard.writeText(code); UI.toast('اتنسخ'); }catch(e){ UI.toast(code); } };
// ترقية كابتن موجود لإداري أو رجوعه كابتن — من غير كود جديد
window.acSetStaffRole=async (id,role)=>{
  if(!acActive()) return;
  const x=(S.acStaff||[]).find(y=>y.id===id); if(!x) return;
  const to=AcOwner.normInviteRole(role);
  if(AcOwner.normInviteRole(x.role)===to) return;
  const label=AcOwner.STAFF_ROLE_LABEL[to];
  if(!await uiConfirm(`تحويل ${x.name||'العضو'} إلى ${label}؟`)) return;
  try{ await updateDoc(doc(db,'academyStaff',id),{role:to}); UI.toast('بقى '+label); }
  catch(e){ UI.toast('تعذّر التغيير. ممكن قواعد السيرفر محتاجة تحديث.'); }
};
window.acToggleStaff=async id=>{ const x=S.acStaff.find(y=>y.id===id); if(!x||!acActive()) return; const rl=AcOwner.STAFF_ROLE_LABEL[AcOwner.normInviteRole(x.role)]; if(x.active&&!await uiConfirm('توقف '+rl+'؟')) return; if(!x.active&&tjFullGuard()) return; try{ let done=false; if(teamOn()){ try{ await tjApply(S.profile.merchantId,b=>b.update(doc(db,'academyStaff',id),{active:!x.active}),x.active?-1:1); done=true; }catch(e0){} } if(!done) await updateDoc(doc(db,'academyStaff',id),{active:!x.active}); UI.toast(x.active?rl+' اتوقف':rl+' اشتغل'); }catch(e){ UI.toast('تعذّر التنفيذ'); } };

/* ===== أكاديمية: شاشة الإداري — إدارة الفرق والجداول وأكواد القيد (قواعد v23) ===== */
function acAdminCodeRow(t,aid,now){
  const invs=(S.acAdmTInv||{})[aid]||[];
  const n=AcOwner.enrolledCount((S.acCapPlayers||{})[aid],t.id),inv=AcOwner.activeTeamInvite(invs,t.id,now);
  const head=`<div style="font-size:12px;margin-top:4px">المقيدين: <b>${n}</b> من ${esc(t.capacity)}</div>`;
  if(!t.active) return head;
  if(!inv) return head+`<div style="margin-top:6px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acAdmNewTeamCode('${esc(aid)}','${esc(t.id)}')">كود قيد اللاعبين</button></div>`;
  return head+`<div style="margin-top:4px"><b class="admin-code" dir="ltr" style="display:inline-block">${esc(inv.id)}</b> <span style="font-size:11.5px;color:var(--ink-soft)">أماكن ${AcOwner.placesLeft(inv)} · باقي ${AcOwner.daysLeft(inv,now)} يوم</span></div>`;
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
window.acAdmNewTeam=aid=>{S.acAdmDraft={academyId:aid,id:'',name:'',sport:'',ageGroup:'',capacity:'20',schedule:[{day:'',from:'17:00',to:'18:30'}]};renderMain();};
window.acAdmEditTeam=(aid,id)=>{const t=((S.acCapTeams||{})[aid]||[]).find(x=>x.id===id);if(!t)return;S.acAdmDraft={academyId:aid,id,name:t.name,sport:t.sport,ageGroup:t.ageGroup,capacity:String(t.capacity),schedule:(t.schedule||[]).map(x=>({...x})),createdAt:t.createdAt};renderMain();};
window.acAdmCancel=()=>{S.acAdmDraft=null;renderMain();};
window.acAdmField=(k,v)=>{if(S.acAdmDraft)S.acAdmDraft[k]=v;};
window.acAdmSlot=(i,k,v)=>{if(S.acAdmDraft&&S.acAdmDraft.schedule[i])S.acAdmDraft.schedule[i][k]=v;};
window.acAdmSlotAdd=()=>{if(S.acAdmDraft&&S.acAdmDraft.schedule.length<AcOwner.MAX_SLOTS){S.acAdmDraft.schedule.push({day:'',from:'17:00',to:'18:30'});renderMain();}};
window.acAdmSlotDel=i=>{if(S.acAdmDraft){S.acAdmDraft.schedule.splice(i,1);renderMain();}};
window.acAdmSaveTeam=async()=>{
  const d=S.acAdmDraft; if(!d||!S.user) return;
  const aid=d.academyId,cur=d.id?((S.acCapTeams||{})[aid]||[]).find(x=>x.id===d.id):null;
  const r=AcOwner.buildTeam(d,aid,cur?cur.active:true);
  if(!r.ok){UI.toast(r.error);return;}
  try{
    if(cur) await setDoc(doc(db,'academyTeams',d.id),{...r.data,createdAt:cur.createdAt});
    else{ const ref=doc(collection(db,'academyTeams')); await setDoc(ref,{...r.data,createdAt:serverTimestamp()}); }
    S.acAdmDraft=null; UI.toast('تم حفظ الفريق ✅'); renderMain();
  }catch(e){ UI.toast('تعذّر الحفظ. ممكن قواعد السيرفر محتاجة تحديث.'); }
};
window.acAdmNewTeamCode=async(aid,tid)=>{
  const t=((S.acCapTeams||{})[aid]||[]).find(x=>x.id===tid); if(!t||!S.user) return;
  const invs=(S.acAdmTInv||{})[aid]||[];
  if(AcOwner.activeTeamInvite(invs,tid,Date.now())){UI.toast('في كود شغال للفريق ده');return;}
  const pl=(S.acCapPlayers||{})[aid]||[];
  const r=AcOwner.buildTeamInvite(t,aid,S.user.uid,Date.now(),AcOwner.suggestedPlaces(t,pl));
  if(!r.ok){UI.toast(r.error);return;}
  const code=AcOwner.newCode();
  try{ await setDoc(doc(db,'teamInvites',code),{...r.data,createdAt:serverTimestamp()}); UI.toast('كود القيد: '+code+' (لحد ٣٠ يوم)'); }catch(e){ UI.toast('تعذّر إنشاء الكود. ممكن قواعد السيرفر محتاجة تحديث.'); }
};

/* ===== أكاديمية: الكابتن بيدخل كود التعيين من «حسابي» ويشوف فرقه ولاعبيه (اسم أول + فئة سن بس). مخفي ورا academiesEnabled. ===== */
function acCapSubscribe(uid){
  if(S.acCapSub===uid) return; S.acCapSub=uid; S.acMyStaff=[];S.acCapTeams={};S.acCapPlayers={};S.acAdmStaff={};S.acAdmTInv={};S.acCapErr=false; const seen=new Set();
  const q=(ref,fn)=>S.unsubs.push(onSnapshot(ref,fn,()=>{
    // بعد إدخال الكود ممكن القراية تسبق حفظ سجل الكابتن فتترفض: نعيد الاشتراك مرتين قبل ما نعرض الخطأ
    if((S.acCapRetry||0)<2){ S.acCapRetry=(S.acCapRetry||0)+1; setTimeout(()=>{ if(S.user&&S.acCapSub===uid){ S.acCapSub=null; render(); } },1500); return; }
    S.acCapErr=true;render();}));
  q(query(collection(db,'academyStaff'),where('uid','==',uid)),snap=>{
    S.acMyStaff=snap.docs.map(d=>({...d.data(),id:d.id}));
    S.acMyStaff.filter(x=>x.active===true).forEach(x=>{ if(seen.has(x.academyId)) return; seen.add(x.academyId);
      q(query(collection(db,'academyTeams'),where('academyId','==',x.academyId)),sn=>{S.acCapRetry=0;S.acCapTeams[x.academyId]=sn.docs.map(d=>({...d.data(),id:d.id}));render();});
      q(query(collection(db,'academyPlayers'),where('academyId','==',x.academyId)),sn=>{S.acCapPlayers[x.academyId]=sn.docs.map(d=>({id:d.id,teamId:d.data().teamId,status:d.data().status,firstName:d.data().firstName,ageGroup:d.data().ageGroup}));render();});
      // ملاحظات اللاعبين للكابتن والإداري (قواعد v41): بيشوف آخر ملاحظة ويكتب ملاحظة جديدة
      q(query(collection(db,'academyNotes'),where('academyId','==',x.academyId)),sn=>{S.acCapNotes=S.acCapNotes||{};S.acCapNotes[x.academyId]=sn.docs.map(d=>({...d.data(),id:d.id}));render();});
      // الإداري بيشوف طاقم الأكاديمية وأكواد القيد (قواعد v23)
      if(x.role==='admin'){
        q(query(collection(db,'academyStaff'),where('academyId','==',x.academyId)),sn=>{S.acAdmStaff[x.academyId]=sn.docs.map(d=>({...d.data(),id:d.id}));render();});
        q(query(collection(db,'teamInvites'),where('academyId','==',x.academyId)),sn=>{S.acAdmTInv[x.academyId]=sn.docs.map(d=>({...d.data(),id:d.id}));render();});
      }
    });
    render();
  });
}
/* ===== أكاديمية: الكابتن يكتب ملاحظة عن لاعب من شاشته — نفس مجموعة academyNotes (قواعد v41) ===== */
function acCapPlayerLine(r,aid,tid){
  const notes=((S.acCapNotes||{})[aid]||[]).filter(n=>n&&n.playerId===r.id);
  const last=AcNotes.sortNotes(notes)[0];
  const d=S.acCapNote&&S.acCapNote.pid===r.id?S.acCapNote:null;
  const head=`<div style="display:flex;gap:6px;align-items:center;justify-content:space-between;border-top:1px solid var(--line,#eee);padding:6px 0">
    <span style="font-size:12.5px"><b>${esc(r.firstName)}</b> <span style="color:var(--ink-soft)">(${esc(r.ageGroup)})</span>${notes.length?` <span style="font-size:11px;color:var(--ink-soft)">${notes.length} ملاحظة</span>`:''}${last?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(AcNotes.preview(last.text,50))}</span>`:''}</span>
    <button class="btn btn-ghost btn-sm" style="width:auto" onclick="acCapNoteNew('${esc(aid)}','${esc(tid)}','${esc(r.id)}')"><i class="fa-solid fa-note-sticky"></i> ملاحظة</button></div>`;
  if(!d) return head;
  return head+`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:10px;margin:6px 0 10px">
    <div class="field" style="margin:0"><label>ملاحظة عن ${esc(r.firstName)}</label><input value="${esc(d.text||'')}" maxlength="${AcNotes.MAX_TEXT}" placeholder="مثلاً: اتحسن في التمرين، محتاج ياخد باله من التسخين" oninput="acCapNoteField(this.value)"></div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acCapNoteSave()">حفظ</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acCapNoteCancel()">إلغاء</button></div></div>`;
}
window.acCapNoteNew=(aid,tid,pid)=>{ S.acCapNote={aid,tid,pid,text:''}; renderMain(); };
window.acCapNoteField=v=>{ if(S.acCapNote) S.acCapNote.text=v; };
window.acCapNoteCancel=()=>{ S.acCapNote=null; renderMain(); };
window.acCapNoteSave=async()=>{
  const d=S.acCapNote; if(!d||!S.user) return;
  const r=AcNotes.buildNote({academyId:d.aid,teamId:d.tid,playerId:d.pid,kind:'PROGRESS',text:d.text},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{ await addDoc(collection(db,'academyNotes'),{...r.data,createdAt:serverTimestamp()}); S.acCapNote=null; UI.toast('اتحفظت الملاحظة ✅'); renderMain(); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',41)); }
};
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
window.acRedeemStaff=async()=>{
  const code=AcOwner.normCode(document.getElementById('acCapCode')?.value);
  if(!S.user||S.acBusy) return;
  S.acBusy=true;
  try{
    const ref=doc(db,'staffInvites',code); let inv=null;
    if(AcOwner.CODE_RE.test(code)){ const sn=await getDoc(ref); inv=sn.exists()?sn.data():null; }
    const c=AcOwner.checkRedeem(code,inv,Date.now()); if(!c.ok){ clearPendingStaffCode(); UI.toast(c.error); return; }
    if((S.acMyStaff||[]).some(x=>x.academyId===inv.academyId&&x.active===true)){ clearPendingStaffCode(); UI.toast('انت مسجل في طاقم الأكاديمية دي بالفعل'); return; }
    const sd=AcOwner.buildStaffDoc(S.user.uid,inv.academyId,((S.profile.firstName||'')+' '+(S.profile.lastName||'')).trim(),code,AcOwner.normInviteRole(inv.role)); if(!sd.ok){ clearPendingStaffCode(); UI.toast(sd.error); return; }
    const b=writeBatch(db);
    b.update(ref,{usedBy:S.user.uid,usedAt:serverTimestamp()});
    b.set(doc(db,'academyStaff',AcOwner.staffDocId(S.user.uid,inv.academyId)),{...sd.data,addedAt:serverTimestamp()});
    if(teamOn()) b.set(doc(db,'teamCounts',inv.academyId),{active:increment(1),updatedAt:nowMs()},{merge:true});
    try{ await b.commit(); }catch(e0){ if(!teamOn()) throw e0; const b2=writeBatch(db); b2.update(ref,{usedBy:S.user.uid,usedAt:serverTimestamp()}); b2.set(doc(db,'academyStaff',AcOwner.staffDocId(S.user.uid,inv.academyId)),{...sd.data,addedAt:serverTimestamp()}); await b2.commit(); }
    try{localStorage.removeItem('alababk.staffCode')}catch(_){} UI.toast('تم تفعيلك '+AcOwner.STAFF_ROLE_LABEL[AcOwner.normInviteRole(inv.role)]+' ✅'); try{UI.closeModal()}catch(_){}
  }catch(e){ clearPendingStaffCode(); UI.toast('تعذّر التفعيل، تأكد من الكود وحاول تاني.'); }
  finally{ S.acBusy=false; }
};

/* ===== أكاديمية: ولي الأمر بيقيّد ابنه بكود الفريق (اسم أول + فئة سن + موافقة). مخفي ورا academiesEnabled. ===== */
function acParSubscribe(uid){
  if(S.acParSub===uid) return; S.acParSub=uid; S.acKids=[];S.acKidTeams={};S.acKidHist={};S.acParErr=false;
  const q=(ref,fn)=>S.unsubs.push(onSnapshot(ref,fn,()=>{S.acParErr=true;render();}));
  q(query(collection(db,'academyPlayers'),where('parentUid','==',uid)),snap=>{
    S.acKids=snap.docs.map(d=>({...d.data(),id:d.id}));
    new Set(S.acKids.map(k=>k.teamId)).forEach(async tid=>{ if(S.acKidTeams[tid]!==undefined) return; S.acKidTeams[tid]=null;
      try{ const t=await getDoc(doc(db,'academyTeams',tid)); S.acKidTeams[tid]=t.exists()?t.data():false; }catch(e){ S.acKidTeams[tid]=false; } render(); });
    render();
  });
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
window.acEnrollStart=async()=>{
  const code=AcOwner.normCode(document.getElementById('acEnrollCode')?.value);
  if(!S.user||S.acBusy) return; S.acBusy=true;
  try{
    let inv=null; if(AcOwner.CODE_RE.test(code)){ const sn=await getDoc(doc(db,'teamInvites',code)); inv=sn.exists()?sn.data():null; }
    const c=AcOwner.checkEnrollCode(code,inv,Date.now()); if(!c.ok){UI.toast(c.error);return;}
    S.acEnroll={code,inv,firstName:'',ageGroup:'',consent:false}; try{UI.closeModal()}catch(_){} renderMain();
  }catch(e){ UI.toast('تعذّر التحقق من الكود، حاول تاني.'); }
  finally{ S.acBusy=false; }
};
window.acEnrollField=(k,v)=>{ if(S.acEnroll) S.acEnroll[k]=v; };
window.acEnrollCancel=()=>{ S.acEnroll=null; renderMain(); };
window.acEnrollSubmit=async()=>{
  const e=S.acEnroll; if(!e||!S.user||S.acBusy) return; S.acBusy=true;
  try{
    // نقرأ الكود تاني قبل القيد عشان العدّاد يكون آخر نسخة (الفريق ممكن يكمل في اللحظة دي)
    const ref=doc(db,'teamInvites',e.code),sn=await getDoc(ref),inv=sn.exists()?sn.data():null;
    const c=AcOwner.checkEnrollCode(e.code,inv,Date.now()); if(!c.ok){UI.toast(c.error);S.acEnroll=null;renderMain();return;}
    const p=AcOwner.buildPlayer(e.code,inv,e,S.user.uid); if(!p.ok){UI.toast(p.error);return;}
    const lid=AcOwner.parentLinkId(inv.teamId,S.user.uid); let hasLink=false;
    try{ hasLink=(await getDoc(doc(db,'academyParents',lid))).exists(); }catch(_){ hasLink=false; }
    const b=writeBatch(db);
    b.update(ref,{usedCount:Number(inv.usedCount||0)+1});
    b.set(doc(db,'academyPlayers',p.id),{...p.data,createdAt:serverTimestamp()});
    if(!hasLink) b.set(doc(db,'academyParents',lid),{...AcOwner.parentLinkData(inv,e.code,S.user.uid),createdAt:serverTimestamp()});
    await b.commit(); S.acEnroll=null; try{localStorage.removeItem(AcOwner.AC_CODE_KEY);}catch(e){} UI.toast('تم قيد اللاعب ✅'); renderMain();
  }catch(err){ UI.toast('تعذّر القيد. ممكن الفريق اكتمل، جرب تاني أو كلم الأكاديمية.'); }
  finally{ S.acBusy=false; }
};

/* ===== أكاديمية: الحضور والأعداد. المالك والكابتن بيفتحوا «حصة النهاردة» ويعلموا حاضر/غايب، وولي الأمر بيشوف سجل ابنه بس. مخفي ورا academiesEnabled ===== */
function acAttendanceRow(t,sessions,players,aid){
  if(!t.active) return '';
  const sm=AcOwner.summarizeSessions(sessions,t.id);
  const open=S.acSess&&S.acSess.teamId===t.id&&S.acSess.academyId===aid;
  const marked=Number(sm.last?sm.last.present:0)+Number(sm.last?sm.last.absent:0);
  const sum=sm.sessions?`<div style="font-size:12px;margin-top:4px">آخر حصة (<bdi dir="ltr">${esc(AcPlayers.fmtDate(sm.last.date)||sm.last.date)}</bdi>): ${marked?`حاضر <b>${sm.last.present}</b> من ${marked}`:'لسه محدش اتسجل'} · إجمالي الحضور ${sm.totalPresent} في ${sm.sessions===1?'حصة واحدة':sm.sessions===2?'حصتين':sm.sessions+' حصص'}</div>`:'';
  const sd=AcOwner.sessionToday(t,Date.now());
  if(!open) return sum+(sd.ok?`<div style="margin-top:6px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acOpenSession('${esc(aid)}','${esc(t.id)}')"><i class="fa-solid fa-clipboard-check"></i> حصة النهاردة</button></div>`:`<div style="font-size:12px;color:var(--ink-soft);margin-top:6px">مفيش حصة للفريق النهاردة${sd.days?' — أيام التدريب: '+esc(sd.days):''}</div>`);
  const ss=S.acSess,ro=AcOwner.captainRoster(players.filter(x=>x.teamId===t.id&&x.status==='ACTIVE'),t.id),cn=AcOwner.countRecords(ss.records,ro.map(r=>r.id));
  const miss=AttQuick.unmarkedIds(ss.records,ro.map(r=>r.id));
  const rows=ro.map(r=>{const v=ss.records[r.id];return `<div class="row-between" style="padding:6px 0;border-top:1px solid var(--line,#eee)"><span style="font-size:13px">${esc(r.firstName)} <span style="font-size:11.5px;color:var(--ink-soft)">(${esc(r.ageGroup)})</span></span><span style="display:flex;gap:6px"><button class="btn ${v===true?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="acMark('${esc(r.id)}',true)">حاضر</button><button class="btn ${v===false?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="acMark('${esc(r.id)}',false)">غايب</button></span></div>`;}).join('');
  const quick=(miss.length&&ro.length)?`<button class="btn btn-primary btn-sm" style="width:100%;margin:8px 0" onclick="acMarkAllPresent()"><i class="fa-solid fa-check-double"></i> ${esc(AttQuick.quickLabel(miss.length))}</button>`:'';
  return `<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:10px;margin-top:8px"><div class="row-between"><b style="font-size:13px">حصة <bdi dir="ltr">${esc(AcPlayers.fmtDate(ss.date)||ss.date)}</bdi></b><span style="font-size:12.5px">حاضر <b>${cn.present}</b> من ${ro.length}</span></div>${quick}${rows||'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">لسه مفيش لاعبين مقيدين.</p>'}${acCoachAttHTML(t,aid)}<div style="margin-top:8px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acCloseSession()">قفل</button></div></div>`;
}
window.acOpenSession=async(aid,tid)=>{
  if(!S.user||S.acBusy) return; S.acBusy=true;
  try{
    const team=((S.acTeams||[]).find(x=>x.id===tid))||(((S.acCapTeams||{})[aid]||[]).find(x=>x.id===tid)); if(!team){UI.toast('الفريق مش موجود');return;}
    const sd=AcOwner.sessionToday(team,Date.now());
    if(!sd.ok){UI.toast('مفيش حصة للفريق النهاردة'+(sd.days?' — أيام التدريب: '+sd.days:''));return;}
    const date=AcOwner.todayStr(Date.now()),r=AcOwner.buildSession(team,aid,S.user.uid,date); if(!r.ok){UI.toast(r.error);return;}
    const sref=doc(db,'academyAttendance',r.id);
    // مفيش قراية للمستند قبل الإنشاء: القاعدة بتتحقق من academyId والمستند الناقص بيترفض. ننشئ، ولو موجود ننجح بقراية سجلاته.
    const ens=await AcOwner.ensureSession({create:()=>setDoc(sref,{...r.data,createdAt:serverTimestamp()}),probe:()=>getDocs(collection(db,'academyAttendance',r.id,'records'))});
    if(!ens.ok){UI.toast('تعذّر فتح الحصة. ممكن الاشتراك منتهي أو الميزة مش جاهزة.');return;}
    (S.acSessUnsub||[]).forEach(u=>{try{u()}catch(e){}});
    S.acSess={academyId:aid,teamId:tid,date,sid:r.id,records:{},coachRecs:null,myCoachRec:undefined,myRole:null};
    const myStaff=(S.acMyStaff||[]).find(x=>x.academyId===aid&&x.active===true);
    const myRole=(S.profile&&S.profile.merchantId===aid)?'owner':(myStaff?myStaff.role:null);
    S.acSess.myRole=myRole;
    const un=[];
    un.push(onSnapshot(collection(db,'academyAttendance',r.id,'records'),snap=>{ if(!S.acSess||S.acSess.sid!==r.id) return; const m={}; snap.docs.forEach(d=>{m[d.id]=d.data().present===true;}); S.acSess.records=m; acSyncSessionCounts(r.id); render(); },()=>{UI.toast('تعذّر قراءة الحضور');}));
    // حضور المدربين (قواعد v23): المدرب بيشوف مستنده هو بس، الإداري/المالك بيشوفوا الكل
    if(myRole==='coach'){
      un.push(onSnapshot(doc(db,'academyAttendance',r.id,'coachRecords',AcOwner.coachAttId(r.id,S.user.uid)),sn=>{ if(S.acSess&&S.acSess.sid===r.id){
        const had=sn.exists();
        S.acSess.myCoachRec=had?sn.data():null;
        // الكابتن اللي بيفتح الحصة بيتسجل حاضر تلقائيًا مرة واحدة، بدل ما يفضل «لم يسجّل» أو يتسجل غايب بالغلط
        if(!had&&!S.acSess.selfTried){
          S.acSess.selfTried=true;
          const tm=((S.acCapTeams||{})[aid]||[]).find(x=>x.id===tid)||((S.acTeams||[]).find(x=>x.id===tid));
          if(tm&&AcOwner.coachWindow(tm,Date.now()).ok) setTimeout(()=>acMarkCoachSelf(true),0);
        }
        render(); } },()=>{}));
    }else if(myRole==='admin'||myRole==='owner'){
      un.push(onSnapshot(collection(db,'academyAttendance',r.id,'coachRecords'),sn=>{ if(S.acSess&&S.acSess.sid===r.id){const m={};sn.docs.forEach(d=>{m[d.id]=d.data();});S.acSess.coachRecs=m;render();} },()=>{}));
    }
    S.acSessUnsub=un;
    S.unsubs.push(()=>{ (S.acSessUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.acSessUnsub=null; });
    render();
  }catch(e){ UI.toast('تعذّر فتح الحصة. ممكن الاشتراك منتهي أو الميزة مش جاهزة.'); }
  finally{ S.acBusy=false; }
};
window.acCloseSession=()=>{ (S.acSessUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.acSessUnsub=null; S.acSess=null; renderMain(); };
// توحيد العدادات: عدّاد الحصة في مستند الحصة بيتزامن مع سجلات اللاعبين الحقيقية.
// من غير كده المالك كان بيشوف «حاضر 0» والكابتن بيشوف «حاضر 1 من 1» (العدّاد بيتكتب وقت التسجيل بس، وأي فرق قديم بيفضل غلط للأبد).
window.acSyncSessionCounts=async sid=>{
  const ss=S.acSess; if(!ss||ss.sid!==sid||S._acSyncBusy) return;
  const doc0=(S.acSessions||[]).find(x=>x.id===sid); if(!doc0) return;
  const pl=(ss.academyId===(S.profile||{}).merchantId)?(S.acPlayers||[]):((S.acCapPlayers||{})[ss.academyId]||[]);
  const ro=AcOwner.captainRoster(pl.filter(x=>x.teamId===ss.teamId&&x.status==='ACTIVE'),ss.teamId).map(x=>x.id);
  if(!ro.length) return;
  const cn=AcOwner.countRecords(ss.records||{},ro);
  if(Number(doc0.present||0)===cn.present&&Number(doc0.absent||0)===cn.absent) return;
  S._acSyncBusy=true;
  try{ await updateDoc(doc(db,'academyAttendance',sid),{present:cn.present,absent:cn.absent}); }
  catch(e){ /* يوم قديم بره النافذة أو مفيش صلاحية: نسيبها زي ما هي */ }
  finally{ S._acSyncBusy=false; }
};
window.acMark=async(pid,present)=>{
  const ss=S.acSess; if(!ss||!S.user) return;
  const pl=ss.academyId===S.profile.merchantId?(S.acPlayers||[]):((S.acCapPlayers||{})[ss.academyId]||[]);
  const ro=AcOwner.captainRoster(pl.filter(x=>x.teamId===ss.teamId),ss.teamId).map(r=>r.id);
  if(!ro.includes(pid)) return;
  const next={...ss.records,[pid]:present===true},cn=AcOwner.countRecords(next,ro);
  try{
    const b=writeBatch(db);
    b.set(doc(db,'academyAttendance',ss.sid,'records',pid),{...AcOwner.buildRecord(pid,present,S.user.uid),markedAt:serverTimestamp()});
    b.update(doc(db,'academyAttendance',ss.sid),{present:cn.present,absent:cn.absent});
    await b.commit();
  }catch(e){ UI.toast('تعذّر التسجيل، حاول تاني.'); }
};
// حضر الكل: بيسجّل اللي لسه محدش سجّلهم بس (الغياب اللي اتسجل بيفضل زي ما هو)
window.acMarkAllPresent=async()=>{
  const ss=S.acSess; if(!ss||!S.user||S.acBusy) return;
  const pl=ss.academyId===S.profile.merchantId?(S.acPlayers||[]):((S.acCapPlayers||{})[ss.academyId]||[]);
  const ro=AcOwner.captainRoster(pl.filter(x=>x.teamId===ss.teamId),ss.teamId).map(r=>r.id);
  const rest=AttQuick.unmarkedIds(ss.records,ro);
  if(!rest.length){ UI.toast(AttQuick.markedText(0)); return; }
  S.acBusy=true;
  try{
    const next=AttQuick.fillUnmarked(ss.records,rest,true),cn=AcOwner.countRecords(next,ro);
    const b=writeBatch(db);
    for(const part of AttQuick.chunk(rest,400)){
      for(const pid of part) b.set(doc(db,'academyAttendance',ss.sid,'records',pid),{...AcOwner.buildRecord(pid,true,S.user.uid),markedAt:serverTimestamp()});
    }
    b.update(doc(db,'academyAttendance',ss.sid),{present:cn.present,absent:cn.absent});
    await b.commit();
    UI.toast(AttQuick.markedText(rest.length)+' ✅');
  }catch(e){ UI.toast('تعذّر التسجيل، حاول تاني.'); }
  finally{ S.acBusy=false; }
};
/* ===== حضور المدربين داخل الحصة المفتوحة (قواعد v23): المدرب يسجّل لنفسه، الإداري يأكد أثناء النافذة، المالك يأكد/يعدّل في أي وقت ===== */
function acCoachAttHTML(t,aid){
  const ss=S.acSess; if(!ss||ss.teamId!==t.id||ss.academyId!==aid) return '';
  const role=ss.myRole; if(!role) return '';
  const w=AcOwner.coachWindow(t,Date.now());
  let h='<div style="border-top:1px solid var(--line,#eee);margin-top:8px;padding-top:8px"><b style="font-size:12.5px"><i class="fa-solid fa-user-tie"></i> حضور المدربين</b>';
  if(role==='coach'){
    h+=`<div style="font-size:12.5px;margin-top:4px">حضورك النهاردة: <b>${ss.myCoachRec===undefined?'بيتحمّل…':esc(AcOwner.coachAttLabel(ss.myCoachRec))}</b></div>`;
    if(AcOwner.coachCanSelfMark(ss.myCoachRec,w)) h+=`<div style="display:flex;gap:6px;margin-top:6px"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acMarkCoachSelf(true)">حاضر</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acMarkCoachSelf(false)">غايب</button></div>`;
    else if(!w.ok) h+=`<div style="font-size:11.5px;color:var(--ink-soft);margin-top:4px">${esc(w.error)}${AcOwner.coachAttAutoGenerated(ss.myCoachRec)?' — السجل ده اتكتب لوحده ومحدش سجّلك، ومحتاج تصحيح من صاحب الأكاديمية أو الإداري.':''}</div>`;
  }
  if(role==='admin'||role==='owner'){
    const coaches=(role==='owner'?(S.acStaff||[]):((S.acAdmStaff||{})[aid]||[])).filter(x=>AcOwner.normInviteRole(x.role)==='coach'&&x.active===true);
    const recs=ss.coachRecs||{};
    const can=role==='owner'||role==='admin'; // الإداري زي المالك: بيأكد حضور الكباتن، مش لازم تكون النافذة مفتوحة
    h+=coaches.length?coaches.map(c=>{
      const rec=recs[AcOwner.coachAttId(ss.sid,c.uid)];
      return `<div class="row-between" style="padding:6px 0;border-top:1px solid var(--line,#eee)"><span style="font-size:13px">${esc(c.name||'كابتن')} <span style="font-size:11.5px;color:var(--ink-soft)">${esc(AcOwner.coachAttLabel(rec))}</span></span>${can?`<span style="display:flex;gap:6px"><button class="btn ${rec&&rec.confirmed===true?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="acConfirmCoach('${esc(c.uid)}',true)">حاضر</button><button class="btn ${rec&&rec.confirmed===false?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="acConfirmCoach('${esc(c.uid)}',false)">غايب</button></span>`:''}</div>`;
    }).join(''):'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">مفيش كباتن مسجلين.</p>';
    if(role==='admin'&&!w.ok) h+=`<div style="font-size:11.5px;color:var(--ink-soft);margin-top:4px">${esc(w.error)} — لسه تقدر تأكد حضور الكباتن في أي وقت.</div>`;
    if(role==='owner'&&!w.ok) h+=`<div style="font-size:11.5px;color:var(--ink-soft);margin-top:4px">النافذة مقفولة — تعديلك هيتسجل كتعديل مالك.</div>`;
  }
  return h+'</div>';
}
window.acMarkCoachSelf=async present=>{
  const ss=S.acSess; if(!ss||!S.user||S.acBusy||ss.myRole!=='coach') return;
  const team=((S.acCapTeams||{})[ss.academyId]||[]).find(x=>x.id===ss.teamId); if(!team) return;
  const w=AcOwner.coachWindow(team,Date.now()); if(!w.ok){UI.toast(w.error);return;}
  const ref=doc(db,'academyAttendance',ss.sid,'coachRecords',AcOwner.coachAttId(ss.sid,S.user.uid));
  S.acBusy=true;
  try{
    if(ss.myCoachRec){ await updateDoc(ref,{self:present===true,selfAt:serverTimestamp()}); }
    else{
      const r=AcOwner.buildCoachAtt(ss.academyId,team,ss.date,S.user.uid,w,{self:present===true});
      if(!r.ok){UI.toast(r.error);return;}
      await setDoc(ref,{...r.data,selfAt:serverTimestamp()});
    }
    UI.toast('اتسجّل ✅');
  }catch(e){ UI.toast('تعذّر التسجيل. ممكن قواعد السيرفر محتاجة تحديث.'); }
  finally{ S.acBusy=false; }
};
window.acConfirmCoach=async(cuid,present)=>{
  const ss=S.acSess; if(!ss||!S.user||S.acBusy) return;
  const role=ss.myRole; if(role!=='admin'&&role!=='owner') return;
  const team=((S.acTeams||[]).find(x=>x.id===ss.teamId))||(((S.acCapTeams||{})[ss.academyId]||[]).find(x=>x.id===ss.teamId)); if(!team) return;
  const w=AcOwner.coachWindow(team,Date.now());
  const ownerLate=role==='owner'&&!w.ok; // المالك بس هو اللي تعديله بيتسجل «تعديل مالك»
  const id=AcOwner.coachAttId(ss.sid,cuid),ref=doc(db,'academyAttendance',ss.sid,'coachRecords',id);
  const rec=(ss.coachRecs||{})[id];
  S.acBusy=true;
  try{
    if(rec){
      const upd={confirmed:present===true,confirmedBy:S.user.uid,confirmedAt:serverTimestamp()};
      if(ownerLate) upd.ownerEdited=true;
      await updateDoc(ref,upd);
    }else{
      const w2=w.ok?w:{openAt:Date.now(),closeAt:Date.now()+60000};
      const r=AcOwner.buildCoachAtt(ss.academyId,team,ss.date,cuid,w2,{confirmed:present===true,by:S.user.uid,ownerEdited:ownerLate});
      if(!r.ok){UI.toast(r.error);return;}
      await setDoc(ref,{...r.data,confirmedAt:serverTimestamp()});
    }
    UI.toast('تم التأكيد ✅');
  }catch(e){ UI.toast('تعذّر التأكيد. ممكن قواعد السيرفر محتاجة تحديث.'); }
  finally{ S.acBusy=false; }
};
function acKidHistoryHTML(k){
  const h=(S.acKidHist||{})[k.id];
  if(h===undefined) return `<div style="margin-top:4px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acLoadKidHistory('${esc(k.id)}')">سجل الحضور</button></div>`;
  if(h===null) return '<div style="font-size:12px;color:var(--ink-soft);margin-top:4px">بيتحمّل...</div>';
  const rows=AcOwner.childHistory(h);
  return `<div style="font-size:12.5px;margin-top:4px;line-height:1.9">${rows.length?rows.map(r=>'<bdi dir="ltr">'+esc(AcPlayers.fmtDate(r.date)||r.date)+'</bdi>: '+(r.present?'حضر':'غاب')).join('<br>'):'<span style="color:var(--ink-soft)">مفيش حضور مسجل في آخر ١٤ يوم</span>'}</div>`;
}
window.acLoadKidHistory=async kid=>{
  const k=(S.acKids||[]).find(x=>x.id===kid); if(!k||(S.acKidHist||{})[kid]===null) return;
  S.acKidHist[kid]=null; render();
  const days=AcOwner.lastDays(Date.now(),14);
  const rows=await Promise.all(days.map(async d=>{ try{ const sn=await getDoc(doc(db,'academyAttendance',AcOwner.sessionId(k.teamId,d),'records',kid)); return {date:d,present:sn.exists()?sn.data().present===true:null}; }catch(e){ return {date:d,present:null}; } }));
  S.acKidHist[kid]=rows; render();
};
async function loadShopPublic(mid){
  S.shopPub=S.shopPub||{};
  if(S.shopPub[mid]&&S.shopPub[mid].at>Date.now()-60000) return;
  S.shopPub[mid]={at:Date.now(),chairs:[],items:[],chair:null};
  if(S._shopPubBusy&&S._shopPubBusy[mid]) return; (S._shopPubBusy=S._shopPubBusy||{})[mid]=true;
  try{
    const [cs,it,me]=await Promise.all([getDocs(query(collection(db,'shopChairs'),where('shopId','==',mid))),getDoc(doc(db,'serviceItems',mid)),getDoc(doc(db,'shopChairs',mid))]);
    const chairs=Shop.activeChairs(cs.docs.map(d=>d.data()),mid);
    S.shopPub[mid]={at:Date.now(),chairs,items:it.exists()?Shop.cleanServices(it.data().items):[],chair:me.exists()&&me.data().status==='ACTIVE'?me.data():null,pending:Shop.pendingChairs(cs.docs.map(d=>d.data()),mid)};
    // خدمات كل حلاق: كاش ٥ دقايق في المتصفح + طلب واحد لكل حلاق في نفس اللحظة
    const chairItems=b=>{
      const k='chairSvc:'+b, c=RD.get(k,RD_TTL.chairSvc);
      if(c!==null) return Promise.resolve(c);
      return RD.once(k,()=>getDoc(doc(db,'serviceItems',b)).then(d=>{ const v=d.exists()?Shop.cleanServices(d.data().items):[]; RD.set(k,v); return v; })).catch(()=>[]);
    };
    const svcItems=await Promise.all(chairs.map(c=>chairItems(c.barberId)));
    // مواعيد تشغيل كل كرسي (بس لو متحفظة): عشان نبيّن «مقفول دلوقتي». لو القراءة مش مسموحة لحساب بنكمل من غيرها.
    const schedOf=b=>getDoc(doc(db,'serviceSchedules',b)).then(d=>d.exists()?d.data():null).catch(()=>null);
    const scheds=await Promise.all([mid,...chairs.map(c=>c.barberId)].map(schedOf));
    S.shopPub[mid].sched=scheds[0];
    chairs.forEach((c,i)=>{ S.shopPub[c.barberId]={at:Date.now(),chairs:[],items:svcItems[i]||[],chair:null,sched:scheds[i+1]}; });
    // الحلاق الشغال في محل بباقة سارية بيتعامل كأنه تحت باقة المحل (نفس منطق قواعد v48): بنبني نسخة منه بباقة المحل عشان صفحته وطابوره يظهروا للزباين.
    S._chairM=S._chairM||{};
    const raw=S._rawMerchants||[], link=(bid,sid)=>{ const bm=raw.find(x=>x.id===bid), sm=raw.find(x=>x.id===sid); if(!bm||!sm||!Services.isShopType(bm)) return; const ok=sm.subscriptionModel!=='MERCHANT_V2'||MerchantPlans.waived(sm)||(sm.subPlanType==='ORDERING'&&(sm.subEndsAt||0)>Date.now()); if(ok) S._chairM[bid]={...bm,subscriptionModel:'MERCHANT_V2',subPlanType:'ORDERING',subEndsAt:Math.max(sm.subEndsAt||0,Date.now()+86400000)}; };
    S.shopPub[mid].chairs.forEach(c=>link(c.barberId,mid)); if(S.shopPub[mid].chair) link(mid,S.shopPub[mid].chair.shopId);
    render();
  }catch(e){}
  finally{ if(S._shopPubBusy) S._shopPubBusy[mid]=false; }
}
/* ===== كروت الحلاقين في صفحة المحل (زبون + صاحب المحل) =====
   كل حلاق = كرسي في الأتوبيس: كارت بحالته وعدد اللي مستنيينه، والزبون ياخد دور عنده على طول.
   أكتر من زبون بياخدوا دور عند نفس الحلاق (الترتيب بالرقم)، وده اللي النظام بيعمله أصلاً في queueTakeTurn.
   صاحب المحل بيشوف نفس الكروت + يوقف/يرجّع الحلاق + يفتح طابوره ويتصرف فيه (نادي/ابدأ/خلصت/لم يحضر).
   مفيش قراءة جديدة: نفس الاشتراك اللي شاشة الفريق بتستخدمه (queueSubShop). */
// تقرير الشهر لصاحب المحل ومديره: من نفس مدفوعات queuePayments اللي بيتقراها أصلًا (S.qPay = كل مدفوعات المحل).
function shopMonthCard(m,chairs){
  const ym=S.shopReportYM||ShopReport.monthOf(Date.now());
  const nameOf=id=>{ const c=(chairs||[]).find(x=>x.id===id); return c?c.name:(id===m.id?String(m.chairName||'').trim()||m.businessName||'صاحب المحل':'حلاق'); };
  const r=ShopReport.report(S.qPay,ym,nameOf), prev=ShopReport.report(S.qPay,ShopReport.shiftMonth(ym,-1),nameOf);
  const chg=ShopReport.change(r.total,prev.total);
  const arrow=(icon,fn,off)=>`<button class="btn btn-ghost btn-sm" style="width:auto;padding:4px 10px${off?';opacity:.4':''}"${off?' disabled':''} onclick="${fn}" aria-label="${icon==='fa-chevron-right'?'الشهر اللي فات':'الشهر اللي جاي'}"><i class="fa-solid ${icon}"></i></button>`;
  const isCur=ym===ShopReport.monthOf(Date.now());
  const chgTxt=chg===null?'':`<span style="font-size:12px;color:${chg>=0?'var(--success)':'var(--danger)'}">${chg>=0?'+':''}${chg}% عن الشهر اللي فات</span>`;
  const cnt=n=>n===1?'دفعة واحدة':n===2?'دفعتين':(n>=3&&n<=10?`${n} دفعات`:`${n} دفعة`);
  const rows=r.byChair.map(c=>`<div class="row-between" style="padding:7px 0;border-top:1px solid var(--line,#eee);gap:8px"><span style="font-size:13px">${esc(c.name)} <span style="font-size:11.5px;color:var(--ink-soft)">· ${cnt(c.count)}</span></span><b style="font-size:13px">${esc(fmtMoney(c.total))}</b></div>`).join('');
  const best=r.best?`<div style="font-size:12.5px;color:var(--ink-soft);margin-top:6px">أفضل يوم: <b style="color:var(--ink)">${esc(ShopReport.dayLabel(r.best.date))}</b> · ${esc(fmtMoney(r.best.total))}</div>`:'';
  return `<div class="card" style="margin-bottom:14px">
      <div class="row-between" style="gap:8px"><b style="font-size:14.5px"><i class="fa-solid fa-chart-line" style="color:var(--teal)"></i> تقرير الشهر</b><span style="display:flex;gap:4px;align-items:center">${arrow('fa-chevron-right','shopReportShift(-1)')}<b style="font-size:13px">${esc(ShopReport.monthLabel(ym))}</b>${arrow('fa-chevron-left','shopReportShift(1)',isCur)}</span></div>
      ${r.count?`<div class="row-between" style="margin-top:8px;gap:8px"><div><div style="font-size:12px;color:var(--ink-soft)">إجمالي الشهر</div><b style="font-size:19px;color:var(--teal)">${esc(fmtMoney(r.total))}</b></div><div style="text-align:left"><div style="font-size:12px;color:var(--ink-soft)">${cnt(r.count)} · متوسط ${esc(fmtMoney(r.avg))}</div>${chgTxt}</div></div>${best}${rows?`<div style="margin-top:8px">${rows}</div>`:''}`
      :`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0 0">مفيش مدفوعات متسجلة في الشهر ده.</p>`}
      ${isCur?'':`<button class="btn btn-ghost btn-sm" style="width:auto;margin-top:8px" onclick="shopReportOpen()">ارجع للشهر الحالي</button>`}
    </div>`;
}
window.shopReportShift=n=>{ S.shopReportYM=ShopReport.shiftMonth(S.shopReportYM||ShopReport.monthOf(Date.now()),n); render(); };
window.shopReportOpen=()=>{ S.shopReportYM=''; render(); };
// كشف تصفية الشهر لكل حلاق: عدد الدفعات، الإجمالي، العمولة، الصافي، وتسجيل التسليم (فلاج payoutsEnabled)
function payoutCard(m,chairs){
  const ym=S.shopReportYM||ShopReport.monthOf(Date.now());
  const rate=Number(S.qCommPct)||0;
  const rows=QueuePayout.statements(S.qPay,chairs,ym,{monthOf:ShopReport.monthOf,rate,nameOf:id=>{const c=(chairs||[]).find(x=>x.id===id);return c?c.name:'';}});
  const t=QueuePayout.totals(rows);
  const canDeliver=FeatureFlags.isOn(S.settings,'payoutsEnabled');
  const money=n=>esc(fmtMoney(n));
  const row=r=>{
    const st=QueuePayout.deliveredState(S.qPayouts,m.id,r.chairId,ym);
    return `<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><div class="row-between" style="gap:8px"><b style="font-size:13px">${esc(r.name||'حلاق')}</b><b style="font-size:13.5px;color:var(--teal)">${money(r.net)}</b></div><div style="font-size:11.5px;color:var(--ink-soft);margin-top:3px">${r.count} دفعة · إجمالي ${money(r.total)}${r.rate?` · عمولة ${r.rate}% = ${money(r.commission)}`:''}</div>${st.delivered?`<div style="font-size:11.5px;color:var(--success,#2E7D32);margin-top:4px"><i class="fa-solid fa-circle-check"></i> اتسلّم${st.at?' · '+esc(ShopReport.dayLabel(ShopReport.dayOf(st.at))):''}</div>`:(canDeliver?`<button class="btn btn-ghost btn-sm" style="width:auto;margin-top:6px" onclick="payoutDeliver('${esc(m.id)}','${esc(r.chairId)}','${esc(ym)}',${r.net})">تم التسليم</button>`:'<div style="font-size:11.5px;color:var(--ink-soft);margin-top:4px">التسليم هيتفتح بعد تحديث القواعد</div>')}</div>`;
  };
  return `<div class="card" style="margin-bottom:14px">
      <div class="row-between"><b style="font-size:14.5px"><i class="fa-solid fa-hand-holding-dollar" style="color:var(--teal)"></i> تصفية الحلاقين · ${esc(ShopReport.monthLabel(ym))}</b></div>
      <p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0;line-height:1.8">الصافي بعد خصم عمولة المحل${rate?` (${rate}%)`:' (مفيش عمولة)'}. بتتحسب من التحصيلات المسجلة في الشهر.</p>
      ${rows.length?`<div style="margin-top:6px">${rows.map(row).join('')}</div><div class="row-between" style="margin-top:10px;border-top:1px solid var(--line,#eee);padding-top:8px"><b style="font-size:13px">الإجمالي</b><b style="font-size:14px">${money(t.net)}</b></div><div style="font-size:11.5px;color:var(--ink-soft);margin-top:3px">${t.count} دفعة · إجمالي ${money(t.total)}${rate?` · عمولة ${money(t.commission)}`:''}</div>`
      :`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0 0">مفيش تحصيلات متسجلة في الشهر ده.</p>`}
    </div>`;
}
/* ===== حضور وانصراف الطاقم =====
   staffShifts/{chairId}_{date} = {shopId,chairId,date,inAt,outAt,minutes,by,updatedAt}
   الحلاق بيسجل لنفسه على كرسيه، وصاحب المحل والمدير بيسجلوا أو يعدلوا لأي كرسي في محلهم. */
function staffSub(kind,id){
  const ym=Staff.monthOf(Date.now()), r=Staff.monthRange(ym), field=kind==='mine'?'chairId':'shopId', slot=kind+'|'+id;
  S.staffKey=S.staffKey||{}; S.staffUn=S.staffUn||{};
  if(S.staffKey[slot]===ym) return;
  S.staffKey[slot]=ym;
  if(S.staffUn[slot]) try{S.staffUn[slot].forEach(u=>{try{u()}catch(e){}});}catch(e){}
  if(kind==='mine') S.staffMine={}; else S.staffShop={};
  S.staffUn[slot]=[onSnapshot(query(collection(db,'staffShifts'),where(field,'==',id),where('date','>=',r.from),where('date','<=',r.to)),snap=>{
    const o={}; snap.docs.forEach(d=>{o[d.id]={...d.data(),id:d.id};});
    if(kind==='mine') S.staffMine=o; else S.staffShop=o; render();
  },()=>{})];
}
const staffList=kind=>Object.values((kind==='mine'?S.staffMine:S.staffShop)||{});
function staffTodayRec(kind,chairId){ return ((kind==='mine'?S.staffMine:S.staffShop)||{})[Staff.keyOf(chairId,Services.cairoNow().date)]||null; }
window.staffToggle=async(chairId,shopId)=>{
  const date=Services.cairoNow().date, key=Staff.keyOf(chairId,date), now=nowMs();
  const cur=((S.staffShop||{})[key])||((S.staffMine||{})[key])||null;
  const patch=Staff.togglePatch(cur,now,S.profile.merchantId||'');
  try{ await setDoc(doc(db,'staffShifts',key),{shopId,chairId,date,...patch},{merge:true}); UI.toast(Staff.stateOf(patch)===Staff.IN?'اتسجل حضورك ✅':'اتسجل انصرافك ✅'); }
  catch(e){ UI.toast('تعذر الحفظ دلوقتي، جرب بعد شوية'); }
};
function staffBarberCard(){
  const mid=S.profile.merchantId, ch=S.myChair;
  if(!mid||!ch||ch.status!=='ACTIVE'||!ch.shopId) return '';
  staffSub('mine',mid);
  const now=Date.now(), rec=staffTodayRec('mine',mid), st=Staff.stateOf(rec), tot=Staff.totals(staffList('mine'),Staff.monthOf(now));
  const line=st===Staff.IN?`حاضر من ${Staff.clockLabel(rec.inAt)} · ${Staff.hoursLabel(Staff.liveMinutes(rec,now))} لحد دلوقتي`
    :st===Staff.OUT?`انصرفت ${Staff.clockLabel(rec.outAt)} · ${Staff.hoursLabel(rec.minutes)} النهارده`
    :'لسه مسجلتش حضور النهاردة';
  return `<div class="card" style="margin-bottom:14px"><b style="font-size:14.5px"><i class="fa-solid fa-user-clock" style="color:var(--teal)"></i> حضور النهاردة</b>
      <p style="font-size:13px;margin:8px 0 10px;color:${st===Staff.NONE?'var(--ink-soft)':'var(--ink)'}">${esc(line)}</p>
      <button class="btn ${st===Staff.IN?'btn-ghost':'btn-primary'}" style="width:100%;min-height:48px" onclick="staffToggle('${esc(mid)}','${esc(ch.shopId)}')">${st===Staff.IN?'سجّل انصراف':'سجّل حضور'}</button>
      <div style="font-size:12px;color:var(--ink-soft);margin-top:8px">ساعات الشهر: <b style="color:var(--ink)">${esc(Staff.hoursLabel(tot.minutes))}</b> · ${tot.days} يوم</div>
    </div>`;
}
function staffShopCard(m,chairs){
  staffSub('shop',m.id);
  const date=Services.cairoNow().date, now=Date.now(), recs=staffList('shop');
  const tot=Staff.totals(recs,Staff.monthOf(now)), present=Staff.presentOn(recs,date);
  const rows=(chairs||[]).map(c=>{
    const rec=staffTodayRec('shop',c.id), st=Staff.stateOf(rec), mo=(tot.byChair[c.id]||{}).minutes||0;
    const sub=st===Staff.IN?` · من ${Staff.clockLabel(rec.inAt)}`:st===Staff.OUT?` · انصرف ${Staff.clockLabel(rec.outAt)}`:'';
    const col=st===Staff.IN?'var(--success,#2E7D32)':st===Staff.OUT?'var(--ink-soft)':'var(--danger)';
    return `<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee);gap:8px"><span style="font-size:13px">${esc(c.name)}<span style="display:block;font-size:11.5px;color:${col}">${esc(Staff.STATE_LABEL[st])}${esc(sub)} · الشهر ${esc(Staff.hoursLabel(mo))}</span></span><button class="btn ${st===Staff.IN?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="staffToggle('${esc(c.id)}','${esc(m.id)}')">${st===Staff.IN?'انصراف':'حضور'}</button></div>`;
  }).join('');
  return `<div class="card" style="margin-bottom:14px"><b style="font-size:14.5px"><i class="fa-solid fa-user-clock" style="color:var(--teal)"></i> حضور الطاقم النهاردة (${present.length}/${(chairs||[]).length})</b>
      ${rows||'<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0 0">مفيش حلاقين في القائمة لسه.</p>'}
      <div style="font-size:11.5px;color:var(--ink-soft);margin-top:8px;line-height:1.8">الحلاق بيسجل لنفسه من شاشته، وانت بتسجل أو تعدل لأي حد من هنا. ساعات الشهر بتتحسب من السجلات دي.</div>
    </div>`;
}
function shopBarbersHTML(m){
  if(!shopsOn()||!Services.isShopType(m)||!Q.enabled(S.settings,m.id)) return '';
  const p=(S.shopPub||{})[m.id]; if(!p) return '';
  queueSubShop(m.id);
  const date=Services.cairoNow().date, all=S.qShopT||[], names=S.qShopN||{}, st=S.qShopC||{}, now=Date.now();
  const owner=!!(S.role==='merchant'&&S.myMerchant&&S.myMerchant.id===m.id), uid=S.user&&S.user.uid;
  // محل اشتراكه مش ساري: الزبون ميشوفش «احجز دوري»، وتظهرله رسالة واضحة
  const bookable=merchantSubOk(m);
  // مدير المحل: بيشوف ويشتغل زي صاحب المحل (طوابير + مدفوعات)، بس مش بيغيّر كرسي صاحب المحل ولا كود الفريق
  const manager=!!(S.role==='merchant'&&S.myMerchant&&m.managerId&&S.myMerchant.id===m.managerId&&!owner);
  const canManage=owner||manager;
  if(canManage){ queuePaySub(m.id); shopPayoutSub(m.id); }
  // صاحب المحل بيحلق بنفسه؟ (افتراضي أيوه) واسمه اللي يظهر للزباين
  const selfOn=m.chairActive!==false, selfName=String(m.chairName||'').trim()||m.businessName||'صاحب المحل';
  const chairs=[...(selfOn?[{id:m.id,name:selfName,own:true}]:[]),...p.chairs.map(c=>({id:c.barberId,name:c.name||'حلاق',own:false}))];
  if(!chairs.length&&!owner) return '';
  const row=t=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee);gap:8px"><span style="font-size:13px"><b>${t.number}</b> · ${esc(names[t.id]||'زبون')}<span style="display:block;font-size:12px;color:var(--ink-soft)">${esc(t.serviceName)} · ${esc(Q.LABEL[t.status])}${(S.qPay||{})[t.id]?` · دفع ${esc(fmtMoney((S.qPay||{})[t.id].amount))}`:''}</span></span><span style="display:flex;gap:6px;flex-wrap:wrap">${(S.qWalkIn||{})[t.id]?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueWa('${esc(t.id)}','${esc(t.chairId)}')" title="ابعت واتساب"><i class="fa-brands fa-whatsapp"></i> واتساب</button>`:''}${t.status==='waiting'?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueMove('${esc(t.id)}','ready')">نادي</button>`:''}${t.status==='in_service'?`<button class="btn btn-primary btn-sm" style="width:auto" onclick="queueFinishAsk('${esc(t.id)}')">خلصت</button>`:''}${(t.status==='waiting'||t.status==='ready')?`<button class="btn btn-primary btn-sm" style="width:auto" onclick="queueMove('${esc(t.id)}','in_service')">ابدأ</button>`:''}${(t.status==='waiting'||t.status==='ready')?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueNoShow('${esc(t.id)}')">لم يحضر</button>`:''}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queuePay('${esc(t.id)}','${esc(t.chairId)}','${esc(m.id)}')">${(S.qPay||{})[t.id]?'تعديل التحصيل':'تحصيل'}</button></span></div>`;
  const card=c=>{
    const act=Q.activeOf(all,c.id,date), cs=st[c.id]||{}, items=Q.chairServices(((S.shopPub||{})[c.id]||{}).items,p.items);
    const mine=uid?act.find(t=>t.customerId===uid):null, busy=act.some(t=>t.status==='in_service');
    const op=Q.openState(((S.shopPub||{})[c.id]||{}).sched,Services.cairoNow()), away=QP.isAway(cs), closedNote=away?`<p style="font-size:12.5px;color:var(--danger);margin:0 0 6px">${esc(QP.awayLabel)}</p>`:op.open?'':`<p style="font-size:12.5px;color:var(--danger);margin:0 0 6px">${esc(Q.closedLabel(op))}</p>`;
    const hint=act.length?`في الطابور ${act.length}`:'مفيش حد في الطابور دلوقتي';
    const chip=away?'<span style="font-size:12px;color:var(--danger)">مش في المحل</span>':!op.open?'<span style="font-size:12px;color:var(--danger)">مقفول دلوقتي</span>':cs.paused?'<span style="font-size:12px;color:var(--danger)">في استراحة</span>':busy?'<span style="font-size:12px;color:var(--teal)">بيحلق دلوقتي</span>':'<span style="font-size:12px;color:var(--green,#2e7d32)">متاح دلوقتي</span>';
    const paid=canManage?act.reduce((sum,t)=>sum+((((S.qPay||{})[t.id]||{}).amount)||0),0):0;
    let body;
    if(mine) body=`<p style="font-size:13px;margin:6px 0">دورك رقم <b style="font-size:18px;color:var(--teal)">${mine.number}</b> · ${esc(Q.LABEL[mine.status])} · ${esc(mine.serviceName)}</p>${mine.status==='in_service'?'':`<p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 6px">${esc(Q.turnLabel(all,mine))}</p>`}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="queueCancel('${esc(mine.id)}')">إلغاء دوري</button>`;
    else if(canManage) body=`<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">${esc(hint)}</p>`;
    else if(!S.user) body=`<p style="font-size:13px;margin:6px 0">سجّل دخولك أو اعمل حساب، وهتاخد دورك على طول.</p><a class="btn btn-primary" href="/login">دخول / حساب جديد</a>`;
    else if(!bookable) body='<p style="font-size:13px;margin:6px 0">الحجز مش متاح دلوقتي — اشتراك المحل مش ساري.</p>';
    else if(!items.length) body='<p style="font-size:13px;margin:6px 0">الحلاق لسه ماضافش خدماته.</p>';
    else body=`<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">${esc(hint)}</p>${closedNote}${cs.paused?'<p style="font-size:12.5px;color:var(--danger);margin:0 0 6px">في استراحة دلوقتي — تقدر تاخد دور، والدور بيبدأ لما يرجع.</p>':''}<select id="qs_${esc(c.id)}" style="width:100%;margin:6px 0">${items.map(x=>`<option value="${esc(x.name)}">${esc(x.name)}${x.price?` · ${esc(fmtMoney(x.price))}`:''}</option>`).join('')}</select><button class="btn btn-primary" onclick="shopQueueTake('${esc(c.id)}','${esc(m.id)}')">احجز دوري</button>`;
    const selfBox=(owner&&c.own)?`<div style="margin-top:8px;border-top:1px solid var(--line,#eee);padding-top:8px"><div style="font-size:12px;color:var(--ink-soft);margin-bottom:6px">اسمك اللي يظهر للزباين</div><div style="display:flex;gap:6px;align-items:center"><input id="myChairName" maxlength="40" value="${esc(selfName)}" placeholder="اسمك" style="flex:1;min-width:0;width:auto"><button class="btn btn-ghost btn-sm" style="width:auto;flex:0 0 auto" onclick="shopChairName()">حفظ</button></div><button class="btn btn-ghost btn-sm" style="width:auto;margin-top:6px" onclick="shopChairSelf(false)"><i class="fa-solid fa-eye-slash"></i> شيلني من قائمة الحلاقين</button></div>`:'';
    const ctrl=canManage?`<div class="row-between" style="gap:6px;margin-top:6px"><button class="btn ${cs.paused?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="shopChairPause('${esc(c.id)}',${!cs.paused})"><i class="fa-solid ${cs.paused?'fa-play':'fa-mug-hot'}"></i> ${cs.paused?'رجع من الاستراحة':'استراحة'}</button><button class="btn ${away?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="chairPresence('${esc(c.id)}','${esc(m.id)}','${away?'here':'away'}')"><i class="fa-solid ${away?'fa-store':'fa-door-open'}"></i> ${away?'وصل المحل':'مش في المحل'}</button>${act.length?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="shopChairOpen('${esc(c.id)}')">${S.qOpenChair===c.id?'اقفل الطابور':'شوف الطابور ('+act.length+')'}</button>`:''}</div>${S.qOpenChair===c.id?act.map(row).join(''):''}${selfBox}`:'';
    return `<div class="card" style="margin-bottom:14px"><div class="row-between" style="gap:8px"><b style="font-size:14px"><i class="fa-solid fa-scissors" style="color:var(--teal)"></i> ${esc(c.name)}${c.own?' <span style="font-size:11.5px;color:var(--ink-soft)">(صاحب المحل)</span>':''}</b><span style="display:flex;gap:8px;align-items:center">${paid?`<span style="font-size:12px;color:var(--teal)">دفع ${esc(fmtMoney(paid))}</span>`:''}${chip}</span></div>${body}${ctrl}</div>`;
  };
  S._shopCardsMid=m.id;
  // «أي حلاق متاح»: بيوديك لأقصر طابور. لو الكل في استراحة بنختار الأقصر برضه (الحجز شغال وقت الاستراحة).
  const mineAny=!!(uid&&all.some(t=>t.customerId===uid&&Q.isActive(t)));
  const anyBtn=(S.user&&!canManage&&!mineAny&&bookable)?`<button class="btn btn-ghost" style="margin:0 0 10px" onclick="shopAnyChair('${esc(m.id)}')"><i class="fa-solid fa-shuffle"></i> أي حلاق متاح — أقصر طابور</button>`:'';
  const addSelf=(owner&&!selfOn)?`<div class="card" style="margin-bottom:14px"><b style="font-size:14px"><i class="fa-solid fa-user-plus" style="color:var(--teal)"></i> انت مش ظاهر في قائمة الحلاقين</b><p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">لو بتحلق بنفسك، اكتب اسمك اللي يظهر للزباين وارجع للقائمة.</p><div style="display:flex;gap:6px;align-items:center"><input id="myChairName" maxlength="40" value="${esc(m.chairName||'')}" placeholder="اسمك" style="flex:1;min-width:0;width:auto"><button class="btn btn-primary btn-sm" style="width:auto;flex:0 0 auto" onclick="shopChairSelf(true)">أنا بحلق في المحل</button></div></div>`:'';
  const shopPaid=canManage?QueuePay.dayTotal(S.qPay,date,ShopReport.dayOf):0;
  const totalCard=(canManage&&shopPaid)?`<div class="card" style="margin-bottom:14px"><div class="row-between"><b style="font-size:14.5px">إجمالي المحل النهارده</b><b style="font-size:15px;color:var(--teal)">${esc(fmtMoney(shopPaid))}</b></div><p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0">المبالغ دي بتظهر لصاحب المحل والمدير بس. الزبون مش شايفها.</p></div>`:'';
  const chairNameOf=id=>{ const c=chairs.find(x=>x.id===id); return c?c.name:(id===m.id?selfName:'حلاق'); };
  const walkToday=canManage?QueuePay.walkPayments(S.qPay).filter(p=>ShopReport.dayOf(p.at)===date):[];
  const walkCard=canManage?`<div class="card" style="margin-bottom:14px"><div class="row-between" style="gap:8px"><b style="font-size:14.5px"><i class="fa-solid fa-cash-register" style="color:var(--teal)"></i> تحصيل سريع</b><button class="btn btn-primary btn-sm" style="width:auto" onclick="quickPayOpen('${esc(m.id)}')">زبون مش من الطابور</button></div><p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0;line-height:1.8">لواحد داخل يمشي أو خدمة زيادة. بيتحسب في إجمالي النهارده وتقرير الشهر على كرسي الحلاق اللي عملها.</p>${walkToday.length?`<div style="margin-top:8px">${walkToday.map(p=>`<div class="row-between" style="padding:7px 0;border-top:1px solid var(--line,#eee);gap:8px"><span style="font-size:12.5px">${esc(chairNameOf(p.chairId))} <span style="font-size:11.5px;color:var(--ink-soft)">· ${esc(payClock(p.at))}</span></span><span style="display:flex;gap:6px;align-items:center"><b style="font-size:13px">${esc(fmtMoney(p.amount))}</b><button class="btn btn-ghost btn-sm" style="width:auto" onclick="queuePay('${esc(p.id)}','${esc(p.chairId)}','${esc(m.id)}')">تعديل</button></span></div>`).join('')}</div>`:''}</div>`:'';
  return `${queueAlertHTML()}${canManage?staffShopCard(m,chairs):''}${canManage?shopMonthCard(m,chairs)+payoutCard(m,chairs):''}<div class="section-head"><h3>الحلاقين (${chairs.length})</h3></div><p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 10px;line-height:1.8">اختار الحلاق اللي يعجبك وخد دور عنده. كذا زبون يقدروا ياخدوا دور عند نفس الحلاق — بالترتيب.</p>${anyBtn}${addSelf}${chairs.map(card).join('')}${totalCard}${walkCard}`;
}
window.shopQueueTake=async(chairId,shopId)=>{
  const el=document.getElementById('qs_'+chairId), name=el?el.value:'';
  try{ const r=await queueTakeTurn(chairId,shopId,name); UI.toast('دورك رقم '+r.number+' ✅'); }
  catch(e){ UI.toast(e&&e.message?e.message:'تعذّر أخذ الدور'); }
};
// اسم كرسي صاحب المحل وظهوره في قائمة الحلاقين
function patchMyMerchant(patch){
  const mid=S.myMerchant&&S.myMerchant.id; if(!mid) return;
  S.myMerchant={...S.myMerchant,...patch};
  S._rawMerchants=(S._rawMerchants||[]).map(x=>x.id===mid?{...x,...patch}:x);
  try{ recomputeMerchants(); }catch(e){}
}
async function saveMyChair(patch){
  const mid=S.myMerchant&&S.myMerchant.id; if(!mid) return false;
  try{ await setDoc(doc(db,'merchants',mid),patch,{merge:true}); patchMyMerchant(patch); render(); return true; }
  catch(e){ UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); return false; }
}
window.shopChairName=async()=>{
  const el=document.getElementById('myChairName'); if(!el) return;
  if(await saveMyChair({chairName:String(el.value||'').trim().slice(0,40)})) UI.toast('الاسم اتسجل ✅');
};
window.shopChairSelf=async on=>{
  const el=document.getElementById('myChairName'), name=el?String(el.value||'').trim().slice(0,40):'';
  const patch={chairActive:!!on}; if(on&&name) patch.chairName=name;
  if(await saveMyChair(patch)) UI.toast(on?'بقيت ظاهر في قائمة الحلاقين ✅':'شيلت نفسك من قائمة الحلاقين');
};
window.shopChairPause=async(chairId,on)=>{
  if(!(S.role==='merchant'&&S.myMerchant&&S.myMerchant.id===S.activeMerchantId)) return;
  try{ await setDoc(doc(db,'queueChairs',chairId),{shopId:S.myMerchant.id,paused:!!on,updatedAt:nowMs()},{merge:true}); UI.toast(on?'الطابور واقف':'الطابور رجع'); }
  catch(e){ UI.toast('تعذّر التحديث'); }
};
/* ===== مدير المحل + المدفوعات =====
   shops/{mid}.managerId = معرّف نشاط المدير (صاحب المحل بس يكتبه).
   queuePayments/{تذكرة} = {shopId,chairId,ticketId,amount,by,at} — صاحب المحل والمدير بس. */
function queuePaySub(mid){
  const key=mid+Services.cairoNow().date;
  if(S.qPayKey===key) return; S.qPayKey=key;
  (S.qPayUn||[]).forEach(u=>{try{u()}catch(e){}}); S.qPay={};
  S.qPayUn=[onSnapshot(query(collection(db,'queuePayments'),where('shopId','==',mid)),snap=>{ const o={}; snap.docs.forEach(d=>{o[d.id]={...d.data(),id:d.id};}); S.qPay=o; render(); },()=>{})];
}
// خدمات الكرسي (وإلا خدمات المحل) عشان نجيب سعر الخدمة اللي في التذكرة
function payItemsOf(chairId,shopId){
  const own=(S.shopPub||{})[chairId], shop=(S.shopPub||{})[shopId];
  return Q.chairServices(own&&own.items,shop&&shop.items);
}
function payTicketOf(tid){ return (S.qShopT||[]).find(x=>x.id===tid)||(S.qOwnT||[]).find(x=>x.id===tid)||null; }
// تحصيل الزبون: السعر بيتحط لوحده في الخانة، وصاحب المحل/المدير يقدر يعدّله (خصم أو بقية).
// معرّف المحل اللي الدفعة تتحسب عليه: من الكرسي نفسه الأول (الكرسي التابع لمحل)، وبعدين المحل المفتوح
function collectShopId(chairId){
  try{
    const p=(S.shopPub||{})[chairId];
    const fromChair=(p&&p.chair&&p.chair.shopId)||'';
    if(fromChair) return fromChair;
    if(S.myChair&&S.myChair.shopId&&String(S.myChair.barberId||S.myChair.id||'')===String(chairId)) return S.myChair.shopId;
  }catch(e){}
  return S.activeMerchantId||(S.myMerchant&&S.myMerchant.id)||'';
}
window.queuePay=(tid,chairId,shopIdIn)=>{
  const t=payTicketOf(tid), cur=(S.qPay||{})[tid]||(S.qMyPay||{})[tid]||null;
  const shopId=shopIdIn||collectShopId(chairId)||'';
  const price=Shop.servicePrice(payItemsOf(chairId,shopId),t&&t.serviceName);
  const amount=QueuePay.suggestAmount({existing:cur&&cur.amount,price});
  const what=t?`${esc(t.serviceName)}${t.minutes?` · ${esc(Shop.durationLabel(t.minutes))}`:''}`:'خدمة';
  UI.openModal(`<div class="modal-head"><h3><i class="fa-solid fa-cash-register"></i> تحصيل${t?` · رقم ${t.number}`:''}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:13px;line-height:1.9;margin:0 0 4px">${what}</p>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 12px">${price?`سعر الخدمة ${esc(fmtMoney(price))} — تعدّله لو خدت أقل أو أكتر.`:'الخدمة دي من غير سعر متحدد، اكتب المبلغ بنفسك.'}</p>
    <label style="font-size:12.5px">المبلغ اللي دفعه (جنيه)<input id="payAmt" type="number" inputmode="decimal" min="0" step="0.5" value="${amount===''?'':amount}" placeholder="مثال: 50" style="width:100%;margin:6px 0 12px"></label>
    ${cur?`<p style="font-size:12px;color:var(--ink-soft);margin:0 0 12px">متسجل قبل كده: ${esc(fmtMoney(cur.amount))}</p>`:''}
    <button class="btn btn-primary" onclick="queuePaySave('${esc(tid)}','${esc(chairId)}','${esc(shopId)}')">${cur?'تحديث التحصيل':'تم التحصيل'}</button>`);
};
// تصفية الحلاقين: سجل التسليم (queuePayouts) + نسبة عمولة المحل (shops/{mid}.commissionPct)
function shopPayoutSub(mid){
  if(S.qPayKey2===mid) return; S.qPayKey2=mid;
  (S.qPayOutUn||[]).forEach(u=>{try{u()}catch(e){}}); S.qPayouts={};
  S.qPayOutUn=[onSnapshot(query(collection(db,'queuePayouts'),where('shopId','==',mid)),snap=>{ const o={}; snap.docs.forEach(d=>{o[d.id]={...d.data(),id:d.id};}); S.qPayouts=o; render(); },()=>{})];
  getDoc(doc(db,'shops',mid)).then(d=>{ S.qCommPct=d.exists()?Number(d.data().commissionPct)||0:0; render(); }).catch(()=>{});
}
window.payoutDeliver=async(shopId,chairId,ym,net)=>{
  if(!await uiConfirm('تسجّل إنك سلّمت '+fmtMoney(net)+' للحلاق في '+esc(ShopReport.monthLabel(ym))+'؟')) return;
  const id=QueuePayout.payoutId(shopId,chairId,ym);
  try{ await setDoc(doc(db,'queuePayouts',id),{id,shopId,chairId,ym,delivered:true,at:nowMs(),by:S.profile.merchantId||'',updatedAt:nowMs()},{merge:true}); UI.toast('اتسجل التسليم ✅'); }
  catch(e){ UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
};
window.queuePaySave=async(tid,chairId,shopIdIn)=>{
  const el=document.getElementById('payAmt');
  const amount=QueuePay.cleanAmount(el?el.value:'');
  if(amount===null){ UI.toast('اكتب مبلغ صحيح'); return; }
  const cur=(S.qPay||{})[tid]||(S.qMyPay||{})[tid]||null;
  const mid=shopIdIn||collectShopId(chairId)||S.activeMerchantId||(S.myMerchant&&S.myMerchant.id);
  try{ await setDoc(doc(db,'queuePayments',tid),{shopId:mid,chairId,ticketId:tid,amount,by:S.profile.merchantId||'',at:(cur&&cur.at)||nowMs(),updatedAt:nowMs()},{merge:true}); UI.closeModal(); UI.toast('اتسجل التحصيل ✅'); }
  catch(e){ UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
};
// تحصيل سريع: زبون مش من الطابور (واحد داخل يمشي أو خدمة زيادة). صاحب المحل والمدير بس.
const payClock=ms=>{ try{ return new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit'}).format(new Date(Number(ms))); }catch(e){ return ''; } };
window.quickPayOpen=(shopId)=>{
  const m=getMerchant(shopId)||{}, p=(S.shopPub||{})[shopId]||{};
  const selfName=String(m.chairName||'').trim()||m.businessName||'صاحب المحل';
  const list=[...(m.chairActive!==false?[{id:shopId,name:selfName}]:[]),...(p.chairs||[]).map(c=>({id:c.barberId,name:c.name||'حلاق'}))];
  if(!list.length){ UI.toast('مفيش كراسي في المحل'); return; }
  S._qpShop=shopId;
  UI.openModal(`<div class="modal-head"><h3><i class="fa-solid fa-cash-register"></i> تحصيل سريع</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 12px;line-height:1.8">لزبون مش من الطابور. اختار الحلاق اللي عمل الخدمة عشان المبلغ يتحسب على كرسيه في تقرير الشهر.</p>
    <label style="font-size:12.5px">الحلاق<select id="qpChair" onchange="quickPaySvc()" style="width:100%;margin:6px 0 12px">${list.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
    <label style="font-size:12.5px">الخدمة (اختياري)<select id="qpSvc" onchange="quickPayAmtFromSvc()" style="width:100%;margin:6px 0 12px"><option value="">من غير خدمة</option></select></label>
    <label style="font-size:12.5px">المبلغ اللي دفعه (جنيه)<input id="qpAmt" type="number" inputmode="decimal" min="0" step="0.5" placeholder="مثال: 50" style="width:100%;margin:6px 0 12px"></label>
    <button class="btn btn-primary" onclick="quickPaySave()">تم التحصيل</button>`);
  quickPaySvc();
};
window.quickPaySvc=()=>{
  const sel=document.getElementById('qpSvc'); if(!sel) return;
  const shopId=S._qpShop, chairId=(document.getElementById('qpChair')||{}).value||shopId;
  const items=payItemsOf(chairId,shopId);
  sel.innerHTML='<option value="">من غير خدمة</option>'+items.map(x=>`<option value="${esc(x.name)}">${esc(x.name)}${x.price?` · ${esc(fmtMoney(x.price))}`:''}</option>`).join('');
  const amt=document.getElementById('qpAmt'); if(amt) amt.value='';
};
window.quickPayAmtFromSvc=()=>{
  const name=(document.getElementById('qpSvc')||{}).value||'';
  const shopId=S._qpShop, chairId=(document.getElementById('qpChair')||{}).value||shopId;
  const price=Shop.servicePrice(payItemsOf(chairId,shopId),name);
  const amt=document.getElementById('qpAmt'); if(amt) amt.value=price?String(price):'';
};
window.quickPaySave=async()=>{
  const amount=QueuePay.cleanAmount((document.getElementById('qpAmt')||{}).value||'');
  if(amount===null){ UI.toast('اكتب مبلغ صحيح'); return; }
  const shopId=S._qpShop, chairId=(document.getElementById('qpChair')||{}).value||shopId;
  const id=QueuePay.walkId(nowMs());
  try{ await setDoc(doc(db,'queuePayments',id),{shopId,chairId,ticketId:id,amount,by:S.profile.merchantId||'',at:nowMs(),updatedAt:nowMs()},{merge:true}); UI.closeModal(); UI.toast('اتسجل التحصيل ✅'); }
  catch(e){ UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
};
window.shopSetManager=async(bid,on)=>{
  const mid=S.profile.merchantId; if(!mid) return;
  if(!await uiConfirm(on?'هيبقى مدير المحل ويشوف الفريق والطوابير والمدفوعات. تكمل؟':'هيتشال من إدارة المحل. تكمل؟')) return;
  try{ await setDoc(doc(db,'shops',mid),{managerId:on?bid:''},{merge:true}); S.myShop={...(S.myShop||{}),managerId:on?bid:''}; UI.toast(on?'بقى مدير المحل ✅':'اتشال من الإدارة'); render(); }
  catch(e){ UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
};
window.shopAnyChair=mid=>{
  const p=(S.shopPub||{})[mid]; if(!p) return;
  const date=Services.cairoNow().date, all=S.qShopT||[], st=S.qShopC||{};
  const list=[{id:mid},...p.chairs.map(c=>({id:c.barberId}))]
    .filter(c=>QP.canTakeTurn(st[c.id]))
    .map(c=>({id:c.id,paused:!!(st[c.id]||{}).paused,n:Q.activeOf(all,c.id,date).length,items:((S.shopPub||{})[c.id]||{}).items||[]}))
    .filter(c=>c.items.length);
  const free=list.filter(c=>!c.paused);
  const pool=free.length?free:list;
  if(!pool.length){ UI.toast('مفيش حلاق جاهز دلوقتي'); return; }
  pool.sort((a,b)=>a.n-b.n);
  window.shopQueueTake(pool[0].id,mid);
};
window.shopChairOpen=chairId=>{ S.qOpenChair=S.qOpenChair===chairId?null:chairId; render(); };
function shopPublicCard(m){
  if(!shopsOn()||!Services.isShopType(m)) return ''; // كروت المحل (خدمات بالدقيقة + الكراسي) للحلاقة والسالون بس
  loadShopPublic(m.id);
  const p=(S.shopPub||{})[m.id]; if(!p) return '';
  let h='';
  if(p.items.length) h+=`<div class="card" style="margin-bottom:16px"><h3><i class="fa-solid fa-scissors"></i> الخدمات</h3>${p.items.map(x=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee)"><b style="font-size:13.5px">${esc(x.name)}</b><span style="font-size:12px;color:var(--ink-soft)"><i class="fa-solid fa-check"></i></span></div>`).join('')}</div>`;
  const barbers=shopBarbersHTML(m);
  if(barbers) h+=barbers;
  else if(p.chairs.length) h+=`<div class="card" style="margin-bottom:16px"><h3><i class="fa-solid fa-chair"></i> الكراسي</h3>${p.chairs.map(c=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee)"><b style="font-size:13.5px">${esc(c.name||'حلاق')}</b><button class="btn btn-ghost btn-sm" style="width:auto" onclick="openMerchant('${esc(c.barberId)}')">افتح صفحته</button></div>`).join('')}</div>`;
  if(p.chair){ const sm=getMerchant(p.chair.shopId); if(sm) h+=`<div class="card" style="margin-bottom:16px"><p style="margin:0;font-size:13px"><i class="fa-solid fa-chair"></i> بيشتغل في <b>${esc(sm.businessName)}</b> <button class="btn btn-ghost btn-sm" style="width:auto;margin-inline-start:8px" onclick="openMerchant('${esc(sm.id)}')">افتح المحل</button></p></div>`; }
  return h;
}
window.toggleShops=async on=>{
  if(!isSuperAdmin()) return;
  try{ await setDoc(doc(db,'settings','app'),{shopsEnabled:!!on},{merge:true}); S.settings={...S.settings,shopsEnabled:!!on}; await logAudit('تبديل ميزة المحلات والكراسي',String(!!on)); render(); UI.toast(on?'ميزة الكراسي اتفعلت':'ميزة الكراسي اتقفلت'); }catch(e){ UI.toast('تعذّر الحفظ'); }
};
window.toggleAcademies=async on=>{
  if(!isSuperAdmin()) return;
  try{ await setDoc(doc(db,'settings','app'),{academiesEnabled:!!on},{merge:true}); S.settings={...S.settings,academiesEnabled:!!on}; await logAudit('تبديل ميزة الأكاديميات الرياضية',String(!!on)); render(); UI.toast(on?'الأكاديميات الرياضية اتفعلت':'الأكاديميات الرياضية اتقفلت'); }catch(e){ UI.toast('تعذّر الحفظ'); }
};
function academiesAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=Services.academiesEnabled(S.settings);
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>الأكاديميات الرياضية (المرحلة 1)</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: نوع «أكاديميات رياضية» ظاهر في الخدمات وفي اختيار نوع النشاط (يحتاج قواعد v18 منشورة).':'مقفولة: النوع مش ظاهر لأي حد. لا تفتحها قبل نشر قواعد v18.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleAcademies(${!on})">${on?'قفل':'تفعيل'}</button></div></div>`;
}
window.adminStaffLimit=async id=>{
  if(S.role!=='admin'&&!isSuperAdmin()) return;
  const m=(S.allMerchants||S.merchants||[]).find(x=>x.id===id); if(!m) return;
  const v=prompt('أقصى عدد موظفين لـ '+(m.businessName||'')+' (من 0 لـ 500):',String(TJ.limitOf(m))); if(v===null) return;
  const n=Number(String(v).trim()); if(!Number.isInteger(n)||n<0||n>500){ UI.toast('اكتب رقم صحيح من 0 لـ 500'); return; }
  try{ await updateDoc(doc(db,'merchants',id),{staffLimit:n}); await logAudit('تغيير حد الموظفين',(m.businessName||id)+' = '+n); UI.toast('الحد بقى '+n); }catch(e){ UI.toast('تعذّر الحفظ'); }
};
window.toggleTeamJoin=async on=>{
  if(!isSuperAdmin()) return;
  try{ await setDoc(doc(db,'settings','app'),{teamJoinEnabled:!!on},{merge:true}); S.settings={...S.settings,teamJoinEnabled:!!on}; await logAudit('تبديل صفحة انضمام الفريق وحد الموظفين',String(!!on)); render(); UI.toast(on?'اتفعّلت':'اتقفلت'); }catch(e){ UI.toast('تعذّر الحفظ'); }
};
// إعادة حساب عدد الموظفين النشطين لكل نشاط + تأمين صفحات الدعوة للأكواد الموجودة
window.tjRecompute=async()=>{
  if(!isSuperAdmin()||S._tjBusy) return; if(!await uiConfirm('أعيد حساب عدد الموظفين وأجهز صفحات الدعوة لكل الأنشطة؟')) return;
  S._tjBusy=true; const list=S.allMerchants||S.merchants||[]; let done=0,inv=0,fail=0;
  const rows=async(col,f,v)=>{ try{ return (await getDocs(query(collection(db,col),where(f,'==',v)))).docs.map(d=>d.data()); }catch(e){ fail++; return []; } };
  try{
    for(const m of list){
      const [chairs,joins,helpers,staff]=await Promise.all([rows('shopChairs','shopId',m.id),rows('teamJoins','ownerId',m.id),rows('providerHelpers','ownerId',m.id),rows('academyStaff','academyId',m.id)]);
      const n=TJ.countActive({chairs,joins,helpers,staff});
      try{ await setDoc(doc(db,'teamCounts',m.id),{active:n,updatedAt:nowMs()}); done++; }catch(e){ fail++; }
      try{ const sh=await getDoc(doc(db,'shops',m.id)); if(sh.exists()&&sh.data().status==='ACTIVE'){ const d=TJ.inviteDoc({ownerId:m.id,kind:'shop',name:m.businessName,now:nowMs()}); if(d){ await setDoc(doc(db,'teamInvites',sh.data().code),d); inv++; } } }catch(e){}
      try{ const hc=await getDoc(doc(db,'providerHelperCodes',m.id)); if(hc.exists()&&hc.data().active){ const d=TJ.inviteDoc({ownerId:m.id,kind:'helper',name:m.businessName,now:nowMs()}); if(d){ await setDoc(doc(db,'teamInvites',hc.data().code),d); inv++; } } }catch(e){}
      try{ const si=await getDocs(query(collection(db,'staffInvites'),where('academyId','==',m.id))); for(const x of si.docs){ const v=x.data(); if(v.usedBy==null&&v.revoked===false&&v.expiresAt>Date.now()){ const d=TJ.inviteDoc({ownerId:m.id,kind:'staff',name:m.businessName,now:nowMs()}); if(d){ await setDoc(doc(db,'teamInvites',x.id),d); inv++; } } } }catch(e){}
    }
    await logAudit('إعادة حساب عدد الموظفين',done+' نشاط'); UI.toast('تم: '+done+' نشاط، '+inv+' دعوة'+(fail?' (في '+fail+' مشكلة)':''));
  }finally{ S._tjBusy=false; }
};
function teamJoinAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=teamOn();
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>صفحة انضمام الفريق وحد الموظفين</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: الزائر بيشوف اسم النشاط، والموظفين لحد الحد (الافتراضي 2). محتاجة قواعد v46 منشورة.':'مقفولة.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleTeamJoin(${!on})">${on?'إيقاف':'تفعيل'}</button></div>${on?'<button class="btn btn-ghost btn-sm" style="width:auto;margin-top:8px" onclick="tjRecompute()">إعادة حساب العدد وتأمين الدعوات</button>':''}</div>`;
}
function shopsAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=shopsOn();
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>ميزة الكراسي والخدمات (المحلات)</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: كارت الفريق والخدمات ظاهر لمقدمي الخدمة.':'مقفولة: مفيش حاجة ظاهرة.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleShops(${!on})">${on?'قفل':'تفعيل'}</button></div></div>`;
}
const clustersOn=()=>S.settings.clustersEnabled===true;
window.toggleClusters=async on=>{
  if(!isSuperAdmin()) return;
  try{ await setDoc(doc(db,'settings','app'),{clustersEnabled:!!on},{merge:true}); S.settings={...S.settings,clustersEnabled:!!on}; await logAudit('تبديل ميزة تجمعات المحلات',String(!!on)); render(); UI.toast(on?'التجمعات اتفعلت':'التجمعات اتقفلت'); }catch(e){ UI.toast('تعذّر الحفظ'); }
};
function clustersAdminHTML(){
  if(!isSuperAdmin()) return '';
  const on=clustersOn(),list=S.clusters||[];
  const rows=on?list.map(c=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee);gap:8px"><div style="min-width:0"><b style="font-size:13.5px">${esc(c.name)}</b> <span class="badge-chip">${esc(Clusters.CLUSTER_TYPES[c.type]||'')}</span><div style="font-size:12px;color:var(--ink-soft)">${esc(c.area||'')} · ${esc(c.neighborhood||'')} · ${Clusters.storesOf(S.allMerchants,c.id).length} متجر</div></div><div style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="openClusterStores('${esc(c.id)}')">المتاجر</button><button class="btn btn-ghost btn-sm" style="width:auto;color:var(--danger)" onclick="deleteCluster('${esc(c.id)}')"><i class="fa-solid fa-trash"></i></button></div></div>`).join(''):'';
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>تجمعات المحلات (مول، سوق، شارع)</b><div style="font-size:12px;color:var(--ink-soft)">${on?'شغالة: الإدارة تنشئ التجمعات وتربط المتاجر. شاشة العميل لسه مش موجودة.':'مقفولة: مفيش حاجة ظاهرة.'}</div></div><button class="btn ${on?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" onclick="toggleClusters(${!on})">${on?'قفل':'تفعيل'}</button></div>${on?`${rows||'<div style="font-size:12.5px;color:var(--ink-soft);margin-top:8px">لا توجد تجمعات بعد.</div>'}<button class="btn btn-primary btn-sm" style="margin-top:10px" onclick="openClusterForm()">تجمع جديد</button>`:''}</div>`;
}
window.openClusterForm=()=>{
  if(!isSuperAdmin()||!clustersOn()) return;
  UI.openModal(`<div class="modal-head"><h3>تجمع جديد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>اسم التجمع</label><input id="clName" maxlength="80" placeholder="مثال: مول النور"></div>
    <div class="field"><label>النوع</label><select id="clType">${Object.entries(Clusters.CLUSTER_TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
    ${locationPicker('clLoc',{required:true,hood:true})}
    <div class="field"><label>العنوان أو علامة مميزة (اختياري)</label><input id="clAddr" maxlength="160"></div>
    <button class="btn btn-primary" onclick="saveCluster()">حفظ</button>`);
};
window.saveCluster=async()=>{
  if(!isSuperAdmin()||!clustersOn()) return;
  let body;try{body=Clusters.cleanCluster({name:document.getElementById('clName').value,type:document.getElementById('clType').value,address:document.getElementById('clAddr').value},EgyptLocations.read('clLoc',{required:true}));}catch(e){UI.toast(e.message);return;}
  try{const ref=doc(collection(db,'storeClusters'));await setDoc(ref,{id:ref.id,...body,createdAt:serverTimestamp(),createdBy:S.user.uid});await logAudit('إنشاء تجمع محلات',body.name);UI.closeModal();UI.toast('تم إنشاء التجمع');}catch(e){UI.toast('تعذّر الحفظ. تأكد من نشر القواعد الجديدة');}
};
window.openClusterStores=id=>{
  const c=(S.clusters||[]).find(x=>x.id===id);if(!c||!isSuperAdmin()) return;
  const linked=Clusters.storesOf(S.allMerchants,id),cand=Clusters.candidates(S.allMerchants,id);
  UI.openModal(`<div class="modal-head"><h3>${esc(c.name)}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    ${linked.length?linked.map(m=>`<div class="row-between" style="padding:6px 0;border-top:1px solid var(--line,#eee)"><span>${esc(m.businessName||m.id)}</span><button class="btn btn-ghost btn-sm" style="width:auto" onclick="setStoreCluster('${esc(m.id)}','','${esc(id)}')">إزالة</button></div>`).join(''):'<div style="font-size:12.5px;color:var(--ink-soft)">مفيش متاجر في التجمع ده.</div>'}
    <div class="field" style="margin-top:12px"><label>إضافة متجر</label><select id="clAdd"><option value="">اختار متجر</option>${cand.map(m=>`<option value="${esc(m.id)}">${esc(m.businessName||m.id)}${m.clusterId?' (في تجمع تاني)':''}</option>`).join('')}</select></div>
    <button class="btn btn-primary" onclick="setStoreCluster(document.getElementById('clAdd').value,'${esc(id)}','${esc(id)}')">إضافة</button>`);
};
window.setStoreCluster=async(mid,cid,reopen)=>{
  if(!isSuperAdmin()||!clustersOn()||!mid) return;
  const m=S.allMerchants.find(x=>x.id===mid);if(!m) return;
  const other=cid?Clusters.otherCluster(m,cid,S.clusters):null;
  if(other&&!await uiConfirm('المتجر ده في تجمع تاني'+(other.name?' ('+other.name+')':'')+'. تنقله هنا؟')) return;
  try{await updateDoc(doc(db,'merchants',mid),{clusterId:cid||null});await logAudit(cid?'ربط متجر بتجمع':'إزالة متجر من تجمع',mid+' / '+(cid||reopen));UI.toast('تم');setTimeout(()=>openClusterStores(reopen),300);}catch(e){UI.toast('تعذّر الحفظ');}
};
window.deleteCluster=async id=>{
  if(!isSuperAdmin()||!clustersOn()) return;
  if(!Clusters.canDelete(S.allMerchants,id)){UI.toast('شيل المتاجر من التجمع الأول');return;}
  if(!await uiConfirm('حذف التجمع؟')) return;
  try{await deleteDoc(doc(db,'storeClusters',id));await logAudit('حذف تجمع محلات',id);UI.toast('تم الحذف');}catch(e){UI.toast('تعذّر الحذف');}
};
function subscribeCustomer(){
  S.myMemberRequest=null;
  S.unsubs.push(onSnapshot(doc(db,'memberRequests',S.user.uid), d=>{ S.myMemberRequest=d.exists()?d.data():null; render(); }, ()=>{}));
  S.unsubs.push(onSnapshot(query(collection(db,'bookings'), where('customerId','==',S.user.uid)), snap=>{ S.myBookings = snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)); render(); }, ()=>{}));
  S.unsubs.push(onSnapshot(doc(db,'users',S.user.uid), d=>{
    if(d.exists()) S.profile = {...S.profile, ...d.data()};
    render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'addresses'), where('userId','==',S.user.uid)), snap=>{
    S.myAddresses = snap.docs.map(d=>({...d.data(), _id:d.id}));
    render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'orders'), where('customerId','==',S.user.uid)), snap=>{
    S.myOrders = snap.docs.map(d=>({...d.data(), _id:d.id})).sort((a,b)=>b.createdAt-a.createdAt);
    S.myOrdersLoaded = true;
    render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'recurringOrders'), where('customerId','==',S.user.uid)), snap=>{
    S.myRecurringOrders = snap.docs.map(d=>({...d.data(), _id:d.id}));
    render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'groupBuys'), where('participantIds','array-contains',S.user.uid)), snap=>{
    S.myGroupBuys = snap.docs.map(d=>({...d.data(), _id:d.id})).sort((a,b)=>b.createdAt-a.createdAt);
    render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'subOrders'), where('customerId','==',S.user.uid)), snap=>{
    S.mySubOrders = snap.docs.map(d=>({...d.data(), _id:d.id}));
    render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'notifications'), where('targetType','==','CUSTOMER'), where('targetId','==',S.user.uid)), snap=>{
    S.notifications = snap.docs.map(d=>({...d.data(), _id:d.id})).sort((a,b)=>b.createdAt-a.createdAt);
    render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'ratings'), where('customerId','==',S.user.uid)), snap=>{
    S.myRatings = snap.docs.map(d=>({...d.data(), _id:d.id}));
    render();
  }));
}

// تاجر في وضع العميل: عداد الطلبات الجديدة بس، من غير ما نلمس إشعارات العميل
function subscribeRoleBadge(){
  if(!S.shopping||S.realRole!=='merchant'||!S.profile.merchantId) return;
  S.unsubs.push(onSnapshot(query(collection(db,'subOrders'), where('merchantId','==',S.profile.merchantId)), snap=>{
    S.mySubOrders = snap.docs.map(d=>({...d.data(), _id:d.id})).filter(x=>x.status!=='PENDING_ADMIN'); render();
  }, ()=>{}));
}
function subscribeMerchant(){
  const mId = S.profile.merchantId;
  if(!mId){
    // حساب دوره MERCHANT لكن مش مربوط بأي متجر فعلي — امنع الكراش واعرض رسالة واضحة بدل الشاشة الفاضية
    S.myMerchant = null; S.merchantNoLink = true; render();
    return;
  }
  S.unsubs.push(onSnapshot(doc(db,'merchants',mId), d=>{ S.myMerchant = d.data()||null; S.myMerchantMissing = !d.exists(); expirySweepMerchant(mId, S.myMerchant); render(); }));
  S.unsubs.push(onSnapshot(query(collection(db,'bookings'), where('merchantId','==',mId)), snap=>{ S.providerBookings = snap.docs.map(d=>({...d.data(),id:d.id})); render(); }, ()=>{}));
  loadShopData(mId);
  S.unsubs.push(onSnapshot(doc(db,'serviceSchedules',mId), d=>{ if(S.schedUnlocked && S.mySchedule) return; /* المزوّد بيعدّل دلوقتي: ما نعيدش رسم الفورم ونضيّع تعديلاته */ S.mySchedule = d.exists()?d.data():null; S.closedDraft=null; render(); }, ()=>{}));
  S.unsubs.push(onSnapshot(collection(db,'plans'), snap=>{ S.plans = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0)||a.price-b.price); render(); }));
  S.unsubs.push(onSnapshot(query(collection(db,'subscriptions'), where('merchantId','==',mId)), snap=>{ S.mySubs = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render(); }));
  S.unsubs.push(onSnapshot(query(collection(db,'products'), where('merchantId','==',mId)), snap=>{
    S.myProducts = snap.docs.map(d=>d.data()); render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'subOrders'), where('merchantId','==',mId)), snap=>{
    // ⚠️ التاجر لا يرى أي SubOrder لم يرسله الأدمن بعد (حالة PENDING_ADMIN مخفية عنه تمامًا)
    S.mySubOrders = snap.docs.map(d=>({...d.data(), _id:d.id})).filter(s=>s.status!=='PENDING_ADMIN').sort((a,b)=>b.createdAt-a.createdAt); render(); try{ osMerchantSync(); }catch(e){}
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'notifications'), where('targetType','==','MERCHANT'), where('targetId','==',mId)), snap=>{
    S.notifications = snap.docs.map(d=>({...d.data(), _id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render();
  }));
  // مناديب التوصيل النشطين، عشان التاجر يقدر يسند لهم الطلبات وقت "خرج للتوصيل"
  S.unsubs.push(onSnapshot(query(collection(db,'deliveryAgents'), where('status','==','ACTIVE')), snap=>{
    S.activeAgents = snap.docs.map(d=>d.data()); render();
  }));
}

function subscribeDeliveryAgent(){
  const aId = S.profile.deliveryAgentId;
  if(!aId){
    // حساب دوره DELIVERY لكن مش مربوط بأي مندوب فعلي — امنع الكراش واعرض رسالة واضحة بدل الشاشة الفاضية
    S.myAgent = null; S.agentNoLink = true; render();
    return;
  }
  S.unsubs.push(onSnapshot(doc(db,'deliveryAgents',aId), d=>{
    S.myAgent = d.exists()?{...d.data(),id:aId}:null;
    // كود إحالة المندوب: بنتأكد إن كوده ونسخته اللي بتتقري بالكود موجودين (مرة واحدة في الجلسة).
    if(S.myAgent && CourierRefMod.showsCode(S.settings,S.myAgent) && !S._courierCodeOnce){
      S._courierCodeOnce=true;
      CourierRefMod.ensureMine({doc,getDoc,setDoc,updateDoc},db,S.myAgent).catch(()=>{});
    }
    render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'subOrders'), where('deliveryAgentId','==',aId)), snap=>{
    S.myAgentSubOrders = snap.docs.map(d=>({...d.data(), _id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render();
  }));
  S.unsubs.push(onSnapshot(query(collection(db,'notifications'), where('targetType','==','DELIVERY'), where('targetId','==',aId)), snap=>{
    S.notifications = snap.docs.map(d=>({...d.data(), _id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render();
  }));
}

function subscribeAdmin(){
  S.memberRequests=[];
  if(isSuperAdmin()) S.unsubs.push(onSnapshot(collection(db,'memberRequests'),snap=>{S.memberRequests=snap.docs.map(d=>({...d.data(),id:d.id}));render();},()=>{S.memberRequests=[];}));
  S.allUsersReady=false;S.allUsersError='';
  S.adminAttributionStatus=isSuperAdmin()?'loading':'legacy';S.adminAttributions=[];
  if(isSuperAdmin()) S.unsubs.push(onSnapshot(collection(db,'signupAttributions'),snap=>{S.adminAttributions=snap.docs.map(d=>({...d.data(),id:d.id}));S.adminAttributionStatus='ready';render();},()=>{S.adminAttributions=[];S.adminAttributionStatus='error';render();}));
  S.unsubs.push(onSnapshot(collection(db,'merchants'), snap=>{ S.allMerchantsReady=true;S.allMerchants = snap.docs.map(d=>d.data()); render(); }));
  // مبالغ كود إحالة المناديب: قراءة للإدارة، وكتابة للمشرف العام بس.
  S.courierPayouts={};
  S.unsubs.push(onSnapshot(collection(db,'courierReferralPayouts'), snap=>{ S.courierPayouts = Object.fromEntries(snap.docs.map(d=>[d.id,d.data()])); render(); }, ()=>{ S.courierPayouts={}; }));
  S.unsubs.push(onSnapshot(collection(db,'merchantPrivate'), snap=>{ S.mPrivAll=Object.fromEntries(snap.docs.map(d=>[d.id,d.data()])); render(); }, ()=>{ S.mPrivAll={}; }));
  S.clusters=[];
  if(isSuperAdmin()) S.unsubs.push(onSnapshot(collection(db,'storeClusters'),snap=>{S.clusters=snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar'));render();},()=>{S.clusters=[];}));
  S.unsubs.push(onSnapshot(collection(db,'orders'), snap=>{ S.allOrders = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render(); }));
  S.unsubs.push(onSnapshot(collection(db,'subOrders'), snap=>{ S.allSubOrders = snap.docs.map(d=>({...d.data(),_id:d.id})); render(); }));
  S.unsubs.push(onSnapshot(collection(db,'users'), snap=>{ S.allUsersReady=true;S.allUsersError='';S.allUsers = snap.docs.map(d=>({...d.data(),_id:d.id})); render(); if(isSuperAdmin()&&!S._refBackfill){ S._refBackfill=true; getDocs(collection(db,'referralCodes')).then(rs=>RefCodes.backfill({doc,writeBatch},db,S.allUsers,rs.docs.map(d=>d.id))).catch(e=>console.warn('referral backfill',e&&e.code)); } },()=>{S.allUsersReady=false;S.allUsersError='تعذر تحميل الأعضاء. راجع صلاحية حساب الإدارة ثم أعد تحميل الصفحة.';render();}));
  S.unsubs.push(onSnapshot(collection(db,'settlements'), snap=>{ S.allSettlements = snap.docs.map(d=>({...d.data(),_id:d.id})); render(); }));
  S.unsubs.push(onSnapshot(collection(db,'deliveryAgents'), snap=>{ S.allDeliveryAgents = snap.docs.map(d=>d.data()); render(); }));
  S.unsubs.push(onSnapshot(collection(db,'plans'), snap=>{ S.plans = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0)||a.price-b.price); render(); }));
  S.unsubs.push(onSnapshot(collection(db,'subscriptions'), snap=>{ S.allSubsReady=true;S.allSubs = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render(); }));
  S.unsubs.push(onSnapshot(collection(db,'withdrawals'), snap=>{ S.allWithdrawals = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render(); }));
  S.unsubs.push(onSnapshot(collection(db,'marketerPayouts'), snap=>{ S.allMkPayouts = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render(); }));
  // مساعد النشر ٢: شيتات ليدز المسوقين (قراءة للأدمن بس — الأرقام دي شغل، مش فلوس)
  S.adminLeads=[]; S.adminLeadsStatus='loading';
  if(isSuperAdmin()) S.unsubs.push(onSnapshot(collection(db,LEADS_COLLECTION), snap=>{ S.adminLeads=snap.docs.map(d=>({...d.data(),id:d.id})); S.adminLeadsStatus='ready'; render(); }, (e)=>{ console.warn('adminLeads read denied (rules not published yet?)', e&&e.code); S.adminLeadsStatus='error'; render(); }));
  S.mkSheets={}; S.mkSheetsStatus='loading';
  S.unsubs.push(onSnapshot(collection(db,'marketerLeadSheets'), snap=>{ S.mkSheets=Object.fromEntries(snap.docs.map(d=>[d.id,d.data()])); S.mkSheetsStatus='ready'; render(); }, (e)=>{ console.error('marketer lead sheets denied (rules v304 not published?)', e&&e.code); S.mkSheets={}; S.mkSheetsStatus='error'; render(); }));
  S.unsubs.push(onSnapshot(collection(db,'coupons'), snap=>{ S.allCoupons = snap.docs.map(d=>d.data()); render(); }));
  if(isSuperAdmin()) S.unsubs.push(onSnapshot(query(collection(db,'auditLogs'), orderBy('createdAt','desc'), limit(150)), snap=>{ S.allAuditLogs = snap.docs.map(d=>({...d.data(),_id:d.id})); render(); }));
  // مساعد الدعم الذكي: الأسئلة المجهولة وزوار صفحة البداية (إدارة الموقع بس)
  if(isSuperAdmin()) S.unsubs.push(onSnapshot(query(collection(db,'supportUnanswered'), orderBy('createdAt','desc'), limit(200)), snap=>{ S.supportUnanswered=snap.docs.map(d=>({...d.data(),_id:d.id})); render(); }, ()=>{ S.supportUnanswered=[]; }));
  if(isSuperAdmin()) S.unsubs.push(onSnapshot(query(collection(db,'supportGuestLeads'), orderBy('createdAt','desc'), limit(200)), snap=>{ S.supportGuestLeads=snap.docs.map(d=>({...d.data(),_id:d.id})); render(); }, ()=>{ S.supportGuestLeads=[]; }));
  S.unsubs.push(onSnapshot(query(collection(db,'notifications'), where('targetType','==','ADMIN')), snap=>{
    S.notifications = snap.docs.map(d=>({...d.data(), _id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render();
  }));
}




window.previewCatalogRepair = async ()=>{
  if(!isSuperAdmin()) return;
  try{
    const snaps = await Promise.all(['categories','products','merchants'].map(name=>getDocs(collection(db,name))));
    const cats = snaps[0].docs.map(d=>({...d.data(),id:d.id}));
    const products = snaps[1].docs.map(d=>({...d.data(),id:d.id}));
    const merchants = snaps[2].docs.map(d=>({...d.data(),id:d.id}));
    const ops = [];
    const lines = [];
    for(const family of ['grocery','stationery']){
      const group = cats.filter(c=>categoryFamily(c.name)===family);
      if(!group.length) continue;
      const name = family==='grocery'?'سوبر ماركت':'أدوات مكتبية';
      const canonical = group.find(c=>c.name===name && c.isActive!==false) || group.find(c=>c.isActive!==false) || group[0];
      const oldIds = group.filter(c=>c.id!==canonical.id).map(c=>c.id);
      const affected = products.filter(p=>oldIds.includes(p.categoryId));
      affected.forEach(p=>ops.push({table:'products',id:p.id,patch:{categoryId:canonical.id}}));
      if(canonical.name!==name) ops.push({table:'categories',id:canonical.id,patch:{name}});
      group.filter(c=>c.id!==canonical.id && (c.isActive!==false || c.aliasOf!==canonical.id)).forEach(c=>ops.push({table:'categories',id:c.id,patch:{isActive:false,aliasOf:canonical.id}}));
      lines.push(`${name}: نقل ${affected.length} منتج ودمج ${group.length} قسم`);
    }
    const demoIds = new Set(merchants.filter(m=>m.isDemo===true || (m.businessName==='متجر على بابك التجريبي' && !m.ownerId)).map(m=>m.id));
    const excluded = new Set(cats.filter(c=>['إلكترونيات وأجهزة','ملابس وأزياء','حيوانات أليفة'].includes(c.name)).map(c=>c.id));
    const offTopic = products.filter(p=>p.isActive!==false && demoIds.has(p.merchantId) && excluded.has(p.categoryId));
    offTopic.forEach(p=>ops.push({table:'products',id:p.id,patch:{isActive:false,archivedReason:'demo-catalog-cleanup'}}));
    lines.push(`إخفاء ${offTopic.length} منتج تجريبي خارج نطاق طلبات البيت، بدون حذف`);
    S.catalogRepair = ops;
    UI.openModal(`<div class="modal-head"><h3>مراجعة إصلاح الكتالوج</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
      <p style="line-height:1.8">${lines.map(esc).join('<br>')}</p>
      <p class="hint-box">أسعار المنتجات ومخزونها مش هيتغيروا، والمنتجات الحقيقية هتفضل ظاهرة. الأقسام القديمة هتتأرشف بدل ما تتمسح، عشان الروابط القديمة تفضل سليمة.</p>
      ${ops.length?'<button class="btn btn-primary" id="catalogRepairConfirm" onclick="applyCatalogRepair()">تطبيق التغييرات المذكورة</button>':'<p>مفيش تغييرات مطلوبة.</p>'}`);
  }catch(e){ UI.toast('تعذّر فحص الكتالوج، تأكد من الصلاحيات'); }
};
window.applyCatalogRepair = async ()=>{
  if(!isSuperAdmin() || !S.catalogRepair?.length || S.catalogRepairBusy) return;
  S.catalogRepairBusy = true;
  const btn = document.getElementById('catalogRepairConfirm'); if(btn) btn.disabled=true;
  try{
    const ops = S.catalogRepair;
    // Product references first, aliases last. Rerunning the preview is safe after a partial failure.
    await chunked(ops.map(op=>batch=>batch.update(doc(db,op.table,op.id),op.patch)));
    await logAudit('إصلاح تصنيف الكتالوج', `${ops.length} تحديث بدون حذف`);
    S.catalogRepair=[]; UI.closeModal(); UI.toast('تم إصلاح الكتالوج');
  }catch(e){ UI.toast('توقف الإصلاح، أعد الفحص قبل المحاولة من جديد'); }
  finally{ S.catalogRepairBusy=false; if(btn) btn.disabled=false; }
};

/* ================= فحص وتهيئة قاعدة البيانات (إدارة الموقع) =================
   الفحص للقراءة فقط. الإصلاحات "إضافية وآمنة": بتضيف الناقص بس، ومابتمسحش ولا بتغيّر قيمة موجودة. بنكتب كل إصلاح في سجل النشاط.
   الحاجات الخطرة (بيانات يتيمة/علاقات مكسورة) بتتعرض كتقرير بس عشان تقرر انت. */
const DEFAULT_SETTINGS = JSON.parse(JSON.stringify(S.settings));
const DB_FIXES = {};
const chunked = async (ops)=>{ for(let i=0;i<ops.length;i+=400){ const b = writeBatch(db); ops.slice(i,i+400).forEach(f=>f(b)); await b.commit(); } };
async function scanDatabase(){
  const denied = [];
  const get = async c => { try{ return (await getDocs(collection(db,c))).docs.map(d=>({...d.data(), _id:d.id})); }catch(e){ denied.push(c); return null; } };
  const [users0, merchants0, products0, cats0, plans0] = await Promise.all([get('users'), get('merchants'), get('products'), get('categories'), get('plans')]);
  let setSnap; try{ setSnap = await getDoc(doc(db,'settings','app')); }catch(e){ denied.push('settings'); setSnap = {exists:()=>false, data:()=>({})}; }
  const users=users0||[], merchants=merchants0||[], products=products0||[], cats=cats0||[], plans=plans0||[];
  const items = []; for(const k in DB_FIXES) delete DB_FIXES[k];
  const add = (key,title,count,detail,fix)=>{ items.push({key,title,count,detail,fixable:!!fix, status: count===0?'ok':(fix?'fix':'warn')}); if(fix) DB_FIXES[key]=fix; };

  // 1) إعدادات المنصة
  const raw = setSnap.exists()? setSnap.data() : {};
  const missingKeys = Object.keys(DEFAULT_SETTINGS).filter(k=>raw[k]===undefined);
  add('settings','إعدادات المنصة (settings/app)', missingKeys.length, setSnap.exists()? (missingKeys.length?`حقول ناقصة: ${missingKeys.join('، ')}`:'كاملة') : 'المستند غير موجود — هيتم إنشاؤه بالقيم الافتراضية',
    missingKeys.length ? async()=>{ const add_={}; missingKeys.forEach(k=>add_[k]=DEFAULT_SETTINGS[k]); await setDoc(doc(db,'settings','app'), add_, {merge:true}); } : null);
  // 2) الأقسام
  const have = new Set(cats.map(c=>c.name)); const missCats = CATEGORY_SEED.filter(([n])=>!have.has(n));
  add('categories','الأقسام', missCats.length, missCats.length?`ناقص ${missCats.length} من ${CATEGORY_SEED.length} قسم مقترح`:`${cats.length} قسم`,
    missCats.length ? async()=>{ const base = cats.length; await chunked(missCats.map(([name,desc,icon],i)=>b=>{ const id='cat_'+uid(); b.set(doc(db,'categories',id),{id,name,description:desc,iconEmoji:icon,isActive:true,displayOrder:base+i+1}); })); } : null);
  // 2ب) أقسام مكررة + منتجات بدون قسم صحيح (تقرير بس — الدمج قرار الأدمن عشان مايضيعش منتجات)
  const norm = t => String(t||'').replace(/[\u064B-\u065F]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
  const byEmoji = {}; cats.forEach(c=>{ const k=c.iconEmoji||''; if(k) (byEmoji[k]=byEmoji[k]||[]).push(c.name); });
  const byName = {}; cats.forEach(c=>{ const k=norm(c.name); (byName[k]=byName[k]||[]).push(c.name); });
  const dups = [...Object.values(byEmoji), ...Object.values(byName)].filter(g=>g.length>1);
  add('dupCats','أقسام متشابهة أو مكررة', dups.length, dups.length? dups.slice(0,4).map(g=>g.join(' ≈ ')).join(' | ')+' — انقل منتجات القسم المكرر للقسم الصحيح من «الأقسام» ثم احذفه' : 'لا يوجد', null);
  const catIdSet = new Set(cats.map(c=>c._id||c.id));
  const noCat = products.filter(p=>!catIdSet.has(p.categoryId));
  add('noCatProducts','منتجات بدون قسم صحيح (مش بتظهر في أي قسم)', noCat.length, noCat.length? `مثال: ${noCat.slice(0,3).map(p=>p.title).join('، ')} — عدّل قسم المنتج من «المنتجات»` : 'لا يوجد', null);
  // 3) الباقات
  add('plans','باقات الاشتراك', plans.length?0:1, plans.length?`${plans.length} باقة`:'لا توجد باقات — هيتم إنشاء 3 باقات افتراضية',
    plans.length?null: async()=>{ const defs=[{name:'الأساسية',price:99,months:1,maxProducts:30,description:'للبداية: حتى 30 منتج\nظهور في المنصة'},{name:'المتوسطة',price:249,months:3,maxProducts:100,description:'الأكثر اختيارًا: حتى 100 منتج\n3 أشهر بسعر أوفر'},{name:'المميزة',price:899,months:12,maxProducts:0,description:'منتجات غير محدودة\nسنة كاملة بأفضل سعر'}];
      await chunked(defs.map((d,i)=>b=>{ const id='plan_'+uid(); b.set(doc(db,'plans',id),{id,...d,marketerPercent:null,active:true,sortOrder:i,createdAt:nowMs()}); })); });
  // 4) المستخدمون: حقول أساسية ناقصة
  const uFix = users.filter(u=>!u.referralCode || u.loyaltyPoints===undefined);
  add('users','حقول المستخدمين (كود الدعوة / النقاط)', uFix.length, uFix.length?`${uFix.length} مستخدم ينقصه كود دعوة أو رصيد نقاط`:`${users.length} مستخدم سليم`,
    uFix.length ? async()=>{ await chunked(uFix.map(u=>b=>{ const up=userDefaults(u._id,u); b.update(doc(db,'users',u._id),up); })); } : null);
  // 5) المتاجر: حقول ناقصة
  const mDef = { status:'PENDING', registeredAt:nowMs(), categoryIds:'', rating:4.8, totalOrdersCount:0 };
  const mFix = merchants.filter(m=>Object.keys(mDef).some(k=>m[k]===undefined));
  add('merchants','حقول المتاجر الأساسية', mFix.length, mFix.length?`${mFix.length} متجر ينقصه حقول (حالة/تاريخ/تصنيف/تقييم/عدد طلبات)`:`${merchants.length} متجر سليم`,
    mFix.length ? async()=>{ await chunked(mFix.map(m=>b=>{ const up={}; Object.keys(mDef).forEach(k=>{ if(m[k]===undefined) up[k]=mDef[k]; }); b.update(doc(db,'merchants',m._id),up); })); } : null);
  // 6) تقارير بدون إصلاح تلقائي (علاقات مكسورة)
  const mIds = new Set(merchants.map(m=>m.id||m._id)), uIds = new Set(users.map(u=>u._id));
  const orphanProd = products.filter(p=>!mIds.has(p.merchantId));
  add('orphanProducts','منتجات بدون متجر موجود', orphanProd.length, orphanProd.length?`مثال: ${orphanProd.slice(0,3).map(p=>p.title).join('، ')} — راجعها أو احذفها يدويًا`:'لا يوجد', null);
  const noOwnerUser = merchants.filter(m=>m.ownerId && !uIds.has(m.ownerId));
  add('orphanOwners','متاجر مربوطة بحساب غير موجود', noOwnerUser.length, noOwnerUser.length?noOwnerUser.slice(0,4).map(m=>m.businessName).join('، ')+' — اربطها بحساب جديد من «يوزر وباسورد»':'لا يوجد', null);
  const mkIds = new Set(users.filter(u=>MarketerRole.isMarketerAccount(u)).map(u=>u._id));
  const badMk = merchants.filter(m=>m.marketerId && !mkIds.has(m.marketerId));
  add('badMarketer','متاجر منسوبة لمسوّق لم يعد مسوّقًا', badMk.length, badMk.length?badMk.slice(0,4).map(m=>m.businessName).join('، ')+' — غيّر المسوّق من كارت المتجر':'لا يوجد', null);
  const merchUsersNoStore = users.filter(u=>u.role==='MERCHANT' && (!u.merchantId || !mIds.has(u.merchantId)));
  add('merchantNoStore','حسابات تجار بدون متجر صالح', merchUsersNoStore.length, merchUsersNoStore.length?merchUsersNoStore.slice(0,4).map(u=>(u.email||u._id)).join('، '):'لا يوجد', null);
  add('admin','وجود حساب لإدارة الموقع', users.some(u=>u.role==='ADMIN' && u.adminRole!=='STAFF')?0:1, users.some(u=>u.role==='ADMIN')?'موجود':'لا يوجد أدمن! عيّن واحدًا من Firebase Console (users ← role = ADMIN)', null);
  if(denied.length){ const map={users:['users','orphanOwners','badMarketer','merchantNoStore','admin'],merchants:['merchants','orphanProducts','orphanOwners','badMarketer','merchantNoStore'],products:['orphanProducts','noCatProducts'],categories:['categories','dupCats','noCatProducts'],plans:['plans'],settings:['settings']};
    const skip=new Set(denied.flatMap(d=>map[d]||[])); for(let i=items.length-1;i>=0;i--){ if(skip.has(items[i].key)){ delete DB_FIXES[items[i].key]; items.splice(i,1); } }
    items.unshift({key:'denied',title:'⚠️ صلاحيات Firestore ناقصة',count:denied.length,detail:'القواعد (Rules) بتمنع الأدمن من قراءة: '+denied.join('، ')+' — اتخطّينا فحصها. عدّل القواعد (اسمح للأدمن بالقراءة/الكتابة) وأعد الفحص.',fixable:false,status:'warn'}); }
  S.dbScan = { at: Date.now(), items, totals:{users:users.length, merchants:merchants.length, products:products.length, categories:cats.length, plans:plans.length} };
}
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
window.runDbScan = async ()=>{
  if(!isSuperAdmin()) return;
  const btn = document.getElementById('dbScanBtn'); if(btn){ btn.disabled=true; btn.innerHTML='جاري الفحص...'; }
  try{ await scanDatabase(); }catch(err){ UI.toast('⚠️ تعذر الفحص: '+(err.message||err)); }
  render();
};
window.runDbFix = async (key)=>{
  if(!isSuperAdmin() || !DB_FIXES[key]) return;
  try{ await DB_FIXES[key](); await logAudit('تهيئة قاعدة البيانات', key); UI.toast('تم الإصلاح ✅'); await scanDatabase(); }catch(err){ UI.toast('⚠️ تعذر الإصلاح: '+(err.message||err)); }
  render();
};
window.runDbFixAll = async ()=>{
  if(!isSuperAdmin()) return;
  if(!Object.keys(DB_FIXES).length){ UI.toast('مفيش حاجة ناقصة ✅'); return; }
  if(!await uiConfirm('هيتم إضافة كل الناقص (من غير حذف أو تغيير أي بيانات موجودة). متابعة؟')) return;
  try{ for(const k of Object.keys(DB_FIXES)) await DB_FIXES[k](); await logAudit('تهيئة قاعدة البيانات','الكل'); UI.toast('تمت التهيئة ✅'); await scanDatabase(); }catch(err){ UI.toast('⚠️ توقف الإصلاح: '+(err.message||err)); }
  render();
};

/* ================= باقات الاشتراك للتجار ================= */
/* الأدمن بيحدد الباقات (سعر/مدة/حد منتجات/نسبة المسوّق). التاجر بيطلب الاشتراك ويدفع يدويًا (تحويل) ويكتب رقم العملية،
   والأدمن بيعتمد → بيتفعّل المتجر لمدة الباقة، وبتتسجّل نسبة المسوّق (لقطة وقت الاعتماد). */
const addMonths = MerchantPlans.addCalendarMonths;
const fmtDay = ms => new Date(ms).toLocaleDateString('ar-EG');
const subOk = m => !!m && (MerchantPlans.isSiteStore(m) || (m.subEndsAt||0) > Date.now() || MerchantPlans.waived(m));
// Used only when the admin has not supplied payment instructions. No database write.
/* رقم التحويل مبقاش مكتوب فى الموقع ولا فى الإعدادات العامة: التاجر بيطلبه من الدعم على واتساب. */
function subscriptionPaymentInstructions(){
  const href=MerchantPlans.supportHref(S.settings.supportWhatsapp,'مرحبًا، عايز رقم التحويل لدفع اشتراك متجري');
  return href?`اطلب رقم التحويل من الدعم على واتساب: <a href="${esc(href)}" target="_blank" rel="noopener" style="font-weight:700">تواصل مع الدعم</a>`:'اطلب رقم التحويل من الدعم (واتساب الدعم لسه متضافش).';
}
function availableMerchantPlans(){
  return (S.plans||[]).filter(p=>p.active!==false && (!S.settings.merchantPlansV2 || MerchantPlans.isNewPlan(p)));
}
function merchantWelcomePlans(){
  const plans=availableMerchantPlans();
  if(!plans.length) return '<p class="welcome-note">الباقات مش متاحة حاليًا. راجع صفحة الاشتراك أو تواصل مع الإدارة.</p>';
  const newPlans=plans.filter(MerchantPlans.isNewPlan);
  if(!newPlans.length) return `<div class="welcome-plans">${plans.map(p=>`<div class="welcome-plan"><b>${esc(p.name)}</b><div>${esc(p.months)} شهر · ${fmtMoney(p.price)}</div>${p.description?`<p>${esc(p.description)}</p>`:''}</div>`).join('')}</div>`;
  return `<div class="welcome-plans">${['PROFILE','ORDERING'].map(kind=>{
    const options=newPlans.filter(p=>p.kind===kind).sort((a,b)=>a.months-b.months);
    if(!options.length) return '';
    return `<div class="welcome-plan"><b>${kind==='PROFILE'?'الصفحة التعريفية':'باقة الطلبات'}</b><p>${kind==='PROFILE'?'صفحة تعرف الناس بمتجرك، فيها العنوان واللوكيشن وأرقام التواصل. الباقة دي من غير منتجات أو طلبات داخل التطبيق.':'كل اللي في الصفحة التعريفية، وكمان تعرض منتجاتك وتستقبل الطلبات وتجهزها للمندوب.'}</p><div class="welcome-prices">${options.map(p=>`<span>${p.months===12?'سنة':esc(p.months)+' شهور'} <b>${fmtMoney(p.price)}</b></span>`).join('')}</div>${kind==='ORDERING'?'<p class="welcome-fee">+ 2% على التاجر من قيمة المنتجات بعد خصم التاجر، في الطلبات المسلّمة فقط، من غير رسوم التوصيل. دفع الطلبات كاش فقط حاليًا.</p>':'<p class="welcome-fee">بتدفع اشتراك ثابت، والعملاء بيتواصلوا مع متجرك مباشرة.</p>'}</div>`;
  }).join('')}</div>`;
}
function merchantPaywall(){
  const m = S.myMerchant;
  if(m && Services.isShopType(m) && m.status==='ACTIVE') return ''; // الحلاق/السالون: كارت «جهّز كرسيك» بدل شاشة الباقات (الباقة اختيارية لو بيشتغل لوحده)
  if(!m || (!(S.settings.subsEnforced || MerchantPlans.isNewMerchant(m))) || subOk(m)) return '';
  return `<section class="card merchant-welcome"><span class="badge-chip"><i class="fa-solid fa-store"></i> أهلاً بيك على بابك</span><h3>منوّرنا يا ${esc(m.businessName||'صاحب المتجر')}</h3><p class="welcome-note">اختار الباقة المناسبة لشغلك. اشتراكك ${m.subEndsAt?'منتهي':'لسه مش مفعّل'}، ومتجرك مش ظاهر للعملاء حاليًا.</p>
    ${m.status!=='ACTIVE'?'<div class="hint-box" style="margin-bottom:12px">طلب انضمام متجرك لسه محتاج موافقة الإدارة. استنى الموافقة قبل تحويل قيمة الاشتراك. الظهور للعملاء محتاج موافقة المتجر واشتراك ساري.</div>':''}
    ${merchantWelcomePlans()}
    <button class="btn btn-primary" style="margin-top:14px" onclick="go('m_subscription')">اختيار باقة</button><p class="welcome-note" style="margin-bottom:0">هتلاقي طريقة الدفع والخطوات قبل إرسال طلب الاشتراك. اشتراكك بيتفعل بعد ما الإدارة تراجع الطلب وتتأكد من الدفع.</p></section>`;
}
/* ===== 3 خطوات للتاجر الجديد ===== */
function onboardingCard(){
  const m = S.myMerchant; if(!m) return '';
  const prods = (S.myProducts||[]).length, orders = (S.mySubOrders||[]).length;
  const steps = [
    { done: !!(m.logoUrl && m.description), label:'أكمل بيانات متجرك', hint:'الشعار والوصف', act:"go('m_profile')" },
    { done: prods>=5, label:`ضيف 5 منتجات (${Math.min(prods,5)}/5)`, hint:'', act:"go('m_products')" },
    { done: orders>=1, label:'استقبل أول طلب', hint:'شارك رابط متجرك مع عملائك', act:"go('m_orders')" }
  ];
  const doneCount = steps.filter(x=>x.done).length;
  if(doneCount===3) return '';
  return `<div class="card" style="margin-bottom:12px"><div class="row-between"><b style="font-size:14px">ابدأ في 3 خطوات</b><span class="badge-chip">${doneCount}/3</span></div>
    <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px">${steps.map((x,i)=>`<div class="row-between" style="cursor:pointer;opacity:${x.done?.6:1}" onclick="${x.act}">
      <span style="font-size:13px"><i class="fa-solid ${x.done?'fa-circle-check':'fa-circle'}" style="color:${x.done?'var(--success)':'var(--line)'};margin-left:8px"></i>${i+1}. ${x.label}${x.hint&&!x.done?`<span style="font-size:11px;color:var(--ink-soft)"> — ${x.hint}</span>`:''}</span>
      ${x.done?'':'<i class="fa-solid fa-chevron-left" style="font-size:11px;color:var(--ink-soft)"></i>'}</div>`).join('')}</div></div>`;
}
function subBanner(){
  const m = S.myMerchant; if(!m) return '';
  if(!subOk(m)){
    if(!S.settings.subsEnforced && !MerchantPlans.isNewMerchant(m)) return '';
    return `<div class="card" style="border-color:var(--danger);background:var(--danger-tint);margin-bottom:12px" onclick="go('m_subscription')"><b style="color:var(--danger)">اشتراكك منتهي — متجرك مخفي</b><div style="font-size:12px">اضغط لتجديد الاشتراك</div></div>`;
  }
  const days = Math.ceil((m.subEndsAt-Date.now())/86400000);
  if(days<=7) return `<div class="card" style="border-color:var(--gold);background:var(--gold-tint);margin-bottom:12px" onclick="go('m_subscription')"><b>اشتراكك هينتهي خلال ${days} يوم</b><div style="font-size:12px">اضغط للتجديد</div></div>`;
  return '';
}
function renderMerchantSubscription(){
  const m = S.myMerchant; if(!m) return emptyState('fa-hourglass-half','جاري التحميل','');
  // حلاق في محل حد تاني ومش صاحب محل: الاشتراك بيتدفع على المحل. صاحب المحل بيفضل يشوف اشتراكه.
  if(barberOnly()) return `<div class="card" style="margin-bottom:14px"><b style="font-size:15px"><i class="fa-solid fa-circle-check" style="color:var(--success)"></i> اشتراكك على المحل</b><p style="font-size:13px;line-height:1.9;color:var(--ink-soft);margin:8px 0 0">انت حلاق جوه محل، والاشتراك بيتدفع من صاحب المحل. مش محتاج باقة عشان تستقبل زباين على كرسيك — صاحب المحل هو اللي بيجدد.</p></div>`;
  const plans = availableMerchantPlans();
  const mine = S.mySubs||[];
  // باقة «تجربة شهر» اتقفلت لو المتجر استفاد منها قبل كده (الإدارة لسه تقدر تفعّل يدوي)
  const trialDone = p => TrialOnce.blocked(p,mine,S.plans);
  const pending = mine.find(x=>x.status==='PENDING');
  const active = subOk(m);
  return `
    <div class="card" style="margin-bottom:14px;border-color:${active?'var(--success)':'var(--line)'}">
      <div style="font-size:12px;color:var(--ink-soft)">حالة الاشتراك</div>
      <div style="font-size:16px;font-weight:800;margin-top:4px;color:${active?'var(--success)':'var(--danger)'}">${MerchantPlans.isSiteStore(m)?'دائم — متجر تابع للموقع':active?('نشط — '+esc(m.subPlanName||'')):(m.subEndsAt?'منتهي':'غير مشترك')}</div>
      ${MerchantPlans.isSiteStore(m)?'<div style="font-size:12.5px;color:var(--ink-soft);margin-top:4px">اشتراك دائم، مش محتاج تجديد.</div>':m.subEndsAt?`<div style="font-size:12.5px;color:var(--ink-soft);margin-top:4px">${active?'ينتهي':'انتهى'} في ${fmtDay(m.subEndsAt)}</div>`:''}
      ${!S.settings.subsEnforced && !MerchantPlans.isNewMerchant(m)?'<div style="font-size:11.5px;color:var(--ink-soft);margin-top:6px">الاشتراك اختياري للمتاجر القديمة حاليًا.</div>':''}
    </div>
    ${S.settings.merchantPlansV2?`<div class="hint-box" style="margin-bottom:14px">الباقة التعريفية بتعرض مكان متجرك وعنوانك بس. باقة الطلبات بتضيف المنتجات واستقبال الطلبات وتجهيزها للمندوب. فيها عمولة 2% على التاجر من قيمة المنتجات في الطلبات المسلّمة، من غير رسوم التوصيل، والدفع كاش بس. لو باقتك لسه سارية، تغيير نوعها بيكون بعد نهاية المدة.</div>`:''}
    ${pending?`<div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-clock"></i> طلب «${esc(pending.planName)}» قيد المراجعة${pending.reference?` (مرجع: ${esc(pending.reference)})`:''}.</div>`:''}
    <div class="card" style="margin-bottom:14px"><b style="font-size:13px"><i class="fa-solid fa-wallet"></i> طريقة دفع الاشتراك</b><div class="sub-payment-destination">${subscriptionPaymentInstructions()}</div></div>
    ${renderFoundingOffer({settings:S.settings,plans,merchant:m},esc,fmtMoney)}
    <div class="section-head"><h3>الباقات المتاحة</h3></div>
    ${plans.some(MerchantPlans.isNewPlan)?renderNewPlanCatalog(plans,pending):plans.length? `<div class="list-gap">${plans.map(p=>`<div class="card">
      <div class="row-between"><b style="font-size:15px">${esc(p.name)}</b><b style="color:var(--teal);font-size:16px">${fmtMoney(p.price)}</b></div>
      <div style="font-size:12px;color:var(--ink-soft);margin:6px 0">لمدة ${p.months} ${p.months===1?'شهر':'أشهر'} · ${MerchantPlans.isNewPlan(p)?(p.kind==='PROFILE'?'صفحة تعريفية بدون طلبات':'منتجات وطلبات + 2% على التاجر'):p.maxProducts>0?`حتى ${p.maxProducts} منتج`:'منتجات غير محدودة'}</div>
      ${p.description?`<div style="font-size:12.5px;white-space:pre-line;line-height:1.7;margin-bottom:8px">${esc(p.description)}</div>`:''}
      <button class="btn btn-primary btn-sm" ${pending||trialDone(p)?'disabled':''} onclick="openSubscribe('${p._id}')">${trialDone(p)?'استفدت من التجربة':active?'تجديد / ترقية':'اشترك الآن'}</button></div>`).join('')}</div>` : emptyState('fa-box-open','لا توجد باقات متاحة حاليًا','تواصل مع الإدارة')}
    ${mine.length?`<div class="section-head" style="margin-top:18px"><h3>سجل الاشتراكات</h3></div><div class="list-gap">${mine.map(x=>`<div class="card row-between"><div><b style="font-size:13px">${esc(x.planName)}</b><div style="font-size:11.5px;color:var(--ink-soft)">${fmtDay(x.createdAt)} · ${fmtMoney(x.price)}</div></div><span class="status-pill ${x.status==='APPROVED'?'status-active':x.status==='REJECTED'?'status-suspended':'status-pending'}">${x.status==='APPROVED'?'معتمد':x.status==='REJECTED'?'مرفوض':'قيد المراجعة'}</span></div>`).join('')}</div>`:''}`;
}
window.previewFoundingOffer=()=>{
  if(!isSuperAdmin())return;
  UI.openModal(`<div class="modal-head"><h3>معاينة مربع عرض300</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>${renderFoundingOffer({settings:S.settings,plans:S.plans,preview:true},esc,fmtMoney)}`);
};
window.openSubscribe = (planId)=>{
  const p = (S.plans||[]).find(x=>x._id===planId); if(!p) return;
  // «تجربة شهر» مرة واحدة لكل متجر: السجل هو اشتراكات المتجر، والقرار النهائي للإدارة
  if(TrialOnce.blocked(p,S.mySubs,S.plans)){ UI.toast(TrialOnce.TRIAL_MESSAGE); return; }
  const upg=MerchantPlans.canRequestUpgrade(S.myMerchant,p);
  if(MerchantPlans.isNewPlan(p) && MerchantPlans.hasTerm(S.myMerchant) && MerchantPlans.modeOf(S.myMerchant)!==p.kind && !upg){UI.toast('تغيير نوع باقة سارية متاح بعد انتهاء المدة الحالية. لا تحوّل قيمة الباقة الجديدة الآن.');return;}
  const offer=MerchantPlans.marketerOfferFor(S.myMerchant,p,S.settings),shownPrice=offer?offer.price:p.price;
  const isTrial=TrialOnce.isTrialPlan(p); // باقة مجانية: مفيش دفع ولا مرجع تحويل
  UI.openModal(`
    <div class="modal-head"><h3>${upg?'طلب ترقية إلى':'الاشتراك في'} «${esc(p.name)}»</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="card" style="margin-bottom:12px"><div class="row-between"><span>المبلغ</span><b>${offer?`<s style="opacity:.55;font-weight:400">${fmtMoney(offer.listPrice)}</s> `:''}${fmtMoney(shownPrice)}</b></div>${offer?`<div class="hint-box" style="margin:8px 0">عرض كود المسوّق: ${offer.months||6} ${(offer.months||6)>10?'شهرًا':'شهور'} بـ ${fmtMoney(offer.price)}${offer.offerId===MarketerOffer.OFFER2_ID?' (رسوم التعاقد). عمولة الطلبات 2% مستمرة خلال فترة العرض، وبعدها الأسعار العادية':''}. مرة واحدة لكل تاجر.</div>`:''}<div class="row-between"><span>المدة</span><b>${p.months} ${p.months===1?'شهر':'أشهر'}</b></div></div>
    ${upg?`<div class="hint-box" style="margin-bottom:12px">أنت بتطلب تنقل من الباقة التعريفية لباقة الطلبات. الباقة الجديدة هتبدأ يوم ما الإدارة تعتمد الطلب بعد تأكيد الدفع. باقي مدة باقتك التعريفية مش بيتخصم من سعر الترقية. الطلب هيروح للإدارة تراجعه.</div>`:''}
    ${isTrial?`<div class="hint-box" style="margin-bottom:12px">التجربة مجانية بالكامل: مفيش تحويل ولا رقم عملية دفع. الطلب بيروح للإدارة للموافقة، والتفعيل بيبدأ من يوم الموافقة. متاحة مرة واحدة لكل متجر.</div>`
    :`<div class="sub-payment-guide"><b>إزاي تدفع وتفعّل الاشتراك؟</b>
      <ol><li>راجع الباقة والمبلغ والمدة اللي فوق.</li><li>حوّل المبلغ الموضّح على الرقم اللي الدعم هيبعته لك:<div class="sub-payment-destination">${subscriptionPaymentInstructions()}</div></li><li>اكتب رقم عملية التحويل في الخانة تحت، واضغط «إرسال طلب الاشتراك».</li><li>استنى مراجعة الإدارة وتأكيد استلام المبلغ. إرسال الطلب مش تفعيل تلقائي.</li></ol>
      ${S.myMerchant?.status!=='ACTIVE'?'<div class="hint-box">متجرك لسه محتاج موافقة الإدارة على الانضمام. استنى الموافقة قبل التحويل.</div>':''}
      <p class="welcome-note">احتفظ بإيصال التحويل. متشاركش الرقم السري أو كود تأكيد المحفظة.</p>
    </div>
    <div class="field"><label for="subRef">رقم عملية التحويل / ملاحظة الدفع</label><input id="subRef" autocomplete="off" placeholder="رقم العملية الموجود في إيصال التحويل"></div>`}
    <button class="btn btn-primary" onclick="submitSubscription('${planId}')">${isTrial?'أرسل طلب التجربة':'إرسال طلب الاشتراك'}</button>`);
};
window.submitSubscription = async (planId)=>{
  const p = (S.plans||[]).find(x=>x._id===planId), m = S.myMerchant; if(!p||!m) return;
  const upg=MerchantPlans.canRequestUpgrade(m,p);
  if(MerchantPlans.isNewPlan(p) && MerchantPlans.hasTerm(m) && MerchantPlans.modeOf(m)!==p.kind && !upg){UI.toast('انتظر انتهاء الاشتراك الحالي قبل طلب نوع باقة آخر');return;}
  if((S.mySubs||[]).some(x=>x.status==='PENDING')){ UI.toast('عندك طلب قيد المراجعة بالفعل'); return; }
  if(TrialOnce.blocked(p,S.mySubs,S.plans)){ UI.toast(TrialOnce.TRIAL_MESSAGE); return; }
  const isTrial=TrialOnce.isTrialPlan(p);
  // باقة مجانية: مفيش مرجع تحويل مطلوب. الباقات المدفوعة لازم رقم عملية.
  const ref=isTrial?'تجربة مجانية':String((document.getElementById('subRef')||{}).value||'').trim();
  if(!isTrial && !ref){ UI.toast('اكتب رقم عملية التحويل الأول'); return; }
  const id = isTrial?TrialOnce.trialDocId(m.id):'sub_'+uid();
  const offer=MerchantPlans.marketerOfferFor(m,p,S.settings);
  const payload = { id, merchantId:m.id, merchantName:m.businessName, planId:p._id, planName:p.name, price:offer?offer.price:p.price, months:p.months,
    ...(offer?{offerId:offer.offerId,listPrice:offer.listPrice}:{}),
    ...(MerchantPlans.isNewPlan(p)?{model:p.model,kind:p.kind,termsVersion:p.termsVersion,orderCommissionPercent:p.orderCommissionPercent}:{}),
    ...(upg?{upgrade:true,upgradeFrom:'PROFILE'}:{}),
    reference:ref, status:'PENDING', createdAt:nowMs(), marketerId:null, marketerAmount:0 };
  if(isTrial){
    // مستند واحد لكل متجر: طلبين في نفس اللحظة مستحيل ينجحوا الاتنين
    await runTransaction(db,async tx=>{
      const tref=doc(db,'subscriptions',id),cur=await tx.get(tref);
      const state=TrialOnce.requestState(cur.exists()?cur.data():null);
      if(state==='pending') throw new Error('عندك طلب تجربة قيد المراجعة بالفعل');
      if(state==='used') throw new Error(TrialOnce.TRIAL_MESSAGE);
      tx.set(tref,payload); // مفيش طلب قبل كده، أو الطلب القديم اترفض
    });
  }else{
    await setDoc(doc(db,'subscriptions',id), payload);
  }
  try{ await pushNotification('ADMIN','ALL','طلب اشتراك جديد 💳', `${m.businessName} — ${p.name} (${fmtMoney(p.price)})`, id); }catch(e){}
  UI.closeModal(); UI.toast('تم إرسال طلب الاشتراك، هنراجعه ونفعّله ✅');
};
/* اعتماد اشتراك: بيمدّ مدة المتجر من تاريخ انتهاء الحالي (لو لسه ساري) أو من الآن، ويسجّل نسبة المسوّق */
async function activateSubscription(subId, sub){
  await activateSubscriptionCore(subId, sub);
  try{ TelegramNotify.expirySync([sub.merchantId]); }catch(e){} // مرآة الانتهاء للـ Worker (تنبيهات التاجر والمسوّق)
}
async function activateSubscriptionCore(subId, sub){
  if(sub.model===MerchantPlans.MODEL){ return activateNewSubscription(subId,sub); }
  // الاعتماد بيتم من المتصفح (transaction محمية بقواعد الأدمن الرئيسي). دالة approveSubscription السحابية مش منشورة (خطة Spark)، فمش بنعتمد على useBackend هنا.
  const m = S.allMerchants.find(x=>x.id===sub.merchantId); if(!m) throw new Error('المتجر غير موجود');
  const plan = (S.plans||[]).find(x=>x._id===sub.planId);
  const base = Math.max(Date.now(), m.subEndsAt||0);
  const endsAt = addMonths(base, sub.months);
  const basePct = plan && plan.marketerPercent!=null ? plan.marketerPercent : (S.settings.marketerSubPercent!=null?S.settings.marketerSubPercent:10);
  const marketerId = m.marketerId || null;
  const tierBonus = marketerId ? mkTier(S.allMerchants.filter(x=>x.marketerId===marketerId && x.status==='ACTIVE').length).cur.bonus : 0;
  const pct = SubExpiry.commissionPercent(basePct, tierBonus, SubExpiry.isRenewal(m)); // التجديد = نص النسبة
  const marketerAmount = marketerId ? roundMoney(sub.price*pct/100) : 0;
  await setDoc(doc(db,'subscriptions',subId), { ...sub, status:'APPROVED', approvedAt:nowMs(), approvedBy:S.user.uid, endsAt, marketerId, marketerPercent: marketerId?pct:0, marketerAmount,...(Program.enabled()?{marketerBasePercent:marketerId?basePct:0,marketerBaseAmount:marketerId?roundMoney(sub.price*basePct/100):0}:{}) }, {merge:true});
  // لو التاجر على نظام الباقات الجديد (المتجر ظاهر للعامة)، نحدّث نسخة الظهور العام في نفس العملية عشان تاريخ الانتهاء ميتفرقش (زي باقة "تجربة شهر" القديمة).
  const mPatch={ subPlanId:sub.planId, subPlanName:sub.planName, subEndsAt:endsAt }, mMerged={...m,...mPatch};
  const mb=writeBatch(db); mb.update(doc(db,'merchants',m.id), mPatch);
  if(mMerged.status==='ACTIVE') mb.set(doc(db,'publicMerchantProfiles',m.id), publicMerchantData(mMerged)); // v31: أي نشاط مفعّل
  await mb.commit();
  try{ await pushNotification('MERCHANT', m.id, 'تم تفعيل اشتراكك ✅', `${sub.planName} حتى ${fmtDay(endsAt)}`); }catch(e){}
  await logAudit('اعتماد اشتراك', `${m.businessName} — ${sub.planName} — ${sub.price}`);
}
window.approveSubscription = async (subId)=>{
  if(!isSuperAdmin()){ UI.toast('اعتماد الاشتراكات لإدارة الموقع فقط'); return; }
  const sub = (S.allSubs||[]).find(x=>x._id===subId); if(!sub || sub.status!=='PENDING') return;
  const plan = (S.plans||[]).find(x=>x._id===sub.planId);
  // «تجربة شهر» مرة واحدة لكل متجر. لو فيه تجربة معتمدة قبلها أو طلب تجربة تاني،
  // التفعيل مش بيتم غير بتأكيد إداري صريح (ومسجّل على الطلب كـ trialOverride).
  if(TrialOnce.isTrialPlan(plan)||TrialOnce.isTrialPlan(sub)){
    const others=(S.allSubs||[]).filter(x=>x && x._id!==subId && x.merchantId===sub.merchantId &&
      (String(x.status)==='APPROVED'||String(x.status)==='PENDING') && TrialOnce.isTrialPlan(x));
    if(others.length){
      const ok = await uiConfirm('المتجر ده استفاد من «تجربة شهر» قبل كده أو عنده طلب تجربة تاني. التجربة مرة واحدة لكل متجر، وتفعيلها تاني قرار إداري صريح. متأكد؟');
      if(!ok) return;
      sub.trialOverride=true;
    }
  }
  // اعتماد على السيرفر لو متظبط (وبنستثني حالة «تجربة شهر» المحتاجة تأكيد إداري: دي بتفضل في المتصفح).
  const srv = sub.trialOverride ? {skip:true} : await adminServerCall('/admin/subscriptions/'+encodeURIComponent(subId)+'/approve',{});
  if(srv.ok){
    try{ TelegramNotify.expirySync([sub.merchantId]); }catch(e){}
    try{ await pushNotification('MERCHANT', sub.merchantId, 'تم تفعيل اشتراكك ✅', `${sub.planName} حتى ${fmtDay(srv.data.endsAt)}`); }catch(e){}
    UI.toast('تم اعتماد الاشتراك ✅'); return;
  }
  if(srv.ok===false){ UI.toast('⚠️ '+(srv.message||'السيرفر رفض الاعتماد')); return; }
  try{ await activateSubscription(subId, sub); UI.toast('تم اعتماد الاشتراك ✅'); }catch(e){ UI.toast('⚠️ '+(e.message||e)); }
};
window.rejectSubscription = async (subId)=>{
  if(!isSuperAdmin()) return;
  const sub = (S.allSubs||[]).find(x=>x._id===subId); if(!sub || sub.status!=='PENDING') return;
  const srv = await adminServerCall('/admin/subscriptions/'+encodeURIComponent(subId)+'/reject',{});
  if(srv.ok===false){ UI.toast('⚠️ '+(srv.message||'السيرفر رفض الرفض')); return; }
  if(srv.ok){
    try{ await pushNotification('MERCHANT', sub.merchantId, 'تم رفض طلب الاشتراك', 'كلّم الإدارة عشان تعرف السبب.'); }catch(e){}
    UI.toast('تم رفض الطلب'); return;
  }
  await updateDoc(doc(db,'subscriptions',subId), { status:'REJECTED', rejectedAt:nowMs() });
  try{ await pushNotification('MERCHANT', sub.merchantId, 'تم رفض طلب الاشتراك', 'كلّم الإدارة عشان تعرف السبب.'); }catch(e){}
  UI.toast('تم رفض الطلب');
};
/* اشتراكات التاجر: كل الاشتراكات (ساري/منتهي/قيد المراجعة/مرفوض/ملغي) وإلغاء أي واحد منها (إدارة الموقع بس، بعد تأكيد). */
const SUB_STATE_LABEL={ACTIVE:['ساري','var(--success)'],EXPIRED:['منتهي','var(--ink-soft)'],PENDING:['قيد المراجعة','var(--warning,#b7791f)'],REJECTED:['مرفوض','var(--danger)'],CANCELED:['ملغي','var(--danger)']};
window.openMerchantSubs = (mid)=>{
  const m=S.allMerchants.find(x=>x.id===mid); if(!m) return;
  const list=SubCancel.subsOf(S.allSubs,mid), now=nowMs();
  const rows=list.map(x=>{
    const st=SubCancel.subState(x,now), [lbl,col]=SUB_STATE_LABEL[st]||['',''];
    const dates=x.status==='APPROVED'?`${x.approvedAt?fmtDay(x.approvedAt)+' ← ':''}${fmtDay(x.endsAt)}`:(x.createdAt?fmtDay(x.createdAt):'');
    return `<div class="card" style="margin-bottom:8px;padding:12px">
      <div class="row-between"><b style="font-size:14px">${esc(x.planName||'اشتراك')}</b><span class="status-pill" style="color:${col};background:rgba(84,61,46,.08)">${lbl}</span></div>
      <div style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 0;line-height:1.8">${dates?`المدة: ${dates}<br>`:''}${x.price!=null?`السعر: ${fmtMoney(x.price)}`:''}${x.marketerAmount>0?` · عمولة المسوّق: ${fmtMoney(x.marketerAmount)}`:''}${x.canceledAt?`<br>اتلغى: ${fmtDay(x.canceledAt)}`:''}</div>
      ${SubCancel.canCancel(x)&&isSuperAdmin()?`<button class="btn btn-danger btn-sm" style="width:auto;margin-top:8px" onclick="openCancelSub('${esc(x._id||x.id)}')"><i class="fa-solid fa-ban"></i> إلغاء الاشتراك</button>`:''}
    </div>`;}).join('');
  UI.openModal(`<div class="modal-head"><h3>اشتراكات «${esc(m.businessName)}»</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    ${S.allSubsReady===true?'':'<p class="hint-box">لسه بيحمّل الاشتراكات، افتحها تاني بعد ثواني.</p>'}
    <button class="btn btn-primary" style="margin-bottom:12px" onclick="openGrantSub('${mid}')"><i class="fa-solid fa-plus"></i> تفعيل اشتراك جديد</button>
    ${(()=>{const w=!!m.subWaived;return `<div class="card" style="margin-bottom:12px;padding:12px;border-color:${w?'var(--success,#2E7D32)':'var(--line,#eee)'}">
      <div class="row-between" style="gap:8px"><b style="font-size:13.5px"><i class="fa-solid fa-hand-holding-dollar" style="color:var(--teal)"></i> الدفع عند الأدمن (إعفاء الاشتراك)</b><button class="btn ${w?'btn-danger':'btn-primary'} btn-sm" style="width:auto" onclick="toggleSubWaiver('${mid}',${!w})">${w?'اقفله (يرجع زي ما كان)':'افتحه للمحل ده'}</button></div>
      <p style="font-size:12px;color:var(--ink-soft);margin:8px 0 0;line-height:1.8">${w?'مفتوح: المحل شغال من غير اشتراك. تاريخ اشتراكه الأصلي متسجل زي ما هو، وأول ما تقفله يرجع الوضع زي ما كان.':'مقفول: المحل بيتعامل بالاشتراك العادي.'}</p></div>`;})()}
    ${rows||'<p style="color:var(--ink-soft)">مفيش اشتراكات للتاجر ده لسه.</p>'}`);
};
// سويتش «الدفع عند الأدمن» لكل محل لوحده: بيفتح/بيقفل إعفاء الاشتراك، ومسجل في auditLog.
window.toggleSubWaiver = async (mid,on)=>{
  if(!(S.profile&&S.profile.role==='ADMIN')){ UI.toast('لإدارة الموقع فقط'); return; }
  const m=(S.allMerchants||[]).find(x=>x.id===mid)||{};
  const nm=m.businessName||mid;
  if(!await uiConfirm(on?('هيفتح الدفع عند الأدمن للمحل «'+nm+'» — هيشتغل من غير اشتراك. تكمل؟'):('هيقفل الإعفاء ويرجع المحل على اشتراكه زي ما كان. تكمل؟'))) return;
  try{
    const patch={subWaived:!!on,subWaivedUntil:0,subWaivedAt:nowMs(),subWaivedBy:S.user.uid};
    await updateDoc(doc(db,'merchants',mid),patch);
    S.allMerchants=(S.allMerchants||[]).map(x=>x.id===mid?{...x,...patch}:x);
    if(S.myMerchant&&S.myMerchant.id===mid) S.myMerchant={...S.myMerchant,...patch};
    try{ await logAudit(on?'فتح الدفع عند الأدمن':'قفل الدفع عند الأدمن',nm+' — '+(on?'إعفاء اشتراك':'رجوع للاشتراك الأصلي')); }catch(e){}
    UI.toast(on?'اتفتح للمحل ده ✅':'اتقفل ورجع زي ما كان ✅');
    openMerchantSubs(mid);
  }catch(e){ UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
};
window.openCancelSub = (subId)=>{
  if(!isSuperAdmin()){ UI.toast('لإدارة الموقع فقط'); return; }
  const x=(S.allSubs||[]).find(y=>(y._id||y.id)===subId); if(!x||!SubCancel.canCancel(x)) return;
  const m=S.allMerchants.find(y=>y.id===x.merchantId); if(!m) return;
  const cur=x.status==='APPROVED'&&Number(x.endsAt)===Number(m.subEndsAt);
  UI.openModal(`<div class="modal-head"><h3>تأكيد إلغاء الاشتراك</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="hint-box" style="margin-bottom:14px;line-height:1.9">هتلغي اشتراك <b>${esc(x.planName||'')}</b> للتاجر «${esc(m.businessName)}»${x.status==='APPROVED'?` (ينتهي ${fmtDay(x.endsAt)})`:' (لسه قيد المراجعة)'}.${cur?'<br>ده الاشتراك الشغال دلوقتي: التاجر هيرجع لاشتراكه الساري التاني لو موجود، أو يبقى بدون اشتراك.':''}${x.marketerAmount>0?'<br>عمولة المسوّق على الاشتراك ده مش هتتحسب بعد الإلغاء. لو اتدفعت قبل كده التطبيق مش بيرجّعها.':''}<br>الإلغاء مينفعش يتراجع منه.</div>
    <div style="display:flex;gap:8px"><button class="btn btn-danger" style="flex:1" onclick="confirmCancelSub('${esc(subId)}',this)">أيوه، إلغاء الاشتراك</button><button class="btn btn-ghost" style="width:auto" onclick="openMerchantSubs('${x.merchantId}')">رجوع</button></div>`);
};
window.confirmCancelSub = async (subId,btn)=>{
  if(!isSuperAdmin()){ UI.toast('لإدارة الموقع فقط'); return; }
  const x=(S.allSubs||[]).find(y=>(y._id||y.id)===subId); if(!x||!SubCancel.canCancel(x)){ UI.toast('الاشتراك ده مينفعش يتلغى'); return; }
  const m=S.allMerchants.find(y=>y.id===x.merchantId); if(!m) return;
  if(btn) btn.disabled=true;
  try{
    const sub={...x,id:x._id||x.id}, patch=SubCancel.merchantPatchAfterCancel(m,(S.allSubs||[]).map(y=>({...y,id:y._id||y.id})),sub);
    const b=writeBatch(db);
    b.update(doc(db,'subscriptions',sub.id),SubCancel.cancelFields(S.user.uid,nowMs()));
    if(patch){
      b.update(doc(db,'merchants',m.id),patch);
      const merged={...m,...patch};
      if(merged.status==='ACTIVE') b.set(doc(db,'publicMerchantProfiles',m.id),publicMerchantData(merged)); // v31: أي نشاط مفعّل
    }
    await b.commit();
    try{ await logAudit('إلغاء اشتراك',`${m.businessName} — ${x.planName||''} — ${sub.id}`); }catch(e){}
    try{ TelegramNotify.expirySync([m.id]); }catch(e){}
    UI.toast('تم إلغاء الاشتراك ✅'); openMerchantSubs(m.id);
  }catch(e){ if(btn) btn.disabled=false; UI.toast('⚠️ '+(e.message||e)); }
};
window.openGrantSub = (mid)=>{
  const m = S.allMerchants.find(x=>x.id===mid); const plans=(S.plans||[]).filter(p=>p.active!==false); if(!m) return;
  if(!plans.length){ UI.toast('أضف باقة أولًا من «الاشتراكات والباقات»'); return; }
  UI.openModal(`
    <div class="modal-head"><h3>تفعيل اشتراك «${esc(m.businessName)}»</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>الباقة</label><select id="gsPlan">${plans.map(p=>`<option value="${p._id}">${esc(p.name)} — ${fmtMoney(p.price)} / ${p.months} شهر</option>`).join('')}</select></div>
    <div class="field"><label>ملاحظة الدفع (مثال: استلمت كاش)</label><input id="gsNote"></div>
    <button class="btn btn-primary" onclick="saveGrantSub('${mid}')">تفعيل</button>`);
};
window.saveGrantSub = async (mid, replace=false)=>{
  if(!isSuperAdmin()){ UI.toast('لإدارة الموقع فقط'); return; }
  const p = (S.plans||[]).find(x=>x._id===document.getElementById('gsPlan').value); if(!p) return;
  const m = S.allMerchants.find(x=>x.id===mid);
  const note = document.getElementById('gsNote').value.trim();
  if(!replace && MerchantPlans.needsReplace(m,p)){
    UI.openModal(`<div class="modal-head"><h3>استبدال الباقة الشغالة؟</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="hint-box" style="margin-bottom:14px;line-height:1.9">«${esc(m.businessName)}» عليه باقة شغالة: <b>${esc(m.subPlanName||'')}</b> حتى ${fmtDay(m.subEndsAt)}.<br>هتتلغي دلوقتي وتبدأ <b>${esc(p.name)}</b> (${p.months} شهر) من النهارده. المدة المتبقية من القديمة مش بتتعوّض.</div>
      <div style="display:flex;gap:8px"><button class="btn btn-danger" style="flex:1" onclick="confirmReplaceSub('${mid}','${p._id}',this)">أيوه، استبدل الباقة</button><button class="btn btn-ghost" style="width:auto" onclick="openGrantSub('${mid}')">رجوع</button></div>`);
    window._gsPending={planId:p._id,note};
    return;
  }
  const id = 'sub_'+uid();
  try{
    await activateSubscription(id, { id, merchantId:mid, merchantName:m.businessName, planId:p._id, planName:p.name, price:p.price, months:p.months, reference:note||(replace?'استبدال باقة (إدارة)':'تفعيل يدوي'), ...(MerchantPlans.isNewPlan(p)?{model:p.model,kind:p.kind,termsVersion:p.termsVersion,orderCommissionPercent:p.orderCommissionPercent}:{}), ...(replace?{replace:true,replacedPlanName:m.subPlanName||null,replacedEndsAt:m.subEndsAt||null}:{}), status:'PENDING', createdAt:nowMs(), grantedByAdmin:true });
    UI.closeModal(); UI.toast(replace?'تم استبدال الباقة ✅':'تم تفعيل الاشتراك ✅');
  }catch(e){ UI.toast('⚠️ '+(e.message||e)); }
};
window.confirmReplaceSub = async (mid,planId,btn)=>{
  if(!isSuperAdmin()) return;
  if(btn){btn.disabled=true;}
  const pend=window._gsPending||{};
  const p=(S.plans||[]).find(x=>x._id===planId); const m=S.allMerchants.find(x=>x.id===mid);
  if(!p||!m||pend.planId!==planId){UI.toast('ابدأ من تاني');return;}
  const id='sub_'+uid();
  try{
    await activateSubscription(id,{id,merchantId:mid,merchantName:m.businessName,planId:p._id,planName:p.name,price:p.price,months:p.months,reference:pend.note||'استبدال باقة (إدارة)',model:p.model,kind:p.kind,termsVersion:p.termsVersion,orderCommissionPercent:p.orderCommissionPercent,replace:true,replacedPlanName:m.subPlanName||null,replacedEndsAt:m.subEndsAt||null,status:'PENDING',createdAt:nowMs(),grantedByAdmin:true});
    window._gsPending=null;UI.closeModal();UI.toast('تم استبدال الباقة ✅');
  }catch(e){ if(btn)btn.disabled=false; UI.toast('⚠️ '+(e.message||e)); }
};
window.loadMoreStoreProducts=async mid=>{
  const state=S.storePages?.[mid],epoch=authEpoch;
  if(!state?.more||state.busy||!state.last||!MerchantPlans.canOrder(getMerchant(mid),S.settings.subsEnforced)) return;
  state.busy=true;render();
  try{
    const snap=await getDocs(query(collection(db,'products'),where('merchantId','==',mid),where('isActive','==',true),orderBy(documentId()),startAfter(state.last),limit(STORE_LIMIT)));
    if(epoch!==authEpoch||!S.user) return;
    mergeProducts(snap.docs.map(d=>d.data()));state.last=snap.docs.at(-1)||state.last;state.more=snap.docs.length===STORE_LIMIT;
  }catch(e){UI.toast('تعذر تحميل باقي المنتجات. حاول مرة أخرى.');}
  finally{if(epoch===authEpoch){state.busy=false;render();}}
};
function renderNewPlanCatalog(plans,pending){
  const canUp=kind=>kind==='ORDERING'&&MerchantPlans.hasTerm(S.myMerchant)&&MerchantPlans.modeOf(S.myMerchant)==='PROFILE';
  const locked=kind=>MerchantPlans.hasTerm(S.myMerchant) && MerchantPlans.modeOf(S.myMerchant)!==kind && !canUp(kind);
  return `<div class="plan-pair">${['PROFILE','ORDERING'].map(kind=>{
    const options=plans.filter(p=>p.kind===kind).sort((a,b)=>a.months-b.months);
    return `<div class="card plan-card ${kind==='ORDERING'?'ordering-plan':''}"><span class="badge-chip">${kind==='PROFILE'?'عشان العملاء يعرفوك':'عشان تستقبل طلبات'}</span><h3 style="margin:12px 0 4px">${kind==='PROFILE'?'الصفحة التعريفية':'باقة الطلبات'}</h3><p class="plan-intro">${kind==='PROFILE'?'صفحة لمتجرك فيها عنوانك واللوكيشن. من غير عرض منتجات أو استقبال طلبات داخل التطبيق.':'كل مزايا الصفحة التعريفية، وكمان تعرض منتجاتك وتستقبل الطلبات وتجهزها لاستلام المندوب.'}</p>${kind==='ORDERING'?'<div class="plan-fee">+ 2% على التاجر من المنتجات في الطلبات المسلّمة، بدون التوصيل. كاش فقط.</div>':'<div class="plan-fee">اشتراك ثابت. التواصل مع المتجر مباشرة.</div>'}<div>${options.map(p=>`<div class="plan-option"><span>${p.months===12?'سنة':p.months+' شهور'}</span>${(()=>{const o=MerchantPlans.marketerOfferFor(S.myMerchant,p,S.settings);return o?`<b><s style="opacity:.55;font-weight:400">${fmtMoney(o.listPrice)}</s> ${fmtMoney(o.price)}<small class="badge-chip" style="margin-inline-start:6px">عرض كود المسوّق</small></b>`:`<b>${fmtMoney(p.price)}</b>`;})()}<button class="btn btn-ghost btn-sm" style="width:auto;padding:7px 12px" ${pending||locked(kind)||trialDone(p)?'disabled':''} onclick="openSubscribe('${p._id||p.id}')">${trialDone(p)?'استفدت منها':locked(kind)?'بعد الانتهاء':canUp(kind)?'طلب ترقية':'اختيار'}</button></div>`).join('')}</div></div>`;
  }).join('')}</div>`;
}

function merchantCanEditProducts(){
  if(!MerchantPlans.canOrder(S.myMerchant,S.settings.subsEnforced)){UI.toast('إضافة المنتجات متاحة لمتجر نشط بباقة طلبات سارية');return false;}
  return true;
}
function publicStoreUrl(id){const m=[S.myMerchant,...(S.allMerchants||[]),...(S.merchants||[])].find(m=>m&&(m.id||m._id)===id);return namedStoreUrl(m||{id,businessName:'store'});}
const findStoreMerchant=id=>[S.myMerchant,...(S.allMerchants||[]),...(S.merchants||[])].find(m=>m&&(m.id||m._id)===id);
window.openStoreShare=id=>{const m=findStoreMerchant(id);if(m)StoreShare.open(m,esc,UI);};
// إعلان المتجر على صفحة فيسبوك (للإدارة): بوست جاهز بصورة المتجر واسمه ووصفه ولينك صفحته، بزرار شير فيسبوك — من غير أي توكن.
window.openStoreAd=id=>{const m=findStoreMerchant(id);if(m)StoreShare.openAd(m,esc,UI,typeLabel(m));};
window.printStoreQr=id=>{const m=findStoreMerchant(id);if(m)StoreShare.openQr(m,esc,UI);};
// مشاركة أصلية على الموبايل، ولو المتصفح مش بيدعمها بننسخ النص والرابط.
window.sendStoreLink=async id=>{const m=findStoreMerchant(id);if(!m)return;const r=await StoreShare.send(m);if(r==='copied')UI.toast('اتنسخ نص المشاركة والرابط، الصقه في واتساب أو أي تطبيق.');else if(!r)UI.toast('تعذر فتح المشاركة. جرّب «اطبع كود المتجر» وانسخ الرابط من هناك.');};
// النسخة العامة بقت في موديول لوحده (public-profiles.js): الحقول الآمنة بس، وأي نشاط مفعّل ليه بروفايل.
// الصور بتتكتب كمان في مستند منفصل (publicStoreMedia) عشان الرئيسية ماتنزّلش صور كل المتاجر.
// الكتابة دي best-effort: لو المجموعة لسه ملهاش قواعد، بتفشل بهدوء والبروفايل بيفضل زي ما هو.
// صور المتاجر بقت في publicStoreMedia بس — القواعد v313 مبقتش تقارن الصور في البروفايل العام.
// فالفورم مابيكتبش الصور في البروفايل خلاص. ولو كتابة مستند الصور فشلت، بنرجّع الصور للبروفايل عشان الصفحة ماتبقاش من غير صور.
function publicMerchantData(m){
  const d=Pub.publicProfile(m,nowMs());
  const media={};
  try{ for(const k of MEDIA_KEYS){ const v=m&&m[k]; if(typeof v==='string'&&v.trim()) media[k]=v; } }catch(e){}
  if(Object.keys(media).length&&m&&m.id){
    setDoc(doc(db,'publicStoreMedia',String(m.id)),media,{merge:true}).catch(()=>{
      setDoc(doc(db,'publicMerchantProfiles',String(m.id)),media,{merge:true}).catch(()=>{});
    });
  }
  delete d.logoUrl; delete d.coverUrl; delete d.coverMobileUrl;
  return d;
}
// v290: النسخة العامة للمتجر بتتزامن من مكان واحد. القواعد بتقارن البروفايل العام بمستند المتجر حقل بحقل
// (الاسم، الوصف، العنوان، اللوجو، نوع النشاط، المواعيد، اللوكيشن، الحالة، الاشتراك)، فأي تعديل في حقل ظاهر
// للزائر لازم يعدي من هنا — وإلا النسخة العامة تفضل قديمة والقواعد ترفض قراءتها وصفحة المتجر تطفى للزائر.
// بترجّع true لو النسخة العامة بقت مطابقة، وfalse لو المحاولة فشلت (بتحاول مرتين).
// v290: المتجر المخفي عن الزوار ومفيش له نسخة عامة مايتنشرش له بروفايل جديد من مسار جانبي.
// بترجّع {known,hidden}: known=false معناها مقدرناش نقرا الإعدادات (يعني مش عارفين المتجر مخفي ولا لأ).
async function guestHiddenStoreState(mid){
  try{
    const s=await getDoc(doc(db,'settings','app'));
    const raw=s&&s.exists()?((s.data()||{}).guestHiddenStores||[]):[];
    return {known:true,hidden:Array.isArray(raw)&&raw.map(String).includes(String(mid))};
  }catch(e){ return {known:false,hidden:false}; }
}
async function syncPublicProfile(mid){
  if(!mid) return false;
  for(let attempt=0;attempt<2;attempt++){
    try{
      const d=await getDoc(doc(db,'merchants',mid));
      if(!d.exists()) return false;
      const m={...d.data(),id:mid};
      if(String(m.status||'').trim()!=='ACTIVE'){ try{ await deleteDoc(doc(db,'publicMerchantProfiles',mid)); }catch(e){} return true; } // مش مفعّل: مفيش بروفايل عام يتقرا
      // v290: النسخة العامة الموجودة بتتزامن دايمًا (الإخفاء عن الزوار مش بيلغي نشرها، ومفيش إلغاء نشر رجعي).
      // لكن إنشاء نسخة جديدة لازم نبقى عارفين يقينًا إن المتجر مش مخفي: لو قراءة وجود النسخة أو قراءة الإخفاء
      // فشلت، ممنوع ننشئ — بنفشل مقفولين (false) عشان التاجر يشوف رسالة إن الصفحة العامة ماتحدّثتش.
      let hadProfile;
      try{ const p=await getDoc(doc(db,'publicMerchantProfiles',mid)); hadProfile=!!(p&&p.exists()); }
      catch(e){ return false; }
      if(!hadProfile){
        const vis=await guestHiddenStoreState(mid);
        if(!vis.known) return false;
        if(vis.hidden) return true;
      }
      await setDoc(doc(db,'publicMerchantProfiles',mid),publicMerchantData(m));
      return true;
    }catch(e){ if(attempt===1){ console.warn('public profile sync failed',mid,e); return false; } }
  }
  return false;
}
function merchantContactCard(m){
  const map=MerchantPlans.mapHref(m);
  return `<div class="card" style="margin-bottom:14px"><b>العنوان</b><p style="font-size:13px;line-height:1.8">${esc(m.address||'العنوان غير مضاف بعد')}</p><div style="display:flex;gap:8px;flex-wrap:wrap">${map?`<a class="btn btn-primary btn-sm" style="width:auto" href="${esc(map)}" target="_blank" rel="noopener"><i class="fa-solid fa-location-dot"></i> اللوكيشن على الخريطة</a>`:''}</div></div>`;
}
window.previewMerchantPlans=()=>{
  if(!isSuperAdmin()) return;
  UI.openModal(`<div class="modal-head"><h3>مراجعة الباقات الجديدة</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div><div class="hint-box" style="margin-bottom:14px">إضافة الباقات مش بتغير أي اشتراك سابق أو عمولة قديمة. لو فيه اشتراك ساري، النقل للنظام الجديد بيستنى نهاية مدته. راجع صلاحيات Firestore قبل ما تفعّل النظام.</div>${MerchantPlans.PLAN_TEMPLATES.map(p=>`<div class="card" style="margin-bottom:8px"><div class="row-between"><b>${esc(p.name)}</b><b>${fmtMoney(p.price)}</b></div><p style="font-size:12.5px;margin:6px 0">${p.months} شهر · ${p.kind==='PROFILE'?'صفحة ولوكيشن وأرقام تواصل فقط':'منتجات وطلبات + 2% على التاجر من الطلبات المسلّمة'}</p></div>`).join('')}<button class="btn btn-primary" style="margin-top:12px" onclick="installMerchantPlans()">إضافة الباقات واعتماد عرضها بدل القديمة</button><p style="font-size:12px;line-height:1.7">الباقات القديمة مش هتتمسح، ونسب المسوقين المحفوظة فيها مش هتتغير. الباقات الجديدة بتبدأ بالنسبة الافتراضية الحالية مع حوافز المستوى.</p>`);
};
window.installMerchantPlans=async()=>{
  if(!isSuperAdmin()) return;
  if(!await uiConfirm('إضافة الباقات الست وعرضها للتجار؟ الاشتراكات السابقة لا تتغير. صلاحيات Firestore لازم تكون مراجعة أولًا.')) return;
  try{
    await runTransaction(db,async tx=>{
      const refs=MerchantPlans.PLAN_TEMPLATES.map(p=>doc(db,'plans',p.id));
      const snaps=await Promise.all(refs.map(r=>tx.get(r)));
      snaps.forEach((d,i)=>{if(d.exists() && (d.data().model!==MerchantPlans.MODEL || d.data().kind!==MerchantPlans.PLAN_TEMPLATES[i].kind)) throw new Error('يوجد معرّف باقة مستخدم بشروط مختلفة، راجعه قبل الإضافة');});
      MerchantPlans.PLAN_TEMPLATES.forEach((p,i)=>{if(!snaps[i].exists()) tx.set(refs[i],{...p,description:p.kind==='PROFILE'?'صفحة تعريفية ولوكيشن وأرقام تواصل. بدون منتجات أو طلبات.':'منتجات وطلبات وتجهيز للمندوب. عمولة 2% على التاجر من قيمة المنتجات المسلّمة، بدون التوصيل. كاش فقط.',createdAt:nowMs()});});
      tx.set(doc(db,'settings','app'),{merchantPlansV2:true},{merge:true});
    });
    await logAudit('إضافة نظام باقتي التجار','6 باقات، بدون تغيير الاشتراكات السابقة');UI.closeModal();UI.toast('تمت إضافة الباقات الجديدة');
  }catch(e){UI.toast('تعذرت إضافة الباقات: '+(e.message||e));}
};
async function activateNewSubscription(subId,input){
  if(!isSuperAdmin()) throw new Error('لإدارة الموقع فقط');
  await runTransaction(db,async tx=>{
    const sr=doc(db,'subscriptions',subId),stored=await tx.get(sr);
    if(input.grantedByAdmin && stored.exists()) throw new Error('هذا التفعيل مسجل بالفعل');
    if(!input.grantedByAdmin && (!stored.exists()||stored.data().status!=='PENDING')) throw new Error('الطلب لم يعد قيد المراجعة');
    const sub=input.grantedByAdmin?input:stored.data();
    const mr=doc(db,'merchants',sub.merchantId),pr=doc(db,'plans',sub.planId);
    const [md,pd,settingsDoc]=await Promise.all([tx.get(mr),tx.get(pr),tx.get(doc(db,'settings','app'))]);
    if(!md.exists()||!pd.exists()) throw new Error('المتجر أو الباقة غير موجود');
    const m={...md.data(),id:md.id},p={...pd.data(),_id:pd.id,id:pd.id},settings=settingsDoc.exists()?settingsDoc.data():{};
    if(m.status!=='ACTIVE') throw new Error(Services.isServiceProvider(m)?'وافق على انضمام مقدم الخدمة أولًا قبل تفعيل اشتراكه':'وافق على انضمام المتجر أولًا قبل تفعيل اشتراكه');
    if(!MerchantPlans.isNewPlan(p)||p.active===false||sub.model!==p.model||sub.kind!==p.kind||sub.termsVersion!==p.termsVersion||sub.months!==p.months) throw new Error('شروط الباقة تغيّرت أو غير متطابقة. اطلب اشتراكًا جديدًا بالشروط الحالية.');
    // Price must equal the list price, or the marketer-offer price re-validated here from authoritative data.
    const offer=sub.offerId?MerchantPlans.marketerOfferFor(m,p,settings):null;
    if(sub.offerId){ if(!offer||offer.offerId!==sub.offerId||sub.price!==offer.price) throw new Error('عرض كود المسوّق غير متاح لهذا المتجر أو استُخدم من قبل. ارفض الطلب واطلب اشتراكًا جديدًا.'); }
    else if(sub.price!==p.price) throw new Error('شروط الباقة تغيّرت أو غير متطابقة. اطلب اشتراكًا جديدًا بالشروط الحالية.');
    const terms=(sub.replace&&input.grantedByAdmin)?MerchantPlans.replaceTermFor(m,p):sub.upgrade?MerchantPlans.upgradeTermFor(m,p):MerchantPlans.termFor(m,p),marketerId=m.marketerId||null;
    const basePct=p.marketerPercent!=null?p.marketerPercent:(settings.marketerSubPercent??10);
    const tierBonus=marketerId?mkTier(S.allMerchants.filter(x=>x.marketerId===marketerId&&x.status==='ACTIVE').length).cur.bonus:0;
    const flat=MarketerOffer.approvalAmounts({offerId:sub.offerId,marketerId,merchantId:m.id,subs:S.allSubs||[],settings});
    const pct=flat?0:marketerId?SubExpiry.commissionPercent(basePct,tierBonus,SubExpiry.isRenewal(m)):0; // التجديد = نص النسبة
    const paid=offer?offer.price:p.price; // marketer share is computed on what the merchant actually paid
    tx.set(sr,{...sub,planName:p.name,model:p.model,kind:p.kind,price:paid,months:p.months,status:'APPROVED',approvedAt:nowMs(),approvedBy:S.user.uid,endsAt:terms.subEndsAt,marketerId,marketerPercent:pct,marketerAmount:flat?flat.marketerAmount:roundMoney(paid*pct/100),...(flat?{marketerBonus:flat.marketerBonus}:{}),...(Program.enabled()?{marketerBasePercent:marketerId&&!flat?basePct:0,marketerBaseAmount:marketerId&&!flat?roundMoney(paid*basePct/100):0}:{})},{merge:true});
    tx.update(mr,{...terms,...(offer?{marketerOfferUsed:true,marketerOfferUsedAt:nowMs()}:{})});
    tx.set(doc(db,'publicMerchantProfiles',m.id),publicMerchantData({...m,...terms}));
  });
  await logAudit('اعتماد باقة تاجر جديدة',subId);
}
function renderMonthlyCommissionStatements(orders){
  const rows=MerchantPlans.statements(orders),isAdmin=S.role==='admin';
  const names=isAdmin?(S.allMerchants||[]):[S.myMerchant].filter(Boolean);
  const unknown=(orders||[]).filter(o=>o.commissionModel===MerchantPlans.MODEL&&o.status==='DELIVERED'&&!o.deliveredAt).length;
  return `<div class="section-head"><h3>كشف العمولة الشهري</h3><span class="badge-chip">2% على التاجر</span></div><div class="hint-box" style="margin-bottom:14px">الكشف ده للمراجعة وتحصيل العمولة يدويًا، مش إيصال دفع. الطلب بيتحسب في شهر تسليمه بتوقيت القاهرة، وده للطلبات الجديدة بنظام الطلبات بس. الحساب من غير التوصيل والاشتراكات، ومش بيتضاف على العميل. خصم التاجر على المنتج محسوب، لكن كوبونات ونقاط المنصة مش بتقلل مستحقاته. الطلبات القديمة بتفضل على تسوياتها السابقة.</div>${unknown?`<div class="hint-box" style="color:var(--danger);margin-bottom:12px">${unknown} طلب مكتمل من غير تاريخ تسليم. مش داخل الحساب لحد ما يتراجع.</div>`:''}${rows.length?rows.map(r=>`<div class="card" style="margin-bottom:14px"><div class="row-between"><b>${esc(names.find(m=>m.id===r.merchantId)?.businessName||r.merchantId)}</b><span class="badge-chip" dir="ltr">${esc(r.month)}</span></div><p style="font-size:12px;color:var(--ink-soft)">طلبات مسلّمة: ${r.count}</p><div class="summary-row"><span>قيمة المنتجات</span><span>${fmtMoney(r.base)}</span></div><div class="summary-row total"><span>عمولة مستحقة للموقع</span><b>${fmtMoney(r.fee)}</b></div><details style="font-size:12px;line-height:1.9;margin-top:10px"><summary>تفاصيل الطلبات</summary>${r.orders.map(o=>`<div class="row-between"><span>${esc(o.id)} · ${fmtDay(MerchantPlans.millisOf(o.deliveredAt))}</span><span>${fmtMoney(o.commissionAmount)}</span></div>`).join('')}</details><p style="font-size:11.5px;color:var(--ink-soft);margin-bottom:0">فلوس الطلب الكاش بتكون مع التاجر أو المندوب حسب طريقة الشغل. الكشف ده للحسابات، مش إثبات إن المنصة دفعت للتاجر أو حصّلت العمولة.</p></div>`).join(''):emptyState('fa-file-invoice','لا توجد عمولات شهرية بعد','تظهر هنا الطلبات الجديدة بعد تسليمها فعليًا')}`;
}

/* ---- إدارة الباقات والإعدادات (أدمن) ---- */
window.saveFeatureFlags = async ()=>{
  if(!isSuperAdmin()) return;
  const flags=FeatureFlags.readFlags(id=>{const e=document.getElementById(id);return e?e.value:null;});
  try{ await setDoc(doc(db,'settings','app'), flags, {merge:true}); await logAudit('تعديل المميزات الجديدة', JSON.stringify(flags)); UI.toast('تم الحفظ'); }
  catch(e){ UI.toast('تعذر الحفظ: '+(e.code||e.message)); }
};
window.saveSubSettings = async ()=>{
  if(!isSuperAdmin()) return;
  const subsEnforced = document.getElementById('ssEnforce').value==='1';
  const marketerCommissionSource = document.getElementById('ssSource').value;
  const marketerSubPercent = Math.max(0, Math.min(100, parseFloat(document.getElementById('ssPct').value)||0));
  const subPaymentInstructions = ''; // بيمسح أى رقم قديم متخزن فى الإعدادات العامة
  const offerSel = document.getElementById('ssOffer').value, marketerOfferEnabled = offerSel==='1', marketerOffer2Enabled = offerSel==='2';
  const gv = id => Math.max(0, parseFloat(document.getElementById(id).value)||0);
  const offer2Fee=gv('ssO2Fee'), offer2Months=parseInt(document.getElementById('ssO2Months').value)||3, marketerFlatAmount=gv('ssO2Flat'), marketerBonusAmount=gv('ssO2Bonus'), marketerBonusTarget=Math.max(1,Math.round(gv('ssO2Target'))||10);
  const marketerMinWithdraw = Math.max(0, parseFloat(document.getElementById('ssMinW').value)||0);
  const t2 = Math.max(1, parseInt(document.getElementById('ssT2').value)||10), t3 = Math.max(t2+1, parseInt(document.getElementById('ssT3').value)||30);
  const nb = id => Math.max(0, parseFloat(document.getElementById(id).value)||0);
  const marketerTiers = [{name:'برونزي',min:0,bonus:nb('ssB1')},{name:'فضي',min:t2,bonus:nb('ssB2')},{name:'ذهبي',min:t3,bonus:nb('ssB3')}];
  if(subsEnforced && !await uiConfirm('تفعيل الإلزام هيخفي كل المتاجر اللي مالهاش اشتراك ساري عن العملاء فورًا. متأكد؟')) return;
  await saveSettingsDiff({subsEnforced, marketerCommissionSource, marketerSubPercent, subPaymentInstructions, marketerTiers, marketerMinWithdraw, marketerOfferEnabled, marketerOffer2Enabled, offer2Fee, offer2Months, marketerFlatAmount, marketerBonusAmount, marketerBonusTarget});
  await logAudit('تعديل إعدادات الاشتراكات', `إلزام: ${subsEnforced} — مصدر: ${marketerCommissionSource} — ${marketerSubPercent}%`);
  UI.toast('تم الحفظ ✅');
};
window.openPlanForm = (id)=>{
  const p = id ? (S.plans||[]).find(x=>x._id===id) : null;
  if(MerchantPlans.isNewPlan(p)){
    const defPct = MerchantPlans.marketerPercentFor(null,S.settings);
    UI.openModal(`
      <div class="modal-head"><h3>تعديل «${esc(p.name)}»</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="card" style="margin-bottom:12px"><div class="row-between"><span>السعر</span><b>${fmtMoney(p.price)}</b></div><div class="row-between"><span>المدة</span><b>${p.months} شهر</b></div><div class="row-between"><span>النوع</span><b>${p.kind==='PROFILE'?'تعريفية فقط':'طلبات + عمولة '+p.orderCommissionPercent+'% على التاجر'}</b></div></div>
      <p style="font-size:12px;color:var(--ink-soft);line-height:1.7;margin-bottom:10px">عشان الاشتراكات المعتمدة تفضل زي ما اتفقتوا عليها، السعر والمدة والعمولة مش بيتغيروا. تقدر تعدّل نسبة المسوق بس.</p>
      <div class="field"><label>نسبة المسوّق (%)</label><input id="plPct" type="number" min="0" max="100" step="0.1" value="${p.marketerPercent!=null?p.marketerPercent:''}" placeholder="افتراضي ${defPct}"></div>
      <p style="font-size:11.5px;color:var(--ink-soft);line-height:1.7">سيبها فاضية لو عايز ترجع للنسبة الافتراضية (${defPct}%). النسبة دي لطلبات الاشتراك الجديدة بس. الاشتراك اللي اتعمد قبل كده بيفضل بنسبته وقت الاعتماد.</p>
      <button class="btn btn-primary" onclick="savePlan('${id}')">حفظ</button>`);
    return;
  }
  UI.openModal(`
    <div class="modal-head"><h3>${p?'تعديل الباقة':'باقة جديدة'}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>اسم الباقة</label><input id="plName" value="${esc(p?p.name:'')}" placeholder="مثال: الباقة الذهبية"></div>
    <div style="display:flex;gap:10px"><div class="field" style="flex:1"><label>السعر (جنيه)</label><input id="plPrice" type="number" min="0" step="1" value="${p?p.price:''}"></div>
    <div class="field" style="flex:1"><label>المدة (أشهر)</label><input id="plMonths" type="number" min="1" max="36" value="${p?p.months:1}"></div></div>
    <div style="display:flex;gap:10px"><div class="field" style="flex:1"><label>حد المنتجات (0 = غير محدود)</label><input id="plMax" type="number" min="0" value="${p?(p.maxProducts||0):0}"></div>
    <div class="field" style="flex:1"><label>نسبة المسوّق (%)</label><input id="plPct" type="number" min="0" max="100" step="0.1" value="${p&&p.marketerPercent!=null?p.marketerPercent:''}" placeholder="افتراضي ${S.settings.marketerSubPercent!=null?S.settings.marketerSubPercent:10}"></div></div>
    <div class="field"><label>نوع الباقة</label><select id="plKind" onchange="document.getElementById('plKindHint').textContent=this.value==='ORDERING'?'طلبات: المتجر يستقبل طلبات وبياخد منه 2% من قيمة المنتجات المسلّمة. حد المنتجات مش بيتطبق.':this.value==='PROFILE'?'تعريفية: صفحة المتجر ولوكيشن وأرقام تواصل، بدون منتجات أو طلبات. حد المنتجات مش بيتطبق.':'اختار النوع، ده بيحدد لو المتجر هيقدر يستقبل طلبات.'">${p?'<option value="">قديم (بدون نوع، المتجر مش هيستقبل طلبات)</option>':'<option value="" selected disabled>اختر النوع...</option>'}<option value="PROFILE">تعريفية فقط (بدون طلبات)</option><option value="ORDERING">طلبات (عمولة 2% على التاجر)</option></select><div id="plKindHint" style="font-size:11.5px;color:var(--ink-soft);margin-top:4px;line-height:1.7">اختار النوع، ده بيحدد لو المتجر هيقدر يستقبل طلبات.${p?' بعد ما تحفظ النوع، السعر والمدة بيتقفلوا ومش بيتغيروا بعد كده.':''}</div></div>
    <div class="field"><label>وصف / مزايا الباقة</label><textarea id="plDesc">${esc(p?p.description||'':'')}</textarea></div>
    <button class="btn btn-primary" onclick="savePlan('${id||''}')">حفظ</button>`);
};
window.savePlan = async (id)=>{
  if(!isSuperAdmin()) return;
  const editing = id ? (S.plans||[]).find(x=>x._id===id) : null;
  if(MerchantPlans.isNewPlan(editing)){
    const pctRaw = document.getElementById('plPct').value.trim(), pctVal = parseFloat(pctRaw);
    if(pctRaw!=='' && !(pctVal>=0 && pctVal<=100)){ UI.toast('النسبة لازم تكون بين 0 و 100'); return; }
    const marketerPercent = pctRaw==='' ? null : Math.round(pctVal*10)/10;
    await updateDoc(doc(db,'plans',id), {marketerPercent});
    await logAudit('تعديل نسبة مسوّق باقة', `${editing.name} — ${marketerPercent==null?'النسبة الافتراضية':marketerPercent+'%'}`);
    UI.closeModal(); UI.toast('تم الحفظ ✅');
    return;
  }
  const name = document.getElementById('plName').value.trim(), price = parseFloat(document.getElementById('plPrice').value);
  const months = parseInt(document.getElementById('plMonths').value);
  if(!name || !(price>=0) || !(months>=1)){ UI.toast('أدخل الاسم والسعر والمدة'); return; }
  const pctRaw = document.getElementById('plPct').value;
  const kind = document.getElementById('plKind').value;
  if(!id && !kind){ UI.toast('اختار نوع الباقة: تعريفية أو طلبات'); return; }
  const data = { name, price, months, maxProducts: parseInt(document.getElementById('plMax').value)||0,
    marketerPercent: pctRaw===''?null:Math.max(0,Math.min(100,parseFloat(pctRaw)||0)), description: document.getElementById('plDesc').value.trim() };
  if(kind){ Object.assign(data,{model:MerchantPlans.MODEL,kind,termsVersion:1,orderCommissionPercent:kind==='ORDERING'?2:0,maxProducts:0}); }
  if(id){ await updateDoc(doc(db,'plans',id), data); }
  else { const nid='plan_'+uid(); await setDoc(doc(db,'plans',nid), { id:nid, ...data, active:true, sortOrder:(S.plans||[]).length, createdAt:nowMs() }); }
  await logAudit(id?'تعديل باقة':'إضافة باقة', name+(kind?' — نوع: '+(kind==='PROFILE'?'تعريفية':'طلبات'):''));
  UI.closeModal(); UI.toast('تم الحفظ ✅');
};
window.seedDefaultPlans = async ()=>{
  if(!isSuperAdmin() || (S.plans||[]).length) return;
  const defs = [
    {name:'الأساسية', price:99,  months:1,  maxProducts:30,  description:'للبداية: حتى 30 منتج\nظهور في المنصة'},
    {name:'المتوسطة', price:249, months:3,  maxProducts:100, description:'الأكثر اختيارًا: حتى 100 منتج\n3 أشهر بسعر أوفر'},
    {name:'المميزة',  price:899, months:12, maxProducts:0,   description:'منتجات غير محدودة\nسنة كاملة بأفضل سعر'}
  ];
  for(let i=0;i<defs.length;i++){ const id='plan_'+uid(); await setDoc(doc(db,'plans',id), { id, ...defs[i], marketerPercent:null, active:true, sortOrder:i, createdAt:nowMs() }); }
  await logAudit('إنشاء الباقات الافتراضية','3 باقات'); UI.toast('تم إنشاء 3 باقات — عدّل الأسعار حسب رغبتك ✅');
};
window.togglePlan = async (id)=>{ if(!isSuperAdmin()) return; const p=(S.plans||[]).find(x=>x._id===id); await updateDoc(doc(db,'plans',id), {active: p.active===false}); };
window.deletePlan = async (id)=>{
  if(!isSuperAdmin()) return;
  if(MerchantPlans.isNewPlan((S.plans||[]).find(p=>p._id===id))){ UI.toast('أوقف الباقة بدل حذف شروط الاشتراكات السابقة.'); return; }
  if(!await uiConfirm('حذف الباقة؟ الاشتراكات السابقة لا تتأثر.')) return;
  await deleteDoc(doc(db,'plans',id)); await logAudit('حذف باقة', id); UI.toast('تم الحذف');
};

/* ================= نظام المسوّقين ================= */
/* المسوّق = مستخدم بصلاحية MARKETER. بيسجّل محلات (بتبقى PENDING لحد موافقة الأدمن) أو المحل بيكتب كوده عند التسجيل.
   نسبة المسوّق = نسبة من "عمولة المنصة" على الطلبات المسلّمة (DELIVERED) لمحلاته، لمدة اختيارية. الصرف بيتسجّل يدويًا من الأدمن. */
function mkRate(u){ return (u && u.marketerPercent!=null) ? u.marketerPercent : (S.settings.marketerCommissionPercent!=null ? S.settings.marketerCommissionPercent : 20); }
/* ===== مستويات المسوّق (3 مستويات): عدد المحلات النشطة اللي جابها → نقاط نسبة إضافية على نسبة الباقة ===== */
function mkTiers(){ const t = S.settings.marketerTiers; return (Array.isArray(t)&&t.length===3) ? t : [{name:'برونزي',min:0,bonus:0},{name:'فضي',min:10,bonus:2},{name:'ذهبي',min:30,bonus:5}]; }
function mkTier(activeCount){
  const t = mkTiers(); let idx = 0;
  t.forEach((x,i)=>{ if(activeCount>=x.min) idx=i; });
  return { idx, cur:t[idx], next: t[idx+1]||null, need: t[idx+1] ? Math.max(0,t[idx+1].min-activeCount) : 0, count:activeCount };
}
function mkSubRate(plan){ return MerchantPlans.marketerPercentFor(plan,S.settings); }
function mkBaseRateLabel(){
  const src = mkSource();
  return (src!=='ORDERS' ? `اشتراكات ${mkSubRate(null)}% افتراضيًا` : '') +
    (src==='BOTH' ? ' · ' : '') + (src!=='SUBSCRIPTIONS' ? `طلبات ${mkRate(S.profile)}%` : '');
}
function mkTierProgress(tr){
  return tr.next ? Math.max(0, Math.min(100, (tr.count-tr.cur.min)/(tr.next.min-tr.cur.min)*100)) : 100;
}
function mkSource(){ return S.settings.marketerCommissionSource || 'SUBSCRIPTIONS'; }
/* مصدر نسبة المسوّق (من إعدادات الأدمن): SUBSCRIPTIONS = من اشتراكات محلاته | ORDERS = من عمولة الطلبات | BOTH = الاثنين */
function mkCalc(rate, merchants, subOrders, subs, marketerId){
  const months = S.settings.marketerCommissionMonths||0;
  const src = mkSource(), useOrd = src!=='SUBSCRIPTIONS', useSub = src!=='ORDERS';
  const rows = merchants.map(m=>{
    const since = m.marketerSince || m.registeredAt || 0;
    const until = months>0 ? since + months*30*86400000 : Infinity;
    const pct = (m.commissionPercent!=null) ? m.commissionPercent : S.settings.platformCommissionPercent;
    const os = subOrders.filter(x=>x.merchantId===m.id && x.status==='DELIVERED' && (x.createdAt||0)<=until);
    const gross = roundMoney(os.reduce((a,x)=>a+(x.subtotal||0),0));
    const platform = roundMoney(os.reduce((a,x)=>a+(x.commissionModel===MerchantPlans.MODEL?(Number(x.commissionAmount)||0):(x.subtotal||0)*pct/100),0));
    const earnOrders = useOrd ? roundMoney(platform*rate/100) : 0;
    const ss = (subs||[]).filter(x=>x.merchantId===m.id && x.status==='APPROVED' && (!marketerId || x.marketerId===marketerId));
    const subsTotal = roundMoney(ss.reduce((a,x)=>a+(x.price||0),0));
    const earnSubs = useSub ? roundMoney(ss.reduce((a,x)=>a+(x.marketerAmount||0)+(x.marketerBonus||0),0)) : 0;
    return { m, orders:os.length, gross, platform, earnOrders, subsCount:ss.length, subsTotal, earnSubs, earn: roundMoney(earnOrders+earnSubs), expired: useOrd && months>0 && Date.now()>until };
  });
  return { rows, gross:roundMoney(rows.reduce((a,r)=>a+r.gross,0)), earn:roundMoney(rows.reduce((a,r)=>a+r.earn,0)) };
}
function subscribeMarketer(){
  const uid_ = S.user.uid;
  S.unsubs.push(onSnapshot(doc(db,'users',uid_), d=>{
    if(d.exists()) S.profile = {...S.profile, ...d.data()};
    render();
  }));
  S.mkPub={status:'loading',rows:[]};
  S.unsubs.push(onSnapshot(doc(db,'marketerLeadSheets',uid_), d=>{
    const data=d.exists()?d.data():{};
    S.mkPub={status:'ready',rows:Array.isArray(data.rows)?data.rows:[],updatedAt:data.updatedAt||0};
    render();
  }, err=>{ console.error('marketer leads denied (rules v304 not published?)', err); S.mkPub={status:'error',rows:[]}; render(); }));
  S.notifications = [];
  S.unsubs.push(onSnapshot(query(collection(db,'notifications'), where('targetType','==','MARKETER'), where('targetId','==',uid_)), snap=>{
    S.notifications = snap.docs.map(d=>({...d.data(), _id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render();
  }, err=>console.error('marketer notifications denied (rules v14 not published?)', err)));
  S.mkMerchants = []; S.mkSubOrders = []; S.mkPayouts = []; S.mkSubs = []; S.mkWithdrawals = [];
  S.mkGrowthLoad={merchants:'loading',subscriptions:'loading'};
  S.unsubs.push(onSnapshot(collection(db,'plans'), snap=>{ S.plans = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((x,y)=>(x.sortOrder||0)-(y.sortOrder||0)||x.price-y.price); render(); }));
  S.unsubs.push(onSnapshot(query(collection(db,'withdrawals'), where('marketerId','==',uid_)), snap=>{ S.mkWithdrawals = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render(); }));
  S.unsubs.push(onSnapshot(query(collection(db,'subscriptions'), where('marketerId','==',uid_)), snap=>{ S.mkSubs = snap.docs.map(d=>({...d.data(),_id:d.id})); S.mkGrowthLoad.subscriptions='ready'; render(); }, err=>{S.mkGrowthLoad.subscriptions='error';console.error('marketer subs denied', err);render();}));
  const subUnsubs = {}; const subData = {};
  S.unsubs.push(()=>Object.values(subUnsubs).forEach(u=>{try{u()}catch(e){}}));
  S.unsubs.push(onSnapshot(query(collection(db,'merchants'), where('marketerId','==',uid_)), snap=>{
    S.mkMerchants = snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.registeredAt||0)-(a.registeredAt||0));
    S.mkGrowthLoad.merchants='ready';
    expirySweepMarketer(uid_, S.mkMerchants);
    const ids = new Set(S.mkMerchants.map(m=>m.id));
    // اشتراك لكل محل على حدة (استعلام تساوي) عشان قواعد الأمان تقدر تتحقق منه
    ids.forEach(id=>{
      if(subUnsubs[id]) return;
      subUnsubs[id] = onSnapshot(query(collection(db,'subOrders'), where('merchantId','==',id)), ss=>{
        subData[id] = ss.docs.map(d=>({...d.data(), _id:d.id}));
        S.mkSubOrders = Object.values(subData).flat(); render();
      }, err=>console.error('marketer subOrders denied', err));
    });
    Object.keys(subUnsubs).forEach(id=>{ if(!ids.has(id)){ try{subUnsubs[id]()}catch(e){} delete subUnsubs[id]; delete subData[id]; } });
    render();
  },err=>{S.mkGrowthLoad.merchants='error';console.error('marketer merchants denied',err);render();}));
  S.unsubs.push(onSnapshot(query(collection(db,'marketerPayouts'), where('marketerId','==',uid_)), snap=>{
    S.mkPayouts = snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>b.createdAt-a.createdAt); render();
  }));
}
function mkMyTotals(){
  const c = mkCalc(mkRate(S.profile), S.mkMerchants||[], S.mkSubOrders||[], S.mkSubs||[], S.user.uid);
  const paid = roundMoney((S.mkPayouts||[]).reduce((a,x)=>a+(x.amount||0),0));
  const pendingW = roundMoney((S.mkWithdrawals||[]).filter(x=>x.status==='PENDING').reduce((a,x)=>a+(x.amount||0),0));
  const balance = roundMoney(c.earn+Program.creditTotal(S.user.uid)-paid);
  return { ...c, earn:roundMoney(c.earn+Program.creditTotal(S.user.uid)), paid, balance, pendingW, available: roundMoney(Math.max(0, balance-pendingW)) };
}
// حسابات التجار/المسوقين اللي الأدمن بينشئها بيوزر نيم (إيميل داخلي) معفية من تأكيد البريد
const isSyntheticEmail = e => /@users\.alababak\.app$/i.test(e||'');
function isEmailOk(){ const u = auth.currentUser; return !u || u.emailVerified || isSyntheticEmail(u.email) || S.role!=='customer'; }
window.openVerifyEmail = ()=>{
  UI.openModal(`
    <div class="modal-head"><h3>أكّد بريدك الإلكتروني</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:13.5px;line-height:1.9;color:var(--ink-soft)">بعتنالك رابط تأكيد على <b>${esc((auth.currentUser||{}).email||'')}</b>. افتح الرابط وبعدها اضغط «تم التأكيد». (شوف الـ Spam لو ماوصلش.)</p>
    <button class="btn btn-primary" onclick="refreshVerified()">تم التأكيد</button>
    <button class="btn btn-ghost" style="margin-top:8px" onclick="resendVerification()">إعادة إرسال الرابط</button>`);
};
window.resendVerification = async ()=>{ try{ await sendEmailVerification(auth.currentUser); UI.toast('تم إرسال الرابط ✅'); }catch(e){ UI.toast('استنى شوية وحاول تاني'); } };
window.refreshVerified = async ()=>{
  try{ await reload(auth.currentUser); await auth.currentUser.getIdToken(true); }catch(e){}
  if(auth.currentUser && auth.currentUser.emailVerified){ UI.closeModal(); UI.toast('تم تأكيد بريدك ✅ ، كمّل طلبك'); render(); }
  else UI.toast('لسه ماتأكدش، افتح الرابط في بريدك الأول');
};
/* ===== أكواد الدعوة الشخصية (الدعوات والنقاط). التسجيل نفسه مفتوح للكل من ١٦ ديسمبر ٢٠٢٦ ===== */
const inviteOn = ()=>!!(S.settings&&S.settings.inviteOnly);
const inviteLimit = ()=>Math.max(1, parseInt(S.settings&&S.settings.inviteLimit)||10);
async function lookupInvite(raw){
  const code=String(raw||'').trim().toUpperCase();
  if(!/^[A-Z0-9]{6}$/.test(code)) return null;
  try{ const d=await getDoc(doc(db,'inviteCodes',code)); if(!d.exists()) return null;
    const v=d.data(); return {code, ownerId:v.ownerId, ownerName:v.ownerName||'', used:v.used||0, full:(v.used||0)>=inviteLimit()};
  }catch(e){ return null; }
}
// أي كود مقبول: كود دعوة صديق، أو كود مسوّق/إحالة (referralCodes)، أو كود من الإدارة (WL-). لازم يكون المستخدم داخل (القواعد بتقرا referralCodes للمسجلين بس).
async function lookupAnyInvite(raw){
  const code=String(raw||'').trim().toUpperCase();
  if(!code) return null;
  const f=await lookupInvite(code); if(f) return {...f,kind:'friend'};
  try{ const owner=await RefCodes.lookup({doc,getDoc},db,code); if(owner) return {code,ownerId:owner,full:false,kind:code.startsWith('WL-')?'wl':'ref'}; }catch(e){}
  return null;
}
// قراءة جديدة لإعداد أكواد الدعوة (مش من نسخة قديمة في الذاكرة). مش بتتحكم في التسجيل — التسجيل مفتوح للكل.
async function inviteOnFresh(){
  try{ const d=await getDoc(doc(db,'settings','app')); if(d.exists()){ S.settings=FeatureFlags.withPermanent({...S.settings,...d.data()}); } return !!(d.exists()&&d.data().inviteOnly); }
  catch(e){ console.error('invite setting read failed', e); return true; }
}
window.InviteGate = {on:inviteOn, fresh:inviteOnFresh, lookup:lookupInvite, lookupAny:lookupAnyInvite, redeem:redeemInvite};
window.applyInviteUi = ()=>{
  const g=document.getElementById('inviteGate'); if(g) g.classList.toggle('hidden', !inviteOn());
  const l=document.querySelector('#regReferral')?.closest('.field')?.querySelector('label');
  if(l) l.textContent = inviteOn() ? 'كود دعوة (اختياري، بيفعّل حسابك فورًا)' : 'كود دعوة صديق (اختياري)';
};
async function redeemInvite(uid, inv, name){
  // الدفعة دي بتسجل استخدام واحد للحساب ده وتزوّد عداد الكود، والقواعد بتمنع أي عدّ من غير الاتنين مع بعض.
  const b=writeBatch(db);
  b.set(doc(db,'inviteUses',uid),{code:inv.code, ownerId:inv.ownerId, ownerName:inv.ownerName, createdAt:nowMs()});
  b.update(doc(db,'inviteCodes',inv.code),{used:increment(1)});
  await b.commit();
  try{
    await updateDoc(doc(db,'users',uid),{referredBy:inv.ownerId, invitedByName:inv.ownerName||''});
    await setDoc(doc(db,'referrals',uid),{refereeId:uid, referrerId:inv.ownerId, status:'PENDING', createdAt:nowMs()});
  }catch(e){ console.error('invite referral link failed', e); }
}
// كود الدعوة الشخصي: 6 حروف من حسابه. بيتعمل أول مرة العميل يدخل لما أكواد الدعوة تكون مفتوحة.
async function ensureInviteCode(){
  if(!S.profile || S.role!=='customer' || !S.user) return;
  const code=S.user.uid.slice(-6).toUpperCase();
  if(S.inviteCode===code) return;
  try{
    const r=doc(db,'inviteCodes',code); const d=await getDoc(r);
    if(!d.exists()) await setDoc(r,{ownerId:S.user.uid, ownerName:S.profile.firstName||'', used:0, createdAt:nowMs()});
    S.inviteCode=code; S.inviteUsed=d.exists()?(d.data().used||0):0;
  }catch(e){ console.warn('invite code unavailable', e.code); }
}
const myCode = ()=> (inviteOn() && S.inviteCode) || S.profile?.referralCode || '';
function referralMessage(code){
  return 'سجّل في تطبيق على بابك بكود الدعوة «'+code+'» وهياخد كل واحد فينا نقاط ولاء هدية بعد أول طلب! 🎁\nhttps://3alababk.com/?ref='+encodeURIComponent(code);
}
// بعد التسجيل: شاشة "ادعو صاحبك" مرة واحدة، وتتخطى بسهولة.
window.skipInviteStep = ()=>{ try{ sessionStorage.removeItem('inviteStepPending'); }catch(e){} UI.closeModal(); };
window.shareInviteStep = ()=>{ window.shareReferral(); try{ sessionStorage.removeItem('inviteStepPending'); }catch(e){} UI.closeModal(); };
function maybeShowInviteStep(){
  let pending=false; try{ pending=sessionStorage.getItem('inviteStepPending')==='1'; }catch(e){}
  if(!pending || S.role!=='customer' || !S.profile || !S.profile.referralCode) return;
  if(inviteOn() && !S.inviteCode){ ensureInviteCode().then(()=>{ if(S.inviteCode) renderShell(); }); return; }
  try{ sessionStorage.removeItem('inviteStepPending'); }catch(e){}
  const pts=(S.settings&&S.settings.referralBonusPoints)||0;
  setTimeout(()=>UI.openModal(`<div class="modal-head"><h3>ادعو صاحبك 🎁</h3><button class="modal-close" onclick="skipInviteStep()"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="line-height:1.9;margin:6px 0 12px">${pts>0?`ابعت كودك لصاحبك، ولما يطلب أول طلب ليه هتاخد ${pts} نقطة ولاء.`:'ابعت كودك لصاحبك عشان يجرّب على بابك.'}</p>
    <div class="profile-referral-code" dir="ltr" style="text-align:center;font-size:22px;font-weight:800;letter-spacing:2px;color:var(--teal);margin-bottom:14px">${esc(myCode())}</div>
    <button class="btn btn-primary" onclick="shareInviteStep()"><i class="fa-brands fa-whatsapp"></i> ابعت لصاحبك على واتساب</button>
    <button class="btn btn-ghost" style="margin-top:8px" onclick="skipInviteStep()">تخطي</button>`),0);
}
// لينك الدعوة (?ref=CODE) بيملّا خانة كود الدعوة في التسجيل لوحده.
try{ const _rp=(new URLSearchParams(location.search).get('ref')||'').trim().toUpperCase().slice(0,32); const _re=document.getElementById('regReferral'); if(_rp&&_re&&!_re.value) _re.value=_rp; }catch(e){}
window.shareMerchantInvite = ()=>{
  const code=S.profile&&S.profile.referralCode; if(!code) return;
  const url=location.origin+'/?marketer='+encodeURIComponent(code);
  const text='انضم لعلى بابك كتاجر أو مقدم خدمة واستقبل طلبات جديدة. سجّل من هنا: '+url;
  window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');
};
window.shareReferral = ()=>{
  const code = myCode();
  if(!code) return UI.toast('كود الدعوة غير متاح، اطلب من الإدارة إصلاح بيانات الحساب');
  window.open(waLink('', referralMessage(code)),'_blank');
  UI.toast('تم فتح واتساب للمشاركة 📤');
};
window.copyText = async (t)=>{ try{ await navigator.clipboard.writeText(t); UI.toast('تم النسخ ✅'); }catch(e){ UI.toast(t); } };

/* ===== مسابقة المسوّقين الشهرية (مفتوحة بمفتاح من الإدارة، الجوائز بتتصرف يدويًا) ===== */
const contestOn = () => FeatureFlags.isOn(S.settings,'marketerContestEnabled');
function renderMarketerContestCard(){
  if(!contestOn()) return '';
  const month=MarketerContest.monthKey(Date.now()), pub=MarketerContest.visibleContest(S.settings,month);
  const mine=MarketerContest.ownCount(S.mkSubs||[], S.user.uid, month);
  return `<div class="card" style="margin-bottom:14px;border-color:var(--gold)"><b style="font-size:14px"><i class="fa-solid fa-trophy" style="color:var(--gold)"></i> مسابقة الشهر</b>
    ${pub&&pub.prize?`<p style="font-size:13px;margin:8px 0 0">الجائزة: <b>${esc(pub.prize)}</b></p>`:''}
    <p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 0;line-height:1.8">بتحسب لك كل محل يدفع أول اشتراك ليه والإدارة تعتمده خلال الشهر. عندك الشهر ده (تقريبي، الترتيب المعتمد هو اللي بتنشره الإدارة): <b>${mine}</b></p>
    ${pub&&pub.standings.length?`<div style="margin-top:10px;font-size:12.5px">${pub.standings.map(r=>`<div class="row-between"><span>${r.rank}. ${esc(r.name)}</span><b>${r.count}</b></div>`).join('')}<div style="font-size:11px;color:var(--ink-soft);margin-top:6px">آخر تحديث للترتيب: ${fmtDate(pub.publishedAt)}</div></div>`:'<p style="font-size:12px;color:var(--ink-soft);margin:8px 0 0">الإدارة لسه ما نشرتش الترتيب.</p>'}</div>`;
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
window.publishContest = async ()=>{
  if(!isSuperAdmin()||!contestOn()) return;
  const month=MarketerContest.monthKey(Date.now());
  const payload=MarketerContest.publishPayload({subs:S.allSubs||[],users:S.allUsers||[],month,prize:(document.getElementById('ctPrize')||{}).value});
  try{ await setDoc(doc(db,'settings','app'),{marketerContest:payload},{merge:true}); await logAudit('نشر ترتيب مسابقة المسوّقين', `${month} — ${payload.standings.length} مسوّق`); UI.toast('تم النشر'); }
  catch(e){ UI.toast('تعذر النشر: '+(e.code||e.message)); }
};
/* ===== ملخص الشهر ومحلات محتاجة متابعة للمسوّق (مفتوحة بمفتاح من الإدارة) ===== */
const MK_ATTN = {EXPIRED:['انتهى اشتراكه','var(--danger)'], EXPIRING:['اشتراكه هيخلص','var(--gold)'], NO_SUB:['ماعندوش اشتراك','var(--danger)'], PENDING:['قيد المراجعة','var(--ink-soft)']};
function renderMarketerInsights(){
  if(!FeatureFlags.isOn(S.settings,'marketerInsightsEnabled')) return '';
  const ms=S.mkMerchants||[], sm=MarketerInsights.monthSummary(ms,S.mkSubOrders||[]), att=MarketerInsights.needsAttention(ms);
  const chg=(c,p)=>{ const v=MarketerInsights.change(c,p); return v===null?'':`<span style="font-size:11px;color:${v>=0?'var(--success)':'var(--danger)'}">${v>=0?'▲':'▼'} ${Math.abs(v)}% عن الشهر اللي فات</span>`; };
  const msg=a=>a.kind==='PENDING'?'':`أهلاً ${a.m.managerName||''}، بخصوص اشتراك "${a.m.businessName}" في تطبيق على بابك، تحب نجدده؟`;
  return `<div class="card" style="margin-bottom:14px"><b style="font-size:14px">ملخص الشهر ده</b>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;font-size:12.5px">
      <div style="flex:1;min-width:120px"><div style="font-size:18px;font-weight:700">${sm.cur.orders}</div>طلبات مسلّمة<br>${chg(sm.cur.orders,sm.prev.orders)}</div>
      <div style="flex:1;min-width:120px"><div style="font-size:18px;font-weight:700">${fmtMoney(sm.cur.gross)}</div>مبيعات محلاتي<br>${chg(sm.cur.gross,sm.prev.gross)}</div>
      <div style="flex:1;min-width:120px"><div style="font-size:18px;font-weight:700">${sm.cur.newStores}</div>محلات سجّلتها<br><span style="font-size:11px;color:var(--ink-soft)">الشهر اللي فات: ${sm.prev.newStores}</span></div>
    </div></div>
    ${att.length?`<div class="card" style="margin-bottom:14px"><b style="font-size:14px">محلات محتاجة متابعة (${att.length})</b><div class="list-gap" style="margin-top:10px">${att.slice(0,8).map(a=>{const t=MK_ATTN[a.kind];return `<div class="row-between" style="font-size:12.5px"><span><b>${esc(a.m.businessName)}</b><br><span style="color:${t[1]}">${t[0]}${a.kind==='EXPIRED'?' من '+a.days+' يوم':a.kind==='EXPIRING'?' بعد '+a.days+' يوم':a.kind==='PENDING'&&a.days?' من '+a.days+' يوم':''}</span></span>${a.kind!=='PENDING'&&a.m.phone?`<a class="btn btn-ghost btn-sm" style="width:auto" target="_blank" rel="noopener" href="${waLink(a.m.whatsappNumber||a.m.phone,msg(a))}"><i class="fa-brands fa-whatsapp"></i> كلّمه</a>`:''}</div>`;}).join('')}</div></div>`:''}`;
}
function renderMarketerDashboard(){
  if(Program.enabled()&&!Program.creditsReady())return '<div class="card">انتظر تحميل سجل الحوافز قبل عرض الرصيد.</div>';
  const t = mkMyTotals(); const ms = S.mkMerchants||[];
  return `
    ${MkPubMod.leadsSummaryHTML({rows:(S.mkPub&&S.mkPub.rows)||[],status:(S.mkPub&&S.mkPub.status)||'loading'})}
    ${(()=>{const bs=MarketerOffer.bonusState(S.mkSubs||[],S.user.uid,S.settings);return bs.cfg.on||bs.count>0?MarketerOffer.bonusCardHTML(bs,esc):'';})()}
    ${AdSlots.adSlotHTML(S.settings,'mkDash',esc)}
    ${Program.incentive()}
    ${Program.lockedCard()}
    ${MarketerToolsMod?renderMarketerGrowth(S,esc):''}
    ${renderMarketerInsights()}
    ${renderMarketerContestCard()}
    <div class="hint-box" style="margin-bottom:14px">${mkSource()!=='ORDERS'?'نسبتك بتتحسب من اشتراكات محلاتك اللي الإدارة اعتمدتها، حسب شروط كل باقة. ':''}${mkSource()!=='SUBSCRIPTIONS'?`${mkRate(S.profile)}% من عمولة المنصة على الطلبات المسلّمة حسب إعدادات الإدارة.`:''}</div>
    ${(()=>{ const tr = mkTier(ms.filter(m=>m.status==='ACTIVE').length); const tiers = mkTiers(); return `<div class="card" style="margin-bottom:14px">
      <div class="row-between"><b style="font-size:14px">مستواك: ${esc(tr.cur.name)}</b><span class="badge-chip">${tr.cur.bonus>0?'+'+tr.cur.bonus+'% على كل باقة':mkBaseRateLabel()}</span></div>
      <div role="progressbar" aria-label="التقدم للمستوى التالي" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${mkTierProgress(tr)}" style="height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin:10px 0 6px"><div style="width:${mkTierProgress(tr)}%;height:100%;background:var(--teal)"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink-soft)">${tiers.map(x=>`<span>${esc(x.name)} (${x.min})</span>`).join('')}</div>
      <div style="font-size:12px;color:var(--ink-soft)">${tr.next?`باقي ${tr.need} محل نشط للوصول لمستوى «${esc(tr.next.name)}» (+${tr.next.bonus}%)`:'وصلت لأعلى مستوى 🎉'}</div></div>`; })()}
    <div class="stat-grid">
      <div class="stat-card"><i class="stat-ic fa-solid fa-shop"></i><div class="num">${ms.length}</div><div class="lbl">محلاتي (${ms.filter(m=>m.status==='ACTIVE').length} نشط)</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-chart-line"></i><div class="num">${fmtMoney(t.gross)}</div><div class="lbl">مبيعات محلاتي المسلّمة</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-coins"></i><div class="num">${fmtMoney(t.earn)}</div><div class="lbl">إجمالي نسبتي</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-wallet"></i><div class="num" style="color:var(--success)">${fmtMoney(t.available)}</div><div class="lbl">الرصيد المتاح للسحب${t.pendingW>0?` (+${fmtMoney(t.pendingW)} قيد السحب)`:''}</div></div>
    </div>
    <button class="btn btn-primary" style="margin-top:16px" onclick="go('mk_tools')"><i class="fa-solid fa-bullhorn"></i> افتح أدواتك التسويقية</button>
    <button class="btn btn-ghost" style="margin-top:10px" onclick="openWithdrawRequest()"><i class="fa-solid fa-hand-holding-dollar"></i> طلب سحب الرصيد</button>
    <button class="btn btn-ghost" style="margin-top:10px" onclick="openMarketerMerchantForm()"><i class="fa-solid fa-plus"></i> تسجيل محل جديد</button>
    <button class="btn btn-ghost" style="margin-top:10px" onclick="openTelegramLink('marketer')"><i class="fa-brands fa-telegram"></i> إشعارات الطلبات على تليجرام</button>
    <div class="hint-box" style="margin-top:14px"><i class="fa-solid fa-circle-info"></i> المحل اللي تسجّله بيبقى «قيد المراجعة» لحد ما الإدارة توافق عليه وتربط حساب صاحبه. النسبة بتتحسب بعد ما الإدارة تعتمد الاشتراك (أو الطلب يوصل للعميل حسب إعدادات الإدارة).</div>`;
}
window.setMkFilter = k => { S.mkFilter=k; renderMain(); };
// تاب «الليدز»: شغل المسوق اليومي — اللي بعده، اتبع/تخطي، وكل الليدز.
function renderMarketerLeads(){
  if(window.MkPub) window.MkPub.ensureTimer();
  const code=S.profile.referralCode||'';
  return MkPubMod.publisherHTML({rows:(S.mkPub&&S.mkPub.rows)||[],code,status:(S.mkPub&&S.mkPub.status)||'loading',now:Date.now(),waApp:window.MkPub?MkPub.waApp():'normal'});
}
function renderMarketerMerchants(){
  const all = S.mkMerchants||[]; const t = mkMyTotals();
  const insightsOn = FeatureFlags.isOn(S.settings,'marketerInsightsEnabled');
  const ms = insightsOn ? MarketerInsights.filterByStatus(all,S.mkFilter) : all;
  const byId = {}; t.rows.forEach(r=>byId[r.m.id]=r);
  return `
    <button class="btn btn-primary" style="margin-bottom:14px" onclick="openMarketerMerchantForm()"><i class="fa-solid fa-plus"></i> تسجيل محل جديد</button>
    ${insightsOn&&all.length?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${[['ALL','الكل'],['ACTIVE','نشط'],['PENDING','قيد المراجعة'],['SUSPENDED','موقوف']].map(([k,l])=>`<button class="btn btn-sm ${(S.mkFilter||'ALL')===k?'btn-primary':'btn-ghost'}" style="width:auto" onclick="setMkFilter('${k}')">${l} (${MarketerInsights.filterByStatus(all,k).length})</button>`).join('')}</div>`:''}
    ${ms.length? `<div class="list-gap">${ms.map(m=>{
      const st = MERCHANT_STATUS[m.status]||{}; const r = byId[m.id]||{orders:0,gross:0,earn:0};
      return `<div class="card"><div class="row-between"><b style="font-size:14px">${esc(m.businessName)}</b><span class="status-pill ${st.cls}"><i class="fa-solid ${m.status==='ACTIVE'?'fa-circle-check':m.status==='PENDING'?'fa-clock':'fa-ban'}"></i> ${st.label}</span></div>
        <p style="font-size:12px;color:var(--ink-soft);margin:6px 0">${esc(m.managerName||'')} · ${esc(typeLabel(m))}</p>
        <div style="display:flex;gap:14px;font-size:12px;flex-wrap:wrap"><span>طلبات مسلّمة: <b>${r.orders}</b></span><span>مبيعات: <b>${fmtMoney(r.gross)}</b></span><span>اشتراكات: <b>${r.subsCount}</b> (${fmtMoney(r.subsTotal)})</span><span>نسبتي: <b style="color:var(--success)">${fmtMoney(r.earn)}</b></span></div>
        ${r.m.subEndsAt?`<div style="font-size:11.5px;color:var(--ink-soft);margin-top:6px">${esc(r.m.subPlanName||'')} — ${r.m.subEndsAt>Date.now()?'ساري حتى':'انتهى في'} ${new Date(r.m.subEndsAt).toLocaleDateString('ar-EG')}</div>`:'<div style="font-size:11.5px;color:var(--danger);margin-top:6px">لا يوجد اشتراك</div>'}
        ${r.expired?'<div style="font-size:11px;color:var(--danger);margin-top:6px">انتهت مدة احتساب النسبة لهذا المحل</div>':''}
      </div>`; }).join('')}</div>` : emptyState('fa-shop','لسه ما سجّلتش محلات','اضغط «تسجيل محل جديد» أو اطلب من التاجر يكتب كودك عند التسجيل')}`;
}
function renderMarketerEarnings(){
  if(Program.enabled()&&!Program.creditsReady())return '<div class="card">انتظر تحميل سجل الحوافز قبل عرض الرصيد.</div>';
  const t = mkMyTotals(); const pays = S.mkPayouts||[];
  return `
    <div class="card" style="margin-bottom:14px">
      <div class="summary-row" style="display:flex;justify-content:space-between;margin-bottom:6px"><span>إجمالي نسبتك</span><b>${fmtMoney(t.earn)}</b></div>
      <div class="summary-row" style="display:flex;justify-content:space-between;margin-bottom:6px"><span>اللي اتصرف لك</span><b>-${fmtMoney(t.paid)}</b></div>
      <div class="summary-row" style="display:flex;justify-content:space-between;margin-bottom:6px"><span>طلبات سحب قيد المراجعة</span><b>-${fmtMoney(t.pendingW)}</b></div>
      <div class="summary-row" style="display:flex;justify-content:space-between;border-top:1px dashed var(--line);padding-top:8px;font-size:15px"><b>الرصيد المتاح للسحب</b><b style="color:var(--success)">${fmtMoney(t.available)}</b></div>
      <button class="btn btn-primary" style="margin-top:12px" onclick="openWithdrawRequest()"><i class="fa-solid fa-hand-holding-dollar"></i> طلب سحب</button>
    </div>
    ${renderMyRates()}
    ${renderMyWithdrawals()}
    <div class="section-head"><h3>تفاصيل كل محل</h3></div>
    ${t.rows.length? `<div class="list-gap">${t.rows.map(r=>`<div class="card"><b style="font-size:13.5px">${esc(r.m.businessName)}</b>
      <div style="font-size:12px;color:var(--ink-soft);margin-top:6px;line-height:1.9">${mkSource()!=='SUBSCRIPTIONS'?`مبيعات مسلّمة: ${fmtMoney(r.gross)} · عمولة المنصة: ${fmtMoney(r.platform)} · نسبتك (${mkRate(S.profile)}%): ${fmtMoney(r.earnOrders)}<br>`:''}${mkSource()!=='ORDERS'?`اشتراكات معتمدة: ${r.subsCount} بقيمة ${fmtMoney(r.subsTotal)} · نسبتك منها: ${fmtMoney(r.earnSubs)}<br>`:''}الإجمالي: <b style="color:var(--success)">${fmtMoney(r.earn)}</b></div></div>`).join('')}</div>` : emptyState('fa-sack-dollar','لا توجد أرباح بعد','')}
    <div class="section-head" style="margin-top:18px"><h3>سجل الصرف</h3></div>
    ${pays.length? `<div class="list-gap">${pays.map(x=>`<div class="card row-between"><div><b>${fmtMoney(x.amount)}</b><div style="font-size:11.5px;color:var(--ink-soft)">${new Date(x.createdAt).toLocaleDateString('ar-EG')} ${x.note?'· '+esc(x.note):''}</div></div><i class="fa-solid fa-circle-check" style="color:var(--success)"></i></div>`).join('')}</div>` : emptyState('fa-receipt','لا توجد مدفوعات بعد','')}`;
}
window.openMarketerMerchantForm = ()=>{
  UI.openModal(`
    <div class="modal-head"><h3>تسجيل محل جديد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>اسم المتجر</label><input id="mkBusiness"></div>
    <div class="field"><label>اسم صاحب المحل</label><input id="mkManager"></div>
    <div class="field"><label>رقم الهاتف</label><input id="mkPhone" type="tel" placeholder="01xxxxxxxxx"></div>
    <div class="field"><label>رقم واتساب المتجر</label><input id="mkWhats" type="tel"></div>
    <div class="field"><label>إيميل صاحب المحل (للإدارة لربط حسابه)</label><input id="mkEmail" type="email"></div>
    ${typePicker('mkActivity','',esc)}
    ${locationPicker('mkLoc',{hood:true})}<div class="field"><label>العنوان التفصيلي</label><input id="mkAddress"></div>
    ${MerchantPlans.mapField('mkMap',{},esc)}
    <div class="field"><label>نبذة (اختياري)</label><textarea id="mkDesc"></textarea></div>
    ${StorePhoto.isOn(S.settings)?StorePhoto.fieldHTML('mkPhoto','صورة المتجر (أو صورة شخصية لو مقدم خدمة)','',esc,true):''}
    <button class="btn btn-primary" onclick="saveMarketerMerchant()">إرسال للمراجعة</button>`);
};
window.saveMarketerMerchant = async ()=>{
  let activityType;try{activityType=StoreTypes.read('mkActivity');}catch(e){UI.toast(e.message);return;}
  let mapPatch;try{mapPatch=MerchantPlans.mapLocationPatch(document.getElementById('mkMap').value);}catch{UI.toast('أدخل رابط Google Maps صحيح');return;}
  let locationAddress;try{locationAddress=EgyptLocations.address('mkLoc',document.getElementById('mkAddress').value);}catch(e){UI.toast(e.message);return;}
  const businessName = document.getElementById('mkBusiness').value.trim();
  const phone = document.getElementById('mkPhone').value.trim();
  if(!businessName || !phone){ UI.toast('أدخل اسم المتجر ورقم الهاتف على الأقل'); return; }
  const photo=StorePhoto.isOn(S.settings)?StorePhoto.value('mkPhoto',''):'';
  if(StorePhoto.isOn(S.settings)&&!StorePhoto.validNew(photo)){ UI.toast('الصورة مطلوبة: اختار صورة المتجر أو الصورة الشخصية'); return; }
  const id = 'merch_' + uid();
  await setDoc(doc(db,'merchants',id), {
    id, businessName, managerName: document.getElementById('mkManager').value.trim(), phone,
    whatsappNumber: document.getElementById('mkWhats').value.trim() || phone,
    email: document.getElementById('mkEmail').value.trim(), activityType,
    categoryIds:'', address: locationAddress, ...mapPatch, description: document.getElementById('mkDesc').value.trim(),
    logoUrl:photo, coverUrl:'', ...(S.settings.merchantPlansV2?{subscriptionModel:MerchantPlans.MODEL,subPlanType:null}:{}), status:'PENDING', rating:4.8, totalOrdersCount:0, ownerId:null, registeredAt: nowMs(),
    marketerId: S.user.uid, marketerName: ((S.profile.firstName||'')+' '+(S.profile.lastName||'')).trim(), marketerSince: nowMs()
  });
  try{ await pushNotification('ADMIN','ALL','محل جديد من مسوّق 📣', `المسوّق ${(S.profile.firstName||'')} سجّل محل "${businessName}" وينتظر مراجعتك.`, id); }catch(e){}
  UI.closeModal(); UI.toast('تم إرسال المحل للمراجعة ✅');
};

/* ---- إدارة (أدمن) ---- */
window.resetMemberToCustomer = async id=>{
  if(!isSuperAdmin()) return;
  const u=(S.allUsers||[]).find(x=>x._id===id); if(!u||(u.role!=='MERCHANT'&&u.role!=='DELIVERY')) return;
  if(!await uiConfirm('تغيير صفة العضو لعميل؟ سجل المتجر/المندوب هيفضل زى ما هو بس مش مربوط بالحساب ده، وتقدر تعين له صفة جديدة بعدها.')) return;
  await updateDoc(doc(db,'users',id), { role:'CUSTOMER', merchantId:null, deliveryAgentId:null });
  await logAudit('تغيير صفة عضو لعميل', id); UI.toast('تم تغيير الصفة لعميل ✅');
};
window.makeMarketer = async id=>{
  if(Program.enabled()) return Program.openAppointment(id);
  // Preserve the existing admin appointment flow while the new program is off.
  if(!isSuperAdmin()) return;
  const member=await getDoc(doc(db,'users',id));
  if(!member.exists()){UI.toast('العضو غير موجود');return;}
  const patch=MarketerRole.appointmentPatch(member.data(),nowMs(),S.user.uid);
  if(!patch){UI.toast('العضو مسوّق بالفعل');return;}
  const dual=MarketerRole.primaryRole(member.data())!=='CUSTOMER';
  if(!await uiConfirm(dual?'تعيين العضو مسوّق مع الاحتفاظ بصفته؟ هيفضل تاجر/مندوب زي ما هو، ولوحة المسوّق هتفتح من «حسابك التاني».':'تعيين هذا العضو كمسوّق؟ هيشوف لوحة المسوّق بدل لوحة العميل.')) return;
  const newCode=member.data().referralCode?'':await newReferralCode(id);
  await updateDoc(doc(db,'users',id),{...patch,...userDefaults(id,member.data(),newCode)});
  if(newCode) RefCodes.mirror({doc,getDoc,setDoc},db,id,newCode).catch(e=>console.warn('referral code mirror',e&&e.code));
  await logAudit(dual?'تعيين مسوّق مع الاحتفاظ بالصفة':'تعيين مسوّق',id);UI.toast(dual?'تم تعيينه مسوّق مع الاحتفاظ بصفته ✅':'تم تعيين العضو كمسوّق ✅');
};
window.removeMarketer = async (id)=>{
  if(!isSuperAdmin()) return;
  const u=(S.allUsers||[]).find(x=>x._id===id);
  if(!u||!MarketerRole.isMarketerAccount(u)) return;
  const dual=MarketerRole.hasDualRole(u);
  if(!await uiConfirm(dual?'إلغاء صفة المسوّق؟ هيفضل '+(MarketerRole.primaryRole(u)==='DELIVERY'?'مندوب':'تاجر')+' زي ما هو، ومحلاته القديمة هتفضل منسوبة له.':'إلغاء صفة المسوّق؟ محلاته القديمة هتفضل منسوبة له.')) return;
  await updateDoc(doc(db,'users',id), MarketerRole.removalPatch(u));
  await logAudit('إلغاء مسوّق', id); UI.toast('تم إلغاء صفة المسوّق');
};
window.openMarketerRate = (id)=>{
  const u = S.allUsers.find(x=>x._id===id); if(!u) return;
  UI.openModal(`
    <div class="modal-head"><h3>نسبة المسوّق</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.7">نسبة من عمولة المنصة. اتركها فاضية لاستخدام النسبة الافتراضية (${S.settings.marketerCommissionPercent!=null?S.settings.marketerCommissionPercent:20}%). التغيير بيسري على كل الحسابات المستقبلية والحالية (المصروف سابقًا لا يتأثر).</p>
    <div class="field"><label>النسبة (%)</label><input id="mkRateInput" type="number" step="0.1" min="0" max="100" value="${u.marketerPercent!=null?u.marketerPercent:''}"></div>
    <button class="btn btn-primary" onclick="saveMarketerRate('${id}')">حفظ</button>`);
};
window.saveMarketerRate = async (id)=>{
  if(!isSuperAdmin()) return;
  const raw = document.getElementById('mkRateInput').value;
  const v = raw==='' ? null : Math.max(0, Math.min(100, parseFloat(raw)||0));
  await updateDoc(doc(db,'users',id), { marketerPercent: v });
  await logAudit('تعديل نسبة مسوّق', `${id} → ${v==null?'افتراضي':v+'%'}`);
  UI.closeModal(); UI.toast('تم حفظ النسبة ✅');
};
window.openAssignMarketer = (mid)=>{
  const m = S.allMerchants.find(x=>x.id===mid); if(!m) return;
  const mks = S.allUsers.filter(u=>MarketerRole.isMarketerAccount(u));
  UI.openModal(`
    <div class="modal-head"><h3>مسوّق المتجر</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>اختر المسوّق</label><select id="mkAssign"><option value="">— بدون مسوّق —</option>${mks.map(u=>`<option value="${u._id}" ${m.marketerId===u._id?'selected':''}>${esc((u.firstName||'')+' '+(u.lastName||''))}</option>`).join('')}</select></div>
    <button class="btn btn-primary" onclick="saveAssignMarketer('${mid}')">حفظ</button>`);
};
window.saveAssignMarketer = async (mid)=>{
  if(!isSuperAdmin()){ UI.toast('هذا الإجراء لإدارة الموقع فقط'); return; }
  const v = document.getElementById('mkAssign').value;
  const u = S.allUsers.find(x=>x._id===v);
  await updateDoc(doc(db,'merchants',mid), v ? { marketerId:v, marketerName:((u.firstName||'')+' '+(u.lastName||'')).trim(), marketerSince: nowMs() } : { marketerId:null, marketerName:null, marketerSince:null });
  await logAudit('تغيير مسوّق متجر', `${mid} → ${v||'بدون'}`);
  UI.closeModal(); UI.toast('تم التحديث ✅');
};

/* شيت إدارة المتجر / العضو: زرار واحد على الكارت بيفتح كل الإجراءات مجمّعة */
window.openMerchantAdmin = (mid)=>{
  const m=(S.allMerchants||[]).find(x=>x.id===mid);
  if(!m){ UI.toast('المتجر مش موجود'); return; }
  const html=adminScreen('merchantAdminSheet', m);
  if(!html){ UI.toast('جاري التحميل… جرّب تاني'); return; }
  UI.openModal(html);
};
window.openMemberAdmin = (uid)=>{
  const u=(S.allUsers||[]).find(x=>(x._id||x.id)===uid);
  if(!u){ UI.toast('العضو مش موجود'); return; }
  const html=adminScreen('memberAdminSheet', u);
  if(!html){ UI.toast('جاري التحميل… جرّب تاني'); return; }
  UI.openModal(html);
};

/* ===== نسب المسوّق (شفافة له) + طلبات السحب ===== */
function renderMyRates(){
  const tr = mkTier((S.mkMerchants||[]).filter(m=>m.status==='ACTIVE').length);
  const plans = (S.plans||[]).filter(p=>p.active!==false && (!S.settings.merchantPlansV2 || MerchantPlans.isNewPlan(p)));
  const src = mkSource();
  return `<div class="section-head"><h3>نسبتك</h3></div><div class="card" style="margin-bottom:14px">
    <div style="font-size:12px;color:var(--ink-soft);margin-bottom:8px">مستواك: <b style="color:var(--ink)">${esc(tr.cur.name)}</b>${tr.cur.bonus>0?` (+${tr.cur.bonus}% على كل باقة)`:''}</div>
    ${src!=='ORDERS'?(plans.length?plans.map(p=>{ const base = mkSubRate(p); const pct=Math.min(100,base+tr.cur.bonus);
      return `<div class="row-between" style="padding:5px 0;font-size:13px"><span>${esc(p.name)} <span style="color:var(--ink-soft);font-size:11.5px">(${fmtMoney(p.price)})${p.marketerPercent==null?' · نسبة افتراضية':' · نسبة مخصصة'}</span></span><span><b style="color:var(--success)">${pct}%</b> = ${fmtMoney(roundMoney(p.price*pct/100))}</span></div>`; }).join(''):'<div style="font-size:12px;color:var(--ink-soft)">لا توجد باقات حاليًا</div>'):''}
    ${src!=='SUBSCRIPTIONS'?`<div class="row-between" style="padding:5px 0;font-size:13px;border-top:${src==='BOTH'?'1px dashed var(--line)':'0'}"><span>عمولة الطلبات المسلّمة</span><b style="color:var(--success)">${mkRate(S.profile)}% من عمولة المنصة</b></div>`:''}
  </div>`;
}
function wdStatus(x){ return x.status==='PAID'?['تم الصرف','status-active']:x.status==='REJECTED'?['مرفوض','status-suspended']:['قيد المراجعة','status-pending']; }
function renderMyWithdrawals(){
  const ws = S.mkWithdrawals||[]; if(!ws.length) return '';
  return `<div class="section-head" style="margin-top:6px"><h3>طلبات السحب</h3></div><div class="list-gap" style="margin-bottom:14px">${ws.map(x=>{ const [l,c]=wdStatus(x);
    return `<div class="card"><div class="row-between"><b>${fmtMoney(x.amount)}</b><span class="status-pill ${c}">${l}</span></div>
      <div style="font-size:11.5px;color:var(--ink-soft);margin-top:4px">${new Date(x.createdAt).toLocaleDateString('ar-EG')} · ${esc(x.method||'')} ${esc(x.account||'')}${x.status==='REJECTED'&&x.reason?`<br><span style="color:var(--danger)">السبب: ${esc(x.reason)}</span>`:''}</div></div>`; }).join('')}</div>`;
}
window.openWithdrawRequest = ()=>{
  if(!Program.creditsReady()){UI.toast('انتظر تحميل سجل الحوافز');return;}
  const t = mkMyTotals(); const min = S.settings.marketerMinWithdraw!=null?S.settings.marketerMinWithdraw:100;
  const last = (S.mkWithdrawals||[])[0];
  if(t.available < min){ UI.toast(`الحد الأدنى للسحب ${fmtMoney(min)} — رصيدك المتاح ${fmtMoney(t.available)}`); return; }
  UI.openModal(`
    <div class="modal-head"><h3>طلب سحب الرصيد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="card" style="margin-bottom:12px"><div class="row-between"><span>المتاح للسحب</span><b style="color:var(--success)">${fmtMoney(t.available)}</b></div><div style="font-size:11.5px;color:var(--ink-soft);margin-top:4px">الحد الأدنى ${fmtMoney(min)}</div></div>
    <div class="field"><label>المبلغ (جنيه)</label><input id="wdAmt" type="number" step="0.01" min="${min}" max="${t.available}" value="${t.available}"></div>
    <div class="field"><label>طريقة الاستلام</label><select id="wdMethod">${['فودافون كاش','انستاباي','تحويل بنكي','أخرى'].map(x=>`<option ${last&&last.method===x?'selected':''}>${x}</option>`).join('')}</select></div>
    <div class="field"><label>رقم المحفظة / الحساب</label><input id="wdAcc" inputmode="tel" autocomplete="off" dir="ltr" style="text-align:right" value="${esc(last?last.account||'':'')}" placeholder="01xxxxxxxxx"></div>
    <button class="btn btn-primary" id="wdBtn" onclick="submitWithdrawRequest()">إرسال الطلب</button>`);
};
window.submitWithdrawRequest = async ()=>{
  if(!Program.creditsReady()){UI.toast('انتظر تحميل سجل الحوافز');return;}
  const t = mkMyTotals(); const min = S.settings.marketerMinWithdraw!=null?S.settings.marketerMinWithdraw:100;
  const amount = roundMoney(parseFloat(document.getElementById('wdAmt').value)||0);
  const account = document.getElementById('wdAcc').value.trim();
  if(amount<min){ UI.toast('الحد الأدنى للسحب '+fmtMoney(min)); return; }
  if(amount>t.available+0.001){ UI.toast('المبلغ أكبر من رصيدك المتاح'); return; }
  if(!account){ UI.toast('اكتب رقم المحفظة أو الحساب'); return; }
  const btn = document.getElementById('wdBtn'); btn.disabled = true;
  const id = 'wd_'+uid();
  await setDoc(doc(db,'withdrawals',id), { id, marketerId:S.user.uid, marketerName:((S.profile.firstName||'')+' '+(S.profile.lastName||'')).trim(), amount, method:document.getElementById('wdMethod').value, account, status:'PENDING', createdAt:nowMs() });
  try{ await pushNotification('ADMIN','ALL','طلب سحب من مسوّق 💸', `${S.profile.firstName||''} — ${fmtMoney(amount)}`, id); }catch(e){}
  UI.closeModal(); UI.toast('تم إرسال طلب السحب ✅');
};
/* ---- الأدمن: معالجة طلبات السحب ---- */
function mkBalanceOf(u){
  const ms = S.allMerchants.filter(m=>m.marketerId===u._id);
  const c = mkCalc(mkRate(u), ms, S.allSubOrders||[], S.allSubs||[], u._id);
  const paid = roundMoney((S.allMkPayouts||[]).filter(x=>x.marketerId===u._id).reduce((a,x)=>a+(x.amount||0),0));
  return { earn:c.earn+Program.creditTotal(u._id), paid, balance: roundMoney(c.earn+Program.creditTotal(u._id)-paid) };
}
window.payWithdrawal = async (id)=>{
  if(!Program.creditsReady()){UI.toast('انتظر تحميل سجل الحوافز');return;}
  if(!isSuperAdmin()){ UI.toast('لإدارة الموقع فقط'); return; }
  const w = (S.allWithdrawals||[]).find(x=>x._id===id); if(!w || w.status!=='PENDING') return;
  const u = S.allUsers.find(x=>x._id===w.marketerId);
  const bal = u ? mkBalanceOf(u).balance : 0;
  if(w.amount > bal+0.01 && !await uiConfirm(`تنبيه: رصيد المسوّق المحسوب ${fmtMoney(bal)} أقل من المبلغ المطلوب (${fmtMoney(w.amount)}). تأكيد الصرف؟`)) return;
  if(!await uiConfirm(`تأكيد أنك حوّلت ${fmtMoney(w.amount)} إلى ${w.method} ${w.account}؟`)) return;
  // لو السيرفر متظبط، هو اللي بيسجّل الصرف (وبيمنع التكرار بنفس المعرّف الثابت).
  const srv = await adminServerCall('/admin/withdrawals/'+encodeURIComponent(id)+'/pay',{});
  if(srv.ok===false){ UI.toast('⚠️ '+(srv.message||'السيرفر رفض الصرف')); return; }
  if(srv.ok){ UI.toast('تم تسجيل الصرف ✅'); return; }
  // الدوال السحابية مش منشورة، فالصرف بيتم من المتصفح (القواعد بتسمح للسوبر أدمن بس).
  // معاملة واحدة: بتقرأ الطلب من السيرفر وتتأكد إنه لسه PENDING، ورقم الصرف ثابت من رقم الطلب، فمستحيل يتسجل صرفين لنفس الطلب (حتى لو أدمنين ضغطوا مع بعض).
  const payId = 'mkpay_'+id;
  try{
    const done = await runTransaction(db, async tx=>{
      const ref = doc(db,'withdrawals',id);
      const snap = await tx.get(ref);
      if(!snap.exists() || snap.data().status!=='PENDING') return false;
      const d = snap.data();
      tx.set(doc(db,'marketerPayouts',payId), { id:payId, marketerId:d.marketerId, amount:d.amount, note:`سحب: ${d.method} ${d.account}`, createdAt:nowMs(), createdBy:S.user.uid, withdrawalId:id });
      tx.update(ref, { status:'PAID', processedAt:nowMs(), processedBy:S.user.uid, payoutId:payId });
      return true;
    });
    if(!done){ UI.toast('الطلب اتعالج قبل كده (اتصرف أو اترفض)'); return; }
  }catch(e){ UI.toast('⚠️ تعذر تسجيل الصرف: '+(e.code||e.message)); return; }
  await logAudit('صرف طلب سحب مسوّق', `${w.marketerId} — ${w.amount}`); UI.toast('تم تسجيل الصرف ✅');
};
window.rejectWithdrawal = async (id)=>{
  if(!isSuperAdmin()) return;
  const w = (S.allWithdrawals||[]).find(x=>x._id===id); if(!w || w.status!=='PENDING') return;
  const reason = prompt('سبب الرفض (يظهر للمسوّق):','');
  if(reason===null) return;
  const srv = await adminServerCall('/admin/withdrawals/'+encodeURIComponent(id)+'/reject',{reason:reason.trim()});
  if(srv.ok===false){ UI.toast('⚠️ '+(srv.message||'السيرفر رفض الرفض')); return; }
  if(srv.ok){ UI.toast('تم رفض الطلب'); return; }
  try{
    const done = await runTransaction(db, async tx=>{
      const ref = doc(db,'withdrawals',id);
      const snap = await tx.get(ref);
      if(!snap.exists() || snap.data().status!=='PENDING') return false;
      tx.update(ref, { status:'REJECTED', reason:reason.trim(), processedAt:nowMs(), processedBy:S.user.uid });
      return true;
    });
    if(!done){ UI.toast('الطلب اتعالج قبل كده (اتصرف أو اترفض)'); return; }
  }catch(e){ UI.toast('⚠️ تعذر الرفض: '+(e.code||e.message)); return; }
  await logAudit('رفض طلب سحب مسوّق', id); UI.toast('تم رفض الطلب');
};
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

function renderAdminOutreach(){
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>غير مصرّح لك</h4><p>الصفحة دي لإدارة الموقع بس.</p></div>`;
  const store=(()=>{try{return window.localStorage;}catch{return {getItem(){return null;},setItem(){throw 0;}};}})();
  return `<div id="outreachRoot">${Outreach.pageHTML(Outreach.load(store),esc)}</div>`;
}
/* مساعد النشر: محتوى اليوم، حالة النشر لكل مكان، لينكات النشر، والمسوقين — كله على الجهاز وبيتصفّر كل يوم. */
function renderAdminPublish(){
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>غير مصرّح لك</h4><p>الصفحة دي لإدارة الموقع بس.</p></div>`;
  const mks=S.allUsersReady?S.allUsers.filter(u=>MarketerRole.isMarketerAccount(u)):[];
  const marketers=MkPubMod.adminSummary(mks,S.mkSheets||{});
  const state=PubAsst.load();
  // المعاينات بتيجي من الملفات المحفوظة (IndexedDB) فبترسم بعد أول رسم مباشرة.
  setTimeout(()=>{ try{ PubAsst.paint(); }catch(e){} },0);
  return `<div id="pubAsstRoot">${PubAsstMod.pageHTML({state,marketers,esc})}</div>`;
}
/* تاب «ليدز المسوقين»: صفوف شيت الباحثين عن شغل والمسوقين مع تعليم «تم الإرسال». */
function renderAdminMarketerLeadsTab(){
  if(!isSuperAdmin()) return `<div class="empty-state"><i class="fa-solid fa-lock"></i><h4>غير مصرّح لك</h4><p>الصفحة دي لإدارة الموقع بس.</p></div>`;
  const rows=S.adminLeads||[];
  if(!LeadList) return `<div id="adminLeadsRoot"><div class="card" style="text-align:center;padding:24px"><p style="margin:0;font-size:13px">بنحمّل ليدز المسوقين…</p></div></div>`;
  return `<div id="adminLeadsRoot">${LeadList.leadsPageHTML({rows,filters:S.leadFilters||{},status:S.adminLeadsStatus||'loading',esc})}</div>`;
}
window.AdminLeads={
  paint(){
    const r=document.getElementById('adminLeadsRoot');
    if(!r) return;
    if(!LeadList){ ensureLeadList().then(()=>AdminLeads.paint()); return; }
    r.innerHTML=LeadList.leadsPageHTML({rows:S.adminLeads||[],filters:S.leadFilters||{},status:S.adminLeadsStatus||'loading',esc});
  },
  setFilter(key,value){ S.leadFilters={...(S.leadFilters||{}), [key]:value}; AdminLeads.paint(); },
  async markSent(id,sent){
    if(!id||!isSuperAdmin()) return;
    const row=(S.adminLeads||[]).find(x=>x.id===id);
    if(!row) return;
    const next=sent===undefined?!row.sent:!!sent;
    try{
      await updateDoc(doc(db,'adminLeads',id),{sent:next, sentAt:next?nowMs():0, sentBy:next?S.user.uid:''});
      row.sent=next; row.sentAt=next?nowMs():0;
      AdminLeads.paint();
      UI.toast(next?'اتعلم «تم الإرسال» ✓':'رجعناه «لسه»');
    }catch(e){ UI.toast('تعذّر حفظ الحالة — جرّب تاني'); }
  }
};
window.PubAsst={
  store:()=>{try{return window.localStorage;}catch{return {getItem(){return null;},setItem(){throw 0;},removeItem(){},key(){return null;},length:0};}},
  load(){ return PubAsstMod.loadDay(PubAsst.store()); },
  async paint(){
    const st=PubAsst.load();
    const marketers=MkPubMod.adminSummary((S.allUsersReady?S.allUsers:[]).filter(u=>MarketerRole.isMarketerAccount(u)),S.mkSheets||{});
    const media=await PubAsst.mediaUrls(st);
    const r=document.getElementById('pubAsstRoot');
    if(r) r.innerHTML=PubAsstMod.pageHTML({state:st,marketers,esc,media,canUpload:PubMedia.available()});
    PubMedia.pruneOld(PubAsstMod.dayKey(),3).catch(()=>{});
  },
  // روابط معاينة مؤقتة للملفات المرفوعة (بتترجع تتقفل مع كل رسم جديد).
  async mediaUrls(st){
    (window._pubUrls||[]).forEach(u=>{try{URL.revokeObjectURL(u);}catch(e){}});
    window._pubUrls=[];
    const out={image:'',reel:''};
    for(const kind of ['image','reel']){
      const meta=kind==='image'?st.imageFile:st.reelFile;
      if(!meta||!meta.id) continue;
      try{ const rec=await PubMedia.getFile(meta.id); if(rec&&rec.blob){ const u=URL.createObjectURL(rec.blob); window._pubUrls.push(u); out[kind]=u; } }catch(e){}
    }
    return out;
  },
  async mediaRec(kind){
    const st=PubAsst.load();
    const meta=kind==='image'?st.imageFile:st.reelFile;
    if(!meta||!meta.id) return null;
    try{ return await PubMedia.getFile(meta.id); }catch(e){ return null; }
  },
  async uploadMedia(kind,input){
    const file=input&&input.files&&input.files[0];
    if(!file) return;
    if(PubMedia.fileKind(file.type)!==kind){ UI.toast(kind==='image'?'اختار صورة (jpg أو png)':'اختار ملف فيديو'); input.value=''; return; }
    const st=PubAsst.load();
    const old=kind==='image'?st.imageFile:st.reelFile;
    try{
      const meta=await PubMedia.saveFile(file,{day:st.day,kind});
      if(kind==='image') st.imageFile=meta; else st.reelFile=meta;
      PubAsstMod.saveDay(PubAsst.store(),st);
      if(old&&old.id&&old.id!==meta.id) PubMedia.deleteFile(old.id).catch(()=>{});
      await PubAsst.paint();
      UI.toast('الملف اتحفظ على جهازك ✓');
    }catch(e){ input.value=''; UI.toast('تعذّر حفظ الملف على الجهاز — جرّب ملف أصغر، أو الزق لينك.'); }
  },
  async openMedia(kind){
    const rec=await PubAsst.mediaRec(kind);
    if(!rec) return UI.toast('مفيش ملف مرفوع');
    const u=URL.createObjectURL(rec.blob);
    window.open(u,'_blank','noopener');
    setTimeout(()=>URL.revokeObjectURL(u),60000);
  },
  async downloadMedia(kind){
    const rec=await PubAsst.mediaRec(kind);
    if(!rec) return UI.toast('مفيش ملف مرفوع');
    const u=URL.createObjectURL(rec.blob);
    const a=document.createElement('a'); a.href=u; a.download=rec.name||(kind==='image'?'image':'reel');
    document.body.appendChild(a); a.click();
    setTimeout(()=>{URL.revokeObjectURL(u); a.remove();},1500);
  },
  async copyMedia(kind){
    const rec=await PubAsst.mediaRec(kind);
    if(!rec) return UI.toast('مفيش ملف مرفوع');
    try{
      if(!navigator.clipboard||!window.ClipboardItem) throw new Error('no-clipboard');
      await navigator.clipboard.write([new ClipboardItem({[rec.type||'image/png']:rec.blob})]);
      UI.toast('الصورة اتنسخت ✓');
    }catch(e){ UI.toast('النسخ مش متاح للملف ده — استخدم «تنزيل»'); }
  },
  async removeMedia(kind){
    const st=PubAsst.load();
    const old=kind==='image'?st.imageFile:st.reelFile;
    if(kind==='image') st.imageFile=null; else st.reelFile=null;
    PubAsstMod.saveDay(PubAsst.store(),st);
    if(old&&old.id) PubMedia.deleteFile(old.id).catch(()=>{});
    await PubAsst.paint();
  },
  save(next){ PubAsstMod.saveDay(PubAsst.store(),next); PubAsst.paint(); },
  setCaption(v){ const st=PubAsst.load(); st.caption=v; PubAsstMod.saveDay(PubAsst.store(),st); },
  setUrl(kind,v){ const st=PubAsst.load(); if(kind==='image') st.imageUrl=v; else st.reelUrl=v; PubAsstMod.saveDay(PubAsst.store(),st); },
  togglePlace(k){ PubAsst.save(PubAsstMod.togglePlace(PubAsst.load(),k)); },
  resetDay(){ PubAsst.save(PubAsstMod.resetDay(PubAsst.load())); },
  toggleLink(id){ PubAsst.save(PubAsstMod.toggleLink(PubAsst.load(),id)); },
  toggleMute(id){ PubAsst.save(PubAsstMod.toggleMute(PubAsst.load(),id)); },
  removeLink(id){ uiConfirm('تحذف اللينك ده من القايمة؟').then(ok=>{ if(ok) PubAsst.save(PubAsstMod.removeLink(PubAsst.load(),id)); }); },
  addLink(){ const n=document.getElementById('pubLinkName'), u=document.getElementById('pubLinkUrl'); const before=PubAsst.load(); const next=PubAsstMod.addLink(before,n?n.value:'',u?u.value:''); if(next.links.length===before.links.length){ UI.toast('اكتب اسم ولينك صحيح (https)'); return; } PubAsst.save(next); },
  markMarketer(id){ PubAsst.save(PubAsstMod.markMarketer(PubAsst.load(),id)); },
  clearMarketer(id){ PubAsst.save(PubAsstMod.clearMarketer(PubAsst.load(),id)); },
  copyCaption(){ const st=PubAsst.load(); const t=PubAsstMod.marketerMessage(st.caption)||st.caption; if(!t){ UI.toast('اكتب الكابشن الأول'); return; } try{ navigator.clipboard.writeText(t).then(()=>UI.toast('اتنسخ ✓'),()=>UI.toast('النسخ مش متاح — حدد النص وانسخه بنفسك')); }catch(e){ UI.toast('النسخ مش متاح — حدد النص وانسخه بنفسك'); } },
  downloadCaption(){ const st=PubAsst.load(); const t=PubAsstMod.marketerMessage(st.caption)||st.caption; if(!t){ UI.toast('اكتب الكابشن الأول'); return; } const b=new Blob([t],{type:'text/plain;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='caption-'+PubAsstMod.dayKey()+'.txt'; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href); a.remove();},1000); }
};
window.OutreachUI={store:()=>{try{return window.localStorage;}catch{return {getItem(){return null;},setItem(){throw 0;}};}}};
window.Outreach={
  saveList(v){Outreach.save(OutreachUI.store(),'list',v);clearTimeout(window._outT);window._outT=setTimeout(()=>{const a=document.activeElement;const pos=a&&a.selectionStart;const r=document.getElementById('outreachRoot');if(r){r.innerHTML=Outreach.pageHTML(Outreach.load(OutreachUI.store()),esc);const t=document.getElementById('outList');if(t&&a&&a.id==='outList'){t.focus();try{t.setSelectionRange(pos,pos);}catch{}}}},500);},
  saveTpl(v){Outreach.save(OutreachUI.store(),'tpl',v);clearTimeout(window._outT2);window._outT2=setTimeout(()=>{const r=document.getElementById('outreachRoot');const a=document.activeElement;if(r&&!(a&&a.id==='outTpl'))r.innerHTML=Outreach.pageHTML(Outreach.load(OutreachUI.store()),esc);},500);},
  resetTpl(){Outreach.save(OutreachUI.store(),'tpl',Outreach.DEFAULT_TEMPLATE);document.getElementById('outreachRoot').innerHTML=Outreach.pageHTML(Outreach.load(OutreachUI.store()),esc);},
  mark(phone){const st=Outreach.load(OutreachUI.store());if(!st.sent.includes(phone)){st.sent.push(phone);Outreach.save(OutreachUI.store(),'sent',st.sent);}setTimeout(()=>{const r=document.getElementById('outreachRoot');if(r)r.innerHTML=Outreach.pageHTML(Outreach.load(OutreachUI.store()),esc);},300);},
  clearSent(){Outreach.save(OutreachUI.store(),'sent',[]);document.getElementById('outreachRoot').innerHTML=Outreach.pageHTML(Outreach.load(OutreachUI.store()),esc);}
};
function renderAdminMarketerLeads(){
  if(!S.allUsersReady) return '<div class="card">جاري تحميل الأعضاء…</div>';
  const mks=S.allUsers.filter(u=>MarketerRole.isMarketerAccount(u));
  const entries=MkPubMod.adminSummary(mks,S.mkSheets||{});
  const noPhone=mks.filter(u=>PhoneGate.needsPhone(u)).map(u=>[u.firstName,u.lastName].filter(Boolean).join(' ')||u.referralCode||u.email||'بدون اسم');
  return PhoneGate.missingPhoneNote(noPhone)+`<div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-circle-info"></i> عدد الليدز، اللي اتبعت، الفاضل، وآخر نشاط. الشاشة دي متابعة شغل بس، مفيش أرقام فلوس أو عمولات هنا.</div>`
    +MkPubMod.adminListHTML({entries,filter:S.mkLeadFilter||'ALL',dataStatus:S.mkSheetsStatus||'loading'});
}
window.setMkLeadFilter = k => { S.mkLeadFilter=k; render(); };
window.openMkLeadDetail = id => {
  const u=S.allUsers.find(x=>(x._id||x.id)===id)||{};
  const entry=MkPubMod.adminSummary([u],S.mkSheets||{})[0]||{name:'',code:''};
  const rows=((S.mkSheets||{})[id]||{}).rows||[];
  UI.openModal(`<div class="modal-head"><h3>ليدز المسوّق</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>${MkPubMod.adminDetailHTML(entry,rows,S.mkSheetsStatus||'loading')}`);
};
window.openMkLeadUpload = id => {
  const u=S.allUsers.find(x=>(x._id||x.id)===id)||{};
  const entry=MkPubMod.adminSummary([u],S.mkSheets||{})[0]||{id,name:'',code:''};
  entry.id=id;
  UI.openModal(`<div class="modal-head"><h3>شيت ليدز المسوّق</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>${MkPubMod.adminUploadHTML(entry)}`);
  const ta=document.getElementById('mkLeadUpload');
  if(ta){ ta.dataset.uid=id; ta.addEventListener('input',()=>MkPubAdmin.preview()); }
  const file=document.getElementById('mkLeadFile');
  if(file) file.addEventListener('change',()=>MkPubAdmin.readFile(file));
};
/* رفع شيت المسوق من ناحية الأدمن: لصق أو CSV، معاينة العدد قبل الحفظ، والدمج بيحافظ على «اتبعت». */
window.MkPubAdmin = (()=>{
  const rowsOf=id=>(((S.mkSheets||{})[id]||{}).rows)||[];
  const note=(msg,color)=>{ const el=document.getElementById('mkLeadCount'); if(el){ el.textContent=msg; el.style.color=color||'var(--ink-soft)'; } };
  function parseCurrent(){ const ta=document.getElementById('mkLeadUpload'); return MkPubMod.parseSheet(ta?ta.value:''); }
  function preview(){
    const parsed=parseCurrent();
    if(!parsed.rows.length){ note('مفيش صفوف صحيحة. لازم في كل صف رقم موبايل مصري.'+(parsed.bad.length?` (${parsed.bad.length} صف اتجاهل)`:''),'var(--danger)'); return null; }
    const id=document.getElementById('mkLeadUpload').dataset.uid||'';
    const m=MkPubMod.mergeRows(rowsOf(id),parsed.rows);
    note(`${parsed.rows.length} صف في الشيت: ${m.added} جديد، ${m.updated} موجود هيفضل بحالته${parsed.bad.length?`، ${parsed.bad.length} رقم اتجاهل`:''}. الإجمالي بعد الحفظ ${m.rows.length} ليد.`);
    return m;
  }
  function readFile(file){
    if(!file) return;
    const reader=new FileReader();
    reader.onload=()=>{
      const ta=document.getElementById('mkLeadUpload');
      if(!ta) return;
      ta.value=String(reader.result||'');
      preview();
    };
    reader.readAsText(file,'utf-8');
  }
  async function save(){
    const ta=document.getElementById('mkLeadUpload');
    const id=(ta&&ta.dataset.uid)||'';
    if(!id){ UI.toast('اختار المسوّق الأول'); return; }
    const parsed=parseCurrent();
    if(!parsed.rows.length){ preview(); return; }
    const m=MkPubMod.mergeRows(rowsOf(id),parsed.rows);
    if(m.rows.length>MkPubMod.MAX_ROWS){ note(`الإجمالي هيبقى ${m.rows.length} ليد، والحد ${MkPubMod.MAX_ROWS}. قسّم الشيت على دفعتين.`,'var(--danger)'); return; }
    try{ await setDoc(doc(db,'marketerLeadSheets',id),{rows:m.rows,updatedAt:Date.now()},{merge:true}); }
    catch(e){ console.error('admin leads save', e&&e.code); UI.toast('الحفظ فشل. راجع صلاحية الأدمن والنت وجرّب تاني.'); return; }
    UI.toast(`اتحفظ ${m.rows.length} ليد على حساب المسوّق`);
    openMkLeadDetail(id);
  }
  return {preview,readFile,save};
})();
/* ليدز المسوق: قراءة شيت الليدز من حسابه وتعليم «اتبعت»/«تخطي». مفيش إرسال تلقائي — الزرار بيفتح واتساب بس. */
window.MkPub = (()=>{
  let timer=null;
  const WA_KEY='alababk.waApp';
  const rows=()=>(S.mkPub&&Array.isArray(S.mkPub.rows))?S.mkPub.rows:[];
  const code=()=>S.profile?.referralCode||'';
  // واتساب عادي ولا أعمال — بيتحفظ على الجهاز، وكل مسوق بيختار اللي بيبعت منه.
  function waApp(){ try{return localStorage.getItem(WA_KEY)==='business'?'business':'normal';}catch(e){return 'normal';} }
  function setWaApp(mode){ try{localStorage.setItem(WA_KEY,mode==='business'?'business':'normal');}catch(e){} if(S.tab==='mk_leads'||S.tab==='mk_dashboard') render(); }
  async function save(next){
    const uid=S.user&&S.user.uid; if(!uid) return false;
    try{ await setDoc(doc(db,'marketerLeadSheets',uid),{rows:next,updatedAt:Date.now()},{merge:true}); return true; }
    catch(e){ console.error('marketer leads save', e&&e.code); return false; }
  }
  function setRows(list){ S.mkPub={...(S.mkPub||{}),rows:list}; render(); }
  async function markSent(i){
    const list=[...rows()], row=list[i]; if(!row||row.sent) return;
    list[i]={...row,sent:true,sentAt:Date.now(),skipped:false};
    setRows(list); startTimer();
    const nxt=MkPubMod.nextIndex(list);
    if(!await save(list)) UI.toast('اتعلم على الشاشة، بس الحفظ على حسابك فشل — جرّب تاني');
    else UI.toast(nxt>=0?`اتعلّم ✓ — اللي بعده: ${list[nxt].name||'بدون اسم'}`:'اتعلّم ✓ — خلصت كل الليدز');
  }
  // «تخطي»: الليد يفضل في الشيت من غير تعليم إرسال، ويروح لآخر الطابور.
  async function skip(i){
    const list=[...rows()], row=list[i]; if(!row||row.sent) return;
    list[i]={...row,skipped:true,skippedAt:Date.now()};
    setRows(list);
    if(!await save(list)) UI.toast('اتعلم على الشاشة، بس الحفظ على حسابك فشل — جرّب تاني');
    else UI.toast('اتخطى — تقدر ترجّعه في أي وقت');
  }
  async function unskipAll(){
    const list=rows().map(r=>r&&!r.sent&&r.skipped?{...r,skipped:false,skippedAt:0}:r);
    setRows(list);
    if(!await save(list)) UI.toast('اتعلم على الشاشة، بس الحفظ على حسابك فشل — جرّب تاني');
  }
  function openRow(i){
    const row=rows()[i]; if(!row) return;
    const msg=MkPubMod.fillTemplate(row.message||MkPubMod.DEFAULT_MESSAGE,{name:row.name,area:row.area,code:code()});
    const url=MkPubMod.waAppUrl(row.phone,msg,waApp(),navigator.userAgent);
    // لينك واتساب الأعمال على أندرويد intent، ولازم يتفتح في نفس التاب.
    if(url.startsWith('intent:')) location.href=url;
    else window.open(url,'_blank','noopener');
  }
  function openNext(){ const i=MkPubMod.nextIndex(rows()); if(i>=0) openRow(i); }
  function startTimer(){ if(timer) clearInterval(timer); timer=setInterval(tick,1000); }
  function tick(){
    const w=MkPubMod.waitSeconds(MkPubMod.sheetStats(rows()).lastSentAt,Date.now());
    const el=document.getElementById('mkPubWait');
    if(el) el.textContent=w?`استنى ${w} ثانية قبل الرسالة اللي بعدها`:' ';
    if(!w&&timer){ clearInterval(timer); timer=null; if(S.tab==='mk_leads') render(); }
  }
  function ensureTimer(){ if(!timer&&MkPubMod.waitSeconds(MkPubMod.sheetStats(rows()).lastSentAt,Date.now())>0) startTimer(); }
  return {markSent,skip,unskipAll,openRow,openNext,setWaApp,waApp,ensureTimer};
})();
window.openMarketerPayout = (mkId, balance)=>{
  if(Program.enabled()&&(!isSuperAdmin()||!Program.creditsReady())){UI.toast('انتظر اكتمال السجل لدى إدارة الموقع');return;}
  UI.openModal(`
    <div class="modal-head"><h3>تسجيل صرف للمسوّق</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>المبلغ المصروف (جنيه)</label><input id="mkPayAmt" type="number" step="0.01" min="0" value="${balance>0?balance:''}"></div>
    <div class="field"><label>ملاحظة (اختياري)</label><input id="mkPayNote" placeholder="مثال: تحويل فودافون كاش"></div>
    <button class="btn btn-primary" onclick="saveMarketerPayout('${mkId}')">تأكيد</button>`);
};
window.saveMarketerPayout = async (mkId)=>{
  if(!Program.creditsReady()){UI.toast('انتظر تحميل سجل الحوافز');return;}
  if(!isSuperAdmin()){ UI.toast('تسجيل الصرف لإدارة الموقع فقط'); return; }
  const amount = roundMoney(parseFloat(document.getElementById('mkPayAmt').value)||0);
  if(amount<=0){ UI.toast('أدخل مبلغًا صحيحًا'); return; }
  const id = 'mkpay_'+uid();
  await setDoc(doc(db,'marketerPayouts',id), { id, marketerId:mkId, amount, note:document.getElementById('mkPayNote').value.trim(), createdAt:nowMs(), createdBy:S.user.uid });
  await logAudit('صرف نسبة مسوّق', `${mkId} — ${amount}`);
  UI.closeModal(); UI.toast('تم تسجيل الصرف ✅');
};
// حذف سجل الصرف اتشال: قواعد Firestore v21 بتمنع حذف marketerPayouts (الحذف كان بيرجّع رصيد المسوّق).

/* ================= NOTIFICATIONS ================= */
async function pushNotification(targetType, targetId, title, message, relatedOrderId=null){
  await addDoc(collection(db,'notifications'), {
    targetType, targetId, title, message, relatedOrderId, isRead:false, createdAt: nowMs()
  });
}
/* تنبيهات انتهاء الاشتراك داخل التطبيق: مستند واحد ثابت المعرّف لكل (متجر، تاريخ انتهاء، مرحلة). لو موجود القواعد بترفض الكتابة فمفيش تكرار. */
S._expSeen = S._expSeen || new Set();
async function expiryNote(id, targetType, targetId, a){
  if(!a || S._expSeen.has(id)) return; S._expSeen.add(id);
  try{ await setDoc(doc(db,'notifications',id), {targetType, targetId, title:a.title, message:a.message, relatedOrderId:null, isRead:false, createdAt:nowMs()}); }catch(e){}
}
function expirySweepMerchant(mId, m){
  if(!m || !m.subEndsAt) return;
  const st = SubExpiry.merchantStage(m.subEndsAt, nowMs()); if(!st) return;
  expiryNote(SubExpiry.alertId(mId, m.subEndsAt, st), 'MERCHANT', mId, SubExpiry.merchantAlert(st, m.subEndsAt));
}
function expirySweepMarketer(uid, merchants){
  (merchants||[]).forEach(m=>{
    if(!m || !m.subEndsAt) return;
    const st = SubExpiry.marketerStage(m.subEndsAt, nowMs()); if(!st) return;
    expiryNote(SubExpiry.alertId(m.id, m.subEndsAt, st), 'MARKETER', uid, SubExpiry.marketerAlert(st, m.businessName, m.subEndsAt));
  });
}
window.syncExpiryAll = async ()=>{
  if(!isSuperAdmin()) return;
  const ids = (S.allMerchants||[]).filter(m=>m.subEndsAt>0).map(m=>m.id);
  let ok=0; for(let i=0;i<ids.length;i+=20){ if(await TelegramNotify.expirySync(ids.slice(i,i+20))) ok+=Math.min(20,ids.length-i); }
  UI.toast(`تمت مزامنة ${ok} من ${ids.length} متجر لتنبيهات الانتهاء`);
};
window.markNotifRead = async (id)=>{ await updateDoc(doc(db,'notifications',id), {isRead:true}); };

/* ================= WHATSAPP ================= */
function cleanPhone(p){ const d=(p||'').replace(/\D/g,''); return d.startsWith('0') ? '2'+d : d.startsWith('20') ? d : d; }
/* ===== أرقام التاجر الخاصة (v45): merchantPrivate للتاجر والإدارة بس، merchantWa لفتح واتساب التاجر من غير ما الرقم يتعرض ===== */
function phonesOf(m){
  const id=m&&m.id, p=(S.mPrivAll&&S.mPrivAll[id])||(S.myPriv&&S.myPriv.id===id&&S.myPriv)||{};
  return {phone:p.phone||(m&&m.phone)||'', whatsappNumber:p.whatsappNumber||(m&&m.whatsappNumber)||''};
}
async function writeMerchantNumbers(mid,phone,wa){
  await setDoc(doc(db,'merchantPrivate',mid),{phone:String(phone||''),whatsappNumber:String(wa||''),updatedAt:nowMs()});
  await setDoc(doc(db,'merchantWa',mid),{whatsappNumber:String(wa||phone||'')});
}
// نقل أرقام تاجر من مستنده للمكان الخاص بعد التأكد إنها اتكتبت. مفيش مسح قبل التحقق.
async function sealMerchant(m,opts){
  const n=phonesOf(m); if(!n.phone&&!n.whatsappNumber) return false;
  await writeMerchantNumbers(m.id,n.phone,n.whatsappNumber);
  const chk=await getDoc(doc(db,'merchantPrivate',m.id));
  if(!chk.exists()||chk.data().phone!==n.phone||chk.data().whatsappNumber!==n.whatsappNumber) throw new Error('verify-failed');
  if(m.phone!==undefined||m.whatsappNumber!==undefined) await updateDoc(doc(db,'merchants',m.id),{phone:deleteField(),whatsappNumber:deleteField()});
  if(m.status==='ACTIVE'&&!(opts&&opts.publish===false)){ const d=await getDoc(doc(db,'merchants',m.id)); await setDoc(doc(db,'publicMerchantProfiles',m.id),publicMerchantData({...d.data(),id:m.id})); }
  return true;
}
// فتح واتساب التاجر من غير عرض رقمه (عميل بعد الردود، مندوب، أدمن). بيرجّع true لو اتفتح.
async function openMerchantWa(mid,msg,legacy){
  const w=window.open('','_blank');
  let num='';
  try{ const d=await getDoc(doc(db,'merchantWa',mid)); if(d.exists()) num=d.data().whatsappNumber||''; }catch(e){}
  num=num||legacy||'';
  if(!cleanPhone(num)){ if(w) w.close(); UI.toast('رقم التاجر مش متاح دلوقتي. كلّم إدارة على بابك.'); return false; }
  const url=waLink(num,msg);
  if(w) w.location.href=url; else window.location.href=url;
  return true;
}
window.qaAsk=k=>{ S.qa={mid:S.activeMerchantId,kind:S.qa&&S.qa.mid===S.activeMerchantId&&S.qa.kind===k?'':k,pid:''}; renderMain(); };
window.qaPick=pid=>{ S.qa={...(S.qa||{}),mid:S.activeMerchantId,pid}; renderMain(); };
window.contactMerchantWa = (mid)=>{
  const m=getMerchant(mid); if(!m) return;
  const who=(S.profile&&S.profile.firstName)||'عميل';
  return openMerchantWa(mid,`مرحبًا، أنا ${who}. عايز أسأل عن ${m.businessName||'المتجر'}`,m.whatsappNumber||m.phone);
};
window.courierMerchantWa = (mid)=>openMerchantWa(mid,'مرحبًا، أنا مندوب التوصيل لاستلام الطلب','');
window.adminMerchantWa = (subId)=>{
  const s=(S.allSubOrders||[]).find(x=>(x._id||x.id)===subId); if(!s) return;
  return openMerchantWa(s.merchantId,'مرحبًا، بخصوص الطلب رقم #'+s.parentOrderId,s.merchantWhatsapp);
};
window.sealAllMerchantNumbers = async ()=>{
  if(!isSuperAdmin()) return;
  const todo=(S.allMerchants||[]).filter(m=>m.phone!==undefined||m.whatsappNumber!==undefined);
  if(!todo.length){ UI.toast('كل الأرقام متأمّنة'); return; }
  if(!await uiConfirm('نقل أرقام '+todo.length+' تاجر لمكان خاص؟ الأرقام مش بتتمسح، بتتنقل بعد التأكد.')) return;
  let ok=0,bad=0;
  for(const m of todo){ try{ if(await sealMerchant(m)) ok++; }catch(e){ bad++; console.error('seal',m.id,e); } }
  await logAudit('تأمين أرقام التجار',`نجح ${ok} وفشل ${bad}`);
  UI.toast(bad?`اتنقل ${ok} وفشل ${bad}. راجع القواعد وجرّب تاني.`:`اتنقلت أرقام ${ok} تاجر ✅`);
};
function waLink(phone, msg){ return `https://wa.me/${cleanPhone(phone)}?text=${encodeURIComponent(msg)}`; }
window.waLink = waLink;

/* ================= SHELL / ROUTER ================= */
function unreadCount(){ return S.notifications.filter(n=>!n.isRead).length; }

// رسالة الدعم لصاحب حساب محظور (مسجَّل خروج): اسمه وإيميله بس، على واتساب الدعم الفني.
function bannedSupportHref(num, who){
  const msg = 'مرحبًا، حسابي في تطبيق على بابك اتحظر وعايز أعرف السبب وأرجّعه.' + (who&&who.name?'\nالاسم: '+who.name:'') + (who&&who.email?'\nالإيميل: '+who.email:'');
  return MerchantPlans.supportHref(num, msg) || '';
}
window.openBannedSupport = ()=>{ if(window.__bannedHref) window.open(window.__bannedHref,'_blank','noopener'); };
window.openSupport = (msg)=>{
  if(smartSupportOn()){ openSupportChat(msg); return; }
  const href=MerchantPlans.supportHref(S.settings.supportWhatsapp,msg||'مرحبًا، أحتاج مساعدة');
  if(href) window.open(href,'_blank','noopener');
};
/* مساعد الدعم (٨٢ كيلو) بيتحمّل عند أول استخدام بس — أول ما حد يفتح المحادثة أو الإدارة تفتح إعداداته.
   علم الميزة ثابت هنا (نفس قيمة support-chat.js) عشان قرار ظهور الزرار ما يحتاجش تحميل الموديول. */
const SMART_SUPPORT_FLAG='smartSupportEnabled';
let SupportChat=null, _supportLoading=null;
function ensureSupportChat(){
  if(SupportChat) return Promise.resolve(SupportChat);
  if(_supportLoading) return _supportLoading;
  _supportLoading = import('/support-chat.js?v=support-6').then(mod=>{ SupportChat=mod; return mod; })
    .catch(e=>{ _supportLoading=null; console.warn('support load', e); return null; });
  return _supportLoading;
}
function smartSupportOn(){ return FeatureFlags.isOn(S.settings, SMART_SUPPORT_FLAG); }
function updateSupportBtn(){
  const b=document.getElementById('supportBtn'); if(!b) return;
  // مع المساعد الذكي الزرار بيظهر للزائر على صفحة البداية وللمسجّل. من غيره يفضل زي ما كان: للمسجّل بس ولما يكون فيه رقم دعم.
  const smart = smartSupportOn();
  // شاشات الدخول/التأكيد/التحميل: مفيش زرار دعم عائم (كان بيقعد فوق خانات التسجيل).
  const authScreenUp=['authScreen','verifyScreen','loadingScreen'].some(id=>{const el=document.getElementById(id);return el&&!el.classList.contains('hidden');});
  b.classList.toggle('hidden', authScreenUp || !(smart || (S.profile && MerchantPlans.supportHref(S.settings.supportWhatsapp,'x'))));
  const i=b.querySelector('i'); if(i) i.className = smart ? 'fa-solid fa-headset' : 'fa-brands fa-whatsapp';
}

/* ================= مساعد على بابك (الدعم الذكي) ================= */
const supportChat = {msgs:[], busy:false, leadError:'', chips:null, lastFaqId:null};
function supportFaqAll(){ return SupportChat? SupportChat.mergeFaqs(SupportChat.FAQ_SEED, S.supportFaqRemote||[]) : (S.supportFaqRemote||[]); }
window.openSupportChat = async (prefill)=>{
  if(!await ensureSupportChat()){ UI.toast('تعذر تحميل مساعد الدعم. جرّب تاني أو كلّمنا على واتساب.'); return; }
  supportChat.msgs=[]; supportChat.leadError=''; supportChat.chips=null; supportChat.lastFaqId=null;
  renderSupportChat();
  const guest = !S.profile;
  supportChat.askLead=false;
  const name = guest ? (sessionStorage.getItem('supportLeadName')||'') : (S.profile?.firstName||'');
  supportChat.msgs.push({from:'bot', text: SupportChat.greeting(S.role, guest, name)});
  renderSupportChat();
  if(prefill) sendSupportMessage(prefill);
  // للزائر: نحاول نجيب أسئلة الأدمن المضافة مرة واحدة (قراءة عامة، وبتفشل بهدوء لو القواعد لسه مش منشورة)
  if(guest && !S.supportFaqRemote){
    getDocs(collection(db,'supportFaq')).then(snap=>{ S.supportFaqRemote=snap.docs.map(d=>({...d.data(),_id:d.id})); }).catch(()=>{});
  }
};
function renderSupportChat(){
  const guest = !S.profile;
  UI.openModal(SupportChat.panelHTML({
    esc, guest, needLead:false, askLead: !!supportChat.askLead, leadError: supportChat.leadError,
    msgs: supportChat.msgs, busy: supportChat.busy,
    chips: supportChat.chips || SupportChat.chipsFor(S.role||'guest', supportFaqAll()),
    waAvailable: !!MerchantPlans.supportPhone(S.settings.supportWhatsapp)
  }));
  const body=document.getElementById('scBody'); if(body) body.scrollTop=body.scrollHeight;
}
window.supportLeadSubmit = async ()=>{
  const name=(document.getElementById('slName')?.value||'').trim();
  const rawPhone=document.getElementById('slPhone')?.value||'';
  const v=SupportChat.validateLead(name, rawPhone);
  if(!v.ok){ supportChat.leadError=v.error; renderSupportChat(); return; }
  try{
    await setDoc(doc(db,'supportGuestLeads', v.phone), SupportChat.leadPayload({name:v.name, phone:v.phone, createdAt: serverTimestamp()}));
  }catch(e){ /* الرقم مسجّل قبل كده أو القواعد لسه مش منشورة — نكمل عادي */ }
  sessionStorage.setItem('supportLeadOk','1');
  sessionStorage.setItem('supportLeadPhone', v.phone);
  sessionStorage.setItem('supportLeadName', v.name);
  supportChat.askLead=false; supportChat.leadError='';
  supportChat.msgs.push({from:'bot', text:`تمام يا ${v.name}، كمّل سؤالك أو اختار من الأزرار.`});
  renderSupportChat();
};
window.supportChipAsk = (id)=>{ const f=supportFaqAll().find(x=>x.id===id); if(f) sendSupportMessage(f.q); };
window.supportSend = ()=>{
  const inp=document.getElementById('scInput'); const t=(inp?.value||'').trim();
  if(!t || supportChat.busy) return;
  sendSupportMessage(t);
};
window.supportWa = (q)=>{
  const href=MerchantPlans.supportHref(S.settings.supportWhatsapp, q||'مرحبًا، أحتاج مساعدة');
  if(href) window.open(href,'_blank','noopener');
};
window.supportGo = (href)=>{ if(!/^\/[a-z0-9\/_-]*$/i.test(href||'')) return; UI.closeModal(); location.href=href; };
async function sendSupportMessage(text){
  supportChat.msgs.push({from:'user', text});
  supportChat.busy=true; renderSupportChat();
  await new Promise(r=>setTimeout(r, 450));
  const faq = SupportChat.matchFaq(text, supportFaqAll());
  if(faq){
    const repeated = supportChat.lastFaqId === faq.id;
    const m={from:'bot', text: SupportChat.replyFor(faq, repeated)};
    if(faq.go && faq.go.label && faq.go.href && S.profile) m.go=faq.go;
    if(faq.goLabel && faq.goHref && S.profile) m.go={label:faq.goLabel, href:faq.goHref};
    supportChat.msgs.push(m);
    const rel = SupportChat.relatedChipsFor(faq, supportFaqAll());
    supportChat.chips = rel.length ? rel : null;
    supportChat.lastFaqId = faq.id;
  }else{
    supportChat.chips = null; supportChat.lastFaqId = null;
    const waAvail = !!MerchantPlans.supportPhone(S.settings.supportWhatsapp);
    const m={from:'bot', text: waAvail ? SupportChat.MISS_TEXT : 'معلش، مش لاقي إجابة دقيقة لسؤالك لسه. سجّلته عند إدارة الموقع وهيتم الرد عليك قريب.'};
    if(waAvail) m.wa = text;
    supportChat.msgs.push(m);
    logSupportMiss(text);
  }
  supportChat.busy=false;
  if(!S.profile && sessionStorage.getItem('supportLeadOk')!=='1') supportChat.askLead=true;
  renderSupportChat();
}
async function logSupportMiss(question){
  try{
    const base={question, role: S.role||'guest', createdAt: serverTimestamp()};
    if(S.user) await addDoc(collection(db,'supportUnanswered'), SupportChat.unansweredPayload({...base, uid: S.user.uid}));
    else { const p=sessionStorage.getItem('supportLeadPhone'); if(p) await addDoc(collection(db,'supportUnanswered'), SupportChat.unansweredPayload({...base, leadPhone: p})); }
  }catch(e){ /* التسجيل مساعد، ميعطلش الشات */ }
}
// ===== «زباين المحلات»: كل الزباين اللي اتسجلوا في المحل من غير حساب (walk-in) — المشرف العام بس =====
function adminWalkInsSub(){
  if(S._walkUn) return;
  S._walkUn=[onSnapshot(collection(db,'queueWalkIns'),snap=>{
    S.walkIns=snap.docs.map(d=>({...d.data(),id:d.id})); S.walkInsErr=''; render();
  },()=>{ S.walkInsErr='تعذّر تحميل القايمة. اتأكد إن قواعد v63 منشورة.'; render(); })];
}
window.walkInSearch=v=>{ S.walkQuery=String(v||''); render(); };
function walkInShopName(id){ const m=(S.allMerchants||[]).find(x=>x.id===id); return (m&&m.businessName)||'—'; }
function walkInRows(){
  const q=String(S.walkQuery||'').trim().toLowerCase();
  return (S.walkIns||[]).filter(r=>{
    if(!q) return true;
    return String(r.name||'').toLowerCase().includes(q) || String(r.phone||'').includes(q) || walkInShopName(r.shopId).toLowerCase().includes(q);
  }).sort((a,b)=>(Number(b.at)||0)-(Number(a.at)||0));
}
window.walkInInvite=async(id)=>{
  const rec=(S.walkIns||[]).find(r=>r.id===id); if(!rec) return;
  if(!WalkIn.canInvite(rec)){ UI.toast('اتبعتله دعوة قبل كده.'); return; }
  const url=WalkIn.waLink({phone:rec.phone,name:rec.name,shop:walkInShopName(rec.shopId)});
  if(!url){ UI.toast('رقم الزبون مش مظبوط.'); return; }
  window.open(url,'_blank','noopener');
  try{ await setDoc(doc(db,'queueWalkIns',id),WalkIn.invitePatch(S.user&&S.user.uid,nowMs()),{merge:true}); UI.toast('اتعلّم إن الدعوة اتبعتت ✅'); }
  catch(e){ UI.toast('الرسالة اتفتحت، بس مش قادر أسجّل إنها اتبعتت.'); }
};
window.walkInExport=()=>{
  const rows=walkInRows();
  const cell=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const head=['الاسم','الموبايل','المحل','التاريخ','الدعوة'];
  const body=rows.map(r=>[r.name||'',WalkIn.phoneFor(true,r),walkInShopName(r.shopId),r.at?new Date(Number(r.at)).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'}):'',WalkIn.inviteState(r)==='sent'?'اتبعتت':'لسه'].map(cell).join(','));
  const csv='\ufeff'+[head.map(cell).join(',')].concat(body).join('\r\n');
  try{
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    a.download='zabayen-el-mahallat-'+Services.cairoNow().date+'.csv'; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    UI.toast('اتجهز ملف CSV فيه '+rows.length+' زبون ✅');
  }catch(e){ UI.toast('تعذّر تجهيز الملف.'); }
};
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
// شريط «أكّد بريدك»: بيظهر للعميل اللي لسه مأكدش بريده، وبيختفي أول ما يتأكد.
function renderEmailVerifyBar(){
  const bar=document.getElementById('emailVerifyBar'); if(!bar) return;
  const on=!!S.emailUnverified && S.role==='customer' && !!S.profile;
  bar.classList.toggle('hidden', !on);
  if(!on){ bar.innerHTML=''; return; }
  bar.innerHTML=`<span><i class="fa-solid fa-envelope-circle-check"></i> أكّد بريدك عشان يوصلك كل حاجة عن طلباتك. الرابط ممكن يكون في Spam.</span><button type="button" class="btn btn-primary btn-sm" style="width:auto" onclick="resendVerifyEmail()">ابعتهولي تاني</button>`;
}
window.resendVerifyEmail=async()=>{
  const ok=await Auth.sendVerification(true);
  if(ok) UI.toast('بعتنا رابط التأكيد تاني. راجع بريدك وSpam.');
};
// لما المستخدم يرجع للتطبيق بعد ما يفتح الرابط: بنعيد قراءة حالته ونشيل الشريط لو اتأكد.
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible' || !S.emailUnverified || !auth.currentUser) return;
  auth.currentUser.reload().then(()=>{
    if(auth.currentUser?.emailVerified){ S.emailUnverified=false; renderEmailVerifyBar(); }
  }).catch(()=>{});
});
function renderShell(){
  { const g=guardAcademyTab(S.tab); if(g!==S.tab){ S.tab=g; try{history.replaceState({...history.state,tab:g},'',routeURL(g,S.role,location.search)||location.pathname);}catch(_){} } } // الأكاديمية بتتحمل بعد فتح اللينك المباشر
  if(!S.profile) return;
  maybeShowInviteStep();
  if(inviteOn() && !S.inviteCode) ensureInviteCode();
  updateSupportBtn();
  renderEmailVerifyBar();
  // لينك «الدعم» من صفحة الوظايف العامة (/?support=1) بيفتح المحادثة على طول.
  try{ if(new URLSearchParams(location.search).get('support')==='1') setTimeout(()=>{ try{ window.openSupport('مرحبًا، محتاج مساعدة بخصوص وظيفة'); }catch(e){} },600); }catch(e){}
  const tb = document.getElementById('topbar');
  const bn = document.getElementById('bottomNav');
  const sb = document.getElementById('searchBar');

  let title = 'على بابك', sub = '';
  if(S.role==='customer'){ title='على بابك'; sub = 'مرحبًا، ' + (S.profile.firstName||''); }
  if(S.role==='merchant'){ const _rec=S.myMerchant,_prov=!!_rec&&Services.isServiceProvider(_rec); title = (_rec && _rec.businessName) || (_rec?(_prov?'لوحة مقدم الخدمة':'لوحة التاجر'):'لوحة نشاطك'); sub=(!_rec||_prov)?'إدارة نشاطك':'إدارة متجرك'; }
  if(S.role==='delivery'){ title = (S.myAgent && S.myAgent.name) || 'لوحة المندوب'; sub='مهام التوصيل'; }
  if(S.role==='marketer'){ title = 'لوحة المسوّق'; sub = 'مرحبًا، ' + (S.profile.firstName||''); }
  if(S.role==='admin'){ title='لوحة التحكم'; sub='إدارة منصة على بابك'; }

  tb.innerHTML = `
    <div class="tb-title">${esc(title)}<small>${esc(sub)}</small></div>
    ${S.shopping?'':(RoleMode.canShop(S.realRole)&&S.role!=='customer'?`<button class="tb-switch" onclick="switchRoleMode(true)"><i class="fa-solid fa-user"></i> واجهة العميل</button>`:'')}
    <button class="icon-btn theme-toggle" data-theme-toggle aria-label="تبديل الوضع الليلي" title="الوضع الليلي"><span class="theme-ic" aria-hidden="true"></span></button>
    <button class="icon-btn" aria-label="وظايف" title="وظايف" onclick="location.href='/jobs'"><i class="fa-solid fa-briefcase"></i></button>
    <button class="icon-btn" aria-label="الإشعارات" title="الإشعارات" onclick="go('notifications')"><i class="fa-solid fa-bell"></i>${unreadCount()>0?'<span class="dot"></span>':''}</button>
    <button class="icon-btn" aria-label="تسجيل الخروج" title="تسجيل الخروج" onclick="Auth.logout()"><i class="fa-solid fa-arrow-right-from-bracket"></i></button>
  `;

  sb.classList.toggle('hidden', !(S.role==='customer' && (S.tab==='home'||S.tab==='browse')));
  if(!sb.classList.contains('hidden')){
    sb.innerHTML = `<div class="box"><i class="fa-solid fa-magnifying-glass"></i>
      <input placeholder="ابحث عن منتج أو متجر..." value="${esc(S.searchQuery)}" onfocus="preloadSearch()" oninput="onSearch(this.value)"></div>`;
  }

  let navItems = [];
  if(S.role==='orderstaff') navItems = [['os_orders','fa-bell-concierge','الطلبات']];
  if(S.role==='customer') navItems = [
    ['home','fa-house','الرئيسية'], ['browse','fa-grip','الأقسام'],
    ['cart','fa-cart-shopping','السلة', ()=>S.cart.reduce((a,c)=>a+c.quantity,0)],
    ['orders','fa-receipt','طلباتي'], ['profile','fa-user','حسابي', ()=>S.shopping?RoleMode.ordersBadge(S.realRole,S.mySubOrders):0]
  ];
  if(S.role==='merchant'){
    navItems = [
      ['m_dashboard','fa-chart-line','الرئيسية'], ['m_products','fa-box','منتجاتي'],
      ['m_orders','fa-receipt','الطلبات', ()=>S.mySubOrders.filter(o=>o.status==='SENT_TO_MERCHANT').length]
    ];
    // «المطبخ» و«اليوم» للمطاعم والأكل البيتي بس
    if(isFoodStore(S.myMerchant)) navItems.push(
      ['m_kitchen','fa-fire-burner','المطبخ', ()=>S.mySubOrders.filter(o=>o.status==='SENT_TO_MERCHANT').length],
      ['m_today','fa-sun','اليوم']
    );
    navItems.push(['m_reports','fa-chart-pie','التقارير'], ['m_statement','fa-file-invoice','الكشوف'], ['m_profile','fa-store','صفحتي']);
  }
  if(S.role==='merchant' && Services.isServiceProvider(S.myMerchant) && Services.isAcademy(S.myMerchant)) navItems=[['m_dashboard','fa-people-group','الفرق'],['m_subscription','fa-gem','اشتراكي'],['m_profile','fa-store','صفحتي']]; // الأكاديمية ملهاش حجوزات: التسجيل بكود الفريق، والشاشة الرئيسية هي الفرق
  else if(S.role==='merchant' && Services.isServiceProvider(S.myMerchant)){
    navItems=[['m_dashboard','fa-calendar-check','الحجوزات',()=>Services.providerStats(S.providerBookings).pending],['m_schedule','fa-calendar-days','المواعيد'],['m_subscription','fa-gem','اشتراكي'],['m_profile','fa-store','صفحتي']];
    // حلاق جوه محل حد تاني ومش صاحب محل: الاشتراك على المحل مش عليه، فمفيش تاب اشتراك. صاحب المحل بيفضل عنده تابه.
    if(barberOnly()) navItems=navItems.filter(x=>x[0]!=='m_subscription');
    if(stuClientsOn(S.myMerchant)) navItems.splice(1,0,['m_students','fa-users',stuIsTeacher(S.myMerchant)?'طلابي':'متدرّبيني']); // المدرّس والمدرب: قائمة طلابه/متدرّبينه
    // صاحب محل حلاقة/صالون: تاب «فريق المحل» بشارة الطلبات المستنية
    if(shopTeamTab()) navItems.splice(navItems.length-1,0,['m_team','fa-chair','فريق المحل',()=>Shop.pendingChairs(S.shopChairsMine||[],S.profile.merchantId).length+(S.teamJoinsMine||[]).filter(x=>x.status==='PENDING').length]);
  }
  else if(S.role==='merchant' && MerchantPlans.modeOf(S.myMerchant)==='PROFILE') navItems=[['m_dashboard','fa-house','الرئيسية'],['m_subscription','fa-gem','اشتراكي'],['m_profile','fa-store','صفحتي']];
  if(S.role==='marketer') navItems = [
    ['mk_dashboard','fa-chart-line','الرئيسية'],
    ['mk_leads','fa-list-check','الليدز', ()=>MkPubMod.sheetStats((S.mkPub&&S.mkPub.rows)||[]).left],
    ['mk_merchants','fa-shop','المحلات', ()=>(S.mkMerchants||[]).filter(m=>m.status==='PENDING').length],
    ['mk_earnings','fa-sack-dollar','أرباحي'], ['mk_tools','fa-bullhorn','أدواتي']
  ];
  if(S.role==='delivery') navItems = [
    ['d_dashboard','fa-motorcycle','مهامي', ()=>(S.myAgentSubOrders||[]).filter(o=>o.status==='OUT_FOR_DELIVERY').length],
    ['d_history','fa-clock-rotate-left','السجل'],
    ['d_profile','fa-id-card','حسابي']
  ];
  if(S.role==='admin') navItems = [
    ['a_dashboard','fa-chart-simple','الرئيسية'], ['a_new_orders','fa-bell','الجديدة', ()=>S.allOrders.filter(o=>o.status==='PENDING_ADMIN').length],
    ['a_merchants','fa-shop','التجار', ()=>S.allMerchants.filter(m=>m.status==='PENDING').length],
    ['a_categories','fa-tags','الأقسام'], ['a_products','fa-box','المنتجات'], ['a_orders','fa-receipt','الطلبات'], ['a_users','fa-users','الأعضاء']
  ];
  document.body.dataset.role = S.role||''; document.body.dataset.tab = S.tab||'';
  // روابط إضافية للأدمن بتظهر في القائمة الجانبية على الديسكتوب بس (مخفية على الموبايل)
  const adminExtra = S.role==='admin' ? ['sep',
    ['a_recurring','fa-repeat','الطلبات الأسبوعية'], ['a_settlements','fa-sack-dollar','الكشوف والتسويات'],
    ['a_agents','fa-motorcycle','مناديب التوصيل'], ['a_subscriptions','fa-gem','الاشتراكات والباقات'],
    ['a_marketers','fa-bullhorn','المسوّقون'], ['a_jobs','fa-briefcase','الشغل'], ['a_coupons','fa-ticket','أكواد الخصم'], ['a_reports','fa-chart-pie','التقارير'],
    ...(isSuperAdmin() ? [['a_walkins','fa-user-plus','زباين المحلات'], ['a_settings','fa-gear','الإعدادات'], ['a_dbsetup','fa-database','قاعدة البيانات'], ['a_audit','fa-clock-rotate-left','سجل النشاط']] : [])
  ] : [];
  bn.innerHTML = navItems.map(([tab,icon,label,badgeFn])=>{
    const badge = badgeFn ? badgeFn() : 0;
    return `<button class="nav-btn ${S.tab===tab?'active':''}" onclick="go('${tab}')">
      <span style="position:relative"><i class="fa-solid ${icon}"></i>${badge>0?`<span class="badge">${badge}</span>`:''}</span>
      <span>${label}</span></button>`;
  }).join('') + adminExtra.map(x=>x==='sep' ? '<div class="nav-sep nav-extra"></div>' : `<button class="nav-btn nav-extra ${S.tab===x[0]?'active':''}" onclick="go('${x[0]}')"><span style="position:relative"><i class="fa-solid ${x[1]}"></i></span><span>${x[2]}</span></button>`).join('');

  if(S.role==='admin'){ needAdminUI(); bn.innerHTML=adminNavigation(S.tab,isSuperAdmin(),{a_new_orders:S.allOrders.filter(o=>o.status==='PENDING_ADMIN').length,a_merchants:S.allMerchants.filter(m=>m.status==='PENDING').length}); }
  _shellBusy = true;
  renderMain();
  _shellBusy = false;
  updateCartBar();
}
// شريط السلة الثابت للعميل: يظهر لما يكون في السلة حاجة، وبيودّي على السلة مباشرة
function updateCartBar(){
  let el = document.getElementById('cartBar');
  const n = (S.role==='customer' && Array.isArray(S.cart)) ? S.cart.reduce((a,c)=>a+(c.quantity||0),0) : 0;
  // بيظهر بس على شاشة المتجر (المنتجات) وللعميل الداخل، ومش على الدخول ولا باقي الشاشات
  const authOpen = !document.getElementById('authScreen').classList.contains('hidden');
  const hide = !n || authOpen || S.tab!=='merchantPage';
  if(hide){ if(el) el.remove(); document.body.classList.remove('has-cartbar'); return; }
  if(!el){ el = document.createElement('button'); el.id = 'cartBar'; el.type = 'button'; el.onclick = ()=>go('cart'); document.body.appendChild(el); }
  el.innerHTML = '<span class="cb-info">السلة ('+n+')<b>'+fmtMoney(cartTotal())+'</b></span><span class="cb-go">اطلب الآن <i class="fa-solid fa-arrow-left"></i></span>';
  document.body.classList.add('has-cartbar');
  placeCartBar();
}
// بنقيس مكان شريط التنقل الفعلي (بيختلف حسب الجهاز والـ safe area) ونقعد الشريط فوقه بـ 10px
function placeCartBar(){
  const bn = document.getElementById('bottomNav');
  let off = 16;
  if(bn){
    const cs = getComputedStyle(bn);
    if(cs.position==='fixed'){ const r = bn.getBoundingClientRect(); if(r.height>0) off = Math.max(16, Math.round(window.innerHeight - r.top + 10)); }
  }
  document.documentElement.style.setProperty('--cb-bottom', off+'px');
}
window.addEventListener('resize', ()=>{ if(document.getElementById('cartBar')) placeCartBar(); });
window.goBack=()=>previousOr(routeURL(defaultTabForRole(),S.role,location.search)||'/');
// رابط الشاشة: صفحة المتجر بتتحفظ بـ ?store=<رقم> عشان الريفريش يرجّعها، وأي شاشة تانية بتشيل الباراميتر ده
function navURL(tab){
  const q=new URLSearchParams(location.search);
  if(tab==='merchantPage'&&S.role==='customer'&&S.activeMerchantId)q.set('store',S.activeMerchantId);else q.delete('store');
  const qs=q.toString()?'?'+q:'';
  return routeURL(tab,S.role,qs)||location.pathname+qs;
}
// الأكاديمية مالهاش منتجات ولا طلبات ولا كشف حساب ولا اشتراك متجر: أي طريق للشاشات دي (لينك مباشر أو رجوع أو hash) يرجّع للوحة الأكاديمية
var ACADEMY_BLOCKED_TABS=['m_products','m_orders','m_reports','m_statement','m_subscription'];
function guardAcademyTab(tab){return (S.role==='merchant'&&typeof Services!=='undefined'&&Services.isAcademy(S.myMerchant)&&ACADEMY_BLOCKED_TABS.includes(tab))?'m_dashboard':tab;}
window.go = (tab, opts)=>{
  tab=guardAcademyTab(tab);
  const previousTab=S.tab;
  if(typeof Services!=='undefined'&&S.role==='merchant'&&Services.isServiceProvider(S.myMerchant)&&['m_products','m_orders','m_reports','m_statement'].includes(tab)) tab='m_dashboard'; // شاشات المتجر مش للمزود
  S.tab = tab;
  if(tab==='mk_tools' && MARKETING_CONFIG.backendEnabled) S.settings.marketerToolsBackend=true;
  if(tab!=='browse') S.searchQuery='';
  window.scrollTo(0,0);
  // نضيف خطوة في تاريخ المتصفح عشان زرار الرجوع في الموبايل يرجع لآخر شاشة بدل ما يقفل التطبيق أو ميعملش حاجة
  // (opts.skipHistory بتتستخدم لما التنقل جاي أصلاً من ضغطة "رجوع" نفسها، عشان مانضيفش خطوة مكررة)
  if((!opts || !opts.skipHistory)&&(tab!==previousTab||(tab==='merchantPage'&&history.state?.activeMerchantId!==S.activeMerchantId)||(tab==='orderDetail'&&history.state?.viewOrderId!==S.viewOrderId))){
    try{ history.pushState({tab,localEntry:true,localDepth:(history.state?.localDepth||0)+1,activeMerchantId:S.activeMerchantId,viewOrderId:S.viewOrderId}, '', navURL(tab)); }catch(e){}
  }
  renderShell();
};
// دعم زرار الرجوع في الموبايل (وزرار رجوع المتصفح):
// لو فيه مودال مفتوح، يقفله بس من غير ما يغيّر الشاشة. لو مفيش، يرجع لآخر تبويب كان مفتوح.
window.addEventListener('popstate', (e)=>{
  if(!S.profile){Auth.switchTab(authRoute(location));return;}
  const modalWasOpen = !document.getElementById('modalRoot').classList.contains('hidden');
  if(modalWasOpen){
    document.getElementById('modalRoot').classList.add('hidden');
    document.getElementById('modalSheet').innerHTML='';
    if(!e.state?.tab)return;
  }
  if(!e.state && location.hash && !routeFromLocation(location,S.role)){ try{ history.replaceState({tab:S.tab},'',routeURL(S.tab,S.role,location.search)||location.pathname+location.search); }catch(_){} return; }   // hash غير صالح: خليك مكانك
  const tab = guardAcademyTab((e.state && e.state.tab) || routeFromLocation(location,S.role) || defaultTabForRole());
  if(tab==='home') S.searchQuery='';
  if(e.state?.activeMerchantId)S.activeMerchantId=e.state.activeMerchantId;if(e.state?.viewOrderId)S.viewOrderId=e.state.viewOrderId;
  S.tab = tab;
  if(tab!=='merchantPage'&&new URLSearchParams(location.search).has('store')){ try{ history.replaceState(history.state,'',navURL(tab)); }catch(_){} }
  renderShell();
});
// لو المستخدم غيّر الـ hash بإيده (أو فتح لينك فيه hash) من غير ما يعدّي على go()
window.addEventListener('hashchange', ()=>{
  if(!S.profile) return;
  const t = guardAcademyTab(routeFromLocation(location,S.role));
  if(t)history.replaceState({tab:t},'',routeURL(t,S.role,location.search));
  if(t && t!==S.tab){ if(t==='home') S.searchQuery=''; S.tab = t; window.scrollTo(0,0); renderShell(); }
});
// الشاشات اللي ينفع تتفتح من الـ hash لكل دور (الشاشات اللي محتاجة بيانات مختارة زي orderDetail/merchantPage مستثناة)
window.switchRoleMode = (toCustomer)=>{
  const real = S.realRole || S.role;
  if(!RoleMode.canShop(real) || !S.user) return;
  clearSubs();
  S.role = toCustomer ? 'customer' : real; S.shopping = !!toCustomer;
  S.searchQuery = '';
  recomputeMerchants();
  subscribeShared();
  if(S.role==='customer'){ subscribeCustomer(); subscribeRoleBadge(); loadDoorman(); }
  if(S.role==='merchant') subscribeMerchant();
  if(S.role==='marketer') subscribeMarketer();
  if(S.role==='delivery') subscribeDeliveryAgent();
  if(S.role==='merchant'&&!S.myMerchant){ const rm=(S._rawMerchants||[]).find(m=>m.id===S.profile.merchantId); if(rm) S.myMerchant=rm; }
  window.Program?.subscribe();
  S.tab = null; go(defaultTabForRole());
};
// صاحب الصفتين: «حسابك التاني» بيفتح لوحة المسوّق من غير ما صفته الأساسية تتغير.
window.switchMarketerMode = ()=>{
  if(!S.user || !MarketerRole.isMarketerAccount(S.profile)) return;
  clearSubs();
  S.role='marketer'; S.shopping=false; S.searchQuery='';
  recomputeMerchants(); subscribeShared(); subscribeMarketer();
  window.Program?.subscribe();
  S.tab=null; go('mk_dashboard');
};
function defaultTabForRole(){
  return S.role==='customer' ? 'home' : S.role==='marketer' ? 'mk_dashboard' : S.role==='merchant' ? 'm_dashboard' : S.role==='delivery' ? 'd_dashboard' : 'a_dashboard';
}
const NO_IMG = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F1E7DA"/><g fill="none" stroke="#C9401D" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><path d="M60 80h80l-8 60H68z"/><path d="M80 80a20 20 0 0 1 40 0"/></g></svg>');
const OK_IMG = new Set(), BAD_IMG = new Set();
document.addEventListener('error', (e)=>{ const t=e.target; if(t && t.tagName==='IMG' && !t.dataset.fb){ t.dataset.fb='1'; t.src=NO_IMG; } }, true);
function fixBrokenImages(root){
  (root||document).querySelectorAll('[style*="background-image"]').forEach(el=>{
    const mm = /url\(\s*['"]?([^'")]*)['"]?\s*\)/.exec(el.getAttribute('style')||''); if(!mm) return;
    const u = mm[1]; if(u.startsWith('data:')) return;
    const bad = ()=>{ el.style.backgroundImage = 'url("'+NO_IMG+'")'; };
    if(!u || BAD_IMG.has(u)) return bad();
    if(OK_IMG.has(u)) return;
    const im = new Image(); im.onload = ()=>OK_IMG.add(u); im.onerror = ()=>{ BAD_IMG.add(u); bad(); }; im.src = u;
  });
}
window.preloadSearch = ()=>{ try{ StoreSearch.preload(); }catch(e){} };
window.onSearch = (v)=>{ StoreSearch.preload(); S.searchQuery=v; renderMain(); };

let _shellBusy = false;
function render(){
  if(!S.profile || _shellBusy) return;
  try{ needProducts(); }catch(e){}
  renderShell();
}
['input','change'].forEach(t=>document.addEventListener(t,e=>{ if(S.tab==='a_settings' && e.target.closest && e.target.closest('#mainContent')) S._settingsDirty=true; },true));
function renderMain(){
  if(!S.profile) return;
  const el = document.getElementById('mainContent');
  if(!el) return;
  // بعد الدخول من رابط دعوة: لو في كود تعيين محفوظ، نفتح صندوق الكود مرة واحدة عشان الشخص يكمّل
  if(S.user&&!S._staffBoxAuto&&Services.academiesEnabled(S.settings)&&pendingStaffCode()){
    S._staffBoxAuto=true;
    setTimeout(()=>{ try{ const r=document.getElementById('modalRoot'); if(r&&!r.classList.contains('hidden')) return; profileMoreOpen('staff'); }catch(_){} },700);
  }
  // نحفظ موضع سكرول شريط الأقسام الأفقي قبل إعادة الرسم، عشان مايرجعش لأول الشريط
  // كل مرة نضغط على قسم أو نغيّر ترتيب/فلتر (كان بيحصل لأن innerHTML بيتغيّر بالكامل)
  const prevCatScroll = el.querySelector('.cat-scroll');
  const savedScrollLeft = prevCatScroll ? prevCatScroll.scrollLeft : null;
  const renderKey = `${S.role}:${S.tab}`;
  if(el.dataset.renderKey!==renderKey) S._settingsDirty=false;
  // مش بنعيد رسم صفحة الإعدادات وهو بيعدّل فيها (كان أي تحديث لحظي بيرجّع القيم القديمة قبل الحفظ).
  if(S.tab==='a_settings' && el.dataset.renderKey===renderKey && S._settingsDirty) return;
  const filterScroll = el.dataset.renderKey===renderKey
    ? [...el.querySelectorAll('.seg')].map(seg=>seg.scrollLeft) : [];
  if(S.tab==='designers'&&S.user&&!S.dzLoaded&&!S.dzLoading){ loadDesignerSection(); }
  if(S.tab==='basma'&&!S.basmaLoaded&&!S.basmaLoading){ loadBasma(); }
  // موديولات التاجر/المسوّق/الأدمن: بتتحمّل أول ما شاشتها تفتح بس
  if((S.tab==='m_products'||S.tab==='a_products') && !SharedCatalog) ensureCatalog().then(m=>{ if(m && (S.tab==='m_products'||S.tab==='a_products')) renderMain(); });
  if((S.tab==='mk_dashboard'||S.tab==='mk_tools') && !MarketerToolsMod) ensureMarketerTools().then(m=>{ if(m && (S.tab==='mk_dashboard'||S.tab==='mk_tools')) renderMain(); });
  if(S.tab==='a_mk_all_leads' && !LeadList) ensureLeadList().then(m=>{ if(m && S.tab==='a_mk_all_leads') renderMain(); });
  // إعدادات مساعد الدعم في لوحة الإدارة محتاجة الموديول — بنحمّله أول ما الأدمن يفتح الإعدادات
  if(S.role==='admin' && S.tab==='a_settings' && !SupportChat) ensureSupportChat().then(m=>{ if(m && S.tab==='a_settings') renderMain(); });
  if(S.tab==='jobs'||S.tab==='a_jobs'){
    if(!Jobs) ensureJobs().then(()=>{ if(Jobs&&(S.tab==='jobs'||S.tab==='a_jobs')) renderMain(); });
    else if(!Jobs.st.loaded&&!Jobs.st._loading){ Jobs.st._loading=true; Jobs.load().finally(()=>{Jobs.st._loading=false;}); }
  }
  if(S.tab==='jobs'&&S.user&&!JobAlerts.st.loaded&&!JobAlerts.st._loading){ JobAlerts.st._loading=true; JobAlerts.load().finally(()=>{JobAlerts.st._loading=false;}); }
  if(S.tab==='jobs'&&S.user&&JobAlerts.st.push===undefined&&!JobAlerts.st._pushLoading){ JobAlerts.st._pushLoading=true; JobAlerts.loadPush().finally(()=>{JobAlerts.st._pushLoading=false;}); }
  // تاب «المطبخ» و«اليوم» لمتاجر الأكل بس — لو حد وصلهم بلينك قديم أو تاب متخزن، نرجّعه للرئيسية
  if((S.tab==='m_kitchen'||S.tab==='m_today') && S.role==='merchant' && !isFoodStore(S.myMerchant)) S.tab='m_dashboard';
  const routes = {
    home: renderHome, basma: renderBasma, designers: renderDesigners, jobs: ()=>Jobs&&JobsMod?JobsMod.listHTML(Jobs.st,S.user&&S.user.uid,esc,JobAlertsMod.blockHTML(JobAlerts.st,esc),S.role==='admin'):jobsLoadingHTML(), a_jobs: ()=>Jobs&&JobsMod?JobsMod.adminHTML(Jobs.st,esc,S.allUsers):jobsLoadingHTML(), browse: renderBrowse, merchantPage: renderMerchantPage,
    cart: renderCart, checkout: renderCheckout, orders: renderOrders, orderDetail: renderOrderDetail, orderDone: renderOrderDone,
    profile: renderProfile, team: renderTeamPage, marketerBenefits:()=>S.role==='customer'?marketerBenefits({enabled:Program.enabled()}):'', addresses: renderAddresses, notifications: renderNotifications, wishlist: renderWishlist, recurringOrders: renderRecurringOrders, groupBuys: renderGroupBuys,
    services: renderServices, myBookings: renderMyBookings, m_schedule: renderProviderSchedule, m_students: renderProviderStudents, exam: exStudentView, helperStudents: renderHelperStudents,
    os_orders: renderStaffOrders, m_dashboard: renderMerchantDashboard, m_products: renderMerchantProducts, m_orders: renderMerchantOrders, m_kitchen: renderKitchen, m_today: renderToday, m_team: renderMerchantTeam, m_profile: renderMerchantProfile, m_reports: renderMerchantReports, m_ratings: renderMerchantRatings, m_statement:()=>renderMonthlyCommissionStatements(S.mySubOrders||[]),
    d_dashboard: renderDeliveryDashboard, d_history: renderDeliveryHistory, d_profile: renderDeliveryProfile,
    a_dashboard: ()=>adminScreen('renderAdminDashboard'), a_new_orders: renderAdminNewOrders, a_merchants: ()=>adminScreen('renderAdminMerchants'), a_providers: renderAdminProviders, a_categories: renderAdminCategories,
    a_products: ()=>adminScreen('renderAdminProducts'), a_orders: renderAdminOrders, a_recurring: renderAdminRecurringOrders, a_users: ()=>adminScreen('renderAdminUsers'),
    a_settlements: renderAdminSettlements, a_walkins: renderAdminWalkIns, a_settings: ()=>adminScreen('renderAdminSettings'), a_agents: renderAdminAgents, a_coupons: renderAdminCoupons,
    a_reports: renderAdminReports, a_audit: renderAdminAuditLog, a_outreach: renderAdminOutreach, a_publish: renderAdminPublish, a_mk_all_leads: renderAdminMarketerLeadsTab, a_marketers: ()=>adminScreen('renderAdminMarketers'), a_mk_leads: renderAdminMarketerLeads, a_dbsetup: renderAdminDbSetup, a_subscriptions: ()=>adminScreen('renderAdminSubscriptions'), m_subscription: renderMerchantSubscription,
    mk_dashboard: renderMarketerDashboard, mk_leads: renderMarketerLeads, mk_merchants: renderMarketerMerchants, mk_earnings: renderMarketerEarnings, mk_tools: ()=>MarketerTools.render()
  };
  const fn = routes[S.tab] || renderHome;
  const pageHtml = (S.role==='admin'?adminPageHeading(S.tab,isSuperAdmin()):'')+fn();
  el.innerHTML = (S.role==='merchant'&&Services.isServiceProvider(S.myMerchant)) ? Services.providerWords(pageHtml) : pageHtml;
  el.dataset.renderKey = renderKey;
  // Preserve each filter strip on selection and live refresh, then reveal only if needed.
  el.querySelectorAll('.seg').forEach((seg,index)=>{
    if(filterScroll[index]!=null) seg.scrollLeft = filterScroll[index];
    const active = seg.querySelector('button.active');
    if(!active) return;
    const box = seg.getBoundingClientRect(), item = active.getBoundingClientRect();
    const delta = item.left < box.left ? item.left-box.left-4 : item.right > box.right ? item.right-box.right+4 : 0;
    if(delta) seg.scrollBy({left:delta,behavior:'instant'});
  });
  // نرجّع موضع السكرول بعد ما الـ DOM يتحدّث
  if(savedScrollLeft!=null){
    const newCatScroll = el.querySelector('.cat-scroll');
    if(newCatScroll) newCatScroll.scrollLeft = savedScrollLeft;
  }
  try{ fixBrokenImages(el); }catch(e){}
  // refresh bottom nav active state + badges without full rebuild flicker
  document.querySelectorAll('#bottomNav .nav-btn').forEach(b=>{});
}
window.renderMain = renderMain;
// تحديث تلقائي للأسعار لما عرض محدود ينتهي (بدون ما نقاطع مودال مفتوح أو شاشة الدفع)
let _flashSig = '';
setInterval(()=>{
  try{
    const sig = (S.products||[]).filter(flashActive).map(p=>p.id).sort().join(',');
    const modalOpen = !document.getElementById('modalRoot').classList.contains('hidden');
    if(sig!==_flashSig){ const first=_flashSig===''&&sig===''; _flashSig=sig; if(!first && !modalOpen && S.tab!=='checkout') renderMain(); }
  }catch(e){}
}, 30000); // نفس سبب window.S: onclick="...;renderMain()" محتاجها على window

/* Category aliases preserve old product references until an admin runs the migration. */
function categoryFamily(name){
  const n = String(name||'').replace(/[أإآ]/g,'ا').replace(/\s+/g,' ').trim();
  if(['سوبر ماركت','سوبر ماركت ومؤن'].includes(n)) return 'grocery';
  if(['ادوات مكتبات','مكتبات وقرطاسية','ادوات مكتبية'].includes(n)) return 'stationery';
  return null;
}
function categoryIdsFor(id){
  const category = S.categories.find(c=>c.id===id);
  const family = categoryFamily(category?.name);
  return family ? S.categories.filter(c=>categoryFamily(c.name)===family).map(c=>c.id) : [id];
}
function displayCategories(){
  const seen = new Set();
  return S.categories.filter(c=>c.isActive!==false).flatMap(c=>{
    const family = categoryFamily(c.name);
    if(family && seen.has(family)) return [];
    if(family) seen.add(family);
    return [{...c, name:family==='grocery'?'سوبر ماركت':family==='stationery'?'أدوات مكتبية':c.name}];
  });
}

/* ================= HELPERS ================= */
const merchantSubOk = m => MerchantPlans.visibleMerchant(m,S.settings.subsEnforced);
// لو الرابط فيه ?store=<رقم> (ريفريش على صفحة متجر أو أكاديمية، أو لينك مشاركة) بنفتح الصفحة دي أول ما المتاجر والمزودين يكونوا جاهزين
/* ===== QR المحل: الزائر يمشي على اللينك، وبعد ما يسجّل دخوله يدخل الدور على طول ===== */
const TAKE_KEY='alababk_take';
function captureTakeIntent(){
  try{
    const p=new URLSearchParams(location.search), ch=p.get('take');
    if(ch&&/^[A-Za-z0-9_-]{1,120}$/.test(ch)) localStorage.setItem(TAKE_KEY,JSON.stringify({chair:ch,shop:p.get('store')||'',at:Date.now()}));
  }catch(e){}
}
function takeIntent(){
  try{ const o=JSON.parse(localStorage.getItem(TAKE_KEY)||'null'); if(!o||!o.chair||Date.now()-Number(o.at||0)>6*3600*1000){ localStorage.removeItem(TAKE_KEY); return null; } return o; }
  catch(e){ return null; }
}
let _takeBusy=false;
// خدمات الكرسي (ولو مفيش، خدمات المحل) — لينك الـQR مش بيعرف الخدمة، فبنجيبها من هنا
async function takeChairServices(chair,shop){
  try{
    const sd=await getDoc(doc(db,'serviceItems',chair));
    let items=sd.exists()?(sd.data().items||[]):[];
    if(!(Array.isArray(items)&&items.length)&&shop&&shop!==chair){ const ss=await getDoc(doc(db,'serviceItems',shop)); if(ss.exists()) items=ss.data().items||[]; }
    return (Array.isArray(items)?items:[]).filter(x=>x&&x.name&&Number(x.minutes)>0);
  }catch(e){ return []; }
}
async function queueAutoTake(){
  const it=takeIntent(); if(!it||!S.user||_takeBusy) return false;
  _takeBusy=true;
  try{
    const items=await takeChairServices(it.chair,it.shop||'');
    if(!items.length){ localStorage.removeItem(TAKE_KEY); UI.toast('الحلاق لسه ماضافش خدماته'); return false; }
    // خدمة واحدة → بناخدها على طول. أكتر من واحدة → الزبون يختار من صفحة المحل
    if(items.length>1){ localStorage.removeItem(TAKE_KEY); if(it.shop){ try{ S.activeMerchantId=it.shop; S.openedRequestedStore=true; go('merchantPage'); }catch(e){} } UI.toast('اختار الخدمة الأول، وبعدها اضغط «احجز دوري»'); return false; }
    const r=await queueTakeTurn(it.chair,it.shop||'',items[0].name);
    localStorage.removeItem(TAKE_KEY);
    UI.toast('انت في الدور، رقمك '+r.number+' ✅');
    if(it.shop){ try{ S.activeMerchantId=it.shop; S.openedRequestedStore=true; go('merchantPage'); }catch(e){} }
    return true;
  }catch(e){
    localStorage.removeItem(TAKE_KEY);
    UI.toast(e&&e.message?e.message:'تعذّر أخذ الدور');
    return false;
  }finally{ _takeBusy=false; }
}
captureTakeIntent();
function openRequestedStore(){
  const requested=new URLSearchParams(location.search).get('store');
  if(S.role!=='customer' || S.openedRequestedStore || !/^[A-Za-z0-9_-]{1,100}$/.test(requested||'')) return;
  if(S.merchants.some(m=>m.id===requested)||(S.providers||[]).some(m=>m.id===requested)){S.openedRequestedStore=true;openMerchant(requested);return;}
  // اللينك لمحل موجود بس مش متاح (اشتراكه مش ساري): نقول للزبون السبب بدل ما يتحوّل للرئيسية من غير كلام
  const raw=(S._rawMerchants||S.allMerchants||[]).find(m=>m.id===requested);
  if(raw&&!merchantSubOk(raw)){ S.openedRequestedStore=true; UI.toast('المحل مش متاح دلوقتي — اشتراكه مش ساري'); }
}
// صور المتاجر بقت في مستند منفصل (publicStoreMedia). بنجيب صور المتاجر الظاهرة بس،
// ولو المستند مش موجود أو القواعد لسه مش منشورة بنفضل على حقول البروفايل القديمة.
const MEDIA_KEYS=['logoUrl','coverUrl','coverMobileUrl'];
let _mediaBusy=false;
async function hydrateMerchantMedia(){
  if(_mediaBusy) return;
  const seen=new Set(), pool=[];
  const push=arr=>{ for(const m of (arr||[])){ if(m&&m.id&&!seen.has(String(m.id))){ seen.add(String(m.id)); pool.push(m); } } };
  push((S.merchants||[]).slice(0,12));
  if(S.myMerchant) push([S.myMerchant]);
  if(S.role==='admin') push((S._rawMerchants||[]).slice(0,20));
  const list=pool.filter(m=>!m.logoUrl);
  if(!list.length) return;
  // v380: طلب واحد لكل 10 متاجر بدل طلب لكل متجر (كانت لحد 13+ طلب على الشبكة البطيئة).
  // أي مستند مش موجود أو القراءة اترفضت بيسيب حقول البروفايل زي ما هي — نفس شبكة الأمان القديمة.
  _mediaBusy=true; let changed=false;
  try{
    const byId=new Map(list.map(m=>[String(m.id),m]));
    const ids=list.map(m=>String(m.id));
    for(let i=0;i<ids.length;i+=10){
      const chunk=ids.slice(i,i+10);
      try{
        const snap=await getDocs(query(collection(db,'publicStoreMedia'),where(documentId(),'in',chunk)));
        snap.forEach(d=>{
          const m=byId.get(String(d.id)); if(!m) return;
          const md=d.data()||{};
          for(const k of MEDIA_KEYS){ if(!m[k]&&typeof md[k]==='string'&&md[k].trim()){ m[k]=md[k]; changed=true; } }
        });
      }catch(e){ /* fallback: حقول البروفايل */ }
    }
  } finally { _mediaBusy=false; }
  if(changed){ try{ if(S.tab==='home'||S.tab==='browse') renderMain(); }catch(e){} }
}
function recomputeMerchants(){
  // v301: نفس قايمة الإخفاء بتاعة الزوار بتتطبق على العميل المسجّل كمان (كانت للزوار بس، فالمخفي كان لسه بيظهر للعميل).
  // الإدارة وصاحب النشاط نفسه بيفضلوا شايفينه.
  const hid=guestHiddenSet();
  const keepVisible=m=>S.role==='admin'||!!(S.user&&((m.ownerId&&m.ownerId===S.user.uid)||(S.profile&&S.profile.merchantId===m.id)));
  const ok=(S._rawMerchants||[]).filter(merchantSubOk)
    .filter(m=>!(S.shopping&&RoleMode.ownStoreBlocked(S.realRole,S.profile,m.id)))
    .filter(m=>!hid.has(String(m.id))||keepVisible(m));
  S.merchants = ok.filter(m=>!Services.isServiceProvider(m));
  S.providers = Services.servicesEnabled(S.settings)?ok.filter(m=>Services.isServiceProvider(m)):[];
  hydrateMerchantMedia();
}
const getMerchant = id => S.merchants.find(m=>m.id===id) || (S.providers||[]).find(m=>m.id===id) || S.allMerchants.find(m=>m.id===id) || (S._chairM||{})[id];
const getProduct = id => S.products.find(p=>p.id===id);
const getCategory = id => S.categories.find(c=>c.id===id);
function activeProducts(){ return S.products.filter(p=>p.isActive && MerchantPlans.canOrder(getMerchant(p.merchantId),S.settings.subsEnforced)); }
function cartLines(){ return S.cart.map(c=>({...c, product:getProduct(c.productId)})).filter(l=>l.product); }
// المقاسات: المنتج العادي مالوش مقاسات، والتصميم المعتمد بياخد مقاساته من خريطة sizes.
function productSizes(p){ return p && p.sizes && typeof p.sizes==='object' ? Designs.sizeList(p) : []; }
// خيارات المنتج: لو المنتج عنده خيارات (حجم/وزن/باقة) بنستخدمها، وإلا بنحوّل مقاسات التصميم لخيارات.
function productOptions(p){
  const list = Options.optionsOf(p);
  if(list.length) return list.map(o=>({...o, isSize:false}));
  return productSizes(p).map(k=>({key:k, label:k, price:Designs.sizePriceOf(p,k), stock:Number(p.stock)||0, isSize:true}));
}
function optionOf(p, key){ return productOptions(p).find(o=>o.key===String(key==null?'':key)) || null; }
// سعر السطر = سعر المقاس لو محدد، وإلا سعر المنتج بعد الخصومات.
function linePrice(l){ const p = l && l.product; if(!p) return 0; const sp = l.size ? (Options.optionPrice(p, l.size) || Designs.sizePriceOf(p, l.size)) : 0; return sp > 0 ? sp : effPrice(p); }
function sizeTag(it){
  const parts=[];
  if(it && it.color) parts.push('لون '+String(it.color));
  if(it && it.size){
    const op = it.product ? Options.optionByKey(it.product, it.size) : null;
    parts.push(op ? op.label : 'مقاس '+String(it.size));
  }
  return parts.length ? ' · '+parts.join(' · ') : '';
}
function cartTotal(){ return cartLines().reduce((a,l)=>a+linePrice(l)*l.quantity,0); }
/* ===== خصم أول طلب ===== */
function firstOrderPercent(){ return Math.max(0, Math.min(100, Number(S.settings.firstOrderDiscountPercent)||0)); }
function firstOrderEligible(){
  if(!S.user || firstOrderPercent()<=0) return false;
  const p=S.profile||{};
  if(p.firstOrderUsedAt) return false;
  const counted = typeof p.ordersCount==='number' && Number.isFinite(p.ordersCount);
  if(counted && p.ordersCount>0) return false;
  if((S.myOrders||[]).length) return false;
  // حساب قديم من غير عدّاد: ما نقررش قبل ما الطلبات تتحمّل، عشان ما نعرضش خصم مش من حقه
  if(!counted && !S.myOrdersLoaded) return false;
  return true;
}

/* ===== الطلب على واتساب (منيو) — بيتفعّل من الإدارة لمتجر معيّن ===== */
function waDigits(v){ return String(v==null?'':v).replace(/[^0-9]/g,''); }
// فروع المتجر اللي لها رقم: [{name, whatsapp}]
function waBranches(m){
  const out=[];
  const list=(m&&Array.isArray(m.branches))?m.branches:[];
  list.forEach(b=>{
    if(!b) return;
    const nm=String(b.name||'').trim(); if(!nm) return;
    const phones=(Array.isArray(b.phones)?b.phones:[]).map(x=>String(x==null?'':x).trim()).filter(x=>x);
    out.push({name:nm, address:String(b.address||'').trim(), phones:phones, whatsapp:waDigits(b.whatsapp)});
  });
  return out;
}
function isWaStore(m){
  if(!m || m.waOrders!==true) return false;
  if(waDigits(m.waWhatsapp).length>=8) return true;
  return waBranches(m).some(b=>b.whatsapp.length>=8);
}
// رقم واتساب الفرع المختار. مفيش تحويل بين الفروع: فرع من غير رقم واتساب مبيتبعتش عليه
// طلب ولا بياخد رقم فرع تاني. رقم المتجر (m.waWhatsapp) بيتستخدم بس للمتاجر اللي ملهاش فروع.
function waTargetNumber(m, branchName){
  const br=waBranches(m);
  if(br.length){
    const pick=br.find(b=>b.name===(branchName||''));
    return (pick && pick.whatsapp.length>=8)?pick.whatsapp:'';
  }
  const store=waDigits(m&&m.waWhatsapp);
  return store.length>=8?store:'';
}
function waDefaultBranch(m){
  const br=waBranches(m);
  if(!br.length) return '';
  const withNum=br.find(b=>b.whatsapp.length>=8);
  return (withNum||br[0]).name;
}
window.waPickBranch=(mid,name)=>{ S._waBranch=Object.assign({},S._waBranch||{},{[mid]:name}); renderMain(); };
function waMoney(n){ const v=Math.round(Number(n)||0); return v.toLocaleString('en-US')+' جنيه'; }
function waOrderMessage(m, branchName, items){
  const lines=[];
  lines.push('طلب جديد من على بابك');
  lines.push('المتجر: '+(m&&m.businessName?m.businessName:'')+(branchName?' — فرع '+branchName:''));
  lines.push('—'.repeat(12));
  let total=0;
  (items||[]).forEach(l=>{
    const p=l.product||{}; const qty=Number(l.quantity)||0;
    const optUnit=l.size?(Options.optionPrice(p,l.size)||Designs.sizePriceOf(p,l.size)):0;
    const unit=optUnit>0?optUnit:effPrice(p);
    const optName=l.size?(Options.optionByKey(p,l.size)?Options.optionByKey(p,l.size).label:'مقاس '+l.size):'';
    total+=unit*qty;
    lines.push(qty+' × '+(p.title||'')+(l.color?' (لون '+l.color+')':'')+(optName?' — '+optName:'')+' — '+waMoney(unit*qty));
  });
  lines.push('—'.repeat(12));
  // التاجر لازم يشوف نفس أرقام الزبون: إجمالي الأصناف + التوصيل + الإجمالي اللي هيتدفع.
  const groups={}; cartLines().forEach(l=>{ (groups[l.product.merchantId]=groups[l.product.merchantId]||[]).push(l); });
  const storeCount=chargeableStoreCount(Object.keys(groups));
  const fee=(String(S.fulfill||'DELIVERY')==='DELIVERY' && storeCount<2)?cartDeliveryQuote(storeCount).net:0;
  lines.push('إجمالي الأصناف: '+waMoney(total));
  if(storeCount>1) lines.push('التوصيل: بيتحسب على السلة كلها ('+storeCount+' متاجر) ومش داخل الرقم ده');
  else if(fee>0) lines.push('التوصيل: '+waMoney(fee));
  lines.push('الإجمالي اللي الزبون هيدفعه: '+waMoney(total+fee)+(storeCount>1?' + التوصيل':''));
  const nm=((S.profile&&S.profile.firstName)||'')+' '+((S.profile&&S.profile.lastName)||'');
  if(nm.trim()) lines.push('الاسم: '+nm.trim());
  if(S.profile&&S.profile.phone) lines.push('الموبايل: '+String(S.profile.phone));
  const notesEl=document.getElementById('orderNotes');
  const notes=notesEl?String(notesEl.value||'').trim():'';
  if(notes) lines.push('ملاحظات: '+notes);
  return lines.join('\n');
}
window.sendWaOrder=(mid)=>{
  const m=getMerchant(mid);
  if(!m) return;
  const sel=(S._waBranch&&S._waBranch[mid])||waDefaultBranch(m);
  const num=waTargetNumber(m, sel);
  if(!num){ UI.toast('الفرع ده مش بيستقبل طلبات على واتساب — كلّمه بالتليفون'); return; }
  const items=cartLines().filter(l=>l.product.merchantId===mid);
  if(!items.length) return;
  const msg=waOrderMessage(m, sel, items);
  const url='https://wa.me/'+num+'?text='+encodeURIComponent(msg);
  try{ window.open(url,'_blank','noopener'); }catch(e){ location.href=url; }
};
// كارت المتجر في صفحة الطلب: يختار الفرع وبيانات الطلب قبل ما يبعته واتساب.
function waOrderCardHTML(mid, items, subtotal){
  const m=getMerchant(mid); if(!m) return '';
  const br=waBranches(m);
  const sel=(S._waBranch&&S._waBranch[mid])||waDefaultBranch(m);
  const num=waTargetNumber(m, sel);
  return `<div class="card" style="margin-top:14px;border-color:var(--whatsapp)">
    <h3 style="margin:0 0 6px;font-size:15.5px">${num?`<i class="fa-brands fa-whatsapp" style="color:var(--whatsapp)"></i>`:`<i class="fa-solid fa-phone" style="color:var(--teal)"></i>`} ${esc(m.businessName||'المتجر')} — ${num?'الطلب على واتساب':'الطلب من الفرع'}</h3>
    <p style="font-size:12.5px;line-height:1.8;color:var(--ink-soft);margin:0 0 10px">${num?'الطلب ده بيتبعت للمتجر على واتساب، مش بيتسجل أوردر على الموقع، ومفيش دفع أونلاين.':'الفرع ده بيستقبل الطلبات بالتليفون، ومفيش دفع أونلاين.'}</p>
    ${br.length?`<div style="margin:0 0 10px"><div style="font-size:12.5px;font-weight:800;margin-bottom:6px">اختار الفرع</div><div style="display:flex;gap:8px;flex-wrap:wrap">${br.map(b=>`<button type="button" class="btn btn-ghost btn-sm" style="width:auto;${b.name===sel?'border-color:var(--teal);color:var(--teal);font-weight:800':''}" onclick="waPickBranch('${esc(mid)}','${esc(b.name)}')">${esc(b.name)}${b.whatsapp.length>=8?'':' (اتصال بس)'}</button>`).join('')}</div>
      ${(()=>{ const cur=br.find(b=>b.name===sel); if(!cur) return ''; return `<div style="margin-top:8px;font-size:12.5px;line-height:1.9;background:var(--teal-tint);border-radius:10px;padding:8px 10px">${cur.address?`<div><i class="fa-solid fa-location-dot"></i> ${esc(cur.address)}</div>`:''}${cur.phones.length?`<div><i class="fa-solid fa-phone"></i> ${cur.phones.map(p=>`<a href="tel:${esc(p)}" style="color:var(--teal);font-weight:700" dir="ltr">${esc(p)}</a>`).join(' · ')}</div>`:''}</div>`; })()}
    </div>`:''}
    <div style="font-size:12.5px;line-height:1.9">${(items||[]).map(l=>`<div class="row-between"><span>${esc(l.product.title)}${esc(sizeTag(l))} × ${l.quantity}</span><span>${fmtMoney(linePrice(l)*l.quantity)}</span></div>`).join('')}</div>
    <div class="summary-row" style="font-weight:800;margin-top:6px"><span>الإجمالي</span><span>${fmtMoney(subtotal)}</span></div>
    ${num
      ? `<button class="btn" style="width:100%;margin-top:10px;background:var(--whatsapp);color:#fff" onclick="sendWaOrder('${esc(mid)}')"><i class="fa-brands fa-whatsapp"></i> ابعت الطلب على واتساب</button>`
      : (()=>{ const cur=br.find(b=>b.name===sel)||{}; const ph=(cur.phones||[]);
          return ph.length
            ? `<div class="hint-box" style="margin:10px 0 0"><i class="fa-solid fa-circle-info"></i> الفرع ده مش بيستقبل طلبات على واتساب. كلّمه بالتليفون وحدّد طلبك.</div>
               <a class="btn" style="width:100%;margin-top:8px;background:var(--teal);color:#fff;text-decoration:none;text-align:center" href="tel:${esc(ph[0])}"><i class="fa-solid fa-phone"></i> اتصل بالفرع · <span dir="ltr">${esc(ph[0])}</span></a>
               ${ph.length>1?`<p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0">أرقام تانية: ${ph.slice(1).map(x=>`<a href="tel:${esc(x)}" style="color:var(--teal);font-weight:700" dir="ltr">${esc(x)}</a>`).join(' · ')}</p>`:''}`
            : `<p style="font-size:12px;color:var(--danger);margin:6px 0 0">الفرع ده مش بيستقبل طلبات على واتساب ومفيش رقم تليفون متسجل — اختار فرع تاني.</p>`; })()}
    ${br.length?'':(num?'':`<p style="font-size:12px;color:var(--danger);margin:6px 0 0">مفيش رقم واتساب متسجل للمتجر ده — كلّم الدعم.</p>`)}
  </div>`;
}

// لما نقط كل متجر تتفتح: الرصيد العام القديم (loyaltyPoints) ما بقاش بيتحسب، ورصيد الدعوة من المنصة في حقل منفصل (inviteCredit) بيبدأ من صفر
const creditField = ()=> FeatureFlags.isOn(S.settings,'storePointsEnabled') ? 'inviteCredit' : 'loyaltyPoints';
const myCredit = ()=> (S.profile && Number(S.profile[creditField()])) || 0;
// نقاط المتجر عند الدفع (التاجر هو اللي بيتحمّل الخصم). مقفولة لحد ما الأدمن يفتح storePointsEnabled و storePointsRedeemEnabled
const spOn = ()=> FeatureFlags.isOn(S.settings,'storePointsEnabled') && FeatureFlags.isOn(S.settings,'storePointsRedeemEnabled') && !!S.user;
function spEnsureLoaded(){
  if(!spOn() || S.storePtsLoaded || S.storePtsLoading) return;
  S.storePtsLoading=true;
  getDocs(collection(db,'users',S.user.uid,'storePoints')).then(snap=>{ S.storePts=snap.docs.map(d=>({id:d.id,...d.data()})); }).catch(e=>{ console.error('storePoints load failed',e); S.storePts=[]; }).finally(()=>{ S.storePtsLoaded=true; S.storePtsLoading=false; renderMain(); });
}
function spGoodsBy(){ const g={}; cartLines().forEach(l=>{ const id=l.product.merchantId; g[id]=(g[id]||0)+linePrice(l)*l.quantity; }); return g; }
function spPlan(){
  if(!spOn()) return {byStore:{},total:0};
  const goodsBy=spGoodsBy(), cfgBy={}, balances={};
  Object.keys(goodsBy).forEach(id=>{ const m=getMerchant(id); cfgBy[id]=m&&m.storePoints; });
  (S.storePts||[]).forEach(x=>{ balances[x.id]=x.points||0; });
  return StorePoints.planCart({use:S.storePtsUse||{}, balances, goodsBy, cfgBy});
}
window.toggleStorePts = mid=>{ S.storePtsUse=S.storePtsUse||{}; S.storePtsUse[mid]=!S.storePtsUse[mid]; refreshDiscounts(); renderMain(); };
function cartMerchantCount(){ return new Set(cartLines().map(l=>l.product.merchantId)).size; }
// متاجر الموقع: التوصيل بيتظبط مع التاجر مباشرة، فمش بيتحسب عليها رسوم توصيل من المنطقة.
function chargeableStoreCount(ids){ return (ids||[]).filter(mid=>!MerchantPlans.isSiteStore(getMerchant(mid))).length; }
function cartChargeableCount(){ return chargeableStoreCount([...new Set(cartLines().map(l=>l.product.merchantId))]); }
function cartHasSiteStore(){ return cartLines().some(l=>MerchantPlans.isSiteStore(getMerchant(l.product.merchantId))); }
function cartDeliveryQuote(count){
  const q = DeliveryBatch.deliveryQuote(count==null?cartChargeableCount():count, S.settings.defaultDeliveryFee||0, S.settings.multiStoreDeliveryDiscountPercent);
  return DeliverySub.applySub(q, S.profile, S.settings, cartTotal(), nowMs());
}
function deliverySubRows(q){
  if(q.subDiscount>0) return `<div class="summary-row" style="color:var(--success)"><span><i class="fa-solid fa-crown"></i> ${q.subFree?'اشتراك التوصيل: توصيل مجاني':'خصم اشتراك التوصيل'} (مرة كل 7 أيام)</span><span>-${fmtMoney(q.subDiscount)}</span></div>`;
  const st=q.subState; if(st&&st.active&&st.usedThis) return `<div class="summary-row" style="color:var(--ink-soft);font-size:12px"><span>خصم اشتراك التوصيل اتستخدم، الجاي ${new Date(st.nextAt).toLocaleDateString('ar-EG')}</span><span></span></div>`;
  if(st&&st.active&&st.cfg.minOrder>0) return `<div class="summary-row" style="color:var(--ink-soft);font-size:12px"><span>خصم اشتراك التوصيل بيبدأ من طلب ${fmtMoney(st.cfg.minOrder)}</span><span></span></div>`;
  return '';
}
function deliveryFeeRows(q){
  const siteNote=cartHasSiteStore()?`<div class="summary-row" style="color:var(--ink-soft);font-size:12px"><span>طلبات متاجر الموقع: التوصيل بيتظبط مع التاجر مباشرة (شحن أو اتفاق)، ومش محسوب عليها رسوم توصيل</span><span></span></div>`:'';
  if(q.storeCount<2) return siteNote+`<div class="summary-row"><span>رسوم التوصيل</span><span>${fmtMoney(q.net+(q.subDiscount||0))}</span></div>${deliverySubRows(q)}`;
  return siteNote+`<div class="summary-row"><span>رسوم التوصيل (${q.storeCount} متاجر × ${fmtMoney(q.baseFee)})</span><span>${fmtMoney(q.gross)}</span></div>
      ${q.discount>0?`<div class="summary-row delivery-discount-row" style="color:var(--success)"><span>خصم توصيل متعدد المتاجر (${q.percent}%)</span><span>-${fmtMoney(q.discount)}</span></div>`:''}
      <div class="summary-row"><span>رسوم التوصيل بعد الخصم (مندوب واحد)</span><span>${fmtMoney(q.net+(q.subDiscount||0))}</span></div>${deliverySubRows(q)}`;
}

/* ================= RECURRING (WEEKLY) ORDERS ================= */
const WEEKDAY_NAMES = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function currentWeekKey(d=new Date()){
  // مفتاح فريد للأسبوع الحالي (سنة + رقم أسبوع) عشان نمنع تكرار نفس التذكير أكتر من مرة في نفس الأسبوع
  const onejan = new Date(d.getFullYear(),0,1);
  const week = Math.ceil((((d - onejan) / 86400000) + onejan.getDay()+1)/7);
  return `${d.getFullYear()}-W${week}`;
}
window.openRecurringSetup = (pid)=>{
  const p = getProduct(pid); if(!p) return;
  if(productSizes(p).length){ UI.toast('المنتج ده بمقاسات — اطلبه من صفحة المنتج'); return; }
  if(!S.myAddresses.length){ UI.closeModal(); UI.toast('ضيف عنوان توصيل الأول من صفحة حسابي'); return; }
  const addrOptions = S.myAddresses.map(a=>`<option value="${a._id}">${esc(a.label||'عنوان')} - ${esc(a.fullAddressText)}</option>`).join('');
  UI.openModal(`
    <div class="modal-head"><h3>طلب أسبوعي ثابت</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:13px;color:var(--ink-soft);margin:0 0 14px">هنفكّرك كل أسبوع في اليوم اللي تحدده بـ"${esc(p.title)}"، وتأكد الطلب بضغطة واحدة — مش هيتحصّل منك حاجة أوتوماتيك.</p>
    <div class="field"><label>المنتج</label><input value="${esc(p.title)}" disabled></div>
    <div class="field"><label>الكمية</label><input type="number" id="recQty" value="1" min="1"></div>
    <div class="field"><label>يوم الأسبوع</label>
      <select id="recDay">${WEEKDAY_NAMES.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select>
    </div>
    <div class="field"><label>عنوان التوصيل</label><select id="recAddr">${addrOptions}</select></div>
    <button class="btn btn-primary" onclick="saveRecurring('${pid}')"><i class="fa-solid fa-repeat"></i> تفعيل التذكير الأسبوعي</button>
  `);
};
window.saveRecurring = async (pid)=>{
  const p = getProduct(pid); if(!p) return;
  const qty = Math.max(1, parseInt(document.getElementById('recQty').value)||1);
  const dayOfWeek = parseInt(document.getElementById('recDay').value);
  const addrId = document.getElementById('recAddr').value;
  const addr = S.myAddresses.find(a=>a._id===addrId);
  try{
    await addDoc(collection(db,'recurringOrders'), {
      customerId:S.user.uid, customerName:(S.profile.firstName+' '+S.profile.lastName).trim(), customerPhone:S.profile.phone,
      productId:pid, productTitle:p.title, productImage:StorePhoto.orderImage(p.imageUrl), merchantId:p.merchantId, price:effPrice(p),
      quantity:qty, dayOfWeek, addressId:addrId, addressText: addr?addr.fullAddressText:'',
      status:'ACTIVE', lastHandledWeek:null, createdAt: nowMs()
    });
    UI.closeModal();
    UI.toast(`تمام، هنفكّرك كل ${WEEKDAY_NAMES[dayOfWeek]} بـ"${p.title}" 🔁`);
  }catch(err){ UI.toast('حصل خطأ: '+(err&&err.message?err.message:err)); }
};
window.editRecurring = (id)=>{
  const r = (S.myRecurringOrders||[]).find(x=>x._id===id); if(!r) return;
  const addrOptions = S.myAddresses.map(a=>`<option value="${a._id}" ${a._id===r.addressId?'selected':''}>${esc(a.label||'عنوان')} - ${esc(a.fullAddressText)}</option>`).join('');
  UI.openModal(`
    <div class="modal-head"><h3>تعديل الطلب الثابت</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>المنتج</label><input value="${esc(r.productTitle)}" disabled></div>
    <div class="field"><label>الكمية</label><input type="number" id="recQty" value="${r.quantity}" min="1"></div>
    <div class="field"><label>يوم الأسبوع</label><select id="recDay">${WEEKDAY_NAMES.map((n,i)=>`<option value="${i}" ${i===r.dayOfWeek?'selected':''}>${n}</option>`).join('')}</select></div>
    <div class="field"><label>عنوان التوصيل</label><select id="recAddr">${addrOptions}</select></div>
    <button class="btn btn-primary" onclick="saveRecurringEdit('${id}')">حفظ التعديل</button>`);
};
window.saveRecurringEdit = async (id)=>{
  const qty = Math.max(1, parseInt(document.getElementById('recQty').value)||1);
  const dayOfWeek = parseInt(document.getElementById('recDay').value);
  const addrId = document.getElementById('recAddr').value;
  const addr = S.myAddresses.find(a=>a._id===addrId);
  try{ await updateDoc(doc(db,'recurringOrders',id), { quantity:qty, dayOfWeek, addressId:addrId, addressText: addr?addr.fullAddressText:'' }); UI.closeModal(); UI.toast('تم حفظ التعديل ✅'); }
  catch(err){ UI.toast('حصل خطأ: '+(err&&err.message?err.message:err)); }
};
window.pauseRecurring = async (id, status)=>{
  await updateDoc(doc(db,'recurringOrders',id), { status });
  UI.toast(status==='PAUSED' ? 'تم إيقاف التذكير مؤقتًا' : 'تم تفعيل التذكير');
};
window.deleteRecurringOrder = async (id)=>{
  if(!await uiConfirm('متأكد إنك عايز تلغي الطلب الأسبوعي الثابت ده؟')) return;
  await deleteDoc(doc(db,'recurringOrders',id));
  UI.toast('تم الإلغاء');
};
// تذكيرات اليوم: الطلبات الأسبوعية اللي يومها النهاردة ولسه ما اتعاملشي معاها في الأسبوع الحالي
function todaysRecurringReminders(){
  const today = new Date().getDay();
  const wk = currentWeekKey();
  return (S.myRecurringOrders||[]).filter(r=>r.status==='ACTIVE' && r.dayOfWeek===today && r.lastHandledWeek!==wk);
}
window.confirmRecurringOrder = async (id)=>{
  const r = (S.myRecurringOrders||[]).find(x=>x._id===id); if(!r) return;
  const p = getProduct(r.productId);
  if(!p || !p.isActive){ UI.toast('عذرًا، المنتج ده مش متاح حاليًا'); await updateDoc(doc(db,'recurringOrders',id), {lastHandledWeek: currentWeekKey()}); render(); return; }
  try{
    const orderId = newOrderId();
    const subId = `SUB-${orderId}-1`;
    const m = getMerchant(r.merchantId);
    await runTransaction(db, async (tx)=>{
      const pRef = doc(db,'products', r.productId);
      const pSnap = await tx.get(pRef);
      const currentStock = pSnap.exists() ? (pSnap.data().stock||0) : 0;
      const md=await tx.get(doc(db,'merchants',r.merchantId));
      const m=md.exists()?md.data():null;
      if(!MerchantPlans.canOrder(m,S.settings.subsEnforced)) throw new Error('المتجر لا يستقبل طلبات حاليًا');
      if(currentStock < r.quantity){ throw new Error(`عذرًا، الكمية المتاحة من "${r.productTitle}" أصبحت ${currentStock} فقط`); }
      tx.set(doc(db,'orders',orderId), {
        id:orderId, customerId:S.user.uid, customerName:r.customerName, customerPhone:r.customerPhone,
        deliveryAddress:r.addressText, notes:'طلب أسبوعي ثابت',
        subtotal:effPrice(p)*r.quantity, deliveryFee:S.settings.defaultDeliveryFee||0, discount:0, couponCode:null, couponDiscount:0,
        pointsRedeemed:0, pointsDiscount:0, total:(effPrice(p)*r.quantity)+(S.settings.defaultDeliveryFee||0),
        status:orderInit().status, paymentMethod:'الدفع نقدًا عند الاستلام (COD)', merchantCount:1,
        subOrderIds:[subId], isRecurring:true, createdAt: nowMs()
      });
      tx.set(doc(db,'subOrders',subId), {
        id:subId, parentOrderId:orderId, merchantId:r.merchantId, merchantName:m?m.businessName:'', merchantWhatsapp:'',
        subtotal:effPrice(p)*r.quantity,...MerchantPlans.feeSnapshot(m,effPrice(p)*r.quantity), status:orderInit().status, ...orderInit().sub,
        customerId:S.user.uid, customerName:r.customerName, customerPhone:r.customerPhone,
        deliveryAddress:r.addressText, notes:'طلب أسبوعي ثابت', createdAt: nowMs(),
        items:[{productId:r.productId, productTitle:r.productTitle, price:effPrice(p), quantity:r.quantity}]
      });
      tx.update(pRef, { stock: increment(-r.quantity) });
      tx.update(doc(db,'recurringOrders',id), { lastHandledWeek: currentWeekKey() });
    });
    notifyMerchantAuto(orderId, r.merchantId);
    UI.toast('تم تأكيد طلبك الأسبوعي ✅');
  }catch(err){ UI.toast(err && err.message ? err.message : 'حصل خطأ أثناء تأكيد الطلب'); }
};
window.skipRecurringOrder = async (id)=>{
  await updateDoc(doc(db,'recurringOrders',id), { lastHandledWeek: currentWeekKey() });
  UI.toast('تم تخطي الأسبوع ده، هنفكّرك تاني الأسبوع الجاي');
};
function renderRecurringOrders(){
  const list = S.myRecurringOrders||[];
  if(!list.length) return emptyState('fa-repeat','لا يوجد طلبات أسبوعية ثابتة بعد','من صفحة أي منتج، اضغط «اطلبه كل أسبوع» عشان تفعّل التذكير');
  return `<div class="list-gap">${list.map(r=>`
    <div class="card">
      <div class="row-between"><b style="font-size:14px">${esc(r.productTitle)}</b><span class="status-pill ${r.status==='ACTIVE'?'status-active':'status-suspended'}">${r.status==='ACTIVE'?'مفعّل':'موقّف'}</span></div>
      <p style="font-size:12px;color:var(--ink-soft);margin:6px 0"><i class="fa-solid fa-calendar-day"></i> كل ${WEEKDAY_NAMES[r.dayOfWeek]} · الكمية ${r.quantity} · ${esc(r.addressText||'')}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-ghost btn-sm" style="width:auto;flex:1" onclick="pauseRecurring('${r._id}','${r.status==='ACTIVE'?'PAUSED':'ACTIVE'}')">${r.status==='ACTIVE'?'إيقاف مؤقت':'إعادة تفعيل'}</button>
        <button class="btn btn-ghost btn-sm" style="width:auto" onclick="editRecurring('${r._id}')"><i class="fa-solid fa-pen"></i> تعديل</button>
        <button class="btn btn-danger btn-sm" style="width:auto" onclick="deleteRecurringOrder('${r._id}')"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>`).join('')}</div>`;
}

/* ================= GROUP BUYS (تجميعة الجيران) ================= */
function myAreas(){
  // كل المناطق (محافظة-حي) المرتبطة بعناوين العميل، عشان نلاقيله تجميعات جيرانه
  return [...new Set((S.myAddresses||[]).map(a=>`${a.governorate}||${a.area}`))];
}
function groupBuysNearMe(){
  const areas = myAreas();
  return (S.openGroupBuys||[]).filter(g=>
    areas.includes(`${g.governorate}||${g.area}`) &&
    !(g.participantIds||[]).includes(S.user.uid) &&
    g.expiresAt > nowMs()
  );
}
window.openGroupBuySetup = (pid)=>{
  const p = getProduct(pid); if(!p || !p.groupDiscountPercent) return;
  if(productSizes(p).length){ UI.toast('المنتج ده بمقاسات — اطلبه من صفحة المنتج'); return; }
  if(!S.myAddresses.length){ UI.closeModal(); UI.toast('ضيف عنوان توصيل الأول من صفحة حسابي'); return; }
  const groupPrice = +(effPrice(p) * (1-p.groupDiscountPercent/100)).toFixed(2);
  const addrOptions = S.myAddresses.map(a=>`<option value="${a._id}">${esc(a.label||'عنوان')} - ${esc(a.area||'')}</option>`).join('');
  UI.openModal(`
    <div class="modal-head"><h3>ابدأ تجميعة مع الجيران</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:13px;color:var(--ink-soft);margin:0 0 14px">لو جمعت ${p.groupMinParticipants||3} جيران على الأقل يطلبوا "${esc(p.title)}"، سعر الكل بيبقى <b style="color:var(--teal)">${fmtMoney(groupPrice)}</b> بدل ${fmtMoney(effPrice(p))} (خصم ${p.groupDiscountPercent}%). التجميعة هتظهر تلقائيًا لكل العملاء اللي عندهم عنوان في نفس منطقتك.</p>
    <div class="field"><label>كميتك أنت</label><input type="number" id="gbQty" value="1" min="1"></div>
    <div class="field"><label>عنوانك (لتحديد منطقة التجميعة)</label><select id="gbAddr">${addrOptions}</select></div>
    <div class="field"><label>مدة التجميعة</label>
      <select id="gbDuration"><option value="24">24 ساعة</option><option value="48" selected>48 ساعة</option><option value="72">72 ساعة</option></select>
    </div>
    <button class="btn btn-primary" onclick="createGroupBuy('${pid}')"><i class="fa-solid fa-people-group"></i> ابدأ التجميعة</button>
  `);
};
window.createGroupBuy = async (pid)=>{
  const p = getProduct(pid); if(!p) return;
  const qty = Math.max(1, parseInt(document.getElementById('gbQty').value)||1);
  const addrId = document.getElementById('gbAddr').value;
  const addr = S.myAddresses.find(a=>a._id===addrId);
  const hours = parseInt(document.getElementById('gbDuration').value);
  const groupPrice = +(effPrice(p) * (1-p.groupDiscountPercent/100)).toFixed(2);
  const m = getMerchant(p.merchantId);
  const me = { customerId:S.user.uid, customerName:(S.profile.firstName+' '+S.profile.lastName).trim(), phone:S.profile.phone, quantity:qty, addressId:addrId, addressText:addr?addr.fullAddressText:'', joinedAt: nowMs() };
  try{
    const ref = await addDoc(collection(db,'groupBuys'), {
      productId:pid, productTitle:p.title, productImage:StorePhoto.orderImage(p.imageUrl), price:effPrice(p), groupPrice,
      groupDiscountPercent:p.groupDiscountPercent, merchantId:p.merchantId, merchantName:m?m.businessName:'',
      minParticipants:p.groupMinParticipants||3, initiatorId:S.user.uid, initiatorName:me.customerName,
      governorate:addr?addr.governorate:'', area:addr?addr.area:'',
      status:'OPEN', expiresAt: nowMs()+hours*3600*1000,
      participants:[{customerId:me.customerId,quantity:me.quantity,joinedAt:me.joinedAt}], participantIds:[S.user.uid], createdAt: nowMs()
    });
    await setDoc(doc(db,'groupBuys',ref.id,'members',S.user.uid), me);
    UI.closeModal();
    const shareText = encodeURIComponent(`عايز أجمع تجميعة "${p.title}" مع جيراني في ${addr?addr.area:''} بخصم ${p.groupDiscountPercent}%! افتح تطبيق على بابك وانضم للتجميعة قبل ما الوقت يخلص 🤝`);
    UI.openModal(`
      <div class="modal-head"><h3>بدأت التجميعة 🎉</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
      <p style="font-size:13.5px;color:var(--ink-soft);line-height:1.7">أي عميل مسجل عنوان في نفس منطقتك هيشوف التجميعة. وتقدر كمان تبعت دعوة للناس على واتساب:</p>
      <a class="btn btn-primary" href="https://wa.me/?text=${shareText}" target="_blank" rel="noopener" style="text-decoration:none;display:block;text-align:center;margin-top:8px"><i class="fa-brands fa-whatsapp"></i> شارك على واتساب</a>
      <button class="btn btn-ghost" style="margin-top:8px" onclick="UI.closeModal();go('groupBuys')">عرض تجميعاتي</button>
    `);
  }catch(err){ UI.toast('حصل خطأ: '+(err&&err.message?err.message:err)); }
};
window.openJoinGroupBuy = (gid)=>{
  const g = (S.openGroupBuys||[]).find(x=>x._id===gid) || (S.myGroupBuys||[]).find(x=>x._id===gid);
  if(!g) return;
  const addrOptions = S.myAddresses.map(a=>`<option value="${a._id}">${esc(a.label||'عنوان')} - ${esc(a.area||'')}</option>`).join('');
  UI.openModal(`
    <div class="modal-head"><h3>انضم للتجميعة</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:13.5px;line-height:1.7">${esc(g.productTitle)} بسعر <b style="color:var(--teal)">${fmtMoney(g.groupPrice)}</b> بدل ${fmtMoney(g.price)}</p>
    <div class="field"><label>الكمية</label><input type="number" id="gbJoinQty" value="1" min="1"></div>
    <div class="field"><label>عنوانك</label><select id="gbJoinAddr">${addrOptions}</select></div>
    <button class="btn btn-primary" onclick="joinGroupBuy('${gid}')"><i class="fa-solid fa-handshake"></i> تأكيد الانضمام</button>
  `);
};
window.joinGroupBuy = async (gid)=>{
  const qty = Math.max(1, parseInt(document.getElementById('gbJoinQty').value)||1);
  const addrId = document.getElementById('gbJoinAddr').value;
  const addr = S.myAddresses.find(a=>a._id===addrId);
  const me = { customerId:S.user.uid, customerName:(S.profile.firstName+' '+S.profile.lastName).trim(), phone:S.profile.phone, quantity:qty, addressId:addrId, addressText:addr?addr.fullAddressText:'', joinedAt: nowMs() };
  try{
    await runTransaction(db, async (tx)=>{
      const ref = doc(db,'groupBuys',gid);
      const snap = await tx.get(ref);
      if(!snap.exists()) throw new Error('التجميعة دي لم تعد متاحة');
      const g = snap.data();
      if(g.status!=='OPEN') throw new Error('التجميعة دي اتقفلت بالفعل');
      if(g.expiresAt < nowMs()) throw new Error('انتهى وقت التجميعة دي');
      if((g.participantIds||[]).includes(S.user.uid)) throw new Error('أنت مشارك في التجميعة دي بالفعل');
      tx.update(ref, {
        participants: [...(g.participants||[]), {customerId:me.customerId,quantity:me.quantity,joinedAt:me.joinedAt}],
        participantIds: [...(g.participantIds||[]), S.user.uid]
      });
      tx.set(doc(db,'groupBuys',gid,'members',S.user.uid), me);
    });
    UI.closeModal();
    UI.toast('تم انضمامك للتجميعة 🎉');
  }catch(err){ UI.toast(err && err.message ? err.message : 'حصل خطأ أثناء الانضمام'); }
};
window.finalizeGroupBuy = async (gid)=>{
  if(!await uiConfirm('هيتم تأكيد وإرسال طلب مستقل لكل مشارك بسعر التجميعة الآن. متأكد؟')) return;
  try{
    await runTransaction(db, async (tx)=>{
      const gRef = doc(db,'groupBuys',gid);
      const gSnap = await tx.get(gRef);
      if(!gSnap.exists()) throw new Error('التجميعة غير موجودة');
      const g = gSnap.data();
      if(g.status!=='OPEN') throw new Error('تم التعامل مع التجميعة دي بالفعل');
      // بيانات المشاركين الخاصة (اسم / تليفون / عنوان) في groupBuys/{id}/members وبيشوفها منشئ التجميعة بس
      const parts=[];
      for(const pid of (g.participantIds||[])){ const ms=await tx.get(doc(db,'groupBuys',gid,'members',pid)); if(ms.exists()) parts.push(ms.data()); else { const old=(g.participants||[]).find(x=>x.customerId===pid); if(old) parts.push(old); } }
      if(parts.length < g.minParticipants) throw new Error(`لسه ناقص مشاركين (${parts.length}/${g.minParticipants})`);
      const totalQty = parts.reduce((a,p)=>a+p.quantity,0);
      const pRef = doc(db,'products', g.productId);
      const pSnap = await tx.get(pRef);
      const currentStock = pSnap.exists() ? (pSnap.data().stock||0) : 0;
      if(currentStock < totalQty) throw new Error(`المخزون المتاح (${currentStock}) أقل من إجمالي كمية التجميعة (${totalQty})`);
      const md=await tx.get(doc(db,'merchants',g.merchantId));
      const m=md.exists()?md.data():null;
      if(!MerchantPlans.canOrder(m,S.settings.subsEnforced)) throw new Error('المتجر لا يستقبل طلبات حاليًا');
      const subOrderIds = [];
      parts.forEach((part, idx)=>{
        const orderId = newOrderId();
        const subId = `SUB-${orderId}-1`;
        subOrderIds.push(subId);
        tx.set(doc(db,'orders',orderId), {
          id:orderId, customerId:part.customerId, customerName:part.customerName, customerPhone:part.phone,
          deliveryAddress:part.addressText, notes:'ضمن تجميعة جيران',
          subtotal:g.groupPrice*part.quantity, deliveryFee:S.settings.defaultDeliveryFee||0, discount:0, couponCode:null, couponDiscount:0,
          pointsRedeemed:0, pointsDiscount:0, total:(g.groupPrice*part.quantity)+(S.settings.defaultDeliveryFee||0),
          status:orderInit().status, paymentMethod:'الدفع نقدًا عند الاستلام (COD)', merchantCount:1,
          subOrderIds:[subId], groupBuyId:gid, createdAt: nowMs()
        });
        tx.set(doc(db,'subOrders',subId), {
          id:subId, parentOrderId:orderId, merchantId:g.merchantId, merchantName:m?m.businessName:g.merchantName, merchantWhatsapp:'',
          subtotal:g.groupPrice*part.quantity, ...MerchantPlans.feeSnapshot(m,g.groupPrice*part.quantity), status:orderInit().status, ...orderInit().sub,
          customerId:part.customerId, customerName:part.customerName, customerPhone:part.phone,
          deliveryAddress:part.addressText, notes:'ضمن تجميعة جيران', createdAt: nowMs(),
          items:[{productId:g.productId, productTitle:g.productTitle, price:g.groupPrice, quantity:part.quantity}]
        });
      });
      tx.update(pRef, { stock: increment(-totalQty) });
      tx.update(gRef, { status:'SUCCEEDED', finalizedAt: nowMs(), subOrderIds });
    });
    try{ const gb=(S.openGroupBuys||[]).find(x=>x._id===gid)||(S.myGroupBuys||[]).find(x=>x._id===gid); if(gb&&gb.merchantId) notifyMerchantAuto(gid, gb.merchantId, 'تجميعة جيران جديدة اتنفذت، افتح الطلبات.'); }catch(e){}
    UI.toast('تم تنفيذ التجميعة وإرسال الطلبات لكل المشاركين ✅');
  }catch(err){ UI.toast(err && err.message ? err.message : 'حصل خطأ أثناء تنفيذ التجميعة'); }
};
window.markGroupBuyExpired = async (gid)=>{
  try{ await updateDoc(doc(db,'groupBuys',gid), { status:'FAILED' }); }catch(e){}
};
function groupBuyCard(g, mode){
  const mine = g.participantIds && g.participantIds.includes(S.user.uid);
  const isInitiator = g.initiatorId===S.user.uid;
  const count = (g.participantIds||g.participants||[]).length;
  const pct = Math.min(100, Math.round(count/g.minParticipants*100));
  const hoursLeft = Math.max(0, Math.round((g.expiresAt-nowMs())/3600000));
  const expired = g.expiresAt < nowMs();
  return `<div class="card">
    <div class="row-between"><b style="font-size:14px">${esc(g.productTitle)}</b><span class="status-pill ${g.status==='OPEN'?'status-active':g.status==='SUCCEEDED'?'status-active':'status-suspended'}">${g.status==='OPEN'?(expired?'انتهى الوقت':'مفتوحة'):g.status==='SUCCEEDED'?'تم التنفيذ':'لم تكتمل'}</span></div>
    <p style="font-size:12px;color:var(--ink-soft);margin:6px 0"><i class="fa-solid fa-location-dot"></i> ${esc(g.area||'')} · <span style="color:var(--teal);font-weight:700">${fmtMoney(g.groupPrice)}</span> <span style="text-decoration:line-through;color:var(--ink-faint)">${fmtMoney(g.price)}</span></p>
    <div style="background:var(--line);border-radius:99px;height:8px;overflow:hidden;margin:8px 0"><div style="background:var(--teal);height:100%;width:${pct}%"></div></div>
    <p style="font-size:12px;color:var(--ink-soft);margin:0 0 8px">${count} من ${g.minParticipants} مشاركين ${g.status==='OPEN' && !expired ? `· باقي ${hoursLeft} ساعة`:''}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${g.status==='OPEN' && !expired && !mine ? `<button class="btn btn-primary btn-sm" style="width:auto;flex:1" onclick="openJoinGroupBuy('${g._id}')">انضم</button>` : ''}
      ${g.status==='OPEN' && isInitiator && count>=g.minParticipants ? `<button class="btn btn-primary btn-sm" style="width:auto;flex:1" onclick="finalizeGroupBuy('${g._id}')">نفّذ التجميعة الآن 🚀</button>` : ''}
      ${g.status==='OPEN' && expired && isInitiator && count<g.minParticipants ? `<button class="btn btn-ghost btn-sm" style="width:auto;flex:1" onclick="markGroupBuyExpired('${g._id}')">إغلاق (لم تكتمل)</button>` : ''}
    </div>
  </div>`;
}
function renderGroupBuys(){
  subscribeOpenGroupBuys();
  const mine = S.myGroupBuys||[];
  const nearby = groupBuysNearMe();
  return `
    ${mine.length? `<div class="section-head" style="margin-top:0"><h3>تجميعاتي</h3></div><div class="list-gap" style="margin-bottom:18px">${mine.map(g=>groupBuyCard(g,'mine')).join('')}</div>` : ''}
    <div class="section-head" style="margin-top:0"><h3>تجميعات مفتوحة في حيّك</h3></div>
    ${nearby.length? `<div class="list-gap">${nearby.map(g=>groupBuyCard(g,'nearby')).join('')}</div>` : emptyState('fa-people-group','لا توجد تجميعات مفتوحة في منطقتك حاليًا','ابدأ تجميعة من صفحة أي منتج عليه خصم تجميعة')}
  `;
}

window.addToCart = (pid, qty=1, size=null, color=null)=>{
  const p = getProduct(pid);
  if(!p || !MerchantPlans.canOrder(getMerchant(p.merchantId),S.settings.subsEnforced)){ UI.toast('هذا المتجر لا يستقبل طلبات حاليًا'); return; }
  const szList = productOptions(p);
  if(szList.length && !szList.some(o=>o.key===String(size||''))){ UI.toast(szList[0] && szList[0].isSize ? 'اختار المقاس الأول' : 'اختار الحجم الأول'); return; }
  const lineSize = szList.length ? String(size) : null;
  const colList = productColors(p).map(c=>c.label);
  if(colList.length && !colList.includes(String(color||''))){ UI.toast('اختار اللون الأول'); return; }
  const lineColor = colList.length ? String(color) : null;
  if(!DeliveryBatch.canAddStore(cartLines().map(l=>l.product.merchantId), p.merchantId)){ UI.toast(`تقدر تطلب من ${DeliveryBatch.MAX_STORES_PER_ORDER} متاجر كحد أقصى في الطلب الواحد. أكمل طلبك الحالي الأول.`); return; }
  if(RoleMode.ownStoreBlocked(S.realRole,S.profile,p.merchantId)){ UI.toast('مينفعش تطلب من متجرك'); return; }
  const ex = S.cart.find(c=>c.productId===pid && (c.size||null)===lineSize && (c.color||null)===lineColor);
  const desired = (ex?ex.quantity:0) + qty;
  const chosen = lineSize ? optionOf(p, lineSize) : null;
  const cap = chosen ? chosen.stock : (p ? p.stock : null);
  if(p && cap!=null && desired>cap){
    if(cap<=0){ UI.toast(chosen ? 'الخيار ده نفذ من المخزون' : 'هذا المنتج نفذ من المخزون حاليًا'); return; }
    if(ex) ex.quantity = cap; else S.cart.push({productId:pid, quantity:cap, size:lineSize, color:lineColor});
    refreshDiscounts(); saveCart(); UI.toast(`تم إضافة أقصى كمية متاحة (${cap})`); renderMain(); renderShell();
    return;
  }
  if(ex) ex.quantity = desired; else S.cart.push({productId:pid, quantity:qty, size:lineSize, color:lineColor});
  refreshDiscounts(); saveCart(); UI.toast('تمت الإضافة إلى السلة 🛒'); renderMain(); renderShell();
};
function refreshDiscounts(){
  // الخصم لازم يتحسب من السلة الحالية دايمًا: أي تغيير في السلة بيعيد حساب الكوبون والنقاط
  const cp = S.appliedCoupon, pt = S.appliedPoints;
  if(!cp && !pt) return;
  const spD = spPlan().total;
  const fee = cartDeliveryQuote().net;
  const r = OrderMoney.priceOrder({subtotal:cartTotal()-spD, fee, coupon:cp&&cp.def, pointsWanted:pt?pt.points:0,
    availablePoints:myCredit(), rate:S.settings.loyaltyRedeemValue||0});
  if(cp){
    if(r.couponOk) S.appliedCoupon = {...cp, discount:r.couponDiscount};
    else { S.appliedCoupon = null; UI.toast('اتشال الكوبون: '+r.couponReason); }
  }
  if(pt){
    if(r.points>0) S.appliedPoints = {points:r.points, discount:r.pointsDiscount};
    else S.appliedPoints = null;
  }
}
window.setCartQty = (pid, qty, size=null)=>{
  const p = getProduct(pid);
  const same = c=>c.productId===pid && (c.size||null)===(size||null);
  if(qty<=0){ S.cart = S.cart.filter(c=>!same(c)); }
  else {
    const chosenQ = p ? optionOf(p, size) : null;
    const capQ = chosenQ ? chosenQ.stock : (p ? p.stock : null);
    if(p && capQ!=null && qty>capQ){ UI.toast(`متوفر ${capQ} فقط من ${chosenQ?chosenQ.label:'هذا المنتج'}`); qty = capQ; }
    if(qty<=0){ S.cart = S.cart.filter(c=>!same(c)); }
    else { const ex = S.cart.find(same); if(ex) ex.quantity=qty; }
  }
  refreshDiscounts(); saveCart(); renderMain(); renderShell();
};
window.clearCart = ()=>{ S.cart=[]; S.storePtsUse={}; S.appliedCoupon=null; S.appliedPoints=null; saveCart(); renderMain(); renderShell(); };

function qtyInCart(pid){ const c = S.cart.find(c=>c.productId===pid); return c?c.quantity:0; }

function productCard(p){
  // شارة الخصم ونسبة «جديد» بتتحسب في product-list.js من بيانات المنتج نفسها (oldPrice وcreatedAt)
  const badge = flashActive(p) ? '<span class="pl-badge pl-badge-flash">⏰ عرض محدود</span>' : '';
  return productRow({p, category:getCategory(p.categoryId), qty:qtyInCart(p.id), priceHtml:priceRowHtml(p), badge, now:Date.now()});
}
function productColors(p){ return Array.isArray(p&&p.colors) ? p.colors.filter(c=>c&&c.label) : []; }
window.pickPdColor = (pid, label)=>{ S._pdColor = Object.assign({}, S._pdColor||{}, {[pid]: String(label||'')}); openProduct(pid); };
window.openProduct = (pid)=>{
  const p = getProduct(pid); if(!p) return;
  const m = getMerchant(p.merchantId);
  if(!MerchantPlans.canOrder(m,S.settings.subsEnforced)){UI.toast('هذا المتجر لا يعرض منتجات للطلب حاليًا');return;}
  const liked = isWishlisted(pid);
  const facts = orderFacts(S.settings, m, fmtMoney);
  const policy = returnPolicyText(S.settings);          // مفيش سياسة استرجاع في الإعدادات = مفيش قسم خالص
  const sim = similarProducts(activeProducts(), p, 6);   // منتجات مشابهة من نفس القسم
  const inStock = p.isActive && p.stock>0;
  const szList = productOptions(p);
  const optWord = (szList.length && szList[0].isSize) ? 'مقاس' : 'حجم';
  const pdSize = szList.length ? String((S._pdSize&&S._pdSize[p.id])||'') : '';
  const colList = productColors(p);
  const pdColor = colList.length ? String((S._pdColor&&S._pdColor[p.id])||'') : '';
  UI.openModal(`
    <div class="modal-head"><h3>تفاصيل المنتج</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div style="position:relative">
      ${p.imageUrl?`<img loading="lazy" decoding="async" alt="${esc(p.title||"")}" src="${esc(p.imageUrl)}" style="width:100%;border-radius:14px;aspect-ratio:1.3;object-fit:cover;margin-bottom:14px;">`:`<div style="font-size:56px;text-align:center;background:var(--teal-tint);border-radius:14px;padding:22px;margin-bottom:14px">${esc((getCategory(p.categoryId)||{}).iconEmoji||'🛒')}</div>`}
      <button onclick="toggleWishlist('${p.id}');UI.closeModal();openProduct('${p.id}')" style="position:absolute;top:10px;left:10px;width:34px;height:34px;border:none;border-radius:50%;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:15px;color:${liked?'var(--danger)':'var(--ink-faint)'}"><i class="fa-solid fa-heart"></i></button>
    </div>
    <h3 style="margin:0 0 6px">${esc(p.title)}</h3>
    <p style="color:var(--ink-soft); font-size:13.5px; line-height:1.7">${esc(p.description||'لا يوجد وصف')}</p>
    <div class="price-row" style="margin:14px 0">${priceRowHtml(p,true,pdSize)}</div>
    ${szList.length?`<div style="margin:0 0 14px"><div style="font-size:12.5px;font-weight:800;margin-bottom:7px">${optWord==='مقاس'?'المقاس':'الحجم'} <span style="font-weight:400;color:var(--ink-soft)">(لازم تختار ${optWord})</span></div><div style="display:flex;gap:8px;flex-wrap:wrap">${szList.map(o=>`<button type="button" class="btn btn-ghost btn-sm" style="width:auto;${o.key===pdSize?'border-color:var(--teal);color:var(--teal);font-weight:800':''}${o.stock<=0?'opacity:.45;text-decoration:line-through':''}"${o.stock<=0?' disabled':''} onclick="pickPdSize('${p.id}','${esc(o.key)}')">${esc(o.label)}${(!o.isSize||o.price!==Number(p.price))?` — ${fmtMoney(o.price)}`:''}${o.stock<=0?' — خلص':''}</button>`).join('')}</div></div>`:''}
    ${colList.length?`<div style="margin:0 0 14px"><div style="font-size:12.5px;font-weight:800;margin-bottom:7px">اللون <span style="font-weight:400;color:var(--ink-soft)">(لازم تختار لون)</span></div><div style="display:flex;gap:8px;flex-wrap:wrap">${colList.map(c=>`<button type="button" class="btn btn-ghost btn-sm" style="width:auto;${c.label===pdColor?'border-color:var(--teal);color:var(--teal);font-weight:800':''}" onclick="pickPdColor('${p.id}','${esc(c.label)}')">${c.hex?`<span style="display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid var(--line);background:${esc(c.hex)};margin-inline-end:6px;vertical-align:-2px"></span>`:''}${esc(c.label)}</button>`).join('')}</div></div>`:''}
    ${flashActive(p)?`<div style="background:var(--danger-tint);color:var(--danger);border-radius:10px;padding:8px 12px;font-size:13px;font-weight:700;margin:-6px 0 12px">⏰ عرض محدود ينتهي خلال ${flashLeft(p)}</div>`:''}
    ${inStock?((colList.length&&!pdColor)
      ? `<button class="btn" disabled style="background:var(--line)">اختار اللون الأول</button>`
      : (szList.length&&!pdSize
        ? `<button class="btn" disabled style="background:var(--line)">اختار ${optWord==='مقاس'?'المقاس':'الحجم'} الأول</button>`
        : `<div class="pd-actions"><button class="btn btn-primary" onclick="addToCart('${p.id}',1,${pdSize?`'${pdSize}'`:'null'},${pdColor?`'${esc(pdColor)}'`:'null'});UI.closeModal()"><i class="fa-solid fa-cart-plus"></i> ضيف للسلة${pdColor?' — '+esc(pdColor):''}${pdSize?' / '+esc((optionOf(p,pdSize)||{}).label||pdSize):''}</button><button class="btn btn-buy" onclick="buyNow('${p.id}',${pdSize?`'${pdSize}'`:'null'},${pdColor?`'${esc(pdColor)}'`:'null'})"><i class="fa-solid fa-bolt"></i> اشتري دلوقتي</button></div>`))
      :`<button class="btn" disabled style="background:var(--line)">غير متوفر حاليًا</button>`}
    ${p.isActive && !szList.length ? `<button class="btn btn-ghost" style="margin-top:8px" onclick="openRecurringSetup('${p.id}')"><i class="fa-solid fa-repeat"></i> اطلبه كل أسبوع بشكل ثابت</button>` : ''}
    ${p.isActive && !szList.length && p.groupDiscountPercent>0 ? `<button class="btn btn-ghost" style="margin-top:8px;border-color:var(--teal);color:var(--teal)" onclick="openGroupBuySetup('${p.id}')"><i class="fa-solid fa-people-group"></i> ابدأ تجميعة مع الجيران (وفّر ${p.groupDiscountPercent}%)</button>` : ''}
    <details class="pd-acc"><summary>طريقة الطلب</summary><div class="pd-body"><ul>${facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div></details>
    ${policy?`<details class="pd-acc"><summary>الشحن والاسترجاع</summary><div class="pd-body"><p style="margin:0">${esc(policy)}</p></div></details>`:''}
    ${sim.length?`<div class="pd-sim"><h4>منتجات مشابهة</h4><div class="product-grid pl-list">${sim.map(productCard).join('')}</div></div>`:''}
  `);
};
// «اشتري دلوقتي»: بيضيف للسلة على طول ويفتح صفحة السلة (نفس مسار الطلب، من غير خطوات زيادة)
window.buyNow = (pid, size=null, color=null)=>{ addToCart(pid, 1, size, color); if((S.cart||[]).some(c=>c.productId===pid)){ UI.closeModal(); go('cart'); } };
window.pickPdSize = (pid, size)=>{ S._pdSize = Object.assign({}, S._pdSize||{}, {[pid]: String(size||'')}); openProduct(pid); };

/* ================= CUSTOMER: HOME ================= */
// فلاتر المتاجر في الرئيسية: الكل / مفتوح دلوقتي / الأعلى تقييمًا (عرض بس، مفيش كتابة ولا صلاحيات)
const STORE_FILTERS=[['all','الكل'],['open','مفتوح دلوقتي'],['top','الأعلى تقييمًا']];
const applyStoreFilter=list=>{ const m=S.storeFilter||'all'; let r=list.slice();
  if(m==='open') r=r.filter(x=>isMerchantOpenNow(x));
  if(m==='top') r=r.sort((a,b)=>(Number(b.rating)||4.8)-(Number(a.rating)||4.8));
  // البحث تطبيع عربي + ترخيم (store-search.js): أ/إ/آ=ا، ة=ه، ى=ي، وخطأ حرف واحد مسموح.
  if(String(S.storeQuery||'').trim()) r=StoreSearch.searchStores(r,S.storeQuery,{typeLabel});
  return r; };
const storeFilterChips=n=>n<2?'':`<div class="g-chips" style="padding:0 0 10px">${STORE_FILTERS.map(([k,t])=>`<button type="button" class="g-chip${(S.storeFilter||'all')===k?' on':''}" onclick="setStoreFilter('${k}')">${t}</button>`).join('')}</div>`;
window.setStoreFilter=k=>{ S.storeFilter=STORE_FILTERS.some(x=>x[0]===k)?k:'all'; renderMain(); };
window.setStoreQuery=v=>{ StoreSearch.preload(); S.storeQuery=String(v||''); renderMain(); const i=document.getElementById('storeSearch'); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } };
function renderCustomerStores(){
  // No wrapper card: matching stores show directly. Signup collects the area; older accounts without one get a picker prompt.
  const pref=S.profile?.preferredLocation,result=nearbyStores(S.merchants,pref,false);
  const areaPrompt=!pref?`<div class="card" style="margin-bottom:16px"><b style="font-size:14px">اختار منطقتك</b><p class="location-note" style="margin:6px 0 10px">عشان نعرضلك متاجر منطقتك بس. اختيارك ده مش عنوان توصيل، والمطابقة حسب المحافظة والمنطقة المسجلة مش مسافة فعلية.</p><button class="btn btn-ghost btn-sm" style="width:auto" onclick="openCustomerLocation()">اختار منطقتي</button></div>`:'';
  return `
    ${areaPrompt}
    ${(()=>{ if(!favOn()) return ''; const fm=(S.favStores||[]).map(id=>(S.merchants||[]).find(x=>x.id===id)).filter(Boolean); return fm.length?`<div class="section-head"><h3>متاجري المفضلة</h3></div><div class="g-list" style="margin-bottom:16px">${fm.map(merchantCard).join('')}</div>`:''; })()}
    <div class="section-head"><h3>المتاجر</h3></div>
    ${S.selectedCategory?'':`<div class="g-search" style="margin:0 0 10px"><i class="fa-solid fa-magnifying-glass"></i><input id="storeSearch" type="search" placeholder="دوّر على متجر أو نوع خدمة" value="${esc(S.storeQuery||'')}" onfocus="preloadSearch()" oninput="setStoreQuery(this.value)"></div>`}
    ${storeFilterChips(result.stores.length)}
    ${(()=>{ if(!result.stores.length) return pref?'<div class="card" style="margin-bottom:16px"><b style="font-size:14px">لسه مفيش متاجر في منطقتك</b><p class="location-note" style="margin:6px 0 10px">بنضيف متاجر جديدة كل يوم. تقدر تغيّر منطقتك لو بتدور على منطقة تانية.</p><button class="btn btn-ghost btn-sm" style="width:auto" onclick="openCustomerLocation()">غيّر منطقتي</button></div>':''; const shown=applyStoreFilter(result.stores); return shown.length?`<div class="g-list" style="margin-bottom:16px">${shown.map(merchantCard).join('')}</div>`:'<p class="location-note" style="margin-bottom:16px">مفيش متاجر بالفلتر ده دلوقتي. جرّب «الكل».</p>'; })()}
  `;
}
// أول دخول للموقع: بنسأل الزائر عن منطقته مرة واحدة على الجهاز.
window.openEntryArea=()=>{
  UI.openModal(`<div class="modal-head"><h3>حدد منطقتك</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div><p class="location-note">عشان نعرضلك متاجر منطقتك. مش عنوان توصيل، وتقدر تغيّرها في أي وقت من فوق.</p>${locationPicker('entryLoc',{required:true})}<button class="btn btn-primary" onclick="saveEntryArea()">حفظ منطقتي</button><button class="btn btn-ghost" style="margin-top:8px" onclick="UI.closeModal()">شوف كل المتاجر دلوقتي</button>`);
  EntryArea.fillPicker('entryLoc',EntryArea.get()||S.profile?.preferredLocation||null);
};
window.saveEntryArea=async()=>{
  let loc; try{ loc=EgyptLocations.read('entryLoc',{required:true}); }catch(e){ UI.toast(e.message); return; }
  EntryArea.set(loc);
  EntryArea.fillPicker('regLoc',loc);
  if(S.user && S.role==='customer'){
    try{ await updateDoc(doc(db,'users',S.user.uid),{preferredLocation:loc}); S.profile={...S.profile,preferredLocation:loc}; }
    catch(e){ UI.toast('المنطقة اتحفظت على الجهاز، وهنحفظها في حسابك أول ما النت يرجع.'); }
  }
  UI.closeModal();
  UI.toast('تمام، هنعرضلك متاجر '+loc.area);
  const guestOpen=!document.getElementById('guestScreen')?.classList.contains('hidden');
  if(guestOpen) Guest.home(); else renderMain();
};
// اختيار منطقة العميل: ليستة واحدة قابلة للبحث (منطقة + محافظة) بدل محافظة ← منطقة.
// البحث بيغطي اسم المنطقة والأسماء البديلة واسم المحافظة. بنعرض أول ٤٠ نتيجة عشان الشاشة تفضل سريعة.
const CUST_LOC_LIMIT=40;
function custLocMatches(q){
  const n=locNorm(q||''),out=[];
  if(!n) return out;
  for(const g of (EG_GOVS||[])){
    for(const a of (g.areas||[])){
      const hay=[a.name,...(a.aliases||[]),g.name].map(x=>locNorm(x));
      if(hay.some(x=>x.includes(n))) out.push({gov:g.name,area:a.name});
      if(out.length>CUST_LOC_LIMIT) return out;
    }
  }
  return out;
}
function custLocRowsHTML(q){
  const pref=S.profile?.preferredLocation||{};
  if(!String(q||'').trim()){
    return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 4px">${(EG_GOVS||[]).map(g=>`<button type="button" class="cat-chip" onclick="custLocQuery('${esc(g.name)}')"><span>${esc(g.name)}</span></button>`).join('')}</div><p class="location-note">اكتب اسم المنطقة فوق، أو اختار محافظتك من الليستة دي.</p>`;
  }
  const rows=custLocMatches(q);
  if(!rows.length) return `<p class="location-note">مفيش منطقة بالاسم ده. جرّب جزء من الاسم أو اختار المحافظة.</p>`;
  const more=custLocMatches(q).length>CUST_LOC_LIMIT;
  return rows.slice(0,CUST_LOC_LIMIT).map(r=>`<button type="button" style="display:flex;align-items:center;gap:10px;width:100%;text-align:right;background:none;border:0;border-top:1px solid var(--line,#eee);padding:11px 2px;cursor:pointer;font-family:inherit" onclick="custLocPick('${esc(r.gov)}','${esc(r.area)}')"><span style="flex:1;min-width:0"><b style="font-size:14px">${esc(r.area)}</b><small style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(r.gov)}</small></span>${pref.governorate===r.gov&&pref.area===r.area?'<i class="fa-solid fa-circle-check" style="color:var(--teal)"></i>':'<i class="fa-solid fa-chevron-left" style="color:var(--ink-soft)"></i>'}</button>`).join('')+(more?'<p class="location-note">في نتايج أكتر — كمّل حروف من اسم المنطقة.</p>':'');
}
window.custLocQuery=q=>{const el=document.getElementById('custLocQ');if(el)el.value=q;window.custLocFilter(q);};
window.custLocFilter=q=>{const box=document.getElementById('custLocList');if(box)box.innerHTML=custLocRowsHTML(q);};
// «استخدم موقعي»: المتصفح بيقول الإحداثيات، وبنحدد أقرب محافظة من جدول المراكز (من غير أي خدمة خارجية).
// التحديد على مستوى المحافظة بس، وبعدها العميل بيختار منطقته من الليستة — مفيش تخمين لعنوان.
window.custLocUseGps=()=>{
  const note=document.getElementById('custLocGpsNote');
  const say=t=>{if(note){note.hidden=false;note.textContent=t;}};
  if(!navigator.geolocation){say('المتصفح مش بيدعم تحديد الموقع. اختار منطقتك من الليستة.');return;}
  say('بندوّر على موقعك…');
  navigator.geolocation.getCurrentPosition(p=>{
    const gov=nearestGovernorate(p.coords.latitude,p.coords.longitude);
    if(!gov){say('معرفناش نحدد المحافظة. اختار منطقتك من الليستة.');return;}
    window.custLocQuery(gov);
    say('أقرب محافظة لموقعك: '+gov+' — التحديد على مستوى المحافظة، اختار منطقتك من الليستة.');
  },()=>say('مقدرناش ناخد موقعك. اختار منطقتك من الليستة.'),{timeout:8000,maximumAge:60000});
};
window.openCustomerLocation=()=>{
  UI.openModal(`<div class="modal-head"><h3>منطقتك لعرض المتاجر</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div><p class="location-note">مش عنوان توصيل. تفاصيل العنوان تتضاف من «عناويني».</p><input id="custLocQ" type="search" placeholder="اكتب اسم المنطقة أو المحافظة" autocomplete="off" oninput="custLocFilter(this.value)" style="margin:8px 0 4px"><div style="display:flex;gap:8px;margin:0 0 2px"><button type="button" class="btn btn-ghost btn-sm" style="width:auto" onclick="custLocUseGps()"><i class="fa-solid fa-location-crosshairs"></i> استخدم موقعي</button></div><p id="custLocGpsNote" class="location-note" hidden></p><div id="custLocList" style="max-height:42vh;overflow-y:auto">${custLocRowsHTML('')}</div>`);
  setTimeout(()=>{const el=document.getElementById('custLocQ');if(el)el.focus();},60);
};
window.custLocPick=async(gov,area)=>{
  if(!S.user){UI.toast('سجّل دخولك الأول عشان نحفظ منطقتك');return;}
  try{
    const preferredLocation={governorate:gov,area};
    await updateDoc(doc(db,'users',S.user.uid),{preferredLocation});
    S.profile={...S.profile,preferredLocation};S.showAllStores=false;UI.closeModal();renderMain();UI.toast('تمام، هنعرضلك متاجر '+area);
  }catch(e){UI.toast('تعذّر حفظ المنطقة، حاول تاني.');}
};
// بانر صفحة الفيسبوك (رابط الصفحة: معرّف الصفحة من لينك بوستها الأصلي)
const FB_PAGE_URL='https://www.facebook.com/61596739178009';
// زرار المتابعة في شاشة التسجيل/الدخول: صفحة فيسبوك بس (زرار بوت تليجرام اتشال بقرار إسلام). زرار صغير، مش بيزاحم حقول التسجيل.
function followRowHTML(){
  return `<style>.follow-row{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 8px}.follow-pill{flex:1;min-width:132px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 10px;border-radius:999px;border:1px solid var(--line,#e3e3e3);background:var(--surface,#fff);color:var(--ink,#222);font-size:13px;font-weight:700;line-height:1.2;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:transform .15s ease}.follow-pill i{font-size:17px}.follow-pill.fb i{color:#1877F2}.follow-pill:active{transform:scale(.97)}@media (max-width:360px){.follow-pill{font-size:12px;padding:10px 8px;min-width:120px}}@media (prefers-reduced-motion:reduce){.follow-pill{transition:none}}</style><div class="follow-row" aria-label="تابع على بابك"><a class="follow-pill fb" href="${FB_PAGE_URL}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-facebook" aria-hidden="true"></i> تابعنا على فيسبوك</a></div>`;
}
{const followBox=document.getElementById('followRow');if(followBox)followBox.innerHTML=followRowHTML();}
function fbBannerHTML(){
  return `<style>.fb-banner{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;margin:18px 0;padding:14px 14px;border:0;border-radius:18px;text-decoration:none;color:#fff;background:linear-gradient(135deg,var(--teal-deep,#9F2E14),var(--teal,#C9401D) 60%,#DD5A2C);box-shadow:0 6px 16px rgba(159,46,20,.22);transition:transform .15s ease,box-shadow .15s ease;-webkit-tap-highlight-color:transparent}.fb-banner::before{content:"";position:absolute;inset-inline-start:-34px;top:-40px;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.10)}.fb-banner::after{content:"";position:absolute;inset-inline-end:60px;bottom:-46px;width:90px;height:90px;border-radius:50%;background:rgba(234,185,79,.18)}.fb-banner:active{transform:scale(.97);box-shadow:0 3px 8px rgba(159,46,20,.22)}.fb-banner .fb-ic{position:relative;z-index:1;flex:none;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center}.fb-banner .fb-ic i{font-size:30px;color:#fff}.fb-banner .fb-tx{position:relative;z-index:1;flex:1;min-width:0}.fb-banner .fb-tx b{display:block;font-size:15px;line-height:1.5}.fb-banner .fb-tx span{display:block;font-size:12.5px;opacity:.92;margin-top:2px}.fb-banner .fb-go{position:relative;z-index:1;flex:none;background:var(--gold,#EAB94F);color:var(--on-gold,#2A1D06);font-weight:700;font-size:13.5px;padding:9px 16px;border-radius:999px}@media (max-width:360px){.fb-banner .fb-tx span{display:none}}@media (prefers-reduced-motion:reduce){.fb-banner{transition:none}}</style><a class="fb-banner" href="${FB_PAGE_URL}" target="_blank" rel="noopener noreferrer" aria-label="تابعنا على فيسبوك"><span class="fb-ic"><i class="fa-brands fa-facebook"></i></span><span class="fb-tx"><b>تابع على بابك على فيسبوك</b><span>أخبار على بابك أول بأول</span></span><span class="fb-go">تابعنا</span></a>`;
}
// زرار «لوحة التاجر» فوق في الرئيسية: للتجار بس، وبيظهر لما يكونوا داخلين كعميل.
function homeMerchantBar(){
  if(!MBar.show({realRole:S.realRole,shopping:S.shopping})) return '';
  const rm=(S._rawMerchants||[]).find(m=>m.id===(S.profile&&S.profile.merchantId));
  // أول مرة حلاق/سالون جديد يدخل بعد الموافقة: نفتحله لوحته لوحدها (مرة واحدة على الجهاز) بدل ما يدور عليها.
  try{ if(rm&&rm.status==='ACTIVE'&&Services.isShopType(rm)&&!localStorage.getItem('alababk.panelAuto.'+rm.id)){ localStorage.setItem('alababk.panelAuto.'+rm.id,'1'); setTimeout(()=>switchRoleMode(false),0); } }catch(e){}
  return MBar.barHTML({realRole:S.realRole,shopping:S.shopping,name:(rm&&rm.businessName)||'',provider:!!rm&&Services.isServiceProvider(rm),newOrders:RoleMode.ordersBadge(S.realRole,S.mySubOrders)},esc);
}
// زرار تحميل تطبيق أندرويد: للأندرويد بس، وبيظهر لما ملف الـAPK يكون موجود فعلًا على الموقع.
let _apkOK = null;
// بانر المسوقين: ظاهر لكل الزوار في الرئيسية، والأدمن يقدر يخفيه من إعدادات الدعم (marketerBannerOff).
function marketerBannerHTML(){
  if(S.settings && S.settings.marketerBannerOff) return '';
  const msg = 'مرحبًا، عايز أبقى مسوق في على بابك وأطلب كود المسوق.';
  return `<div class="home-invite">
      <b><i class="fa-solid fa-bullhorn"></i> كن مسوق لعلى بابك</b>
      <p>شارك كودك مع المحلات ومقدمي الخدمة، ولما يسجلوا بكودك الرصيد يتحسبلك.</p>
      <a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="${waLink('201067666047', msg)}"><i class="fa-brands fa-whatsapp"></i> اطلب كود المسوق</a>
    </div>`;
}
// بانر المندوبين: جنب بانر المسوقين بنفس الستايل، ومفتاح إخفاء مستقل (courierBannerOff).
function courierBannerHTML(){
  if(S.settings && S.settings.courierBannerOff) return '';
  return `<div class="home-invite">
      <b><i class="fa-solid fa-motorcycle"></i> كن مندوب توصيل في على بابك</b>
      <p>وصّل طلبات في منطقتك، وكل توصيل بيضاف لرصيدك.</p>
      <button type="button" class="btn btn-primary btn-sm" onclick="courierBannerGo()"><i class="fa-solid fa-motorcycle"></i> سجّل كمندوب</button>
    </div>`;
}
// الحساب المسجل كعميل بيفتح طلب الانضمام كمندوب جوه الموقع، والزائر بيفتح واتساب الإدارة برسالة جاهزة.
window.courierBannerGo = ()=>{
  if(S.role==='customer' && auth.currentUser){ window.openJoinRequest('delivery'); return; }
  window.open(waLink('201067666047','مرحبًا، عايز أبقى مندوب توصيل في على بابك.'),'_blank','noopener');
};
function apkBannerHTML(){
  const ua = navigator.userAgent || '';
  if(!/Android/i.test(ua)) return '';
  try{ if(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return ''; }catch(e){}
  if(_apkOK === false) return '';
  if(_apkOK === null){
    _apkOK = true;
    fetch('/3alababk.apk', { method: 'HEAD' }).then(r => {
      if(!r.ok){ _apkOK = false; ['apkDl','apkWarn'].forEach(i=>{const el=document.getElementById(i); if(el) el.remove();}); }
    }).catch(() => { _apkOK = false; ['apkDl','apkWarn'].forEach(i=>{const el=document.getElementById(i); if(el) el.remove();}); });
  }
  return `<a id="apkDl" class="card apk-row" href="/3alababk.apk" download="3alababk.apk">
      <i class="fa-brands fa-android apk-ic"></i>
      <span class="apk-tx"><b>حمّل تطبيق على بابك</b><small>أسرع وأسهل من المتصفح — أندرويد بس</small></span>
      <span class="btn btn-primary btn-sm apk-go">تحميل</span>
    </a><p id="apkWarn" class="location-note apk-warn">أندرويد ممكن يحذّرك إن التطبيق من مصدر غير معروف لحد ما ينزل على جوجل بلاي. اضغط «تثبيت على أي حال».</p>`;
}
function renderHome(){
  const q = S.searchQuery.trim().toLowerCase();
  if(q){
    loadProductsFor('home'); // المنتجات بتتجاب وقت البحث بس، مش مع كل فتحة
    // نفس محرك البحث (تطبيع عربي + ترخيم): المنتجات باسمها واسم متجرها، والمتاجر باسمها ونوع نشاطها.
    const results = StoreSearch.searchProducts(activeProducts(),q,{merchantName:p=>{const mm=getMerchant(p.merchantId);return mm?mm.businessName:'';}});
    const storeHits = StoreSearch.searchStores(nearbyStores(S.merchants,S.profile?.preferredLocation,false).stores,q,{typeLabel});
    const noArea=!(S.profile?.preferredLocation?.governorate&&S.profile?.preferredLocation?.area);
    const areaHint=noArea?`<div class="card" style="margin-bottom:16px"><b style="font-size:14px">اختار منطقتك الأول</b><p class="location-note" style="margin:6px 0 10px">البحث بيعرض متاجر ومنتجات منطقتك بس، وحسابك لسه مفيهوش منطقة.</p><button class="btn btn-primary btn-sm" style="width:auto" onclick="openCustomerLocation()">اختار المنطقة</button></div>`:'';
    return `${areaHint}${storeHits.length?`<div class="section-head"><h3>متاجر</h3></div><div class="list-gap" style="margin-bottom:16px">${storeHits.map(merchantCard).join('')}</div>`:''}<div class="section-head"><h3>نتائج البحث عن "${esc(q)}"</h3></div>
      ${results.length? `<div class="product-grid pl-list">${results.map(productCard).join('')}</div>` : (storeHits.length?'':emptyState('fa-magnifying-glass','لا توجد نتائج','جرّب كلمات بحث مختلفة'))}`;
  }
  const reminders = todaysRecurringReminders();
  const svcMode = homeMode()==='services';
  const mk=marketerBannerHTML(), co=courierBannerHTML();
  const inviteRow=(mk||co)?`<div class="home-invite-row">${mk}${co}</div>`:'';
  return `
    ${homeMerchantBar()}
    ${homeModeTiles()}
    <button type="button" class="card jb-entry" onclick="go('jobs')"><i class="fa-solid fa-briefcase"></i><span><b>شغل</b><small>مطلوب موظفين، أو بدور على شغل</small></span></button>
    <button type="button" class="card jb-entry" onclick="go('designers')"><i class="fa-solid fa-palette"></i><span><b>للمصممين</b><small>ارفع تصميمك، وخد حصة على كل قطعة، وصفحة باسمك</small></span></button>
    ${designsHomeBanner()}
    ${svcMode?`<div class="section-head"><h3>خدمات بحجز ميعاد</h3></div>${Services.serviceListHTML((S.providers||[]).filter(m=>!isTestStore(m)),S.serviceType||'',esc,Services.visibleTypes(S.settings))}`:renderCustomerStores()}
    ${svcMode?'':`
    ${(S.gbCount||0)? `<div class="card" style="margin-bottom:14px;border-color:var(--teal);cursor:pointer" onclick="go('groupBuys')">
      <b style="font-size:13.5px"><i class="fa-solid fa-people-group"></i> ${S.gbCount} تجميعة مفتوحة دلوقتي — انضم ووفّر</b>
    </div>` : ''}
    ${reminders.length? `<div class="list-gap" style="margin-bottom:14px">${reminders.map(r=>`
      <div class="card" style="border-color:var(--teal);background:var(--teal-tint,#eafaf8)">
        <b style="font-size:13.5px"><i class="fa-solid fa-repeat"></i> طلبك الأسبوعي جاهز: ${esc(r.productTitle)} (${r.quantity})</b>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn btn-primary btn-sm" style="width:auto;flex:1" onclick="confirmRecurringOrder('${r._id}')">تأكيد الطلب</button>
          <button class="btn btn-ghost btn-sm" style="width:auto" onclick="skipRecurringOrder('${r._id}')">مش النهاردة</button>
        </div>
      </div>`).join('')}</div>` : ''}
    ${AdSlots.adSlotHTML(S.settings,'custHome',esc)}

    <p class="location-note">اختار متجر علشان تشوف منتجاته وتطلب منه.</p><div class="section-head"><h3>الأقسام</h3><span class="more" onclick="go('browse')">عرض الكل</span></div>
    <div class="cat-scroll">${displayCategories().map(c=>`
      <div class="cat-chip" role="button" tabindex="0" onclick="openCategory('${c.id}')"><span class="em">${c.iconEmoji||'🛍️'}</span><span>${esc(c.name)}</span></div>
    `).join('') || ''}</div>
    `}
    ${apkBannerHTML()}
    ${fbBannerHTML()}
    ${inviteRow}
  `;
}
// متاجر ومقدمو الخدمة التجريبيين مش بيظهروا للعملاء (بيفضلوا ظاهرين لصاحبهم وللإدارة)
const isTestStore=m=>GuestBrowse.isTestStore(m);
function merchantCard(m){
  if(isTestStore(m)&&S.role!=='admin'&&S.profile?.merchantId!==m.id) return '';
  const st = MERCHANT_STATUS[m.status]||{};
  const openNow = isMerchantOpenNow(m);
  const logo=GuestBrowse.storeLogo(m);
  return `<div class="g-card big flat${logo?'':' no-logo'}" onclick="openMerchant('${m.id}')">
    <div class="g-cover">${logo?`<img loading="lazy" decoding="async" alt="" src="${esc(logo)}">`:'<i class="fa-solid fa-shop"></i>'}
      <span class="g-badge ${openNow?'open':'closed'}">${openNow?'فاتح دلوقتي':merchantClosedLabel(m)}</span></div>
    <div class="g-row">
      <div class="g-body"><div class="g-name">${esc(m.businessName)}</div>
        <div class="g-meta">${esc(typeLabel(m))}${Number(m.prepMinutes)>0?` · <i class="fa-regular fa-clock"></i> ${Number(m.prepMinutes)} د`:''}${m.rating?` · <i class="fa-solid fa-star" style="color:var(--gold)"></i> ${m.rating}`:''}</div></div>
      ${favStoreBtn(m.id)}
      <i class="fa-solid fa-chevron-left g-chev"></i>
    </div>
  </div>`;
}
window.openCategory = (cid)=>{ S.selectedCategory=cid; if(cid) loadProductsFor('category',cid); go('browse'); };
/* ================= SERVICES (booking) ================= */
const bookDefault=()=>({ready:false,schedule:null,booked:new Set(),date:'',time:'',repeat:'once',weeks:4});
window.loadBookingData = async (mid)=>{
  S.book=S.book||{}; S.book[mid]={...bookDefault()};
  try{
    const [sch,slots]=await Promise.all([getDoc(doc(db,'serviceSchedules',mid)),getDocs(query(collection(db,'bookedSlots'),where('merchantId','==',mid)))]);
    S.book[mid]={ready:true,schedule:sch.exists()?sch.data():null,booked:new Set(slots.docs.map(d=>d.data()).filter(x=>x.active===true&&x.date).map(x=>Services.seatKey(x.date,x.time,x.seat||1))),date:'',time:''};
  }catch(e){ S.book[mid]={ready:true,schedule:null,booked:new Set(),date:'',time:''}; }
  renderMain();
};
// booked set is date|time; panel needs per-day set
const bookedFor=(mid,date)=>Services.bookedSetFor(S.book?.[mid]?.booked,date,Services.capacityOf(S.book?.[mid]?.schedule));
window.pickBookDate=(mid,date)=>{ const st=S.book[mid]; st.date=date; st.month=date.slice(0,7); st.time=''; renderMain(); };
window.pickBookGrade=(mid,g)=>{ const st=S.book[mid]; st.grade=g; st.date=''; st.month=''; st.time=''; renderMain(); };
window.pickBookMonth=(mid,ym)=>{ S.book[mid].month=ym; renderMain(); };
window.pickBookRepeat=(mid,r)=>{ S.book[mid].repeat=r; renderMain(); };
window.pickBookWeeks=(mid,n)=>{ S.book[mid].weeks=n; renderMain(); };
window.pickBookTime=(mid,date,time)=>{ const st=S.book[mid]; st.date=date; st.time=time; renderMain(); };
window.submitBooking = async (mid,date,time)=>{
  const m=getMerchant(mid),st=S.book?.[mid]; if(!m||!st||!S.user) return;
  if(RoleMode.ownStoreBlocked(S.realRole,S.profile,mid)){ UI.toast('مينفعش تحجز عند نفسك'); return; }
  try{
    const weekly=st.repeat==='weekly';
    const v=Services.validBookingInput({grade:Services.gradesOf(st.schedule).length?(st.grade||(Services.gradesOf(st.schedule).length===1?Services.gradesOf(st.schedule)[0]:'')):'',date,time,name:document.getElementById('bkName').value,phone:document.getElementById('bkPhone').value,note:document.getElementById('bkF0')?Services.typeNote(m.activityType,Services.TYPE_FIELDS[String(m.activityType||'').trim()].map((_,i)=>document.getElementById('bkF'+i).value)):document.getElementById('bkProblem')?Services.craftNote({problem:document.getElementById('bkProblem').value,address:document.getElementById('bkAddress').value}):document.getElementById('bkGoal')?Services.trainerNote({goal:document.getElementById('bkGoal').value,level:document.getElementById('bkLevel').value,place:document.getElementById('bkPlace').value,extra:document.getElementById('bkExtra').value}):document.getElementById('bkNote').value},st.schedule,bookedFor(mid,date));
    const dates=weekly?Services.seriesInfo({schedule:st.schedule,booked:st.booked,date,time,weeks:st.weeks,grade:(Services.gradesOf(st.schedule).length?(st.grade||Services.gradesOf(st.schedule)[0]):'')}).filter(x=>x.ok).map(x=>x.date):[date];
    if(weekly&&v.note.length>270) throw Error('الملاحظة طويلة، اختصرها لأقل من 270 حرف');
    const sch=Services.normalizeSchedule(st.schedule),t=nowMs(); let done=0;
    for(let i=0;i<dates.length;i+=5){
      const batch=writeBatch(db);
      dates.slice(i,i+5).forEach((d,j)=>{
        const seat=Services.seatFor(st.booked,d,time,sch.capacity||1),sid=Services.bookingId(mid,d,time,seat),note=weekly?(v.note?v.note+' · ':'')+`حجز أسبوعي (${i+j+1} من ${dates.length})`:v.note;
        batch.set(doc(db,'bookedSlots',sid),{merchantId:mid,date:d,time,active:true,customerId:S.user.uid,...(seat>1?{seat}:{})});
        batch.set(doc(db,'bookings',sid),{merchantId:mid,merchantName:m.businessName||'',customerId:S.user.uid,customerName:v.name,customerPhone:v.phone,date:d,time,slotMinutes:sch.slotMinutes,note,status:'PENDING',createdAt:t,updatedAt:t,...(seat>1?{seat}:{})});
      });
      await batch.commit(); done+=Math.min(5,dates.length-i);
      dates.slice(i,i+5).forEach(d=>syncReminder({id:Services.bookingId(mid,d,time,Services.seatFor(st.booked,d,time,sch.capacity||1)),merchantId:mid,customerName:v.name,date:d,time,createdAt:t},'PENDING'));
    }
    try{localStorage.setItem('bk_phone_'+S.user.uid,v.phone);}catch(e){}
    if(!String(S.profile?.phone||'').trim()) updateDoc(doc(db,'users',S.user.uid),{phone:v.phone}).catch(()=>{});
    notifyProvider(mid,weekly?'طلب حجز أسبوعي جديد 📅':'طلب حجز جديد 📅',weekly?`${v.name} (${v.phone}) طلب ${dates.length} مواعيد أسبوعية، كل ${Services.fmtDay(date).split(' ')[0]} الساعة ${Services.fmtTime(time)}، من ${date} إلى ${dates[dates.length-1]}${v.note?'\nملاحظة: '+v.note:''}\nادخل على الحجوزات للقبول أو الرفض.`:`${v.name} (${v.phone}) طلب ميعاد ${date} الساعة ${Services.fmtTime(time)}${v.note?'\nملاحظة: '+v.note:''}\nادخل على الحجوزات للقبول أو الرفض.`);
    UI.toast(weekly?`اتبعت ${dates.length} طلبات حجز لمقدم الخدمة ✅`:'اتبعت طلب الحجز لمقدم الخدمة ✅'); st.repeat='once'; go('myBookings'); loadBookingData(mid);
  }catch(e){ UI.toast(e.code==='permission-denied'?'الميعاد ده اتحجز، اختار ميعاد تاني':(e.message||'تعذر الحجز')); loadBookingData(mid); }
};
// إشعار مقدم الخدمة بحجز جديد: داخل التطبيق + تليجرام (لو ربط البوت). الفشل ما بيوقفش الحجز.
const remindersOn=()=>FeatureFlags.isOn(S.settings,'providerRemindersEnabled');
// مرآة الحجز للـ Worker عشان التذكيرات الموقوتة. بتشتغل بس لما المفتاح مفتوح، والفشل ما بيوقفش الحجز.
function syncReminder(bk,status){
  if(!remindersOn()||!bk) return;
  try{ TelegramNotify.reminderSync([{id:bk.id,merchantId:bk.merchantId,customerName:bk.customerName||'',date:bk.date,time:bk.time,status,createdAt:bk.createdAt||nowMs()}]); }catch(e){}
}
function notifyProvider(mid,title,message){
  try{ pushNotification('MERCHANT',mid,title,message).catch(()=>{}); }catch(e){}
  try{ TelegramNotify.send([TelegramNotify.merchantKey(mid)],title,message); }catch(e){}
}
window.cancelMyBooking = async (sid)=>{
  if(!await uiConfirm('تلغي الحجز؟')) return;
  const bk=(S.myBookings||[]).find(x=>x.id===sid);
  try{ const b=writeBatch(db),t=nowMs(); b.update(doc(db,'bookings',sid),{status:'CANCELLED',updatedAt:t}); b.update(doc(db,'bookedSlots',sid),{active:false}); await b.commit(); UI.toast('اتلغى الحجز'); if(bk) syncReminder(bk,'CANCELLED'); if(bk) notifyProvider(bk.merchantId,'حجز اتلغى ❌',`${bk.customerName||'العميل'} لغى ميعاد ${bk.date} الساعة ${Services.fmtTime(bk.time)}.`); }catch(e){ UI.toast('تعذر الإلغاء'); }
};
window.setBookingStatus = async (sid,status)=>{
  const bk=(S.providerBookings||[]).find(x=>x.id===sid);
  const ask={REJECTED:'ترفض الحجز؟',CANCELLED:'تلغي الحجز المقبول؟ العميل هيتبلّغ.',NO_SHOW:'العميل ماجاش؟ الحجز هيتقفل.'}[status];
  if(ask&&!await uiConfirm(ask)) return;
  const write=async st=>{ const b=writeBatch(db),t=nowMs(); b.update(doc(db,'bookings',sid),{status:st,updatedAt:t}); if(st==='REJECTED'||st==='CANCELLED') b.update(doc(db,'bookedSlots',sid),{active:false}); await b.commit(); };
  let done=status;
  try{
    try{ await write(status); }
    catch(e){ if(status!=='CANCELLED') throw e; done='REJECTED'; await write(done); } // لو قواعد «ملغي من مقدم الخدمة» لسه ماتنشرتش: الحجز بيتقفل زي الأول
    UI.toast('تم'); syncReminder(bk,done); notifyBookingCustomer(bk,done);
  }catch(e){ UI.toast('تعذر التحديث'); }
};
// العميل بيتبلّغ بقبول أو رفض أو إلغاء حجزه (إشعار جوه التطبيق)
function notifyBookingCustomer(bk,st){
  const t={ACCEPTED:'حجزك اتقبل ✅',REJECTED:'حجزك اتعذّر',CANCELLED:'مقدم الخدمة لغى حجزك'}[st];
  if(!t||!bk||!bk.customerId) return;
  try{ pushNotification('CUSTOMER',bk.customerId,t,`${bk.merchantName||'مقدم الخدمة'} · ${bk.date||''} ${bk.time||''}`.trim()).catch(()=>{}); }catch(e){}
}

let _closedDraft=null;
const closedNow=()=>_closedDraft||Services.normalizeSchedule(S.mySchedule).closedDates;
window.addClosedDate=()=>{ const v=document.getElementById('schClosedAdd').value; if(!/^\d{4}-\d{2}-\d{2}$/.test(v)) return; _closedDraft=[...new Set([...closedNow(),v])].sort(); const keep=readDraftForm(); S.mySchedule={...Services.normalizeSchedule(keep),closedDates:_closedDraft}; renderMain(); };
window.removeClosedDate=d=>{ _closedDraft=closedNow().filter(x=>x!==d); const keep=readDraftForm(); S.mySchedule={...Services.normalizeSchedule(keep),closedDates:_closedDraft}; renderMain(); };
function readDraftForm(){ try{ return Services.readScheduleForm((id,f)=>{const e=document.getElementById(id);return e?e[f==='checked'?'checked':'value']:undefined},closedNow()); }catch(e){ return S.mySchedule; } }
function scheduleLockHTML(){
  if(S.schedUnlocked){
    return `<div class="card" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="font-size:13px">✏️ بتعدّل المواعيد</span><button class="btn btn-ghost btn-sm" style="width:auto" onclick="toggleScheduleLock()">إلغاء بدون حفظ</button></div>${Services.scheduleEditorHTML(S.mySchedule,esc,FeatureFlags.isOn(S.settings,'slotCapacityEnabled'),String(S.myMerchant&&S.myMerchant.activityType||'').trim()==='مدرسين')}`;
  }
  // الوضع العادي: ملخص مقفول بزر تعديل. الفورم بيظهر لما المزوّد يدوس تعديل.
  const sc=Services.normalizeSchedule(S.mySchedule);
  const rows=Services.DAY_NAMES.map((n,i)=>{const d=sc.days[String(i)];return d&&d.on?`<div class="row-between" style="font-size:13px;margin:4px 0"><span>${n}</span><span dir="ltr">${esc(d.from)} - ${esc(d.to)}</span></div>`:'';}).join('')||'<p class="hint-box">مفيش أيام شغل متحددة.</p>';
  const gsum=(sc.grades&&sc.grades.length)?`<div style="font-size:12.5px;margin:6px 0"><b>بدرّس:</b> ${esc(sc.grades.join('، '))}${sc.gradeDays?' · ساعات مختلفة لكل سنة':''}</div>`:'';
  const extra=gsum+`<div style="font-size:12.5px;color:var(--ink-soft);margin-top:8px">مدة الحجز: ${sc.slotMinutes} دقيقة${(sc.capacity||1)>1?' · '+sc.capacity+' حجوزات في نفس الميعاد':''}${sc.closedDates.length?' · '+sc.closedDates.length+' يوم إجازة':''}</div>`;
  return `<div class="card" style="margin-bottom:12px"><div class="row-between" style="margin-bottom:8px"><b>مواعيد التشغيل</b><button class="btn btn-ghost btn-sm" style="width:auto" onclick="toggleScheduleLock()"><i class="fa-solid fa-pen"></i> تعديل</button></div>${rows}${extra}</div>`;
}
window.toggleScheduleLock = async ()=>{
  if(!S.schedUnlocked){ S.schedUnlocked=true; renderMain(); return; }
  S.schedUnlocked=false; _closedDraft=null;
  try{ const d=await getDoc(doc(db,'serviceSchedules',S.profile.merchantId)); S.mySchedule=d.exists()?d.data():null; }catch(e){}
  renderMain();
};
window.saveProviderSchedule = async ()=>{
  const mId=S.profile.merchantId; if(!mId) return;
  try{
    const sch=Services.readScheduleForm((id,f)=>{const e=document.getElementById(id);return e?e[f==='checked'?'checked':'value']:undefined},closedNow());
    await setDoc(doc(db,'serviceSchedules',mId),{merchantId:mId,...sch,updatedAt:nowMs()}); _closedDraft=null; S.schedUnlocked=false; renderMain(); UI.toast('تم حفظ المواعيد ✅');
  }catch(e){ UI.toast(e.message||'تعذر الحفظ'); }
};
window.setServiceType=t=>{ S.serviceType=t; renderMain(); };
function homeHasServices(){ return Services.servicesEnabled(S.settings); }
function homeMode(){ if(!homeHasServices()) return 'stores'; let m=S.homeMode; if(!m){ try{ m=localStorage.getItem('home_mode'); }catch(e){} } return m==='services'?'services':'stores'; }
window.setHomeMode=m=>{ S.homeMode=m; try{ localStorage.setItem('home_mode',m); }catch(e){} renderMain(); };
function homeModeTiles(){
  if(!homeHasServices()) return '';
  const cur=homeMode(),tile=(m,icon,title,sub)=>`<button type="button" class="hm-tile ${cur===m?'active':''}" onclick="setHomeMode('${m}')"><i class="fa-solid ${icon}"></i><strong>${title}</strong><small>${sub}</small></button>`;
  return `<div class="hm-tiles">${tile('stores','fa-shop','متاجر','منتجات وتوصيل')}${tile('services','fa-calendar-check','خدمات','عيادات، مدرسين، صيانة')}</div>`;
}
function renderServices(){
  if(!Services.servicesEnabled(S.settings)) return emptyState('fa-calendar-check','القسم ده مش متاح حاليًا','');
  return `<div class="section-head"><h3>خدمات بحجز ميعاد</h3></div>${Services.serviceListHTML((S.providers||[]).filter(m=>!isTestStore(m)),S.serviceType||'',esc,Services.visibleTypes(S.settings))}`;
}
function renderMyBookings(){
  const list=S.myBookings||[];
  return ordersSwitchHTML('myBookings')+queueMyHTML()+queueHistoryHTML()+(list.length?`<div class="list-gap">${list.map(b=>Services.bookingCardHTML(b,esc,'customer')).join('')}</div>`:emptyState('fa-calendar','مفيش حجوزات لسه','اختار خدمة واحجز ميعاد'));
}
// مدرس جديد من غير حجوزات: بدل الشاشة الفاضية، ٣ خطوات بتفتح الشاشات الموجودة.
function teacherStartHTML(teacher,st){
  if(!teacher||(st.pending+st.today+st.upcoming)>0) return '';
  const step=(n,icon,t,d,fn)=>`<button type="button" class="card menu-row" style="display:flex;gap:12px;align-items:center;width:100%;text-align:right;cursor:pointer;margin-bottom:10px" onclick="${fn}"><i class="fa-solid ${icon}" style="flex:0 0 36px;width:36px;height:36px;line-height:36px;text-align:center;border-radius:50%;background:var(--teal-tint);color:var(--teal);font-size:15px;margin:0"></i><div style="flex:1;min-width:0"><b style="display:block;font-size:15px">${n}. ${t}</b><small style="display:block;margin-top:2px;font-size:12.5px;color:var(--ink-soft)">${d}</small></div><i class="fa-solid fa-chevron-left" style="color:var(--ink-soft)"></i></button>`;
  return `<div class="section-head"><h3>ابدأ من هنا</h3></div><p style="font-size:13.5px;color:var(--ink-soft);margin:0 0 10px">لسه مفيش حجوزات. جهّز نشاطك في ٣ خطوات:</p>`
    +step(1,'fa-user-plus','ضيف أول طالب','اسمه وواتساب وسنته الدراسية',"go('m_students');stuNew()")
    +step(2,'fa-calendar-days','حدد مواعيدك','الأيام والساعات اللي بتشتغل فيها',"go('m_schedule')")
    +step(3,'fa-qrcode','شارك صفحتك','لينك وQR تبعتهم للطلاب والأهل',"go('m_profile')");
}
// كارت تجهيز الحلاق في أول لوحة الحجوزات: الخدمات + الانضمام لمحل (بدل شاشة فاضية). بيختفي لما كله يخلص.
function barberSetupHTML(){
  if(!shopsOn()||S.role!=='merchant'||!S.myMerchant||!Services.isShopType(S.myMerchant)) return '';
  const mid=S.profile.merchantId, ch=S.myChair, items=(S.myServiceItems&&S.myServiceItems.items)||[];
  const asOwner=!!(S.myShop&&S.myShop.status==='ACTIVE')&&!ch;
  const row=(ok,txt,extra='')=>`<div style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line,#eee)"><i class="fa-solid ${ok?'fa-circle-check':'fa-circle'}" style="color:${ok?'var(--success,#2E7D32)':'var(--ink-soft)'};margin-top:3px"></i><div style="flex:1;min-width:0;font-size:13.5px;line-height:1.8">${txt}${extra}</div></div>`;
  const svcOk=items.length>0;
  const svcRow=row(svcOk,svcOk?'خدماتك والمدة محفوظة':'<b>ضيف خدماتك ومدتها</b><span style="display:block;font-size:12.5px;color:var(--danger)">من غيرها الزباين مش هيقدروا ياخدوا دور عندك.</span>',svcOk?'':`<button class="btn btn-primary btn-sm" style="width:auto;margin-top:6px" onclick="go('m_profile')">ضيف الخدمات</button>`);
  let chRow='';
  if(!asOwner){
    if(ch&&ch.status==='ACTIVE') chRow=row(true,'شغال في: <b>'+esc((getMerchant(ch.shopId)||{}).businessName||'المحل')+'</b>');
    else if(ch) chRow=row(false,'<b>طلب انضمامك مستني موافقة صاحب المحل</b><span style="display:block;font-size:12.5px;color:var(--ink-soft)">لما يوافق هتشوف طابورك هنا.</span>');
    else{ const pre=Shop.codeFromSearch(location.search)||((TJ.loadInvite(localStorage)||{}).kind==='shop'?TJ.loadInvite(localStorage).code:'');
      chRow=row(false,'<b>شغال مع محل؟ اكتب كود الفريق</b><span style="display:block;font-size:12.5px;color:var(--ink-soft)">الكود بيبعتهولك صاحب المحل. لو بتشتغل لوحدك تجاهل الخطوة دي.</span>',`<div style="display:flex;gap:6px;margin-top:6px"><input id="shopJoinCode" dir="ltr" value="${esc(pre)}" placeholder="ST-XXXXXX" style="flex:1;min-width:0;text-transform:uppercase"><button class="btn btn-primary btn-sm" style="width:auto" onclick="chairRequest()">إرسال</button></div>`); }
  }
  const solo=!ch&&!asOwner&&!subOk(S.myMerchant)?row(false,'<b>بتشتغل لوحدك؟</b><span style="display:block;font-size:12.5px;color:var(--ink-soft)">محتاج باقة طلبات سارية علشان الزباين ياخدوا دور عندك. ولو شغال في محل، الباقة بتاعة المحل بتغطيك.</span>',`<button class="btn btn-ghost btn-sm" style="width:auto;margin-top:6px" onclick="go('m_subscription')">اختيار باقة</button>`):'';
  if(svcOk&&(asOwner||(ch&&ch.status==='ACTIVE'))) return '';
  return `<div class="card" style="margin-bottom:14px"><h3 style="margin:0 0 4px"><i class="fa-solid fa-list-check"></i> جهّز كرسيك</h3>${svcRow}${chRow}${solo}</div>`;
}
function providerBookingsView(){
  const st=Services.providerStats(S.providerBookings||[]);
  const teacher=stuClientsOn(S.myMerchant);
  if(teacher) stuSubscribe(S.profile.merchantId); // عشان «ضيف للطلاب/المتدرّبين» يعرف مين متضاف بالفعل
  // صاحب محل: زرار يفتح صفحة المحل (طابور كل حلاق + التحصيل + تقرير الشهر + التصفية). المدير بيوصله كارت «انت مدير المحل».
  const shopPageBtn=(shopsOn()&&Services.isShopType(S.myMerchant))?`<div class="card" style="margin-bottom:14px"><div class="row-between" style="gap:8px;flex-wrap:wrap"><div><b style="font-size:14.5px"><i class="fa-solid fa-shop" style="color:var(--teal)"></i> صفحة المحل</b><div style="font-size:12px;color:var(--ink-soft);margin-top:4px;line-height:1.7">منها تفتح طابور أي حلاق، وتسجّل التحصيل، وتشوف تقرير الشهر وتصفية الحلاقين.</div></div><button class="btn btn-primary btn-sm" style="width:auto" onclick="openMerchant('${esc(S.profile.merchantId)}')">افتح صفحة المحل</button></div></div>`:'';
  return `${managerCard()}${barberSetupHTML()}${shopPageBtn}${queueBarberHTML()}${queueShopHTML()}${StorePhoto.isOn(S.settings)&&S.myMerchant?StorePhoto.promptHTML(S.myMerchant,true,esc):''}<div class="card" style="margin-bottom:14px"><div class="row-between"><div><b>${st.pending}</b><div style="font-size:12px;color:var(--ink-soft)">مستنية ردك</div></div><div><b>${st.today}</b><div style="font-size:12px;color:var(--ink-soft)">النهاردة</div></div><div><b>${st.upcoming}</b><div style="font-size:12px;color:var(--ink-soft)">الجاية</div></div></div></div>${teacherStartHTML(teacher,st)||Services.providerScheduleViewHTML(S.providerBookings||[],esc,Date.now(),{addStudent:teacher})}`;
}
window.setBookedGrade=g=>{ S.bookedGrade=g||''; renderMain(); };
// ---- محرر السنين للمدرس (كله على الـDOM، الحفظ بيقراه) ----
const _gi=id=>document.getElementById(id);
const _gAll=()=>Services.GRADES.map((g,gi)=>gi);
window.schGradeChanged=()=>{
  const sel=_gi('schGradeSel'),prev=sel?sel.value:'';
  document.querySelectorAll('.sch-gchip').forEach(l=>{ const c=l.querySelector('input'); l.classList.toggle('active',!!(c&&c.checked)); });
  if(sel){ sel.innerHTML=_gAll().filter(gi=>_gi('schG'+gi).checked).map(gi=>`<option value="${gi}">${esc(Services.GRADES[gi])}</option>`).join(''); if([...sel.options].some(o=>o.value===prev)) sel.value=prev; }
  const per=_gi('schPer'); _gi('schPerBox').style.display=per&&per.checked&&sel&&sel.options.length?'block':'none';
  schGradeShow();
};
window.schGradeShow=()=>{ const sel=_gi('schGradeSel'); _gAll().forEach(gi=>{ const p=_gi('schgPanel'+gi); if(p) p.style.display=sel&&sel.value===String(gi)?'block':'none'; }); };
window.schGradeQuick=qi=>{ if(qi<0) _gAll().forEach(gi=>{ _gi('schG'+gi).checked=false; }); else Services.GRADE_GROUPS[qi][1].forEach(g=>{ _gi('schG'+Services.GRADES.indexOf(g)).checked=true; }); schGradeChanged(); };
const _copyDay=(from,to)=>{ const [a,b,c]=from,[x,y,z]=to; const A=_gi(a),B=_gi(b),C=_gi(c),X=_gi(x),Y=_gi(y),Z=_gi(z); if(A&&X){ X.checked=A.checked; Y.value=B.value; Z.value=C.value; } };
window.schGradeCopyMain=gi=>{ for(let i=0;i<7;i++) _copyDay(['schOn'+i,'schFrom'+i,'schTo'+i],[`schgOn${gi}_${i}`,`schgFrom${gi}_${i}`,`schgTo${gi}_${i}`]); UI.toast('اتنسخت الساعات الأساسية'); };
window.schGradeCopyAll=gi=>{ _gAll().forEach(o=>{ if(o===gi||!_gi('schG'+o).checked) return; for(let i=0;i<7;i++) _copyDay([`schgOn${gi}_${i}`,`schgFrom${gi}_${i}`,`schgTo${gi}_${i}`],[`schgOn${o}_${i}`,`schgFrom${o}_${i}`,`schgTo${o}_${i}`]); }); UI.toast('اتنسخت لكل السنين المختارة'); };
window.schDaysCopy=()=>{ let src=-1; for(let i=0;i<7;i++){ if(_gi('schOn'+i).checked){ src=i; break; } } if(src<0){ UI.toast('شغّل يوم واحد الأول'); return; } for(let i=0;i<7;i++){ if(i===src) continue; _gi('schFrom'+i).value=_gi('schFrom'+src).value; _gi('schTo'+i).value=_gi('schTo'+src).value; } UI.toast('اتنسخت الساعات لباقي الأيام'); };
window.setBookedDay=d=>{ S.bookedDay=/^\d{4}-\d{2}-\d{2}$/.test(d||'')?d:''; renderMain(); };
/* ===== «طلابي» للمدرّس: قائمة طلاب ثابتة عنده (اسم + واتساب + سنة دراسية + ملاحظة) =====
   مجموعة providerStudents (محتاجة قواعد v28). البيانات بتشوفها صاحب النشاط والإدارة بس. */
function stuIsTeacher(m){ return String((m&&m.activityType)||'').trim()==='مدرسين'; }
// المدرب الشخصي بيلاقي نفس الشاشة (متدرّبينه + الحضور + دورة الـ٨ حصص)
function stuIsTrainer(m){ return !!(Services.isTrainer && Services.isTrainer(m)); }
function stuClientsOn(m){ return stuIsTeacher(m)||stuIsTrainer(m); }
function stuW(m){ const tr=stuIsTrainer(m); return {tr,one:tr?'متدرّب':'طالب',pl:tr?'متدرّبين':'طلاب',mine:tr?'متدرّبيني':'طلابي',phone:tr?'واتساب المتدرّب':'واتساب الطالب أو ولي الأمر'}; }
function stuSubscribe(mid){
  if(S.stuMid===mid) return; S.stuMid=mid;
  (S.stuUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.stuUnsub=[];
  S.stuUnsub.push(onSnapshot(query(collection(db,'providerStudents'),where('ownerId','==',mid)),
    snap=>{ S.students=snap.docs.map(d=>({...d.data(),id:d.id})); S.stuErr=false; render(); },
    ()=>{ S.students=S.students||[]; S.stuErr=true; render(); }));
}
function stuListHTML(){
  const now=Date.now(), all=Stu.sortStudents(S.students||[]), due=S.stuFilter==='due';
  const rows=Stu.searchStudents(due?Stu.dueStudents(all,now):all,S.stuQuery||'');
  if(!rows.length){ const W0=stuW(S.myMerchant), empty=W0.tr?'لسه مفيش متدرّبين. ضيف متدرّب جديد، أو استوردهم من حجوزاتك.':'لسه مفيش طلاب. ضيف طالب جديد، أو استوردهم من حجوزاتك.';
    return `<p class="hint-box" style="margin:8px 0">${due?'مفيش اشتراكات محتاجة متابعة دلوقتي.':((S.students||[]).length?('مفيش '+W0.one+' بالاسم ده.'):empty)}</p>`; }
  const pv=(S.myMerchant&&S.myMerchant.businessName)||'';
  return rows.map(r=>{
    const off=r.active===false, st=Stu.subState(r.paidUntil,now);
    const pay=(S.stuPay||{})[r.id], paid=pay!==undefined?pay:(r.paidUntil||'');
    const chipColor=st==='EXPIRED'?'var(--danger)':st==='SOON'?'#b8860b':'var(--ink-soft)';
    const link=Stu.studentWaLink(r.phone,{name:r.name,providerName:pv});
    const remind=Stu.reminderWaLink(r.phone,{studentName:r.name,providerName:pv,paidUntil:r.paidUntil});
    return `<div style="padding:10px 0;border-top:1px solid var(--line,#eee)">
      <div class="row-between" style="align-items:flex-start"><span style="font-size:13.5px;flex:1;min-width:0"><b>${esc(r.name)}</b>${off?' <span style="font-size:11px;color:var(--ink-soft)">(موقوف)</span>':''} <span style="font-size:11px;color:${chipColor};white-space:nowrap">${esc(Stu.SUB_STATE_LABEL[st])}</span>${r.grade?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(r.grade)}</span>`:''}${r.phone?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)" dir="ltr">${esc(r.phone)}</span>`:''}${r.paidUntil?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">مدفوع لحد <bdi dir="ltr">${esc(r.paidUntil.split('-').reverse().join('/'))}</bdi></span>`:''}</span>
        <span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="ntOpen('${esc(r.id)}')">ملاحظات</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="stuEdit('${esc(r.id)}')">تعديل</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="stuToggle('${esc(r.id)}')">${off?'تشغيل':'إيقاف'}</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="stuDel('${esc(r.id)}')" aria-label="حذف"><i class="fa-solid fa-trash"></i></button></span></div>
      ${r.note?`<div style="font-size:12px;color:var(--ink-soft);margin-top:4px;white-space:pre-line">${esc(r.note)}</div>`:''}
      <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;align-items:center">
        <input type="text" inputmode="numeric" dir="ltr" placeholder="يوم/شهر/سنة" value="${esc(arDateText(paid))}" style="flex:1;min-width:0;width:auto" oninput="stuPay('${esc(r.id)}',this.value)" aria-label="مدفوع لحد — يوم/شهر/سنة">
        <button class="btn btn-ghost btn-sm" style="width:auto" onclick="stuPaySave('${esc(r.id)}')">حفظ التاريخ</button>
        ${remind?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(remind)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> تذكير التجديد</a>`:''}
        ${link?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(link)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> واتساب</a>`:''}
      </div>
    </div>`;
  }).join('');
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
window.stuSearch=v=>{ S.stuQuery=v; const box=document.getElementById('stuList'); if(box) box.innerHTML=stuListHTML(); };
window.stuFilterSet=f=>{ S.stuFilter=f==='due'?'due':'all'; renderMain(); };
window.stuAddFromBooking=async id=>{
  const mid=S.profile.merchantId, b=(S.providerBookings||[]).find(x=>x.id===id);
  if(!mid||!S.user||!b) return;
  const r=Stu.studentFromBooking(b,S.students||[],mid,S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{ await addDoc(collection(db,'providerStudents'),{...r.data,createdAt:serverTimestamp()}); UI.toast('اتضاف لطلابي ✅'); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الإضافة، حاول تاني.',28)); }
};
window.stuPay=(id,v)=>{ S.stuPay=S.stuPay||{}; S.stuPay[id]=v; };
window.stuPaySave=async id=>{
  const mid=S.profile.merchantId, r=(S.students||[]).find(x=>x.id===id); if(!mid||!r) return;
  const raw=((S.stuPay||{})[id]!==undefined)?S.stuPay[id]:(r.paidUntil||'');
  const pd=arDateParse(raw);
  if(pd===null){ UI.toast('التاريخ مش صحيح — اكتبه يوم/شهر/سنة، مثال 30/11/2026'); return; }
  try{ await updateDoc(doc(db,'providerStudents',id),{paidUntil:pd,updatedAt:serverTimestamp()}); if(S.stuPay) delete S.stuPay[id]; UI.toast('تم الحفظ ✅'); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',29)); }
};
window.stuNew=()=>{ S.stuDraft={id:'',name:'',phone:'',grade:'',note:''}; renderMain(); };
window.stuEdit=id=>{ const r=(S.students||[]).find(x=>x.id===id); if(!r) return; S.stuDraft={id,name:r.name||'',phone:r.phone||'',grade:r.grade||'',note:r.note||''}; renderMain(); };
window.stuCancel=()=>{ S.stuDraft=null; renderMain(); };
window.stuField=(k,v)=>{ if(S.stuDraft) S.stuDraft[k]=v; };
window.stuSave=async()=>{
  const mid=S.profile.merchantId,d=S.stuDraft; if(!mid||!d||!S.user) return;
  const cur=(S.students||[]).find(x=>x.id===d.id)||{};
  const r=Stu.buildStudentDoc({ownerId:mid,name:d.name,phone:d.phone,grade:d.grade,note:d.note,paidUntil:cur.paidUntil||'',active:cur.active!==false},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{
    if(d.id){ await updateDoc(doc(db,'providerStudents',d.id),{name:r.data.name,phone:r.data.phone,grade:r.data.grade,note:r.data.note,updatedAt:serverTimestamp()}); }
    else{ await addDoc(collection(db,'providerStudents'),{...r.data,createdAt:serverTimestamp()}); }
    S.stuDraft=null; UI.toast('تم الحفظ ✅'); renderMain();
  }catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',29)); }
};
window.stuToggle=async id=>{
  const r=(S.students||[]).find(x=>x.id===id); if(!r) return;
  const on=r.active===false;
  try{ await updateDoc(doc(db,'providerStudents',id),{active:on,updatedAt:serverTimestamp()}); UI.toast(on?'اتشغّل':'اتوقف'); }
  catch(e){ UI.toast(permMsg(e,'تعذّر التحديث',29)); }
};
window.stuDel=async id=>{
  if(!await uiConfirm('حذف الطالب من قائمتك؟')) return;
  try{ await deleteDoc(doc(db,'providerStudents',id)); UI.toast('اتحذف'); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحذف',29)); }
};
window.stuImport=async()=>{
  const mid=S.profile.merchantId; if(!mid||!S.user) return;
  const rows=Stu.fromBookings(S.providerBookings||[],S.students||[]);
  if(!rows.length){ UI.toast('مفيش حجوزات جديدة تضيفها'); return; }
  if(!await uiConfirm('إضافة '+rows.length+' طالب من حجوزاتك؟')) return;
  try{
    const b=writeBatch(db), t=serverTimestamp();
    rows.forEach(r=>{ b.set(doc(collection(db,'providerStudents')),{ownerId:mid,name:r.name,phone:r.phone,grade:r.grade,note:'',paidUntil:'',active:true,createdBy:S.user.uid,createdAt:t}); });
    await b.commit(); UI.toast('اتضافوا '+rows.length+' طالب ✅');
  }catch(e){ UI.toast(permMsg(e,'تعذّر الإضافة',29)); }
};
/* ===== «امتحانات» المدرّس (قواعد v30): المدرس بيكتب الأسئلة والإجابات الصح، الطالب بيحل من لينك/كود،
   والتصحيح بيحصل هنا في تطبيق المدرس (الإجابات الصح عمرها ما بتوصل لجهاز الطالب). ===== */
function exSubscribe(mid){
  if(S.exMid===mid) return; S.exMid=mid;
  (S.exUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.exUnsub=[];
  S.exUnsub.push(onSnapshot(query(collection(db,'providerExams'),where('ownerId','==',mid)),
    snap=>{ S.exams=snap.docs.map(d=>({...d.data(),id:d.id})); S.exErr=false; render(); },
    ()=>{ S.exams=S.exams||[]; S.exErr=true; render(); }));
}
function exSubsSubscribe(eid){
  if(S.exSubId===eid) return; S.exSubId=eid;
  (S.exSubUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.exSubUnsub=[];
  if(!eid) return;
  const ownerId=(S.exams||[]).find(x=>x.id===eid)?.ownerId||S.myMerchant?.id||''; // القواعد بتسمح بالقراءة لصاحب النشاط بس، فلازم الاستعلام يحدد ownerId وإلا بيترفض
  S.exSubUnsub.push(onSnapshot(query(collection(db,'examSubmissions'),where('ownerId','==',ownerId),where('examId','==',eid)),
    snap=>{ S.examSubs=snap.docs.map(d=>({...d.data(),id:d.id})); render(); },
    ()=>{ S.examSubs=[]; S.exSubsErr=true; render(); }));
}
function exListHTML(){
  const list=Ex.sortExams(S.exams||[]);
  if(!list.length) return '<p class="hint-box" style="margin:8px 0">لسه مفيش امتحانات. اعمل امتحان، وانشر الكود، وابعته للطلاب.</p>';
  return list.map(e=>{
    const n=(e.questions||[]).length, subs=(S.examCounts||{})[e.id]||0;
    return `<div style="padding:10px 0;border-top:1px solid var(--line,#eee)">
      <div class="row-between"><span style="font-size:13.5px"><b>${esc(Ex.examLabel(e))}</b>
        <span style="display:block;font-size:11.5px;color:var(--ink-soft)"><bdi dir="ltr">${esc(Ex.fmtDate(e.date))}</bdi> · ${n} سؤال${e.code?' · كود <bdi dir="ltr">'+esc(e.code)+'</bdi>':' · لسه متنشرش'}</span></span>
        <span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
          <button class="btn btn-ghost btn-sm" style="width:auto" onclick="exOpen('${esc(e.id)}')">النتائج</button>
          <button class="btn btn-ghost btn-sm" style="width:auto" onclick="exDel('${esc(e.id)}')" aria-label="حذف"><i class="fa-solid fa-trash"></i></button>
        </span></div>
      ${e.code?`<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="exShare('${esc(e.id)}')"><i class="fa-solid fa-share-nodes"></i> مشاركة اللينك</button></div>`:`<div style="margin-top:6px"><button class="btn btn-primary btn-sm" style="width:auto" onclick="exPublish('${esc(e.id)}')"><i class="fa-solid fa-paper-plane"></i> انشر وطلّع كود</button></div>`}
    </div>`;
  }).join('');
}
function exEditorHTML(){
  const d=S.examDraft; if(!d) return '';
  const qs=d.questions||[];
  const qHTML=qs.map((q,qi)=>`<div class="ex-q">
    <div class="ex-q-head"><b style="font-size:13.5px">سؤال ${qi+1}</b><button class="btn btn-ghost btn-sm" style="width:auto" onclick="exQDel(${qi})" aria-label="حذف السؤال"><i class="fa-solid fa-trash-can"></i></button></div>
    <div style="margin-top:8px"><input class="ex-qt" type="text" value="${esc(q.t)}" maxlength="${Ex.MAX_Q_TEXT}" placeholder="نص السؤال" oninput="exQText(${qi},this.value)"></div>
    ${(q.o||[]).map((o,oi)=>`<label class="ex-opt ${Number(q.a)===oi?'ok':''}"><input type="radio" name="exa${qi}" ${Number(q.a)===oi?'checked':''} onchange="exQCorrect(${qi},${oi});this.closest('.ex-q').querySelectorAll('.ex-opt').forEach((l,k)=>l.classList.toggle('ok',k===${oi}))" aria-label="الإجابة الصح"><input type="text" value="${esc(o)}" maxlength="${Ex.MAX_OPT_TEXT}" placeholder="اختيار ${oi+1}" oninput="exQOpt(${qi},${oi},this.value)"></label>`).join('')}
    <div class="ex-acts">
      ${(q.o||[]).length<Ex.MAX_OPT?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="exQOptAdd(${qi})"><i class="fa-solid fa-plus"></i> اختيار</button>`:''}
      ${(q.o||[]).length>Ex.MIN_OPT?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="exQOptDel(${qi})"><i class="fa-solid fa-minus"></i> اختيار</button>`:''}
    </div>
    <div class="ex-note"><i class="fa-solid fa-circle-check" style="color:var(--teal)"></i> علّم الدايرة اللي جنب الإجابة الصح</div>
  </div>`).join('');
  return `<div class="ex-ed">
    <b style="font-size:14px">امتحان جديد</b>
    <div class="field" style="margin:12px 0 0"><label>اسم الامتحان</label><input value="${esc(d.title)}" maxlength="${Ex.MAX_TITLE}" placeholder="امتحان شهر نوفمبر" oninput="exField('title',this.value)"></div>
    <div class="field" style="margin:12px 0 0"><label>المادة (اختياري)</label><input value="${esc(d.subject)}" maxlength="${Ex.MAX_SUBJECT}" placeholder="رياضة" oninput="exField('subject',this.value)"></div>
    <div class="field" style="margin:12px 0 0"><label>التاريخ</label><input type="date" value="${esc(d.date)}" oninput="exField('date',this.value)"></div>
    ${qHTML}
    ${qs.length<Ex.MAX_Q?`<button class="btn btn-ghost btn-sm" style="width:100%" onclick="exQAdd()"><i class="fa-solid fa-plus"></i> سؤال</button>`:''}
    <div class="ex-foot"><button class="btn btn-primary btn-sm" style="width:auto" onclick="exSave()">حفظ الامتحان</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="exCancel()">إلغاء</button></div>
  </div>`;
}
function exOpenHTML(){
  const e=(S.exams||[]).find(x=>x.id===S.examOpen); if(!e) return '';
  const subs=Ex.sortSubs(S.examSubs||[]), st=Ex.examStats(e,subs), pv=(S.myMerchant&&S.myMerchant.businessName)||'';
  const rows=subs.length?subs.map(s=>{
    const g=Ex.grade(e,s.answers), wa=Ex.examWaLink(s.phone,{exam:e,studentName:s.studentName,score:g.correct,total:g.total,providerName:pv});
    return `<div style="padding:10px 0;border-top:1px solid var(--line,#eee)"><div class="row-between">
      <span style="font-size:13.5px"><b>${esc(s.studentName)}</b> <span style="font-size:12px;color:var(--teal)">${g.correct}/${g.total}</span>${s.phone?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)" dir="ltr">${esc(s.phone)}</span>`:''}</span>
      <span>${wa?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(wa)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> ابعت النتيجة</a>`:''}</span></div></div>`;
  }).join(''):'<p class="hint-box" style="margin:8px 0">محدش سلّم لسه. ابعت الكود للطلاب.</p>';
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0">${esc(Ex.examLabel(e))}</h3><button class="btn btn-ghost btn-sm" style="width:auto" onclick="exClose()">رجوع</button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0"><bdi dir="ltr">${esc(Ex.fmtDate(e.date))}</bdi> · ${(e.questions||[]).length} سؤال${e.code?' · كود <bdi dir="ltr">'+esc(e.code)+'</bdi>':''}</p>
    <p style="font-size:12.5px;margin:6px 0">سلّموا: <b>${st.count}</b> · المتوسط: <b>${st.avg}</b>${st.count?' · الأعلى: '+st.best+(st.top?' ('+esc(st.top)+')':''):''}</p>
    ${rows}
    ${e.code?`<button class="btn btn-ghost btn-sm" style="width:auto;margin-top:10px" onclick="exShare('${esc(e.id)}')"><i class="fa-solid fa-share-nodes"></i> مشاركة لينك الامتحان</button>`:''}
  </div>`;
}
/* ===== «كود المساعد»: المدرس بيدّي مساعده كود يشوف بيه الطلاب (قراءة بس) =====
   مجموعتين: providerHelperCodes و providerHelpers (محتاجين قواعد v40). */
function hlSubscribe(mid){
  if(S.hlMid===mid) return; S.hlMid=mid;
  (S.hlUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.hlUnsub=[];
  S.hlUnsub.push(onSnapshot(query(collection(db,'providerHelpers'),where('ownerId','==',mid)),
    snap=>{ S.hlRows=snap.docs.map(d=>({...d.data(),id:d.id})); render(); }, ()=>{}));
  getDoc(doc(db,'providerHelperCodes',mid)).then(d=>{ S.hlCode=d.exists()?d.data().code:''; if(d.exists()&&d.data().active&&S.myMerchant&&!S._tjHlSync){S._tjHlSync=1;tjMirror('helper',d.data().code,mid,S.myMerchant.businessName);} render(); }).catch(()=>{});
}
function hlCardHTML(){
  const mid=S.profile.merchantId; if(!mid||!S.myMerchant) return '';
  hlSubscribe(mid);
  const pv=(S.myMerchant&&S.myMerchant.businessName)||'', rows=Hl.sortHelpers(S.hlRows||[]), code=S.hlCode||'';
  const link=code?Hl.helperLink(code):'';
  const list=rows.length?rows.map(r=>`<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><div class="row-between"><span style="font-size:13px"><b>${esc(r.helperName||'مساعد')}</b><span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(Hl.statusLabel(r.status))}</span></span><span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${r.status==='PENDING'?`<button class="btn btn-primary btn-sm" style="width:auto" onclick="hlApprove('${esc(r.id)}')">موافقة</button>`:''}${r.status==='PENDING'?`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="hlReject('${esc(r.id)}')">رفض</button>`:''}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="hlRemove('${esc(r.id)}')" aria-label="حذف"><i class="fa-solid fa-trash"></i></button></span></div></div>`).join(''):`<p style="font-size:12px;color:var(--ink-soft);margin:6px 0">مفيش مساعدين لسه. ابعت الكود للي بيساعدك.</p>`;
  return `<div class="card" style="margin-top:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-user-shield"></i> كود المساعد</h3><button class="btn btn-ghost btn-sm" style="width:auto" onclick="hlNewCode()">${code?'كود جديد':'اعمل كود'}</button></div>
    ${tjLabelHTML()}<p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">الكود ده للي بيساعدك (مدرّس مساعد أو حد من العيلة): بيفتحله قايمة طلابك <b>قراءة بس</b> — مفيش دفعات ولا دفتر أهل ولا تعديل. وانت اللي بتوافق على كل مساعد بنفسك.</p>
    ${code?`<div class="admin-code" dir="ltr" style="margin:6px 0">${esc(code)}</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="copyText('${esc(link)}')"><i class="fa-regular fa-copy"></i> نسخ اللينك</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="hlStopCode()">إيقاف الكود</button></div>`:'<p style="font-size:12px;color:var(--ink-soft);margin:6px 0">اعمل كود الأول.</p>'}
    <div style="margin-top:10px">${list}</div></div>`;
}
window.hlNewCode=async()=>{
  const mid=S.profile.merchantId; if(!mid||!S.user) return;
  const r=Hl.buildCodeDoc({ownerId:mid,code:Hl.makeCode(),active:true,uid:S.user.uid});
  if(!r.ok){ UI.toast(r.error); return; }
  try{ await setDoc(doc(db,'providerHelperCodes',mid),{...r.data,updatedAt:serverTimestamp()}); S.hlCode=r.data.code; tjMirror('helper',r.data.code,mid,(S.myMerchant&&S.myMerchant.businessName)||''); UI.toast('الكود جاهز: '+r.data.code); renderMain(); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',40)); }
};
window.hlStopCode=async()=>{
  const mid=S.profile.merchantId; if(!mid) return;
  try{ await setDoc(doc(db,'providerHelperCodes',mid),{active:false,updatedAt:serverTimestamp()},{merge:true}); S.hlCode=''; UI.toast('اتوقف الكود'); renderMain(); }catch(e){ UI.toast('تعذّر الإيقاف'); }
};
window.hlApprove=async id=>{
  if(tjFullGuard()) return;
  try{
    if(teamOn()){ try{ await tjApply(S.profile.merchantId,b=>b.update(doc(db,'providerHelpers',id),{status:'ACTIVE',decidedAt:serverTimestamp()}),1); UI.toast('اتوافق ✅'); return; }catch(e){} }
    await updateDoc(doc(db,'providerHelpers',id),{status:'ACTIVE',decidedAt:serverTimestamp()}); UI.toast('اتوافق ✅');
  }catch(e){ UI.toast('تعذّر'); }
};
window.hlReject=async id=>{ try{ await updateDoc(doc(db,'providerHelpers',id),{status:'REJECTED',decidedAt:serverTimestamp()}); UI.toast('اترفض'); }catch(e){ UI.toast('تعذّر'); } };
window.hlRemove=async id=>{
  if(!await uiConfirm('تشيل المساعد؟')) return;
  const x=(S.hlRows||[]).find(r=>r.id===id);
  try{
    if(teamOn()&&x&&x.status==='ACTIVE'){ try{ await tjApply(S.profile.merchantId,b=>b.delete(doc(db,'providerHelpers',id)),-1); UI.toast('اتشال'); return; }catch(e){} }
    await deleteDoc(doc(db,'providerHelpers',id)); UI.toast('اتشال');
  }catch(e){ UI.toast('تعذّر'); }
};
window.helperJoin=async code=>{
  if(!S.user) return;
  const c=Hl.normCode(code); if(!Hl.isValidCode(c)) return;
  try{
    const snap=await getDocs(query(collection(db,'providerHelperCodes'),where('code','==',c),where('active','==',true)));
    if(!snap.docs.length){ UI.toast('كود المساعد مش صحيح أو متوقف'); return; }
    const ownerId=snap.docs[0].id, hid=Hl.helperId(ownerId,S.user.uid), ref=doc(db,'providerHelpers',hid);
    const cur=await getDoc(ref);
    if(cur.exists()&&cur.data().status==='ACTIVE'){ S.helperView={ownerId}; S.tab='helperStudents'; helperLoad(); renderMain(); return; }
    const r=Hl.buildHelperDoc({ownerId,helperUid:S.user.uid,helperName:(S.profile&&(S.profile.firstName||S.profile.name))||'',code:c,status:'PENDING'});
    if(!r.ok){ UI.toast(r.error); return; }
    await setDoc(ref,{...r.data,createdAt:serverTimestamp()});
    UI.toast('طلبك اتبعت — استنى موافقة صاحب النشاط');
  }catch(e){ UI.toast('تعذّر فتح كود المساعد، حاول تاني'); }
};
async function helperLoad(){
  if(!S.helperView||!S.helperView.ownerId) return;
  try{
    const snap=await getDocs(query(collection(db,'providerStudents'),where('ownerId','==',S.helperView.ownerId)));
    S.helperStudents=snap.docs.map(d=>({...d.data(),id:d.id})); S.helperErr=false;
  }catch(e){ S.helperStudents=[]; S.helperErr=true; }
  renderMain();
}
function renderHelperStudents(){
  const st=S.helperStudents||[];
  if(S.helperErr) return `<div class="card"><p class="hint-box" style="margin:0">مش قادر أحمّل الطلاب دلوقتي. جرّب تحدّي الصفحة، ولو فضلت كده كلّم الدعم.</p></div>`;
  const rows=Stu.sortStudents(st).map(r=>`<div style="padding:9px 0;border-top:1px solid var(--line,#eee)"><b style="font-size:13.5px">${esc(r.name)}</b>${r.grade?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(r.grade)}</span>`:''}${r.paidUntil?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">مدفوع لحد ${esc(r.paidUntil.split('-').reverse().join('/'))}</span>`:''}${r.active===false?' <span style="font-size:11px;color:var(--ink-soft)">(موقوف)</span>':''}</div>`).join('');
  return `<div class="card" style="margin-bottom:14px"><div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-user-shield"></i> الطلاب (كمساعد)</h3><button class="btn btn-ghost btn-sm" style="width:auto" onclick="helperExit()">خروج</button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">عرض للقراءة بس: أسماء الطلاب وسنهم وحالة الاشتراك. مفيش تعديل ولا دفعات ولا أرقام.</p>
    ${rows||'<p class="hint-box" style="margin:8px 0">مفيش طلاب في القايمة.</p>'}</div>`;
}
window.helperExit=()=>{ S.helperView=null; S.tab='home'; try{ history.replaceState(null,'','/'); }catch(e){} renderMain(); };
/* ===== «الدخل»: كل دفعة من طالب، والتقرير بالشهر وبالطالب =====
   مجموعة providerPayments (محتاجة قواعد v39). البيانات بتشوفها صاحب النشاط والإدارة بس. */
function incSubscribe(mid){
  if(S.incMid===mid) return; S.incMid=mid;
  (S.incUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.incUnsub=[];
  S.incUnsub.push(onSnapshot(query(collection(db,'providerPayments'),where('ownerId','==',mid)),
    snap=>{ S.incRows=snap.docs.map(d=>({...d.data(),id:d.id})); S.incErr=false; render(); },
    ()=>{ S.incRows=S.incRows||[]; S.incErr=true; render(); }));
}
function incSectionHTML(){
  const mid=S.profile.merchantId; incSubscribe(mid);
  if(S.incErr) return `<div class="card"><p class="hint-box" style="margin:0">تقرير الدخل محتاج تحديث قواعد Firestore (v39) قبل ما يشتغل. باقي شاشاتك شغالة عادي.</p></div>`;
  const now=Date.now(), rows=Inc.sortPayments(S.incRows||[]), d=S.incDraft, pv=(S.myMerchant&&S.myMerchant.businessName)||'';
  const thisKey=String(Inc.today(now)).slice(0,7), prevKey=Inc.prevMonthKey(now);
  const students=Stu.sortStudents((S.students||[]).filter(r=>r&&r.active!==false));
  const months=Inc.monthlyTotals(rows,now,6), max=Math.max(1,...months.map(m=>m.total));
  const bars=months.map(m=>`<div style="flex:1;text-align:center;min-width:0"><div style="font-size:10px;font-weight:600;height:14px;overflow:hidden">${m.total?m.total:''}</div><div style="height:${Math.round(m.total*56/max)}px;min-height:2px;background:var(--brand,#c2410c);border-radius:6px 6px 0 0;margin:0 3px"></div><div style="font-size:9.5px;color:var(--ink-soft);margin-top:4px;white-space:nowrap;overflow:hidden">${m.total?esc(m.label):'—'}</div></div>`).join('');
  const unpaid=Inc.unpaidStudents(S.students||[],now);
  const form=d?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:12px;margin:10px 0"><b style="font-size:13px">دفعة جديدة</b>
    <div class="field" style="margin:12px 0 0"><label>الطالب</label><select onchange="incField('studentId',this.value)">${students.map(st=>`<option value="${esc(st.id)}"${st.id===d.studentId?' selected':''}>${esc(st.name)}</option>`).join('')}</select></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><div class="field" style="flex:1;min-width:120px;margin:12px 0 0"><label>المبلغ (ج.م)</label><input type="number" inputmode="numeric" min="1" value="${esc(d.amount)}" oninput="incField('amount',this.value)"></div>
    <div class="field" style="flex:1;min-width:120px;margin:12px 0 0"><label>التاريخ</label><input type="date" value="${esc(d.date)}" onchange="incField('date',this.value)"></div></div>
    <div class="field" style="margin:12px 0 0"><label>طريقة الدفع</label><select onchange="incField('method',this.value)">${Inc.METHODS.map(m=>`<option${m===d.method?' selected':''}>${esc(m)}</option>`).join('')}</select></div>
    <div class="field" style="margin:12px 0 0"><label>ملاحظة (اختياري)</label><input value="${esc(d.note)}" maxlength="${Inc.MAX_NOTE}" oninput="incField('note',this.value)"></div>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="incSave()">حفظ الدفعة</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="incCancel()">إلغاء</button></div></div>`:'';
  const list=rows.length?rows.slice(0,30).map(r=>{
    const st=(S.students||[]).find(x=>x&&x.id===r.studentId), wa=Inc.receiptWaLink(st&&st.phone,r,{studentName:(st&&st.name)||'',providerName:pv});
    return `<div style="padding:9px 0;border-top:1px solid var(--line,#eee)"><div class="row-between"><span style="font-size:13px"><b>${r.amount} ج.م</b> — ${esc((st&&st.name)||'طالب محذوف')}<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(r.date?r.date.split('-').reverse().join('/'):'')}${r.method?' · '+esc(r.method):''}${r.note?' · '+esc(r.note):''}</span></span>
      <span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${wa?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="إيصال واتساب"><i class="fa-brands fa-whatsapp"></i></a>`:''}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="incDel('${esc(r.id)}')" aria-label="حذف"><i class="fa-solid fa-trash"></i></button></span></div></div>`;
  }).join(''):`<p class="hint-box" style="margin:8px 0">لسه مفيش دفعات مسجلة. سجّل أول دفعة وانت هتشوف الشهر ده والشهر اللي فات والرسمة.</p>`;
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-sack-dollar"></i> الدخل</h3>${d?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="incNew()"><i class="fa-solid fa-plus"></i> دفعة</button>`}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">سجّل كل دفعة من طلابك (المبلغ والتاريخ وطريقة الدفع)، والتقرير بيجمعها لك بالشهر وبالطالب. زرار الواتساب بيبعت إيصال لولي الأمر. الأرقام دي بتاعتك انت بس.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
      <div class="hint-box" style="flex:1;min-width:120px;margin:0"><b>${Inc.monthTotal(rows,thisKey)} ج.م</b><br><span style="font-size:11.5px">الشهر ده</span></div>
      <div class="hint-box" style="flex:1;min-width:120px;margin:0"><b>${Inc.monthTotal(rows,prevKey)} ج.م</b><br><span style="font-size:11.5px">الشهر اللي فات</span></div>
      <div class="hint-box" style="flex:1;min-width:120px;margin:0"><b>${Inc.totalOf(rows)} ج.م</b><br><span style="font-size:11.5px">الإجمالي (${rows.length} دفعة)</span></div>
    </div>
    <div style="display:flex;align-items:flex-end;gap:2px;height:90px;margin:6px 0 12px">${bars}</div>
    ${unpaid.length?`<div class="hint-box" style="margin:0 0 10px"><b>${unpaid.length} طالب محتاج تجديد</b> — ${esc(unpaid.slice(0,4).map(x=>x.name).join('، '))}${unpaid.length>4?' …':''}</div>`:''}
    ${form}${students.length?'':`<p class="hint-box" style="margin:8px 0">ضيف طلابك الأول من تاب «الطلاب» عشان تقدر تسجّل دفعات.</p>`}${list}</div>`;
}
window.incNew=()=>{ const first=(S.students||[])[0]; S.incDraft={studentId:(first&&first.id)||'',amount:'',date:Inc.today(Date.now()),method:'كاش',note:''}; renderMain(); };
window.incCancel=()=>{ S.incDraft=null; renderMain(); };
window.incField=(k,v)=>{ if(S.incDraft) S.incDraft[k]=v; };
window.incSave=async()=>{
  const mid=S.profile.merchantId, d=S.incDraft; if(!mid||!S.user||!d) return;
  const r=Inc.buildPaymentDoc({ownerId:mid,studentId:d.studentId,date:d.date,amount:d.amount,method:d.method,note:d.note},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{ await addDoc(collection(db,'providerPayments'),{...r.data,createdAt:serverTimestamp()}); S.incDraft=null; UI.toast('اتسجلت الدفعة ✅'); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',39)); }
};
window.incDel=async id=>{ if(!await uiConfirm('تحذف الدفعة؟')) return; try{ await deleteDoc(doc(db,'providerPayments',id)); UI.toast('اتحذفت'); }catch(e){ UI.toast('تعذّر الحذف'); } };
/* ===== «الانتظار»: اللي عايزين ميعاد ومفيش مكان، بالدور =====
   مجموعة providerWaitlist (محتاجة قواعد v38). البيانات بتشوفها صاحب النشاط والإدارة بس. */
function wlSubscribe(mid){
  if(S.wlMid===mid) return; S.wlMid=mid;
  (S.wlUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.wlUnsub=[];
  S.wlUnsub.push(onSnapshot(query(collection(db,'providerWaitlist'),where('ownerId','==',mid)),
    snap=>{ S.wlRows=snap.docs.map(d=>({...d.data(),id:d.id})); S.wlErr=false; render(); },
    ()=>{ S.wlRows=S.wlRows||[]; S.wlErr=true; render(); }));
}
function wlSectionHTML(){
  const mid=S.profile.merchantId; wlSubscribe(mid);
  if(S.wlErr) return `<div class="card"><p class="hint-box" style="margin:0">قايمة الانتظار محتاجة تحديث قواعد Firestore (v38) قبل ما تشتغل. باقي شاشاتك شغالة عادي.</p></div>`;
  const d=S.wlDraft, pv=(S.myMerchant&&S.myMerchant.businessName)||'';
  const rows=Wl.sortWaitlist(Wl.searchWaitlist(S.wlRows||[],S.wlQuery||''));
  const form=d?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:12px;margin:10px 0"><b style="font-size:13px">${d.id?'تعديل الاسم':'ضيف للانتظار'}</b>
    <div class="field" style="margin:12px 0 0"><label>الاسم</label><input value="${esc(d.name)}" maxlength="${Wl.MAX_NAME}" oninput="wlField('name',this.value)"></div>
    <div class="field" style="margin:12px 0 0"><label>الموبايل / واتساب</label><input type="tel" inputmode="tel" value="${esc(d.phone)}" placeholder="01xxxxxxxxx" dir="ltr" oninput="wlField('phone',this.value)"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><div class="field" style="flex:1;min-width:120px;margin:12px 0 0"><label>اليوم المفضّل</label><select onchange="wlField('day',this.value)"><option value="">أي يوم</option>${Wl.days().map(x=>`<option${x===d.day?' selected':''}>${esc(x)}</option>`).join('')}</select></div>
    <div class="field" style="flex:1;min-width:120px;margin:12px 0 0"><label>الميعاد المفضّل</label><input type="time" value="${esc(d.time)}" oninput="wlField('time',this.value)"></div></div>
    <div class="field" style="margin:12px 0 0"><label>ملاحظة (اختياري)</label><input value="${esc(d.note)}" maxlength="${Wl.MAX_NOTE}" oninput="wlField('note',this.value)"></div>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="wlSave()">حفظ</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="wlCancel()">إلغاء</button></div></div>`:'';
  const list=rows.length?rows.map(r=>{
    const wa=Wl.slotWaLink(r.phone,{name:r.name,providerName:pv,day:r.day,time:r.time});
    const when=[r.day,r.time].filter(Boolean).join(' ');
    const chips=Wl.STATUS_KEYS.map(k=>`<button type="button" class="bk-grade ${r.status===k?'active':''}" style="width:auto" onclick="wlStatus('${esc(r.id)}','${k}')">${Wl.STATUS[k]}</button>`).join('');
    return `<div style="padding:10px 0;border-top:1px solid var(--line,#eee)">
      <div class="row-between"><span style="font-size:13.5px"><b>${esc(r.name)}</b>${when?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(when)}</span>`:''}<span style="display:block;font-size:12px" dir="ltr">${esc(r.phone)}</span>${r.note?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(r.note)}</span>`:''}</span>
      <span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${wa?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="اعرض عليه ميعاد"><i class="fa-brands fa-whatsapp"></i></a>`:''}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="wlEdit('${esc(r.id)}')">تعديل</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="wlDel('${esc(r.id)}')" aria-label="حذف"><i class="fa-solid fa-trash"></i></button></span></div>
      <div class="bk-grades" style="margin:8px 0 0">${chips}</div></div>`;
  }).join(''):`<p class="hint-box" style="margin:8px 0">${(S.wlRows||[]).length?'مفيش حد بالاسم ده.':'القايمة فاضية. لما حد يطلب ميعاد ومفيش مكان، سجّله هنا وارجعله أول ما يفضى ميعاد.'}</p>`;
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-hourglass-half"></i> الانتظار <span style="font-size:12px;color:var(--ink-soft)">(${Wl.waitingCount(S.wlRows||[])} مستني)</span></h3>${d?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="wlNew()"><i class="fa-solid fa-plus"></i> ضيف</button>`}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">اللي عايزين ميعاد ومفيش مكان: سجّل اسمه ورقمه واليوم اللي يفضّله، ولما يفضى ميعاد ابعتله بواتساب بضغطة. القايمة مرتبة بالدور: المستنيين الأول.</p>
    ${(S.wlRows||[]).length?`<input class="ck-input" value="${esc(S.wlQuery||'')}" placeholder="ابحث بالاسم أو الرقم" style="margin:8px 0" oninput="wlSearch(this.value)">`:''}
    ${form}${list}</div>`;
}
window.wlNew=()=>{ S.wlDraft={name:'',phone:'',day:'',time:'',note:''}; renderMain(); };
window.wlEdit=id=>{ const r=(S.wlRows||[]).find(x=>x&&x.id===id); if(!r) return; S.wlDraft={id:r.id,name:r.name||'',phone:r.phone||'',day:r.day||'',time:r.time||'',note:r.note||''}; renderMain(); };
window.wlCancel=()=>{ S.wlDraft=null; renderMain(); };
window.wlField=(k,v)=>{ if(S.wlDraft) S.wlDraft[k]=v; };
window.wlSearch=v=>{ S.wlQuery=v; renderMain(); };
window.wlSave=async()=>{
  const mid=S.profile.merchantId, d=S.wlDraft; if(!mid||!S.user||!d) return;
  const old=d.id?((S.wlRows||[]).find(x=>x&&x.id===d.id)||{}):{};
  const r=Wl.buildWaitlistDoc({ownerId:mid,name:d.name,phone:d.phone,day:d.day,time:d.time,note:d.note,status:old.status||'WAITING'},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{
    if(d.id) await updateDoc(doc(db,'providerWaitlist',d.id),{...r.data,updatedAt:serverTimestamp()});
    else await addDoc(collection(db,'providerWaitlist'),{...r.data,createdAt:serverTimestamp()});
    S.wlDraft=null; UI.toast('اتحفظ ✅');
  }catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',38)); }
};
window.wlStatus=async(id,st)=>{ if(!Wl.STATUS_KEYS.includes(st)) return; try{ await updateDoc(doc(db,'providerWaitlist',id),{status:st,updatedAt:serverTimestamp()}); UI.toast(Wl.statusLabel(st)); }catch(e){ UI.toast('تعذّر التحديث'); } };
window.wlDel=async id=>{ if(!await uiConfirm('تحذف الاسم من الانتظار؟')) return; try{ await deleteDoc(doc(db,'providerWaitlist',id)); UI.toast('اتحذف'); }catch(e){ UI.toast('تعذّر الحذف'); } };
/* ===== «ملاحظات التقدّم»: ملاحظة لكل طالب كل حصة + تقييم + إرسالها لولي الأمر =====
   مجموعة providerNotes (محتاجة قواعد v37). البيانات بتشوفها صاحب النشاط والإدارة بس. */
function ntSubscribe(mid){
  if(S.ntMid===mid) return; S.ntMid=mid;
  (S.ntUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.ntUnsub=[];
  S.ntUnsub.push(onSnapshot(query(collection(db,'providerNotes'),where('ownerId','==',mid)),
    snap=>{ S.ntRows=snap.docs.map(d=>({...d.data(),id:d.id})); S.ntErr=false; render(); },
    ()=>{ S.ntRows=S.ntRows||[]; S.ntErr=true; render(); }));
}
function ntSectionHTML(){
  const mid=S.profile.merchantId, sid=S.noteFor, st=(S.students||[]).find(x=>x&&x.id===sid);
  if(!st) return `<div class="card"><p class="hint-box" style="margin:0">الطالب مش موجود في قائمتك.</p><button class="btn btn-ghost btn-sm" style="width:auto;margin-top:8px" onclick="ntBack()">رجوع</button></div>`;
  ntSubscribe(mid);
  if(S.ntErr) return `<div class="card"><p class="hint-box" style="margin:0">ملاحظات التقدّم محتاجة تحديث قواعد Firestore (v37) قبل ما تشتغل.</p><button class="btn btn-ghost btn-sm" style="width:auto;margin-top:8px" onclick="ntBack()">رجوع</button></div>`;
  const d=S.ntDraft, pv=(S.myMerchant&&S.myMerchant.businessName)||'';
  const rows=Nt.sortNotes(Nt.notesOf(S.ntRows||[],sid)), rep=Nt.studentReport(S.ntRows||[],sid);
  const form=d?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:12px;margin:10px 0"><b style="font-size:13px">ملاحظة جديدة</b>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><div class="field" style="flex:1;min-width:130px;margin:12px 0 0"><label>التاريخ</label><input type="date" value="${esc(d.date)}" onchange="ntField('date',this.value)"></div>
    <div class="field" style="flex:1;min-width:130px;margin:12px 0 0"><label>التقييم</label><select onchange="ntField('rating',this.value)">${Nt.RATINGS.map(r=>`<option value="${r.v}"${String(r.v)===String(d.rating)?' selected':''}>${esc(r.v+' — '+r.label)}</option>`).join('')}</select></div></div>
    <div class="field" style="margin:12px 0 0"><label>الملاحظة</label><textarea rows="3" maxlength="${Nt.MAX_TEXT}" placeholder="مثلاً: حل الواجب كامل، محتاج تقوية في الجبر" oninput="ntField('text',this.value)">${esc(d.text)}</textarea></div>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="ntSave()">حفظ الملاحظة</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="ntCancel()">إلغاء</button></div></div>`:'';
  const list=rows.length?rows.map(n=>{
    const wa=Nt.noteWaLink(st.phone,n,{studentName:st.name,providerName:pv});
    return `<div style="padding:10px 0;border-top:1px solid var(--line,#eee)"><div class="row-between"><span style="font-size:13px"><b>${esc(n.date?n.date.split('-').reverse().join('/'):'')}</b> <span style="font-size:11.5px;color:var(--ink-soft)">${esc(Nt.ratingLabel(n.rating))}</span><span style="display:block;font-size:12.5px;margin-top:2px;white-space:pre-line">${esc(n.text)}</span></span>
      <span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${wa?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="ابعت لولي الأمر"><i class="fa-brands fa-whatsapp"></i></a>`:''}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="ntDel('${esc(n.id)}')" aria-label="حذف"><i class="fa-solid fa-trash"></i></button></span></div></div>`;
  }).join(''):`<p class="hint-box" style="margin:8px 0">لسه مفيش ملاحظات للطالب ده. اكتب أول ملاحظة بعد الحصة.</p>`;
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-pen-to-square"></i> ${esc(st.name)}</h3><button class="btn btn-ghost btn-sm" style="width:auto" onclick="ntBack()">رجوع للطلاب</button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">سجّل ملاحظة تقدّم بعد كل حصة: التاريخ، تقييم من ١ لـ٥، وكلام قصير. زرار الواتساب بيبعت آخر ملاحظة لولي الأمر من غير أي مبلغ.${rep.count?` — المتوسط ${rep.summary.avg} من ${rep.count} ملاحظة`:''}</p>
    ${d?'':`<button class="btn btn-primary btn-sm" style="width:auto;margin-bottom:8px" onclick="ntNew()"><i class="fa-solid fa-plus"></i> ملاحظة</button>`}
    ${form}${list}</div>`;
}
window.ntOpen=sid=>{ S.noteFor=sid; S.ntDraft=null; renderMain(); };
window.ntBack=()=>{ S.noteFor=''; S.ntDraft=null; renderMain(); };
window.ntNew=()=>{ S.ntDraft={date:Nt.today(Date.now()),rating:5,text:''}; renderMain(); };
window.ntCancel=()=>{ S.ntDraft=null; renderMain(); };
window.ntField=(k,v)=>{ if(S.ntDraft) S.ntDraft[k]=v; };
window.ntSave=async()=>{
  const mid=S.profile.merchantId, d=S.ntDraft; if(!mid||!S.user||!d||!S.noteFor) return;
  const r=Nt.buildNoteDoc({ownerId:mid,studentId:S.noteFor,date:d.date,rating:d.rating,text:d.text},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{ await addDoc(collection(db,'providerNotes'),{...r.data,createdAt:serverTimestamp()}); S.ntDraft=null; UI.toast('اتحفظت الملاحظة ✅'); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',37)); }
};
window.ntDel=async id=>{ if(!await uiConfirm('تحذف الملاحظة؟')) return; try{ await deleteDoc(doc(db,'providerNotes',id)); UI.toast('اتحذفت'); }catch(e){ UI.toast('تعذّر الحذف'); } };
/* ===== «المجموعات»: فصول/مجموعات المدرّس وطلاب كل مجموعة =====
   مجموعة providerGroups (محتاجة قواعد v36). البيانات بتشوفها صاحب النشاط والإدارة بس. */
function grSubscribe(mid){
  if(S.grMid===mid) return; S.grMid=mid;
  (S.grUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.grUnsub=[];
  S.grUnsub.push(onSnapshot(query(collection(db,'providerGroups'),where('ownerId','==',mid)),
    snap=>{ S.grRows=snap.docs.map(d=>({...d.data(),id:d.id})); S.grErr=false; render(); },
    ()=>{ S.grRows=S.grRows||[]; S.grErr=true; render(); }));
}
function grSectionHTML(){
  const mid=S.profile.merchantId; grSubscribe(mid);
  if(S.grErr) return `<div class="card"><p class="hint-box" style="margin:0">المجموعات محتاجة تحديث قواعد Firestore (v36) قبل ما تشتغل. باقي شاشاتك شغالة عادي.</p></div>`;
  const d=S.grDraft, rows=Gr.sortGroups(Gr.searchGroups(S.grRows||[],S.grQuery||''));
  const students=Stu.sortStudents((S.students||[]).filter(r=>r&&r.active!==false));
  const picked=(d?d.studentIds:[]).map(sid=>{
    const st=(S.students||[]).find(x=>x&&x.id===sid);
    return `<button type="button" class="bk-grade active" style="width:auto" onclick="grStudentToggle('${esc(sid)}')">${esc((st&&st.name)||sid)} ✕</button>`;
  }).join('');
  const rest=students.filter(st=>!(d?d.studentIds:[]).includes(st.id));
  const form=d?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:12px;margin:10px 0"><b style="font-size:13px">${d.id?'تعديل المجموعة':'مجموعة جديدة'}</b>
    <div class="field" style="margin:12px 0 0"><label>اسم المجموعة</label><input value="${esc(d.name)}" maxlength="${Gr.MAX_NAME}" placeholder="مثلاً: مجموعة السبت" oninput="grField('name',this.value)"></div>
    <div class="field" style="margin:12px 0 0"><label>السنة الدراسية (اختياري)</label><select onchange="grField('grade',this.value)"><option value="">مش محددة</option>${Gr.grades().map(g=>`<option${g===d.grade?' selected':''}>${esc(g)}</option>`).join('')}</select></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><div class="field" style="flex:1;min-width:120px;margin:12px 0 0"><label>اليوم</label><select onchange="grField('day',this.value)"><option value="">مش محدد</option>${Gr.days().map(x=>`<option${x===d.day?' selected':''}>${esc(x)}</option>`).join('')}</select></div>
    <div class="field" style="flex:1;min-width:120px;margin:12px 0 0"><label>الميعاد</label><input type="time" value="${esc(d.time)}" oninput="grField('time',this.value)"></div></div>
    <div class="field" style="margin:12px 0 0"><label>الطلاب (${(d.studentIds||[]).length})</label>${picked?`<div class="bk-grades" style="margin:6px 0">${picked}</div>`:''}${rest.length?`<select onchange="if(this.value){grStudentToggle(this.value);this.value='';}"><option value="">+ ضيف طالب</option>${rest.map(st=>`<option value="${esc(st.id)}">${esc(st.name)}</option>`).join('')}</select>`:'<p style="font-size:12px;color:var(--ink-soft);margin:4px 0">كل طلابك في المجموعة.</p>'}</div>
    <div class="field" style="margin:12px 0 0"><label>ملاحظة (اختياري)</label><input value="${esc(d.note)}" maxlength="${Gr.MAX_NOTE}" placeholder="مثلاً: مراجعة ليلة الامتحان" oninput="grField('note',this.value)"></div>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="grSave()">حفظ</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="grCancel()">إلغاء</button></div></div>`:'';
  const list=rows.length?rows.map(g=>{
    const gs=Gr.groupStudents(g,S.students||[]), when=[g.day,g.time].filter(Boolean).join(' ');
    return `<div style="padding:10px 0;border-top:1px solid var(--line,#eee)">
      <div class="row-between"><span style="font-size:13.5px"><b>${esc(g.name)}</b>${g.grade?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(g.grade)}</span>`:''}${when?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(when)}</span>`:''}<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${gs.inside.length} طالب${gs.missing.length?' · '+gs.missing.length+' متشال من الطلاب':''}</span>${gs.inside.length?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(gs.inside.map(x=>x.name).join('، '))}</span>`:''}${g.note?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(g.note)}</span>`:''}</span>
      <span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="grCopy('${esc(g.id)}')" aria-label="نسخ أرقام المجموعة"><i class="fa-solid fa-copy"></i></button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="grEdit('${esc(g.id)}')">تعديل</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="grDel('${esc(g.id)}')" aria-label="حذف"><i class="fa-solid fa-trash"></i></button></span></div></div>`;
  }).join(''):`<p class="hint-box" style="margin:8px 0">${(S.grRows||[]).length?'مفيش مجموعة بالاسم ده.':'لسه مفيش مجموعات. اعمل مجموعة وحدد يومها وميعادها وطلابها، ويبقى عندك فصل جاهز.'}</p>`;
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-layer-group"></i> المجموعات <span style="font-size:12px;color:var(--ink-soft)">(${(S.grRows||[]).length})</span></h3>${d?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="grNew()"><i class="fa-solid fa-plus"></i> مجموعة</button>`}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">اعمل فصول أو مجموعات: اسم + يوم + ميعاد، وحدد مين فيها من طلابك. زرار النسخ بيجيب أرقام المجموعة كلها مرة واحدة عشان تبعتلها رسالة. البيانات دي بتاعتك انت بس.</p>
    ${(S.grRows||[]).length?`<input class="ck-input" value="${esc(S.grQuery||'')}" placeholder="ابحث باسم المجموعة أو السنة" style="margin:8px 0" oninput="grSearch(this.value)">`:''}
    ${form}${list}</div>`;
}
window.grNew=()=>{ S.grDraft={name:'',grade:'',day:'',time:'',studentIds:[],note:''}; renderMain(); };
window.grEdit=id=>{ const g=(S.grRows||[]).find(x=>x&&x.id===id); if(!g) return; S.grDraft={id:g.id,name:g.name||'',grade:g.grade||'',day:g.day||'',time:g.time||'',studentIds:(g.studentIds||[]).slice(),note:g.note||''}; renderMain(); };
window.grCancel=()=>{ S.grDraft=null; renderMain(); };
window.grField=(k,v)=>{ if(S.grDraft) S.grDraft[k]=v; };
window.grStudentToggle=sid=>{ if(!S.grDraft) return; S.grDraft.studentIds=Gr.toggleStudent(S.grDraft.studentIds,sid); renderMain(); };
window.grSearch=v=>{ S.grQuery=v; renderMain(); };
window.grSave=async()=>{
  const mid=S.profile.merchantId, d=S.grDraft; if(!mid||!S.user||!d) return;
  const r=Gr.buildGroupDoc({ownerId:mid,name:d.name,grade:d.grade,day:d.day,time:d.time,studentIds:d.studentIds,note:d.note},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{
    if(d.id) await updateDoc(doc(db,'providerGroups',d.id),{...r.data,updatedAt:serverTimestamp()});
    else await addDoc(collection(db,'providerGroups'),{...r.data,createdAt:serverTimestamp()});
    S.grDraft=null; UI.toast('اتحفظت المجموعة ✅');
  }catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',36)); }
};
window.grDel=async id=>{ if(!await uiConfirm('تحذف المجموعة؟ الطلاب نفسهم مش هيتأثروا.')) return; try{ await deleteDoc(doc(db,'providerGroups',id)); UI.toast('اتحذفت'); }catch(e){ UI.toast('تعذّر الحذف'); } };
window.grCopy=id=>{ const g=(S.grRows||[]).find(x=>x&&x.id===id); if(!g) return; copyText(Gr.groupText(g,S.students||[])); };
/* ===== «الأهل»: دفتر أرقام أولياء الأمور عند المدرّس =====
   مجموعة providerGuardians (محتاجة قواعد v35). البيانات بتشوفها صاحب النشاط والإدارة بس. */
function gdSubscribe(mid){
  if(S.gdMid===mid) return; S.gdMid=mid;
  (S.gdUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.gdUnsub=[];
  S.gdUnsub.push(onSnapshot(query(collection(db,'providerGuardians'),where('ownerId','==',mid)),
    snap=>{ S.gdRows=snap.docs.map(d=>({...d.data(),id:d.id})); S.gdErr=false; render(); },
    ()=>{ S.gdRows=S.gdRows||[]; S.gdErr=true; render(); }));
}
function gdSectionHTML(){
  const mid=S.profile.merchantId; gdSubscribe(mid);
  if(S.gdErr) return `<div class="card"><p class="hint-box" style="margin:0">دفتر الأهل محتاج تحديث قواعد Firestore (v35) قبل ما يشتغل. باقي شاشاتك شغالة عادي.</p></div>`;
  const rows=Gd.sortGuardians(Gd.searchGuardians(S.gdRows||[],S.gdQuery||'')), d=S.gdDraft;
  const students=Stu.sortStudents((S.students||[]).filter(r=>r&&r.active!==false));
  const chips=(d?d.studentIds:[]).map(sid=>{
    const st=(S.students||[]).find(x=>x&&x.id===sid);
    return `<button type="button" class="bk-grade active" style="width:auto" onclick="gdStudentToggle('${esc(sid)}')">${esc((st&&st.name)||sid)} ✕</button>`;
  }).join('');
  const pick=students.filter(st=>!(d?d.studentIds:[]).includes(st.id));
  const form=d?`<div style="border:1px solid var(--line,#eee);border-radius:12px;padding:12px;margin:10px 0"><b style="font-size:13px">${d.id?'تعديل بيانات ولي الأمر':'ولي أمر جديد'}</b>
    <div class="field" style="margin:12px 0 0"><label>اسم ولي الأمر</label><input value="${esc(d.name)}" maxlength="${Gd.MAX_NAME}" placeholder="الاسم" oninput="gdField('name',this.value)"></div>
    <div class="field" style="margin:12px 0 0"><label>الصلة</label><select onchange="gdField('relation',this.value)">${Gd.RELATIONS.map(r=>`<option${r===d.relation?' selected':''}>${esc(r)}</option>`).join('')}</select></div>
    <div class="field" style="margin:12px 0 0"><label>الموبايل / واتساب</label><input type="tel" inputmode="tel" value="${esc(d.phone)}" placeholder="01xxxxxxxxx" dir="ltr" oninput="gdField('phone',this.value)"></div>
    <div class="field" style="margin:12px 0 0"><label>الطلاب المربوطين (اختياري)</label>${chips?`<div class="bk-grades" style="margin:6px 0">${chips}</div>`:''}${pick.length?`<select onchange="if(this.value){gdStudentToggle(this.value);this.value='';}"><option value="">+ اربطه بطالب</option>${pick.map(st=>`<option value="${esc(st.id)}">${esc(st.name)}</option>`).join('')}</select>`:'<p style="font-size:12px;color:var(--ink-soft);margin:4px 0">كل الطلاب مربوطين بالفعل.</p>'}</div>
    <div class="field" style="margin:12px 0 0"><label>ملاحظة (اختياري)</label><input value="${esc(d.note)}" maxlength="${Gd.MAX_NOTE}" placeholder="مثلاً: بيتواصل بعد ٦" oninput="gdField('note',this.value)"></div>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="gdSave()">حفظ</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="gdCancel()">إلغاء</button></div></div>`:'';
  const list=rows.length?rows.map(r=>{
    const kids=Gd.studentNames(r.studentIds,S.students||[]), wa=Gd.waLink(r.phone), tel=Gd.telLink(r.phone);
    return `<div style="padding:10px 0;border-top:1px solid var(--line,#eee)">
      <div class="row-between"><span style="font-size:13.5px"><b>${esc(r.name)}</b> <span style="font-size:11.5px;color:var(--ink-soft)">${esc(r.relation||'')}</span>${kids.length?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(kids.join('، '))}</span>`:''}<span style="display:block;font-size:12px" dir="ltr">${esc(r.phone)}</span>${r.note?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(r.note)}</span>`:''}</span>
      <span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${wa?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="واتساب"><i class="fa-brands fa-whatsapp"></i></a>`:''}${tel?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(tel)}" aria-label="اتصال"><i class="fa-solid fa-phone"></i></a>`:''}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="gdEdit('${esc(r.id)}')">تعديل</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="gdDel('${esc(r.id)}')" aria-label="حذف"><i class="fa-solid fa-trash"></i></button></span></div></div>`;
  }).join(''):`<p class="hint-box" style="margin:8px 0">${(S.gdRows||[]).length?'مفيش ولي أمر بالاسم أو الرقم ده.':'لسه مفيش أرقام. ضيف ولي أمر واربطه بطالب، ويبقى عندك دفتر أرقام كامل.'}</p>`;
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-address-book"></i> الأهل <span style="font-size:12px;color:var(--ink-soft)">(${(S.gdRows||[]).length} رقم)</span></h3>${d?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="gdNew()"><i class="fa-solid fa-plus"></i> ولي أمر</button>`}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">أرقام أولياء الأمور لوحدها، كل واحد مربوط بالطلاب بتوعه. زرار واتساب بيفتح محادثة، وزرار التليفون بيتصل. الدفتر ده بتاعك انت بس — مش ظاهر لطالب ولا لمتجر تاني.</p>
    ${(S.gdRows||[]).length?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"><input class="ck-input" value="${esc(S.gdQuery||'')}" placeholder="ابحث بالاسم أو الرقم" style="flex:1;min-width:0" oninput="gdSearch(this.value)"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="gdCopyAll()"><i class="fa-solid fa-copy"></i> نسخ الأرقام</button></div>`:''}
    ${form}${list}</div>`;
}
window.gdNew=()=>{ S.gdDraft={name:'',relation:'ولي أمر',phone:'',studentIds:[],note:''}; renderMain(); };
window.gdEdit=id=>{ const r=(S.gdRows||[]).find(x=>x&&x.id===id); if(!r) return; S.gdDraft={id:r.id,name:r.name||'',relation:Gd.relationOf(r.relation),phone:r.phone||'',studentIds:(r.studentIds||[]).slice(),note:r.note||''}; renderMain(); };
window.gdCancel=()=>{ S.gdDraft=null; renderMain(); };
window.gdField=(k,v)=>{ if(S.gdDraft) S.gdDraft[k]=v; };
window.gdStudentToggle=sid=>{ if(!S.gdDraft) return; const a=S.gdDraft.studentIds||[]; S.gdDraft.studentIds=a.includes(sid)?a.filter(x=>x!==sid):a.concat([sid]); renderMain(); };
window.gdSearch=v=>{ S.gdQuery=v; renderMain(); };
window.gdSave=async()=>{
  const mid=S.profile.merchantId, d=S.gdDraft; if(!mid||!S.user||!d) return;
  const r=Gd.buildGuardianDoc({ownerId:mid,name:d.name,relation:d.relation,phone:d.phone,studentIds:d.studentIds,note:d.note},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  if(Gd.isDuplicate(S.gdRows||[],{...r.data,id:d.id})){ UI.toast('الرقم ده متسجل بالفعل'); return; }
  try{
    if(d.id) await updateDoc(doc(db,'providerGuardians',d.id),{...r.data,updatedAt:serverTimestamp()});
    else await addDoc(collection(db,'providerGuardians'),{...r.data,createdAt:serverTimestamp()});
    S.gdDraft=null; UI.toast('اتحفظ ✅');
  }catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',35)); }
};
window.gdDel=async id=>{ if(!await uiConfirm('تحذف الرقم ده من الدفتر؟')) return; try{ await deleteDoc(doc(db,'providerGuardians',id)); UI.toast('اتحذف'); }catch(e){ UI.toast('تعذّر الحذف'); } };
window.gdCopyAll=()=>{ const txt=Gd.phoneBookText(Gd.sortGuardians(S.gdRows||[]),S.students||[]); if(!txt){ UI.toast('مفيش أرقام'); return; } copyText(txt); };
/* ===== «الحضور»: تسجيل حضور طلاب المدرّس يوم بيوم (حضور / غياب / تأخير) =====
   مجموعة providerAttendance (محتاجة قواعد v34). البيانات بتشوفها صاحب النشاط والإدارة بس. */
function attSubscribe(mid){
  if(S.attMid===mid) return; S.attMid=mid;
  (S.attUnsub||[]).forEach(u=>{try{u()}catch(e){}}); S.attUnsub=[];
  S.attUnsub.push(onSnapshot(query(collection(db,'providerAttendance'),where('ownerId','==',mid)),
    snap=>{ S.attDays=snap.docs.map(d=>({...d.data(),id:d.id})); S.attErr=false; render(); },
    ()=>{ S.attDays=S.attDays||[]; S.attErr=true; render(); }));
}
const attDay=date=>(S.attDays||[]).find(d=>d&&d.date===date)||null;
const attRec=(date)=>{
  const day=attDay(date);
  return (S.attDraft&&S.attDraft.date===date)?S.attDraft.records:((day&&day.records)||{});
};
// سطر دورة الحصص: «أتم ٣ من ٨» + مربعات الحصص (حضر/متأخر/غاب)
const cycLine=(c,extra='')=>`<span class="cyc-wrap"><span class="cyc-txt">${esc(Att.cycleLabel(c))}${extra}</span><span class="cyc-sqs">${c.squares.map(st=>`<i class="cyc-sq${st?' '+st.toLowerCase():''}"></i>`).join('')}</span></span>`;
function attSectionHTML(){
  const mid=S.profile.merchantId; attSubscribe(mid);
  const W=stuW(S.myMerchant);
  if(S.attErr) return `<div class="card"><p class="hint-box" style="margin:0">قسم الحضور محتاج تحديث قواعد Firestore (v34) قبل ما يشتغل. باقي شاشاتك شغالة عادي.</p></div>`;
  const date=S.attDate||Att.today(Date.now());
  const students=Stu.sortStudents((S.students||[]).filter(r=>r&&r.active!==false));
  if(!students.length) return `<div class="card"><p class="hint-box" style="margin:0">${W.tr?'ضيف متدرّبينك الأول من تاب «المتدرّبين»، وبعدها تسجّل حضورهم من هنا.':'ضيف طلابك الأول من تاب «الطلاب»، وبعدها تسجّل حضورهم من هنا.'}</p></div>`;
  const rec=attRec(date), st=Att.statsOf(rec), pv=(S.myMerchant&&S.myMerchant.businessName)||'';
  const miss=AttQuick.unmarkedIds(rec,students.map(r=>r.id));
  const rows=students.map(r=>{
    const cur=rec[r.id]||'', sum=Att.studentStats(S.attDays||[],r.id), cyc=Att.cycleOf(S.attDays||[],r.id);
    const btns=Att.STATUS_KEYS.map(k=>`<button type="button" class="bk-grade ${cur===k?'active':''}" style="width:auto" onclick="attSet('${esc(r.id)}','${k}')">${Att.STATUS[k]}</button>`).join('');
    const wa=cur==='ABSENT'?Att.absentWaLink(r.phone,{studentName:r.name,providerName:pv,date}):'';
    return `<div style="padding:10px 0;border-top:1px solid var(--line,#eee)"><div class="row-between"><span style="font-size:13.5px"><b>${esc(r.name)}</b>${r.grade?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${esc(r.grade)}</span>`:''}${sum.total?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">حضور ${sum.rate}% في ${sum.total} يوم</span>`:''}${cycLine(cyc)}</span><span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${btns}${wa?`<a class="btn btn-ghost btn-sm" style="width:auto;display:inline-flex" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="${W.tr?'واتساب المتدرّب':'واتساب ولي الأمر'}"><i class="fa-brands fa-whatsapp"></i></a>`:''}</span></div></div>`;
  }).join('');
  const recent=Att.recentDays(S.attDays||[],14).map(d=>`<button type="button" class="bk-grade ${d.date===date?'active':''}" style="width:auto" onclick="attDate('${esc(d.date)}')">${Att.dayLabel(d.date)}</button>`).join('');
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-clipboard-check"></i> الحضور</h3><button class="btn btn-primary btn-sm" style="width:auto" onclick="attSave()">حفظ اليوم</button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">سجّل حضور كل ${W.one}: حضر / غاب / متأخر. كل ٨ حصص = دورة، والحصة بتتحسب لما تتسجل (حضر أو غاب أو متأخر)، ولما الدورة تكمل ٨ بتبدأ دورة جديدة لوحدها. ${W.tr?'زرار الواتساب بيبعت للمتدرّب رسالة غياب فيها الاسم والتاريخ بس من غير أي مبالغ.':'زرار الواتساب بيبعت لولي الأمر رسالة غياب فيها الاسم والتاريخ بس من غير أي مبالغ.'}</p>
    <div class="field" style="margin:10px 0 0"><label>اليوم</label><input type="date" value="${esc(date)}" onchange="attDate(this.value)"></div>
    ${recent?`<div class="bk-grades" style="margin:10px 0">${recent}</div>`:''}
    <div class="hint-box" style="margin:8px 0;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap"><span>حضر ${st.PRESENT} · متأخر ${st.LATE} · غاب ${st.ABSENT} — نسبة اليوم ${Att.rateOf(rec)}%</span>${miss.length?`<button type="button" class="btn btn-primary btn-sm" style="width:auto" onclick="attAllPresent()"><i class="fa-solid fa-check-double"></i> ${esc(AttQuick.quickLabel(miss.length))}</button>`:''}</div>
    ${rows}</div>`;
}
window.attDate=d=>{ S.attDate=Att.isDate(d)?d:''; S.attDraft=null; renderMain(); };
// حضر الكل: بيملا اللي لسه من غير تسجيل بس، وبعدها دوس «حفظ اليوم»
window.attAllPresent=()=>{
  const date=S.attDate||Att.today(Date.now());
  const ids=(S.students||[]).filter(r=>r&&r.active!==false).map(r=>r.id);
  const cur=attRec(date), miss=AttQuick.unmarkedIds(cur,ids);
  if(!miss.length){ UI.toast(AttQuick.markedText(0)); return; }
  S.attDraft={date,records:AttQuick.fillUnmarked(cur,miss,'PRESENT')};
  UI.toast(AttQuick.markedText(miss.length)+' — دوس حفظ اليوم');
  renderMain();
};
window.attSet=(sid,st)=>{
  const date=S.attDate||Att.today(Date.now()), cur=attRec(date);
  S.attDraft={date,records:Att.setStatus(cur,sid,(cur[sid]===st?'':st))};
  renderMain();
};
window.attSave=async()=>{
  const mid=S.profile.merchantId, date=S.attDate||Att.today(Date.now());
  if(!mid||!S.user) return;
  const r=Att.buildAttendanceDoc({ownerId:mid,date,records:attRec(date),uid:S.user.uid,now:Date.now()});
  if(!r.ok){ UI.toast(r.error); return; }
  try{ await setDoc(doc(db,'providerAttendance',Att.dayId(mid,date)),r.data,{merge:true}); S.attDraft=null; UI.toast('اتحفظ الحضور ✅'); renderMain(); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',34)); }
};
function exSectionHTML(){
  const mid=S.profile.merchantId; exSubscribe(mid);
  if(S.examOpen){ exSubsSubscribe(S.examOpen); return exOpenHTML(); }
  exSubsSubscribe('');
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><h3 style="margin:0"><i class="fa-solid fa-clipboard-list"></i> الامتحانات</h3>${S.examDraft?'':`<button class="btn btn-primary btn-sm" style="width:auto" onclick="exNew()"><i class="fa-solid fa-plus"></i> امتحان</button>`}</div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">اكتب الأسئلة والإجابة الصح، وانشر، وابعت الكود للطلاب. الطالب بيحل من اللينك مرة واحدة، وانت بتشوف الدرجة وتبعتها لولي الأمر بواتساب. الإجابات الصح مش بتوصل لجهاز الطالب.</p>
    ${S.examErr?'<p class="hint-box" style="margin:8px 0">قسم الامتحانات محتاج تحديث قواعد Firestore (v30) قبل ما يشتغل. باقي شاشاتك شغالة عادي.</p>':''}
    ${exEditorHTML()}${exListHTML()}</div>`;
}
/* ===== استيراد طلاب من إكسل/CSV: شاشة مراجعة قبل أي حفظ ===== */
function impState(){ if(!S.imp) S.imp={stage:'input',text:'',plan:null,busy:false,error:''}; return S.imp; }
function impInputHTML(){
  const st=impState();
  return `<div class="modal-head"><h3>استيراد طلاب من إكسل / CSV</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
   <p class="location-note">من إكسل: File ← Save As ← CSV، وبعدها ارفع الملف. أو الصق الصفوف هنا على طول. الأعمدة المفهومة: الاسم، الموبايل، السنة الدراسية، المجموعة، مدفوع لحد، ملاحظة.</p>
   <div class="field"><label>الملف (CSV أو TXT)</label><input type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" onchange="stuFileImportFile(event)" style="padding:10px"></div>
   <div class="field"><label>أو الصق الصفوف</label><textarea rows="7" dir="auto" style="width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;font-size:13px" oninput="stuFileImportText(this.value)" placeholder="${esc(ImportMod.templateCSV())}"></textarea></div>
   ${st.error?`<p class="auth-error">${esc(st.error)}</p>`:''}
   <button class="btn btn-primary" onclick="stuFileImportReview()">راجع الملف</button>
   <button class="btn btn-ghost" style="margin-top:8px" onclick="stuFileImportTemplate()">نسخ صف العناوين الجاهز</button>`;
}
function impReviewHTML(){
  const st=impState(), p=st.plan;
  const chip=(n,label,bg,fg)=>`<span style="display:inline-block;background:${bg};color:${fg||'var(--ink)'};border-radius:999px;font-size:11.5px;padding:4px 10px;margin:0 0 6px 6px">${label}: <b>${n}</b></span>`;
  const rows=p.students.slice(0,50).map(s=>`<div style="padding:6px 0;border-top:1px solid var(--line,#eee);font-size:12.5px"><b>${esc(s.name)}</b>${s.phone?' · <bdi dir="ltr">'+esc(s.phone)+'</bdi>':''}${s.grade?' · '+esc(s.grade):''}${s.group?' · '+esc(s.group):''}</div>`).join('');
  const dups=p.duplicates.map(d=>`<div style="font-size:12px;color:var(--ink-soft);padding:4px 0">صف ${d.line}: ${esc(d.name)} — ${esc(d.reason)}</div>`).join('');
  const errs=p.errors.map(e=>`<div style="font-size:12px;color:var(--danger);padding:4px 0">صف ${e.line}: ${esc(e.reason)}</div>`).join('');
  return `<div class="modal-head"><h3>مراجعة الملف</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
   <div style="margin:6px 0 10px">${chip(p.counts.newStudents,'طلاب جدد','var(--success-tint)')}${chip(p.counts.duplicates,'موجودين بالفعل','var(--teal-tint)')}${chip(p.counts.newGroups,'مجموعات جديدة','var(--gold-tint)','var(--gold-ink)')}${chip(p.counts.errors,'صفوف فيها مشكلة','var(--danger-tint)','var(--danger)')}</div>
   ${p.students.length?`<div style="max-height:32vh;overflow:auto;margin-bottom:10px">${rows}${p.students.length>50?`<p style="font-size:11.5px;color:var(--ink-soft)">وباقي ${p.students.length-50} طالب…</p>`:''}</div>`:'<p class="hint-box">مفيش طلاب جداد في الملف ده.</p>'}
   ${p.groups.new.length?`<p style="font-size:12.5px;margin:6px 0">مجموعات هتتعمل: ${p.groups.new.map(g=>esc(g)).join(' · ')}</p>`:''}
   ${dups?`<details style="margin:6px 0"><summary style="font-size:12.5px">اللي موجود بالفعل (${p.duplicates.length})</summary>${dups}</details>`:''}
   ${errs?`<details style="margin:6px 0" open><summary style="font-size:12.5px;color:var(--danger)">صفوف مش هتتحفظ (${p.errors.length})</summary>${errs}</details>`:''}
   <p class="location-note">لسه مفيش أي حاجة اتحفظت. لما تدوس «تأكيد» بيتحفظ الطلاب الجدد بس، والصفوف اللي فيها مشكلة بتتساب زي ما هي.</p>
   <button class="btn btn-primary" onclick="stuFileImportConfirm()" ${st.busy||!p.students.length?'disabled':''}>${st.busy?'بنحفظ…':`تأكيد وحفظ ${p.students.length} ${ImportMod.studentsWord(p.students.length)}`}</button>
   <button class="btn btn-ghost" style="margin-top:8px" onclick="stuFileImportBack()">رجوع وتعديل الملف</button>`;
}
function impPaint(){ const st=impState(); UI.openModal(st.stage==='review'?impReviewHTML():impInputHTML()); }
window.stuFileImportOpen=()=>{ S.imp={stage:'input',text:'',plan:null,busy:false,error:''}; try{ grSubscribe(S.profile.merchantId); }catch(e){} impPaint(); };
window.stuFileImportFile=async ev=>{
  const f=ev.target.files&&ev.target.files[0]; if(!f) return;
  if(f.size>ImportMod.MAX_FILE){ UI.toast('الملف كبير أوي، قسّمه على ملفين.'); return; }
  try{ S.imp.text=await f.text(); S.imp.error=''; }catch(e){ S.imp.error='تعذّر قراءة الملف. جرّب تلصق الصفوف.'; }
  impPaint();
};
window.stuFileImportText=v=>{ S.imp.text=String(v||''); };
window.stuFileImportBack=()=>{ S.imp.stage='input'; impPaint(); };
window.stuFileImportTemplate=async()=>{ try{ await navigator.clipboard.writeText(ImportMod.templateCSV()); UI.toast('اتنسخ صف العناوين ✅'); }catch(e){ UI.toast('مش قادر أنسخ تلقائي، اكتب العناوين بإيدك.'); } };
window.stuFileImportReview=()=>{
  const st=impState();
  const parsed=ImportMod.parseTable(st.text);
  if(!parsed.ok){ st.error=parsed.error; impPaint(); return; }
  const plan=ImportMod.buildPlan({rows:parsed.rows,existing:S.students||[],groups:S.grRows||[]});
  if(!plan.ok){ st.error=plan.error; impPaint(); return; }
  st.plan=plan; st.error=''; st.stage='review'; impPaint();
};
window.stuFileImportConfirm=async()=>{
  const st=impState(), mid=S.profile.merchantId, plan=st.plan;
  if(!mid||!S.user||!plan||st.busy) return;
  st.busy=true; impPaint();
  let saved=0, failed=0; const byGroup={};
  try{
    for(const row of plan.students){
      const r=Stu.buildStudentDoc({ownerId:mid,name:row.name,phone:row.phone,grade:row.grade,note:row.note,paidUntil:row.paidUntil},S.user.uid);
      if(!r.ok){ failed++; continue; }
      try{
        const ref=await addDoc(collection(db,'providerStudents'),{...r.data,createdAt:serverTimestamp()});
        saved++;
        if(row.group) (byGroup[row.group]=byGroup[row.group]||[]).push(ref.id);
      }catch(e){ failed++; }
    }
    // ربط الطلاب الجدد بالمجموعات: موجودة نضيف عليها، ومش موجودة تتعمل
    const groups=S.grRows||[];
    for(const gname of Object.keys(byGroup)){
      const ids=byGroup[gname];
      const cur=groups.find(g=>ImportMod.norm(g.name)===ImportMod.norm(gname));
      if(cur){
        const merged=[...new Set([...(cur.studentIds||[]),...ids])].slice(0,Gr.MAX_STUDENTS);
        try{ await updateDoc(doc(db,'providerGroups',cur.id),{studentIds:merged,updatedAt:serverTimestamp()}); }catch(e){}
      }else{
        try{ const r=Gr.buildGroupDoc({ownerId:mid,name:gname,studentIds:ids,note:'مستورد من ملف'},S.user.uid);
          if(r.ok) await addDoc(collection(db,'providerGroups'),{...r.data,createdAt:serverTimestamp()}); }catch(e){}
      }
    }
    UI.toast(`اتحفظ ${saved} ${ImportMod.studentsWord(saved)}${failed?' · '+failed+' صف فشل':''} ✅`);
    S.imp=null; UI.closeModal(); renderMain();
  }catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',29)); st.busy=false; impPaint(); }
};

/* ===== موظف الطلبات: صاحب المحل يطلّع كود، الموظف يدخله، وبتتفتح له شاشة الطلبات بس ===== */
function osInviteSub(mid){ if(!mid||S._osInviteFor===mid) return; S._osInviteFor=mid; onSnapshot(query(collection(db,'orderStaffInvites'),where('ownerId','==',mid)),
  snap=>{ S.osInvite=snap.docs.map(d=>({...d.data(),code:d.id}))[0]||null; render(); }, ()=>{ S.osInvite=null; }); }
function osStaffSub(mid){ if(!mid||S._osStaffFor===mid) return; S._osStaffFor=mid; onSnapshot(query(collection(db,'orderStaff'),where('ownerId','==',mid)),
  snap=>{ S.osStaff=snap.docs.map(d=>({...d.data(),uid:d.id})); render(); try{ osMerchantSync(); }catch(e){} }, ()=>{ S.osStaff=S.osStaff||[]; }); }
function subscribeStaffOrders(){
  const oid=S.staffOrder&&S.staffOrder.ownerId; if(!oid) return;
  if(S._osUnsub) try{ S._osUnsub(); }catch(e){}
  S._osUnsub=onSnapshot(query(collection(db,'orderStaffFeed'),where('merchantId','==',oid)),
    snap=>{ S.staffSubs=snap.docs.map(d=>({...d.data(),_id:d.id})).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)); renderMain(); },
    ()=>{ S.staffSubs=S.staffSubs||[]; S.staffOrdersErr=true; renderMain(); });
}
// كارت صاحب المحل: الكود + قايمة الموظفين
/* ===== موقوف مؤقتًا: كارت «موظف الطلبات» =====
   الكود كله موجود زي ما هو، بس مقفول من المداخل: الكارت مش بيظهر لصاحب المحل، ولينك الكود (?orders=)
   مش بيفتح شاشة، وأي حساب متسجل موظف قديم بيكمل كعميل عادي.
   السبب: القواعد الحالية بتدي الموظف قراءة على مستند الطلب كامل وفيه المبالغ. النسخة الأمنة
   (القراءة من السيرفر بحقول محدودة) لسه متعملتش. عشان نرجّعه: خلي OS_STAFF_PAUSED=false. */
const OS_STAFF_PAUSED=false;
function osOwnerCardHTML(){
  if(OS_STAFF_PAUSED) return '';
  const mid=S.profile&&S.profile.merchantId; if(!mid) return '';
  // محلات الحلاقة/الصالون: كارت «موظف الطلبات» مش بيظهر (قرار الإسلام). الكود واللينك لسه شغالين لو حد عنده الكود.
  const mm=S.myMerchant||(S.merchants||[]).find(x=>x&&x.id===mid)||null;
  if(mm&&Services.isShopType(mm)) return '';
  osInviteSub(mid); osStaffSub(mid);
  const inv=S.osInvite, staff=S.osStaff||[];
  const on=!!(inv&&inv.active);
  const code=on?inv.code:'';
  const link=code?('https://3alababk.com/?orders='+encodeURIComponent(code)):'';
  const rows=staff.length?staff.map(x=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee)"><span style="font-size:13px"><b>${esc(x.name)}</b>${x.active===false?' <span style="font-size:11px;color:var(--danger)">موقوف</span>':''}</span><button class="btn btn-ghost btn-sm" style="width:auto" onclick="osRemoveStaff('${esc(x.uid)}')">شيله</button></div>`).join(''):`<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0 0">مفيش موظفين طلبات لسه.</p>`;
  return `<div class="card" style="margin-bottom:14px">
    <h3 style="margin:0 0 4px"><i class="fa-solid fa-bell-concierge"></i> موظف الطلبات</h3>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">موظف ياخد الطلبات ويغيّر حالتها من موبايله، من غير ما يشوف الفلوس ولا التقارير ولا إعدادات المحل. الكود بيشتغل لحساب واحد في المرة.</p>
    ${on?`<div class="hint-box" style="margin:8px 0"><b style="font-size:15px;letter-spacing:1px" dir="ltr">${esc(code)}</b><div style="font-size:11.5px;margin-top:4px">ابعت للموظف اللينك ده: <bdi dir="ltr" style="word-break:break-all">${esc(link)}</bdi></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="osCopyLink()">انسخ اللينك</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="osStopCode()">وقف الكود</button></div>`
    :`<button class="btn btn-primary btn-sm" style="width:auto;margin-top:6px" onclick="osMakeCode()">طلّع كود موظف طلبات</button>`}
    ${staff.length?`<div style="margin-top:10px"><b style="font-size:12.5px">الموظفين (${staff.length})</b>${rows}</div>`:rows}
  </div>`;
}
window.osMakeCode=async()=>{
  const mid=S.profile&&S.profile.merchantId; if(!mid||!S.user) return;
  const code=OrderStaff.newCode();
  const name=(S.myMerchant&&S.myMerchant.businessName)||'';
  try{
    await setDoc(doc(db,'orderStaffInvites',code),{ownerId:mid,storeName:String(name).slice(0,80),active:true,updatedAt:serverTimestamp(),updatedBy:S.user.uid});
    UI.toast('الكود جاهز: '+code); renderMain();
  }catch(e){ UI.toast(permMsg(e,'تعذّر إنشاء الكود، حاول تاني.',31)); }
};
window.osStopCode=async()=>{
  const inv=S.osInvite; if(!inv) return;
  try{ await setDoc(doc(db,'orderStaffInvites',inv.code),{active:false,updatedAt:serverTimestamp()},{merge:true}); UI.toast('اتوقف الكود ✅'); renderMain(); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الإيقاف',32)); }
};
window.osCopyLink=async()=>{
  const inv=S.osInvite; if(!inv) return;
  try{ await navigator.clipboard.writeText('https://3alababk.com/?orders='+inv.code); UI.toast('اتنسخ اللينك ✅'); }
  catch(e){ UI.toast('مش قادر أنسخ تلقائي، ابعته للموظف زي ما هو.'); }
};
window.osRemoveStaff=async uid=>{
  if(!uid) return;
  if(!await uiConfirm('تشيل الموظف ده؟ مش هيشوف الطلبات تاني.')) return;
  try{ await deleteDoc(doc(db,'orderStaff',uid)); UI.toast('اتشال ✅'); renderMain(); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحذف',33)); }
};
// شاشة الانضمام: الموظف بيدخل الكود
function osJoinHTML(pre){
  const st=S.osJoin||{};
  return `<div class="modal-head"><h3>موظف طلبات</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <p class="location-note">لو صاحب المحل بعتلك كود موظف الطلبات، اكتبه هنا. هتشوف طلبات المحل وتغيّر حالتها بس، من غير فلوس ولا تقارير.</p>
    <div class="field"><label>الكود</label><input value="${esc(st.code!==undefined?st.code:(pre||''))}" placeholder="OS-XXXXX" dir="ltr" oninput="osJoinField('code',this.value)" style="text-transform:uppercase"></div>
    <div class="field"><label>اسمك (يظهر لصاحب المحل)</label><input value="${esc(st.name||'')}" maxlength="80" oninput="osJoinField('name',this.value)"></div>
    ${st.error?`<p class="auth-error">${esc(st.error)}</p>`:''}
    <button class="btn btn-primary" onclick="osJoinSubmit()">${st.busy?'بنحفظ…':'انضم'}</button>`;
}
window.osJoinOpen=pre=>{ if(OS_STAFF_PAUSED) return; S.osJoin={code:pre||'',name:'',error:'',busy:false}; UI.openModal(osJoinHTML(pre)); };
window.osJoinField=(k,v)=>{ if(S.osJoin) S.osJoin[k]=v; };
window.osJoinSubmit=async()=>{
  if(OS_STAFF_PAUSED){ try{ UI.closeModal(); }catch(e){} return; }
  const st=S.osJoin||{}, mid=null;
  const code=OrderStaff.normCode(st.code||'');
  if(!OrderStaff.validCode(code)){ st.error='الكود مش صح — شكله OS- وبعده ٥ حروف أو أرقام.'; UI.openModal(osJoinHTML(code)); return; }
  if(!S.user){ st.error='لازم تدخل بحسابك الأول.'; UI.openModal(osJoinHTML(code)); return; }
  const nm=String(st.name||'').trim()||((S.profile&&((S.profile.firstName||'')+' '+(S.profile.lastName||'')).trim())||'');
  st.busy=true; UI.openModal(osJoinHTML(code));
  try{
    const inv=await getDoc(doc(db,'orderStaffInvites',code));
    if(!inv.exists()||inv.data().active!==true){ st.busy=false; st.error='الكود ده مش شغال. اطلب كود جديد من صاحب المحل.'; UI.openModal(osJoinHTML(code)); return; }
    const data=inv.data();
    const r=OrderStaff.staffDoc({ownerId:data.ownerId,uid:S.user.uid,name:nm,code,storeName:data.storeName||'',now:Date.now()});
    if(!r.ok){ st.busy=false; st.error=r.error; UI.openModal(osJoinHTML(code)); return; }
    await setDoc(doc(db,'orderStaff',S.user.uid),{...r.data,createdAt:serverTimestamp()});
    S.staffOrder=r.data; S.role='orderstaff'; S.realRole='orderstaff'; S.shopping=false; S.tab='os_orders';
    UI.closeModal(); subscribeStaffOrders(); renderShell(); UI.toast('اتفتحت لك شاشة الطلبات ✅');
  }catch(e){ st.busy=false; st.error=permMsg(e,'تعذّر الانضمام، حاول تاني.',34); UI.openModal(osJoinHTML(code)); }
};
// شاشة الموظف: الطلبات بس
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
// الموظف مابيلمسش الطلب الأصلي: بيسجّل طلب تغيير حالة، وصاحب المحل (لما شاشته تكون مفتوحة) هو اللي بيطبّقه.
window.osSetStatus=async(id,to)=>{
  if(!id||!to||!S.user||!S.staffOrder) return;
  const cur=(S.staffSubs||[]).find(x=>x._id===id);
  if(!cur) return;
  if(!OrderStaff.canRequest(cur.status,to)){ UI.toast('مش مسموح بالتغيير ده'); return; }
  try{
    await setDoc(doc(db,'orderStaffActions',id),{merchantId:S.staffOrder.ownerId,uid:S.user.uid,from:cur.status,to,at:Date.now()});
    UI.toast('اتبعت لصاحب المحل ✅ هيتحدّث أول ما شاشته تكون مفتوحة');
  }catch(e){ UI.toast(permMsg(e,'تعذّر إرسال التغيير',35)); }
};
// صاحب المحل: يكتب نسخة الطلب للموظف (من غير مبالغ) ويطبّق طلبات الموظف. بيشتغل بس لو عنده موظف نشط.
S._osFeedSig=S._osFeedSig||{};
function osMerchantSync(){
  if(OS_STAFF_PAUSED) return;
  const mid=S.profile&&S.profile.merchantId; if(!mid||!S.user||S.realRole==='orderstaff') return;
  osStaffSub(mid);
  if(!(S.osStaff||[]).some(x=>x.active!==false)) return;
  osActionsSub(mid);
  for(const sub of (S.mySubOrders||[])){
    const id=sub._id||sub.id; if(!id) continue;
    const f=OrderStaff.feedDoc({...sub,_id:id}); const sig=OrderStaff.feedSig(f);
    if(S._osFeedSig[id]===sig) continue;
    S._osFeedSig[id]=sig;
    setDoc(doc(db,'orderStaffFeed',id),{...f,updatedAt:Date.now()}).catch(()=>{ delete S._osFeedSig[id]; });
  }
  osApplyActions();
}
function osActionsSub(mid){ if(S._osActFor===mid) return; S._osActFor=mid;
  onSnapshot(query(collection(db,'orderStaffActions'),where('merchantId','==',mid)),
    snap=>{ S.osActions=snap.docs.map(d=>({...d.data(),_id:d.id})); osApplyActions(); }, ()=>{ S.osActions=[]; }); }
async function osApplyActions(){
  if(OS_STAFF_PAUSED||S._osApplying) return;
  const acts=S.osActions||[]; if(!acts.length) return;
  S._osApplying=true;
  try{
    for(const a of acts){
      const sub=(S.mySubOrders||[]).find(x=>(x._id||x.id)===a._id);
      const stale=!sub||!OrderStaff.canRequest(sub.status,a.to)||sub.status!==a.from;
      if(!stale){ try{ await window.updateSubOrderStatus(a._id,a.to); }catch(e){ continue; } }
      try{ await deleteDoc(doc(db,'orderStaffActions',a._id)); }catch(e){}
    }
  } finally { S._osApplying=false; }
}
window.osJoinFromProfile=()=>osJoinOpen('');
window.stuTabSet=t=>{ S.stuTab=t==='exams'?'exams':(t==='att'?'att':(t==='gd'?'gd':(t==='gr'?'gr':(t==='wl'?'wl':(t==='inc'?'inc':'students'))))); S.examOpen=''; renderMain(); };
window.exNew=()=>{ S.examDraft={title:'',subject:'',date:Stu.todayCairo?Stu.todayCairo(Date.now()):'',questions:[Ex.newQuestion()]}; renderMain(); };
window.exCancel=()=>{ S.examDraft=null; renderMain(); };
window.exField=(k,v)=>{ if(S.examDraft) S.examDraft[k]=v; };
window.exQAdd=()=>{ if(S.examDraft&&(S.examDraft.questions||[]).length<Ex.MAX_Q){ S.examDraft.questions.push(Ex.newQuestion()); renderMain(); } };
window.exQDel=i=>{ if(!S.examDraft) return; S.examDraft.questions.splice(i,1); if(!S.examDraft.questions.length) S.examDraft.questions.push(Ex.newQuestion()); renderMain(); };
window.exQText=(i,v)=>{ if(S.examDraft&&S.examDraft.questions[i]) S.examDraft.questions[i].t=v; };
window.exQOpt=(i,j,v)=>{ if(S.examDraft&&S.examDraft.questions[i]&&S.examDraft.questions[i].o[j]!==undefined) S.examDraft.questions[i].o[j]=v; };
window.exQCorrect=(i,j)=>{ if(S.examDraft&&S.examDraft.questions[i]) S.examDraft.questions[i].a=j; };
window.exQOptAdd=i=>{ const q=S.examDraft&&S.examDraft.questions[i]; if(q&&q.o.length<Ex.MAX_OPT){ q.o.push(''); renderMain(); } };
window.exQOptDel=i=>{ const q=S.examDraft&&S.examDraft.questions[i]; if(q&&q.o.length>Ex.MIN_OPT){ q.o.pop(); if(Number(q.a)>=q.o.length) q.a=0; renderMain(); } };
window.exSave=async()=>{
  const mid=S.profile.merchantId,d=S.examDraft; if(!mid||!d||!S.user) return;
  const r=Ex.buildExamDoc({ownerId:mid,title:d.title,subject:d.subject,date:d.date,questions:d.questions},S.user.uid);
  if(!r.ok){ UI.toast(r.error); return; }
  try{ await addDoc(collection(db,'providerExams'),{...r.data,createdAt:serverTimestamp()}); S.examDraft=null; UI.toast('اتحفظ ✅ انشره عشان تطلّع الكود'); renderMain(); }
  catch(e){ UI.toast(permMsg(e,'تعذّر الحفظ، حاول تاني.',30)); }
};
window.exPublish=async id=>{
  const mid=S.profile.merchantId, e=(S.exams||[]).find(x=>x.id===id); if(!mid||!e||!S.user) return;
  for(let attempt=0;attempt<4;attempt++){
    const code=Ex.makeCode();
    try{
      await setDoc(doc(db,'examPublic',code),{...Ex.publicExam(e,id,code),createdAt:serverTimestamp()});
      await updateDoc(doc(db,'providerExams',id),{code,updatedAt:serverTimestamp()});
      UI.toast('الامتحان اتنشر ✅ الكود: '+code); renderMain(); return;
    }catch(err){
      if(err.code==='permission-denied'){ UI.toast(permMsg(err,'',30)); return; }
      if(attempt===3){ UI.toast('تعذّر النشر، حاول تاني.'); return; }
    }
  }
};
window.exDel=async id=>{
  if(!await uiConfirm('حذف الامتحان ونتايجه؟')) return;
  const e=(S.exams||[]).find(x=>x.id===id)||{};
  try{ if(e.ownerId){ try{ const q=await getDocs(query(collection(db,'examSubmissions'),where('ownerId','==',e.ownerId),where('examId','==',id))); await Promise.all(q.docs.map(d=>deleteDoc(d.ref))); }catch(x){} } /* نمسح التسليمات مع الامتحان زي ما رسالة التأكيد بتقول */
    await deleteDoc(doc(db,'providerExams',id)); if(e.code){ try{ await deleteDoc(doc(db,'examPublic',e.code)); }catch(x){} } UI.toast('اتحذف'); }
  catch(x){ UI.toast(permMsg(x,'تعذّر الحذف',30)); }
};
window.exOpen=id=>{ S.examOpen=id; S.examSubs=[]; renderMain(); };
window.exClose=()=>{ S.examOpen=''; S.examSubId=''; renderMain(); };
window.exShare=async id=>{
  const e=(S.exams||[]).find(x=>x.id===id); if(!e||!e.code) return;
  const txt=Ex.shareText(e,e.code,(S.myMerchant&&S.myMerchant.businessName)||'');
  try{ if(navigator.share){ await navigator.share({text:txt}); return; } }catch(x){ if(x&&x.name==='AbortError') return; }
  // مفيش مشاركة في المتصفح (كمبيوتر): ننسخ، ولو النسخ مش متاح نفتح نافذة فيها اللينك عشان المدرس ينسخه بإيده
  let ok=false;
  try{ await Promise.race([navigator.clipboard.writeText(txt).then(()=>{ok=true;}),new Promise(r=>setTimeout(r,1500))]); }catch(x){}
  if(!ok){ try{ const ta=document.createElement('textarea'); ta.value=txt; ta.style.cssText='position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); ok=document.execCommand('copy'); ta.remove(); }catch(x){} }
  if(ok){ UI.toast('اتنسخ ✅ ابعته للطلاب'); return; }
  UI.openModal(`<div class="modal-head"><h3>لينك الامتحان</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div><p class="location-note">انسخ الكلام ده وابعته للطلاب:</p><textarea readonly rows="5" style="width:100%" onclick="this.select()">${esc(txt)}</textarea>`);
};
/* ===== شاشة الطالب: بيفتح اللينك ?exam=CODE، بيحل مرة واحدة، ودرجته بتروح للمدرس ===== */
function exStudentView(){
  const p=S.examPub;
  if(!S.examCode) return emptyState('fa-clipboard-list','مفيش امتحان','افتح لينك الامتحان اللي وصلك من مدرسك.');
  if(!p) return `<div class="card"><p class="hint-box" style="margin:0">${S.examPubErr?'الكود مش صح أو الامتحان اتشال. اسأل مدرسك عن الكود.':'بنجهّز الامتحان…'}</p></div>`;
  if(S.examDone) return `<div class="card" style="text-align:center"><h3 style="margin:0">تم التسليم ✅</h3><p style="color:var(--ink-soft);font-size:13px;line-height:1.8">إجاباتك وصلت للمدرس، وهو هيبعت النتيجة لولي أمرك. مش هتقدر تحل الامتحان ده تاني.</p></div>`;
  const a=S.examAns||{};
  const body=p.questions.map((q,qi)=>`<div class="card" style="margin-bottom:12px"><b style="font-size:13.5px">${qi+1}. ${esc(q.t)}</b>
    ${(q.o||[]).map((o,oi)=>`<label style="display:flex;gap:8px;align-items:center;margin:10px 0 0;font-size:13px"><input type="radio" name="sq${qi}" ${Number(a[qi])===oi?'checked':''} onchange="exsAnswer(${qi},${oi})"> ${esc(o)}</label>`).join('')}
  </div>`).join('');
  return `<div class="card" style="margin-bottom:12px"><h3 style="margin:0">${esc(Ex.examLabel(p))}</h3>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0"><bdi dir="ltr">${esc(Ex.fmtDate(p.date))}</bdi> · ${p.questions.length} سؤال · درجة كل سؤال ١</p></div>
    ${S.examIntro?`<div class="card" style="margin-bottom:12px"><b style="font-size:13px">قبل ما تبدأ</b>
      <div class="field" style="margin:10px 0 0"><label>اسمك</label><input value="${esc(S.examName||'')}" maxlength="60" placeholder="اسم الطالب" oninput="exsField('name',this.value)"></div>
      <div class="field" style="margin:10px 0 0"><label>واتساب ولي الأمر</label><input type="tel" inputmode="tel" value="${esc(S.examPhone||'')}" placeholder="01xxxxxxxxx" dir="ltr" oninput="exsField('phone',this.value)"></div>
      <button class="btn btn-primary" style="margin-top:12px" onclick="exsStart()">ابدأ الامتحان</button></div>`:body+`<button class="btn btn-primary" onclick="exsSubmit()">سلّم الامتحان</button>`}`;
}
window.exsField=(k,v)=>{ if(k==='name') S.examName=v; else S.examPhone=v; };
window.exsStart=()=>{ const n=String(S.examName||'').trim(); if(n.length<2){ UI.toast('اكتب اسمك الأول'); return; } S.examIntro=false; renderMain(); };
window.exsAnswer=(qi,oi)=>{ S.examAns=S.examAns||{}; S.examAns[qi]=oi; };
window.exsSubmit=async()=>{
  const p=S.examPub; if(!p||!S.user) return;
  const answers=p.questions.map((q,i)=>S.examAns&&S.examAns[i]!==undefined?Number(S.examAns[i]):null);
  if(answers.some(x=>x===null)&&!await uiConfirm('في أسئلة من غير إجابة. تسلّم كده؟')) return;
  try{
    await setDoc(doc(db,'examSubmissions',p.examId+'_'+S.user.uid),{
      examId:p.examId,code:p.code,ownerId:p.ownerId,uid:S.user.uid,
      studentName:String(S.examName||'').trim().slice(0,60),phone:String(S.examPhone||'').replace(/[^\d+]/g,'').slice(0,15),
      answers,submittedAt:serverTimestamp()});
    S.examDone=true; renderMain();
  }catch(e){ UI.toast(permMsg(e,'تعذّر التسليم، حاول تاني.',30)); }
};
async function exLoadStudent(code){
  S.examCode=code; S.examPub=null; S.examPubErr=false; S.examIntro=true; S.examDone=false; S.examAns={};
  try{ const d=await getDoc(doc(db,'examPublic',code)); if(d.exists()) S.examPub={...d.data(),code}; else S.examPubErr=true; }
  catch(e){ S.examPubErr=true; }
  render();
}

function renderProviderSchedule(){
  if(S.role!=='merchant'||!Services.isServiceProvider(S.myMerchant)) return '';
  if(Services.isAcademy(S.myMerchant)) return academyOwnerCard(); // حصص الأكاديمية ثابتة حسب جدول كل فريق: مفيش مواعيد تشغيل ولا حجوزات ولا تذكيرات حجز
  return `${Services.bookedTableHTML(S.providerBookings||[],esc,Date.now(),S.bookedDay,S.bookedGrade)}<div class="section-head"><h3>مواعيد التشغيل</h3></div>${scheduleLockHTML()}${remindersOn()?reminderPrefsHTML():''}${academyOwnerCard()}`;
}
const REM_PREFS=[['reminder1h','تذكير قبل الميعاد بساعة'],['unanswered2h','تنبيه لو حجز مستني ردك أكتر من ساعتين'],['tomorrowSummary','ملخص حجوزات بكرة الساعة 8 مساءً']];
const remPref=k=>{ try{ return localStorage.getItem('rem_'+k+'_'+S.profile.merchantId)!=='0'; }catch(e){ return true; } };
const SUMMARY_HOURS=[12,13,14,15,16,17,18,19,20,21,22,23];
const summaryHour=()=>{ try{ const h=Number(localStorage.getItem('rem_summaryHour_'+S.profile.merchantId)); return SUMMARY_HOURS.includes(h)?h:20; }catch(e){ return 20; } };
window.saveSummaryHour = async v=>{
  const mid=S.profile.merchantId, h=Number(v); if(!mid||!SUMMARY_HOURS.includes(h)) return;
  const ok=await TelegramNotify.reminderPrefs(mid,{summaryHour:h});
  if(ok){ try{ localStorage.setItem('rem_summaryHour_'+mid,String(h)); }catch(e){} UI.toast('تم'); }
  else{ const e=document.getElementById('rp_hour'); if(e) e.value=String(summaryHour()); UI.toast('تعذر الحفظ، جرّب تاني'); }
};
function reminderPrefsHTML(){
  return `<div class="card" style="margin-top:16px"><b><i class="fa-brands fa-telegram" style="color:var(--teal)"></i> تذكيرات تليجرام</b><p class="hint-box" style="padding:10px;margin:8px 0">بتوصلك على تليجرام بس لو رابط حسابك بالبوت.</p>${REM_PREFS.map(([k,l])=>k==='tomorrowSummary'
    ?`<label style="display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap"><input type="checkbox" id="rp_${k}" ${remPref(k)?'checked':''} onchange="saveReminderPref('${k}',this.checked)"> ملخص حجوزات بكرة الساعة <select id="rp_hour" style="width:auto" onchange="saveSummaryHour(this.value)">${SUMMARY_HOURS.map(h=>`<option value="${h}" ${summaryHour()===h?'selected':''}>${h===12?'12 الضهر':(h-12)+' مساءً'}</option>`).join('')}</select></label>`
    :`<label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="rp_${k}" ${remPref(k)?'checked':''} onchange="saveReminderPref('${k}',this.checked)"> ${l}</label>`).join('')}</div>`;
}
window.saveReminderPref = async (k,on)=>{
  const mid=S.profile.merchantId; if(!mid) return;
  const ok=await TelegramNotify.reminderPrefs(mid,{[k]:on});
  if(ok){ try{ localStorage.setItem('rem_'+k+'_'+mid,on?'1':'0'); }catch(e){} UI.toast('تم'); }
  else{ const e=document.getElementById('rp_'+k); if(e) e.checked=!on; UI.toast('تعذر الحفظ، جرّب تاني'); }
};
window.openMerchant = (mid)=>{ S.activeMerchantId=mid; const mm=getMerchant(mid); if(Services.isServiceProvider(mm)){ if(MerchantPlans.canOrder(mm,S.settings.subsEnforced)&&!Services.isAcademy(mm)) loadBookingData(mid); } else if(MerchantPlans.canOrder(mm,S.settings.subsEnforced)) loadProductsFor('merchant',mid); go('merchantPage'); };

/* ================= CUSTOMER: BROWSE ================= */
function renderBrowse(){
  loadProductsFor('home'); // الأقسام والمنتجات بتتحمّل هنا (ومعاها كاش)، مش في فتحة التطبيق
  const cats = [{id:null,name:'الكل',iconEmoji:'🔎'}, ...displayCategories()];
  let filteredAll = S.selectedCategory
    ? activeProducts().filter(p=>categoryIdsFor(S.selectedCategory).includes(p.categoryId))
    : activeProducts();
  const bq = (S.searchQuery||'').trim();
  // نفس التطبيع والترخيم: الاسم والوصف واسم المتجر، وكل كلمة في البحث لازم تتلاقى.
  if(bq) filteredAll = StoreSearch.searchProducts(filteredAll,bq,{merchantName:p=>{const m=getMerchant(p.merchantId);return m?m.businessName:'';}});
  // الفلتر والترتيب والترقيم كله من browse-tools.js (دوال نقية ومختبرة)
  const filtered = BrowseTools.filterList(filteredAll, S.browseFilter, effPrice);
  const sorted = sortProducts(filtered, S.browseSort);
  const pg = BrowseTools.pageSlice(sorted, S.browsePage, BrowseTools.PAGE_SIZE);
  // «الأكثر طلباً» بيظهر بس لو فيه عدّاد مبيعات حقيقي في البيانات
  const sorts = BrowseTools.SORTS.filter(x=>x.key!=='SOLD'||BrowseTools.hasSoldData(filteredAll));
  const pager = pg.pages>1
    ? `<nav class="pager" aria-label="ترقيم صفحات القسم">`
      + (pg.page>1?`<button type="button" onclick="setBrowsePage(${pg.page-1})">السابق</button>`:'')
      + BrowseTools.pageNumbers(pg.page,pg.pages,1).map(n=>n==='…'?'<span class="pager-gap">…</span>':`<button type="button" class="${n===pg.page?'on':''}"${n===pg.page?' aria-current="page"':''} onclick="setBrowsePage(${n})">${n}</button>`).join('')
      + (pg.page<pg.pages?`<button type="button" onclick="setBrowsePage(${pg.page+1})">التالي</button>`:'')
      + `</nav>`
    : '';
  return `
    ${renderCustomerStores()}
    <div class="section-head" style="margin-top:0"><h3>تصفح الأقسام</h3></div>
    <div class="cat-scroll" style="margin-bottom:18px">${cats.map(c=>`
      <div class="cat-chip ${S.selectedCategory===c.id?'active':''}" onclick="S.selectedCategory=${c.id?`'${c.id}'`:null};${c.id?`loadProductsFor('category','${c.id}');`:''}S.browsePage=1;renderMain()">
        <span class="em">${c.iconEmoji||'🛍️'}</span><span>${esc(c.name)}</span></div>
    `).join('')}</div>
    ${(!bq && !S.selectedCategory) ? `<div class="hint-box" role="status"><i class="fa-solid fa-shop"></i> اختار متجر من القايمة فوق علشان تشوف منتجاته. تقدر كمان تدوّر على منتج بالاسم أو تختار قسم.</div>` : `
    <div class="row-between" style="margin-bottom:8px">
      <h3 style="margin:0;font-size:15.5px">${bq?'نتائج البحث':'منتجات القسم'} (${filtered.length})</h3>
      <select class="sort-select" aria-label="ترتيب المنتجات" onchange="setBrowseSort(this.value)">
        ${sorts.map(x=>`<option value="${x.key}" ${S.browseSort===x.key?'selected':''}>${x.label}</option>`).join('')}
      </select>
    </div>
    <div class="g-chips" style="padding:0 0 12px">${BrowseTools.FILTERS.map(x=>`<button type="button" class="g-chip${(S.browseFilter||'ALL')===x.key?' on':''}" onclick="setBrowseFilter('${x.key}')">${x.label}</button>`).join('')}</div>
    ${pg.rows.length? `<div class="product-grid pl-list">${pg.rows.map(productCard).join('')}</div>` : emptyState('fa-box-open', bq?'مفيش نتائج للبحث ده':'مفيش منتجات بالفلتر ده', bq?'جرّب كلمة تانية أو اختار «الكل»':'جرّب فلتر تاني أو اختار «الكل»')}
    ${pager}`}
  `;
}

/* غلاف محايد لصفحة مزوّد الخدمة/الأكاديمية: مفيش صورة كبيرة للشعار، الشعار دايرة صغيرة على غلاف بهوية الموقع. */
function storeNeutralCoverHTML(m){
  const badge = m.logoUrl
    ? `<img loading="lazy" decoding="async" src="${esc(m.logoUrl)}" alt="${esc(m.businessName)}" style="width:100%;height:100%;object-fit:cover;display:block">`
    : `<i class="fa-solid fa-dumbbell" style="font-size:30px;color:var(--teal-deep)"></i>`;
  return `<div class="store-cover" style="margin:-14px -14px 14px;position:relative;overflow:hidden;background:linear-gradient(135deg,#9F2E14 0%,#C9401D 100%);display:flex;align-items:center;justify-content:center;aspect-ratio:16/9;max-height:200px">
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;opacity:.1">
        <circle cx="34" cy="152" r="78" fill="none" stroke="#FFF6EC" stroke-width="12"></circle>
        <circle cx="292" cy="22" r="64" fill="none" stroke="#FFF6EC" stroke-width="12"></circle>
      </svg>
      <div style="position:relative;width:76px;height:76px;border-radius:50%;background:#FFF6EC;border:3px solid rgba(255,246,236,.65);display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.18)">${badge}</div>
    </div>`;
}

/* ================= CUSTOMER: MERCHANT PAGE ================= */
function renderMerchantPage(){
  S._shopCardsMid=null;
  const m = getMerchant(S.activeMerchantId);
  if(!m) return emptyState('fa-store-slash','الصفحة دي مش متاحة دلوقتي','جرّب تفتحها تاني بعد شوية.');
  if(!merchantSubOk(m)) return emptyState('fa-store-slash','الصفحة دي مش متاحة دلوقتي','جرّب تفتحها تاني بعد شوية.');
  const canOrder = MerchantPlans.canOrder(m,S.settings.subsEnforced);
  const isSvc = Services.isServiceProvider(m);
  const isAcademyStore = Services.isAcademy(m);
  const designsOn = isDesignsStore(m);
  const designsType = designsOn ? String(S._designsType||'ALL') : 'ALL';
  // منتجات التصميمات (design_*) بتظهر في متجر بصمة بس — مش في فكرة.
  const prodsAll = canOrder&&!isSvc?S.products.filter(p=>p.merchantId===m.id && p.isActive && !p.designId):[];
  const prods = (designsOn && designsType!=='ALL') ? prodsAll.filter(p=>String(p.garmentType||'')===designsType) : prodsAll;
  const openNow = isMerchantOpenNow(m);
  return `
    <button class="btn-ghost btn btn-sm" style="width:auto;padding:8px 14px;margin-bottom:14px" onclick="goBack()"><i class="fa-solid fa-arrow-right"></i> رجوع</button>
    <div class="g-store-head">
      <div class="g-logo lg">${GuestBrowse.storeLogo(m)?`<img loading="lazy" decoding="async" alt="" src="${esc(GuestBrowse.storeLogo(m))}">`:'<i class="fa-solid fa-shop"></i>'}</div>
      <div class="g-body"><h3>${esc(m.businessName)}</h3>
        <div class="g-meta">${esc(typeLabel(m))}${isSvc?'':`${m.rating?` · <i class="fa-solid fa-star" style="color:var(--gold)"></i> ${m.rating}`:''}`}</div>
      </div>
      <div class="g-head-actions">
        ${favStoreBtn(m.id)}
        <span class="g-badge ${openNow?'open':'closed'}">${openNow?'مفتوح':merchantClosedLabel(m)}</span>
      </div>
    </div>
    <div class="g-store-info">
      ${m.description?`<p style="font-size:13px;color:var(--ink-soft);margin:0;line-height:1.7">${esc(m.description)}</p>`:''}
      ${!isSvc&&m.openTime&&m.closeTime?`<p style="font-size:12px;color:var(--ink-soft);margin:8px 0 0"><i class="fa-solid fa-clock"></i> ساعات العمل: ${esc(m.openTime)} — ${esc(m.closeTime)}</p>`:''}
      ${!isSvc&&Array.isArray(m.closedDays)&&m.closedDays.length?`<p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0"><i class="fa-solid fa-calendar-xmark"></i> إجازة: ${m.closedDays.map(d=>StoreHours.DAY_NAMES[Number(d)]).filter(Boolean).map(esc).join('، ')}</p>`:''}
      ${!isSvc&&m.temporarilyClosed===true?`<p class="hint-box" style="margin:10px 0 0">المتجر مقفول مؤقتًا ومش بيستقبل طلبات دلوقتي.</p>`:''}
      ${!isSvc&&StoreHours.acceptsOrdersWhileClosed(m)?`<p class="hint-box" style="margin:10px 0 0"><i class="fa-solid fa-clock"></i> ${esc(StoreHours.CLOSED_ORDER_NOTE)}</p>`:''}
      ${!isSvc&&m.minOrderAmount>0?`<p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0"><i class="fa-solid fa-circle-info"></i> الحد الأدنى للطلب من هذا المتجر: ${fmtMoney(m.minOrderAmount)}</p>`:''}
    </div>
    ${isBasmaStore(m)?basmaStoreSection():''}
    ${isDesignsStore(m)?basmaCard()+designsEntryCard():''}
    ${MerchantContact.customerCardHTML(m,{esc,supportDigits:MerchantPlans.supportPhone(S.settings.supportWhatsapp),customerName:S.profile?S.profile.firstName:'',isSvc,merchantWa:!!S.user})}
    ${(canOrder&&!isSvc&&!isAcademyStore&&S.user&&S.profile&&S.profile.role==='CUSTOMER')?QuickAssistant.panelHTML({esc,products:prods.map(p=>({id:p.id,title:p.title,price:p.price,stock:p.stock,isActive:p.isActive,_eff:effPrice(p)})),orders:S.myOrders||[],labels:ORDER_STATUS,baseFee:S.settings.defaultDeliveryFee,state:S.qa&&S.qa.mid===m.id?S.qa:{}}):''}
    ${merchantContactCard(m)}
    ${shopPublicCard(m)}
    ${!canOrder?`<div class="hint-box">${isSvc?'دي صفحة تعريفية بس. للحجز كلّم مقدم الخدمة مباشرة.':'دي صفحة تعريفية بس. لو عندك سؤال، كلّم المتجر مباشرة. الباقة دي مش بتستقبل طلبات من التطبيق.'}</div>`:''}
    ${canOrder&&isAcademyStore?`<div class="hint-box" style="margin-top:0">التسجيل في الأكاديمية بكود من الفريق، مش بحجز ميعاد. كلّم الأكاديمية على واتساب واطلب كود فريق ابنك.</div>`:''}
    ${canOrder&&isSvc&&!isAcademyStore?(Q.enabled(S.settings,m.id)&&Services.isShopType(m)?queuePanelHTML(m):S.book?.[m.id]?.ready?Services.bookingPanelHTML({m,schedule:S.book[m.id].schedule,booked:S.book[m.id].booked,date:S.book[m.id].date,time:S.book[m.id].time,repeat:S.book[m.id].repeat,weeks:S.book[m.id].weeks,month:S.book[m.id].month,grade:S.book[m.id].grade,profile:{...S.profile,phone:S.profile?.phone||localStorage.getItem('bk_phone_'+S.user?.uid)||''}},esc):'<p class="hint-box">جاري تحميل المواعيد...</p>'):''}
    ${designsOn?`<div class="g-chips" style="padding:0 0 10px">${[['ALL','الكل'],['tshirt','تيشيرت'],['hoodie','هودي']].map(([k,l])=>`<button type="button" class="g-chip${designsType===k?' on':''}" onclick="setDesignsType('${k}')">${l}</button>`).join('')}</div>`:''}
    ${canOrder&&!isSvc?`<div class="g-sec-head" style="margin:4px 0 10px"><h3>${designsOn?(designsType==='hoodie'?'هودي':designsType==='tshirt'?'تيشيرت':'المنتجات'):'المنتجات'} (${prods.length})</h3></div>`:''}
    ${canOrder&&!isSvc?(prods.length? `<div class="product-grid pl-list">${prods.map(productCard).join('')}</div>` : emptyState('fa-box-open','لا توجد منتجات بعد','')):''}
    ${canOrder && S.storePages?.[m.id]?.more?`<button class="btn btn-ghost" style="margin-top:14px" onclick="loadMoreStoreProducts('${m.id}')" ${S.storePages[m.id].busy?'disabled':''}>${S.storePages[m.id].busy?'جاري التحميل...':'عرض باقي منتجات المتجر'}</button>`:''}
  `;
}

/* ================= CUSTOMER: CART / CHECKOUT ================= */
function cartStoreGroups(lines){
  const m=new Map();
  lines.forEach(l=>{const id=l.product.merchantId;const g=m.get(id)||{id,name:(getMerchant(id)&&getMerchant(id).businessName)||'متجر',lines:[],subtotal:0};g.lines.push(l);g.subtotal+=linePrice(l)*l.quantity;m.set(id,g);});
  return [...m.values()];
}
function renderCart(){
  const lines = cartLines();
  if(!lines.length) return `<div class="empty-state"><i class="fa-solid fa-cart-shopping"></i><h4>سلتك فارغة</h4><p>تصفح المنتجات وأضف ما يعجبك لسلتك</p><button class="btn btn-primary" style="display:block;margin:12px auto 0;width:auto" onclick="go('browse')">اتفرج على المتاجر</button></div>`;
  const quote = cartDeliveryQuote(); const fee = quote.net;
  return `
    ${cartStoreGroups(lines).map(g=>`<div class="card cart-store-group" style="margin-bottom:12px">
      <div class="row-between cart-store-head" style="margin-bottom:6px"><b style="font-size:13.5px"><i class="fa-solid fa-store" style="color:var(--teal)"></i> ${esc(g.name)}</b><span style="font-size:12px;color:var(--ink-soft)">${fmtMoney(g.subtotal)}</span></div>
      ${(()=>{const gm=getMerchant(g.id);return gm&&StoreHours.acceptsOrdersWhileClosed(gm)?`<p class="hint-box" style="margin:0 0 10px"><i class="fa-solid fa-clock"></i> ${esc(StoreHours.CLOSED_ORDER_NOTE)}</p>`:'';})()}
      ${g.lines.map(l=>`<div class="cart-line">
        <div class="thumb" style="background-image:url('${esc(l.product.imageUrl||'')}')"></div>
        <div class="info"><h5>${esc(l.product.title)}${l.color?esc(' · لون '+l.color):''}</h5><div class="m">${l.size?esc((Options.optionByKey(l.product,l.size)||{}).label||('مقاس '+l.size))+' — ':''}${fmtMoney(linePrice(l))}</div></div>
        <div class="qty-stepper"><button onclick="setCartQty('${l.productId}',${l.quantity-1},${l.size?`'${esc(l.size)}'`:'null'})">−</button><span>${l.quantity}</span><button onclick="setCartQty('${l.productId}',${l.quantity+1},${l.size?`'${esc(l.size)}'`:'null'})">+</button></div>
      </div>`).join('')}
    </div>`).join('')}
    ${quote.storeCount>1?`<div class="hint-box multi-store-hint" style="margin-bottom:12px"><i class="fa-solid fa-motorcycle"></i> طلبك من ${quote.storeCount} متاجر وبيوصلك مع مندوب واحد في توصيلة واحدة${quote.percent>0?` وبخصم ${quote.percent}% على رسوم التوصيل`:''}.</div>`:''}
    ${depositNoticeHTML(lines)}
    <div class="card">
      <h3 style="margin:0 0 6px;font-size:15.5px">ملخص الطلب</h3>
      <div class="summary-row"><span>الإجمالي الفرعي</span><span>${fmtMoney(cartTotal())}</span></div>
      ${deliveryFeeRows(quote)}
      <div class="summary-row total"><span>الإجمالي</span><span>${fmtMoney(cartTotal()+fee)}</span></div>
    </div>
    <button class="btn btn-primary" style="margin-top:14px" onclick="go('checkout')"><i class="fa-solid fa-arrow-left"></i> إتمام الطلب · ${fmtMoney(cartTotal()+fee)}</button>
  `;
}

window.setFulfill=k=>{ S.fulfill=['DELIVERY','PICKUP','DINE_IN'].includes(k)?k:'DELIVERY'; const el=document.getElementById('dineTable'); if(el) S.dineTable=el.value; renderMain(); };
function renderCheckout(){
  const lines = cartLines();
  if(!lines.length){ setTimeout(()=>{ if(S.tab==='checkout') go('cart'); },0); return ''; }
  const groups = {}; lines.forEach(l=>{ (groups[l.product.merchantId]=groups[l.product.merchantId]||[]).push(l); });
  const ful=S.fulfill||'DELIVERY';
  const quote = cartDeliveryQuote(chargeableStoreCount(Object.keys(groups))); const fee = ful==='DELIVERY'?quote.net:0;
  const addr = S.myAddresses;
  const selected = addr.find(a=>a.isDefault) || addr[0];
  // تحقّق من الحد الأدنى للطلب لكل تاجر في السلة على حدة
  const belowMin = Object.entries(groups).map(([mid, items])=>{
    const m = getMerchant(mid);
    const subtotal = items.reduce((a,l)=>a+linePrice(l)*l.quantity,0);
    const min = (m && m.minOrderAmount) || 0;
    return { name: m?m.businessName:'', subtotal, min, short: min - subtotal };
  }).filter(b=>b.short>0);
  // متاجر مقفولة حاليًا (خارج المواعيد أو يوم إجازة): الطلب بيكمل عادي، وبس نوضّح للعميل إنه هيتحضر أول ما يفتح
  const closedStores = Object.keys(groups).map(mid=>{
    const m = getMerchant(mid);
    return (m && StoreHours.acceptsOrdersWhileClosed(m)) ? (m.businessName||'المتجر') : '';
  }).filter(Boolean);

  refreshDiscounts();
  const coupon = S.appliedCoupon;
  const couponDiscount = coupon ? coupon.discount : 0;
  const pts = S.appliedPoints;
  const pointsDiscount = pts ? pts.discount : 0;
  const spp = spPlan(); spEnsureLoaded();
  // خصم أول طلب: نسبة من قيمة الطلب بدون التوصيل، مرة واحدة للحساب، ومابيتجمعش مع كوبون.
  const foPct = firstOrderPercent();
  const foEligible = firstOrderEligible();
  const foRaw = foEligible ? roundMoney(Math.max(0, cartTotal()-spp.total)*foPct/100) : 0;
  const foWins = foRaw > couponDiscount;               // الأكبر بس هو اللي بيتطبق
  const firstOrderDiscount = (foEligible && foWins) ? foRaw : 0;
  const couponApplied = (foEligible && foWins) ? 0 : couponDiscount;
  const totalDiscount = couponApplied + firstOrderDiscount + pointsDiscount;
  const grandTotal = Math.max(0, cartTotal()+fee-totalDiscount-spp.total);
  const availablePoints = myCredit();
  const redeemValue = S.settings.loyaltyRedeemValue || 0;

  return `
    ${closedStores.length?`<div class="hint-box" style="margin-bottom:12px"><i class="fa-solid fa-clock"></i> ${closedStores.length>1?esc(closedStores.join('، '))+' — '+esc(StoreHours.CLOSED_ORDER_NOTE):esc(StoreHours.CLOSED_ORDER_NOTE)}</div>`:''}
    <div class="section-head" style="margin-top:0"><h3>طريقة الاستلام</h3></div>
    <div class="card" style="margin-bottom:14px">
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${[['DELIVERY','توصيل'],['PICKUP','استلام من المتجر'],['DINE_IN','في المكان']].map(([k,l])=>`<button type="button" class="btn ${ful===k?'btn-primary':'btn-ghost'} btn-sm" style="width:auto" onclick="setFulfill('${k}')">${l}</button>`).join('')}
      </div>
      ${ful==='DINE_IN'?`<div style="margin-top:10px"><label for="dineTable" style="font-size:12.5px">رقم الترابيزة (اختياري)</label><input id="dineTable" maxlength="12" value="${esc(S.dineTable||'')}" placeholder="مثال: 5" style="margin-top:4px"></div>`:''}
      <p style="font-size:12px;color:var(--ink-soft);margin:8px 0 0;line-height:1.8">${ful==='DELIVERY'?'الطلب هيتوصلك على عنوانك.':ful==='PICKUP'?'هتروح تستلم طلبك من المتجر بنفسك، مفيش رسوم توصيل.':'هتستلم طلبك في المكان، مفيش رسوم توصيل.'}</p>
    </div>
    ${depositNoticeHTML(lines)}
    <div class="section-head" style="margin-top:0"><h3>عنوان التوصيل</h3><span>${addr.length>1?`<span class="more" onclick="S.ckAddrOpen=!S.ckAddrOpen;renderMain()">${S.ckAddrOpen?'إخفاء':'تغيير'}</span> · `:''}<span class="more" onclick="openAddressForm()">+ إضافة</span></span></div>
    ${addr.length? `<div class="list-gap" id="addrPicker">${addr.map(a=>`
      <label class="card ck-opt" ${(S.ckAddrOpen||(selected&&selected._id===a._id))?'':'style="display:none"'}>
        <input type="radio" name="addrPick" value="${a._id}" ${selected&&selected._id===a._id?'checked':''} style="margin-top:3px">
        <div class="ck-txt"><b style="font-size:13.5px">${esc(a.label)}</b><div style="font-size:12.5px;color:var(--ink-soft);margin-top:3px">${esc(a.fullAddressText||(a.governorate+' - '+a.area))}</div></div>
      </label>`).join('')}</div>` : `<div class="card" style="text-align:center;color:var(--ink-soft);font-size:13px">لا يوجد عنوان محفوظ، أضف عنوانًا للمتابعة</div>`}

    ${belowMin.length? `<div class="hint-box" style="border-color:var(--danger);background:var(--danger-tint);color:var(--danger)">
      <i class="fa-solid fa-triangle-exclamation"></i> لسه ماوصلتش للحد الأدنى للطلب في بعض المتاجر:
      ${belowMin.map(b=>`<div style="margin-top:6px">• ${esc(b.name)}: أضف ${fmtMoney(b.short)} كمان (الحد الأدنى ${fmtMoney(b.min)})</div>`).join('')}
    </div>` : ''}

    <div class="section-head"><h3>طريقة الدفع</h3></div>
    <div class="list-gap">${PAYMENT_METHODS.filter(m=>m.enabled).map(m=>`<label class="card ck-opt" style="align-items:center;${m.enabled?'cursor:pointer':'opacity:.55'}">
      <input type="radio" name="payPick" ${m.id==='COD'?'checked':''} ${m.enabled?'':'disabled'} onchange="S.paymentMethod='${m.id}'"> <span style="font-size:13.5px">${esc(m.label)}${m.soon?' <small style="color:var(--ink-soft)">(قريبًا)</small>':''}</span></label>`).join('')}</div>

    <div class="section-head"><h3>ملاحظات إضافية</h3></div>
    <textarea id="orderNotes" class="ck-input" style="min-height:70px;resize:vertical" placeholder="اذكر أي تفاصيل تخص طلبك (اختياري)"></textarea>

    <details class="card ck-more" style="margin-top:14px" ${(coupon||pts||S.ckMoreOpen)?'open':''} ontoggle="S.ckMoreOpen=this.open">
      <summary style="cursor:pointer;font-size:13.5px;font-weight:700"><i class="fa-solid fa-ticket" style="color:var(--teal)"></i> عندك كوبون أو نقاط؟</summary>
    <div class="section-head"><h3>كوبون الخصم</h3></div>
    <div class="card">
      ${coupon ? `
        <div class="row-between">
          <span style="font-size:13.5px"><i class="fa-solid fa-ticket" style="color:var(--teal)"></i> <b>${esc(coupon.code)}</b> — خصم ${fmtMoney(couponDiscount)}</span>
          <button class="btn btn-ghost btn-sm" style="width:auto" onclick="removeCoupon()">إزالة</button>
        </div>
      ` : `
        <div class="ck-coupon">
          <input id="couponInput" class="ck-input" placeholder="أدخل كود الخصم" autocapitalize="characters">
          <button class="btn btn-primary btn-sm" style="width:auto;padding:0 16px" onclick="applyCoupon()">تطبيق</button>
        </div>
      `}
    </div>

    ${spOn()?(()=>{
      const goodsBy=spGoodsBy(); const rows=Object.keys(goodsBy).map(id=>{
        const m=getMerchant(id); const cfg=StorePoints.config(m&&m.storePoints); if(!cfg.on) return '';
        const bal=((S.storePts||[]).find(x=>x.id===id)||{}).points||0; if(bal<=0) return '';
        const full=StorePoints.redeem(bal,cfg,goodsBy[id]); const used=spp.byStore[id];
        return `<div class="row-between ck-row" style="padding:6px 0"><span style="font-size:13px"><b>${esc((m&&m.businessName)||'متجر')}</b><br><span style="color:var(--ink-soft)">رصيدك ${bal} نقطة</span>${used?`<br><span style="color:var(--success)">استخدمت ${used.points} نقطة، خصم ${fmtMoney(used.discount)}</span>`:''}</span><button class="btn ${used?'btn-ghost':'btn-primary'} btn-sm" style="width:auto" ${(!used&&full.points<=0)?'disabled':''} onclick="toggleStorePts('${id}')">${used?'إزالة':'استخدام '+full.points+' نقطة'}</button></div>`;
      }).join('');
      return rows?`<div class="section-head"><h3>نقاط المتاجر</h3></div><div class="card">${rows}<p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">الخصم من حساب المتجر نفسه ومش بيدخل رسوم التوصيل.</p></div>`:'';
    })():''}
    ${S.settings.loyaltyEnabled!==false && redeemValue>0 ? `
    <div class="section-head"><h3>${creditField()==='inviteCredit'?'رصيد الدعوة (من على بابك)':'نقاط الولاء'}</h3></div>
    <div class="card">
      ${pts ? `
        <div class="row-between">
          <span style="font-size:13.5px"><i class="fa-solid fa-gift" style="color:var(--gold)"></i> استخدمت ${pts.points} نقطة — خصم ${fmtMoney(pointsDiscount)}</span>
          <button class="btn btn-ghost btn-sm" style="width:auto" onclick="removeLoyaltyPoints()">إزالة</button>
        </div>
      ` : `
        <div class="row-between ck-row">
          <span style="font-size:13px;color:var(--ink-soft)">رصيدك: ${availablePoints} نقطة (بقيمة ${fmtMoney(roundMoney(availablePoints*redeemValue))})</span>
          <button class="btn btn-primary btn-sm" style="width:auto" ${availablePoints<=0?'disabled':''} onclick="applyLoyaltyPoints()">استخدام النقاط</button>
        </div>
      `}
    </div>` : ''}

    </details>

    <div class="card" style="margin-top:16px">
      <div class="summary-row"><span>الإجمالي الفرعي</span><span>${fmtMoney(cartTotal())}</span></div>
      ${deliveryFeeRows(quote)}
      ${couponApplied>0?`<div class="summary-row" style="color:var(--success)"><span>خصم الكوبون${foRaw>0?' (الأكبر)':''}</span><span>-${fmtMoney(couponApplied)}</span></div>`:''}
      ${firstOrderDiscount>0?`<div class="summary-row" style="color:var(--success)"><span>خصم أول طلب ${foPct}٪${couponDiscount>0?' (الأكبر)':''}</span><span>-${fmtMoney(firstOrderDiscount)}</span></div>`:''}
      ${(foRaw>0 && couponDiscount>0 && !firstOrderDiscount)?`<div class="summary-row" style="color:var(--ink-soft);font-size:12px"><span>خصم أول طلب ${foPct}٪</span><span>الكوبون أكبر — اللي اتطبق هو الكوبون</span></div>`:''}
      ${(foRaw>0 && couponDiscount>0 && firstOrderDiscount>0)?`<div class="summary-row" style="color:var(--ink-soft);font-size:12px"><span>الكوبون</span><span>خصم أول طلب أكبر — الكوبون ماتطبقش على الطلب ده</span></div>`:''}
      ${pointsDiscount>0?`<div class="summary-row" style="color:var(--success)"><span>${creditField()==='inviteCredit'?'خصم رصيد الدعوة':'خصم نقاط الولاء'}</span><span>-${fmtMoney(pointsDiscount)}</span></div>`:''}
      ${spp.total>0?`<div class="summary-row" style="color:var(--success)"><span>خصم نقاط المتاجر</span><span>-${fmtMoney(spp.total)}</span></div>`:''}
      <div class="summary-row total"><span>الإجمالي</span><span>${fmtMoney(grandTotal)}</span></div>
    </div>
    ${!addr.length?`<div class="hint-box" style="margin-top:14px;border-color:var(--danger);background:var(--danger-tint);color:var(--danger)"><i class="fa-solid fa-triangle-exclamation"></i> لازم تضيف عنوان توصيل الأول عشان تقدر تأكد الطلب. <button class="btn btn-primary btn-sm" style="width:auto;margin-top:8px" onclick="openAddressForm()">+ إضافة عنوان</button></div>`:''}
    ${waCheckoutCardsHTML(groups)}
    ${waAllGroups(groups)?'' : `<button class="btn btn-primary" style="margin-top:14px" ${belowMin.length?'disabled':''} onclick="submitOrder()"><i class="fa-solid fa-check"></i> تأكيد الطلب: ${fmtMoney(grandTotal)} (${esc(paymentLabel())})</button>`}
  `;
}
function waAllGroups(groups){ const ids=Object.keys(groups||{}); return ids.length>0 && ids.every(id=>isWaStore(getMerchant(id))); }
function waCheckoutCardsHTML(groups){
  const ids=Object.keys(groups||{}).filter(id=>isWaStore(getMerchant(id)));
  if(!ids.length) return '';
  return ids.map(id=>{ const items=groups[id]||[]; const sub=items.reduce((a,l)=>a+linePrice(l)*l.quantity,0); return waOrderCardHTML(id, items, sub); }).join('');
}

/* ===== الإدارة: تفعيل الطلب على واتساب لمتجر + رقمه + فروعه ===== */
function waAdminMerchants(){
  const seen=new Set(); const out=[];
  [...(S.allMerchants||[]),...(S.merchants||[])].forEach(m=>{ if(m&&m.id&&!seen.has(m.id)){ seen.add(m.id); out.push(m); } });
  return out.sort((a,b)=>String(a.businessName||'').localeCompare(String(b.businessName||''),'ar'));
}
function waBranchesText(m){
  return waBranches(m).map(b=>[b.name, b.address||'', (b.phones||[]).join('،'), b.whatsapp||''].join(' | ')).join('\n');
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
window.adminWaOrdersOpen=async(mid)=>{
  if(S.role!=='admin') return;
  const list=waAdminMerchants();
  const sel=mid||(S._waAdminMid||'');
  UI.openModal(`<div class="modal-head"><h3>الطلب على واتساب</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <div class="field"><label>المتجر</label><select id="waMerchant" onchange="adminWaOrdersOpen(this.value)">
      <option value="">— اختار متجر —</option>
      ${list.map(m=>`<option value="${esc(m.id)}"${m.id===sel?' selected':''}>${esc(m.businessName||m.id)}${m.waOrders===true?' ✓':''}</option>`).join('')}
    </select></div>
    <div id="waEditor">${adminWaEditorHTML(list.find(m=>m.id===sel))}</div>`);
  S._waAdminMid=sel;
};
window.adminWaSave=async(mid)=>{
  if(S.role!=='admin') return;
  const m=waAdminMerchants().find(x=>x.id===mid);
  if(!m){ UI.toast('المتجر مش موجود'); return; }
  const on=!!(document.getElementById('waOn')||{}).checked;
  const num=waDigits((document.getElementById('waNum')||{}).value);
  if(on && num.length && num.length<8){ UI.toast('رقم المتجر مش مظبوط — اكتبه بالصيغة الدولية'); return; }
  const raw=String((document.getElementById('waBranches')||{}).value||'');
  const branches=[];
  raw.split('\n').forEach(line=>{
    const t=String(line||'').trim(); if(!t) return;
    const parts=t.split('|');
    const name=String(parts[0]||'').trim(); if(!name) return;
    const address=String(parts[1]||'').trim();
    const phones=String(parts[2]||'').split(/[،,]/).map(x=>x.trim()).filter(x=>x);
    const w=waDigits(parts[3]||'');
    branches.push({name, address, phones, whatsapp:w});
  });
  if(on && !num && !branches.some(b=>b.whatsapp)){ UI.toast('محتاج رقم متجر أو رقم فرع واحد على الأقل'); return; }
  try{
    await updateDoc(doc(db,'merchants',mid),{waOrders:on, waWhatsapp:num, branches});
    UI.toast('اتحفظ ✅');
    adminWaOrdersOpen(mid);
  }catch(e){ UI.toast('تعذّر الحفظ'); }
};


/* ===== استيراد منيو جماعي (أدمن) — JSON فيه أقسام وأصناف ومقاسات وأسعار ===== */
function menuHash(str){ let h=0; const t=String(str||''); for(let i=0;i<t.length;i++){ h=(h*31+t.charCodeAt(i))|0; } return (h>>>0).toString(36); }
// معرّف ثابت من (المتجر + القسم + اسم الصنف) — نفس الصنف لو استوردته تاني بيتحدّث مكانه مش يتكرر.
function menuProductId(merchantId, section, title){
  const mid=String(merchantId||'').replace(/[^A-Za-z0-9]/g,'').slice(-10);
  return 'menu_'+mid+'_'+menuHash(String(section||'')+'|'+String(title||''));
}
function menuCategoryId(name){ return 'cat_menu_'+menuHash(String(name||'')); }

function menuPlanFromJSON(raw){
  let data=null;
  try{ data=JSON.parse(String(raw||'')); }catch(e){ return {ok:false, error:'الملف مش JSON صالح'}; }
  if(!data || !Array.isArray(data.menu)) return {ok:false, error:'مفيش قايمة menu في الملف'};
  const products=[], problems=[], sections=[];
  data.menu.forEach(sec=>{
    const catName=String((sec&&sec.name)||'').trim();
    const items=(sec&&Array.isArray(sec.items))?sec.items:[];
    if(!catName) return;
    sections.push({name:catName, count:items.length});
    items.forEach(it=>{
      const title=String((it&&it.name)||'').replace(/\s+/g,' ').trim();
      const desc=String((it&&it.desc)||'').replace(/\s+/g,' ').trim();
      const prices=(it&&it.prices&&typeof it.prices==='object')?it.prices:{};
      const sizeMap={}; let single=0;
      Object.keys(prices).forEach(k=>{
        const n=Number(prices[k]);
        if(!Number.isFinite(n)||n<=0) return;
        if(String(k).toLowerCase()==='single'){ single=Math.round(n*100)/100; return; }
        sizeMap[String(k).toUpperCase()]=Math.round(n*100)/100;
      });
      const sizeKeys=Object.keys(sizeMap);
      const minPrice=sizeKeys.length?Math.min.apply(null,sizeKeys.map(k=>sizeMap[k])):single;
      if(!title){ problems.push({section:catName, item:'(بدون اسم)', why:'مفيش اسم'}); return; }
      if(!minPrice){ problems.push({section:catName, item:title, why:'مفيش سعر في prices'}); return; }
      products.push({title, desc, section:catName, price:minPrice, sizes:sizeKeys.length?sizeMap:null});
    });
  });
  const rows=products.reduce((a,p)=>a+(p.sizes?Object.keys(p.sizes).length:1),0);
  return {ok:true, name:String(data.name_ar||data.name||''), sections, products, problems, rows,
    branches:Array.isArray(data.branches)?data.branches:[], orderMode:String(data.order_mode||'')};
}

function menuPlanHTML(plan){
  if(!plan) return '<p class="location-note" style="margin:8px 0">لسه مفيش معاينة.</p>';
  if(!plan.ok) return `<p style="color:var(--danger);font-size:13px;margin:8px 0">${esc(plan.error)}</p>`;
  const bad=plan.problems||[];
  return `<div class="card" style="margin-top:10px">
    <div class="row-between"><b style="font-size:14px">معاينة: ${esc(plan.name||'منيو')}</b></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <span class="badge-chip">${plan.sections.length} قسم</span>
      <span class="badge-chip">${plan.products.length} صنف</span>
      <span class="badge-chip">${plan.rows} صف (مقاس)</span>
      <span class="badge-chip" style="color:${bad.length?'var(--danger)':'var(--success)'}">${bad.length} صف متخطّي</span>
    </div>
    ${bad.length?`<div style="margin-top:10px;font-size:12.5px;line-height:1.9;color:var(--danger)">${bad.slice(0,12).map(b=>`• ${esc(b.section)} — ${esc(b.item)}: ${esc(b.why)}`).join('<br>')}${bad.length>12?`<br>… و${bad.length-12} كمان`:''}</div>`:''}
    <div style="margin-top:10px;font-size:12px;color:var(--ink-soft);line-height:1.9">${plan.sections.slice(0,6).map(sec=>`• ${esc(sec.name)} (${sec.count})`).join('<br>')}${plan.sections.length>6?`<br>… و${plan.sections.length-6} قسم كمان`:''}</div>
  </div>`;
}

window.adminMenuImportOpen=()=>{
  if(S.role!=='admin') return;
  const list=waAdminMerchants();
  S._menuPlan=null;
  UI.openModal(`<div class="modal-head"><h3>استيراد منيو</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <div class="field"><label>المتجر</label><select id="miMerchant">${list.map(m=>`<option value="${esc(m.id)}">${esc(m.businessName||m.id)}</option>`).join('')}</select></div>
    <div class="field"><label>ملف JSON</label><input type="file" accept=".json,application/json" onchange="adminMenuFile(this)"></div>
    <div class="field"><label>أو الصق الـJSON هنا</label><textarea id="miRaw" style="min-height:120px" dir="ltr" placeholder='{"menu":[…] }'></textarea></div>
    <button class="btn btn-ghost btn-sm" style="width:auto" onclick="adminMenuPreview()">معاينة</button>
    <div id="miPlan"></div>
    <button class="btn btn-primary" id="miSave" style="margin-top:12px" onclick="adminMenuSave()" disabled>احفظ المنيو</button>`);
};
window.adminMenuFile=(inp)=>{
  const f=inp&&inp.files&&inp.files[0]; if(!f) return;
  const fr=new FileReader();
  fr.onload=()=>{ const el=document.getElementById('miRaw'); if(el) el.value=String(fr.result||''); adminMenuPreview(); };
  fr.onerror=()=>UI.toast('مقدرتش أقرا الملف');
  fr.readAsText(f,'utf-8');
};
window.adminMenuPreview=()=>{
  const raw=String((document.getElementById('miRaw')||{}).value||'');
  const plan=menuPlanFromJSON(raw);
  S._menuPlan=plan;
  const box=document.getElementById('miPlan');
  if(box) box.innerHTML=menuPlanHTML(plan);
  const b=document.getElementById('miSave');
  if(b) b.disabled=!(plan.ok && plan.products.length);
};
window.adminMenuSave=async()=>{
  if(S.role!=='admin') return;
  const plan=S._menuPlan;
  if(!plan || !plan.ok || !plan.products.length){ UI.toast('اعمل معاينة ناجحة الأول'); return; }
  const mid=String((document.getElementById('miMerchant')||{}).value||'');
  if(!mid){ UI.toast('اختار المتجر'); return; }
  const btn=document.getElementById('miSave');
  if(btn){ btn.disabled=true; btn.textContent='بيحفظ…'; }
  const cats=S.categories||[];
  const catByName={}; cats.forEach(c=>{ const k=String((c&&c.name)||'').trim(); if(k && !catByName[k]) catByName[k]=c; });
  let madeCats=0, madeProducts=0, madeRows=0;
  const catOps=[], prodOps=[];
  plan.sections.forEach(sec=>{
    if(catByName[sec.name]) return;
    const id=menuCategoryId(sec.name);
    const orderNo=cats.length+madeCats+1;
    catOps.push({id, data:{id, name:sec.name, iconEmoji:'🍽️', order:orderNo, displayOrder:orderNo, isActive:true}});
    catByName[sec.name]={id, name:sec.name};
    madeCats++;
  });
  plan.products.forEach(p=>{
    const cat=catByName[p.section];
    const id=menuProductId(mid, p.section, p.title);
    const doc={id, merchantId:mid, title:p.title, description:p.desc||'', price:p.price, stock:999, isActive:true,
      isNew:false, isPopular:false, rating:0, imageUrl:'', discountPercent:0, oldPrice:null};
    if(cat) doc.categoryId=cat.id;
    if(p.sizes) doc.sizes=p.sizes;
    prodOps.push({id, data:doc});
    madeProducts++;
    madeRows += p.sizes?Object.keys(p.sizes).length:1;
  });
  try{
    let batch=writeBatch(db);
    let n=0;
    for(const op of catOps){
      batch.set(doc(db,'categories',op.id), op.data, {merge:true}); n++;
      if(n>=400){ await batch.commit(); batch=writeBatch(db); n=0; }
    }
    for(const op of prodOps){
      batch.set(doc(db,'products',op.id), op.data, {merge:true}); n++;
      if(n>=400){ await batch.commit(); batch=writeBatch(db); n=0; }
    }
    if(n>0) await batch.commit();
    // الفروع من نفس الملف: اسم + عنوان + تليفونات + واتساب
    let branchNote='';
    if(Array.isArray(plan.branches) && plan.branches.length){
      const brs=plan.branches.map(b=>({
        name:String((b&&b.name)||'').trim(),
        address:String((b&&b.address)||'').trim(),
        phones:(Array.isArray(b&&b.phones)?b.phones:[]).map(x=>String(x||'').trim()).filter(x=>x),
        whatsapp:waDigits((Array.isArray(b&&b.whatsapp)?b.whatsapp[0]:b&&b.whatsapp)||'')
      })).filter(b=>b.name);
      const patch={branches:brs};
      if(plan.orderMode==='whatsapp' && brs.some(b=>b.whatsapp.length>=8)) patch.waOrders=true;
      await updateDoc(doc(db,'merchants',mid), patch);
      branchNote=' و'+brs.length+' فرع';
    }
    S._menuPlan=null;
    UI.closeModal();
    UI.toast('اتحفظ: '+madeProducts+' صنف و'+madeRows+' صف و'+madeCats+' قسم جديد'+branchNote);
  }catch(e){
    if(btn){ btn.disabled=false; btn.textContent='احفظ المنيو'; }
    UI.toast('تعذّر الحفظ ('+(String((e&&e.code)||'')||'خطأ')+')');
  }
};

window.applyLoyaltyPoints = ()=>{
  const available = myCredit();
  const rate = S.settings.loyaltyRedeemValue || 0;
  if(!available || !rate){ UI.toast('لا يوجد رصيد نقاط كافٍ'); return; }
  const groups = {}; cartLines().forEach(l=>{ (groups[l.product.merchantId]=groups[l.product.merchantId]||[]).push(l); });
  const quote = cartDeliveryQuote(chargeableStoreCount(Object.keys(groups))); const fee = quote.net;
  const couponDiscount = S.appliedCoupon ? S.appliedCoupon.discount : 0;
  const remaining = Math.max(0, cartTotal()-spPlan().total+fee-couponDiscount);
  const maxUsablePoints = OrderMoney.pointsFor(available, available, rate, remaining);
  if(maxUsablePoints<=0){ UI.toast('لا يمكن استخدام النقاط على هذا الطلب حاليًا'); return; }
  const discount = roundMoney(maxUsablePoints*rate);
  S.appliedPoints = { points:maxUsablePoints, discount };
  UI.toast(`تم استخدام ${maxUsablePoints} نقطة (خصم ${fmtMoney(discount)}) 🎁`);
  renderMain();
};
window.removeLoyaltyPoints = ()=>{ S.appliedPoints = null; renderMain(); };
window.applyCoupon = async ()=>{
  const codeInput = document.getElementById('couponInput');
  const code = codeInput.value.trim().toUpperCase();
  if(!code){ UI.toast('اكتب كود الكوبون أولاً'); return; }
  try{
    const snap = await getDoc(doc(db,'coupons', code));
    if(!snap.exists()){ UI.toast('كود الكوبون غير صحيح'); return; }
    const c = snap.data();
    const chk = OrderMoney.couponCheck(c, cartTotal(), nowMs());
    if(!chk.ok){ UI.toast(chk.reason.replace(/ \d+ للسلة/, ' '+fmtMoney(c.minOrderAmount||0)+' للسلة')); return; }
    S.appliedCoupon = { code, discount:chk.discount, def:{isActive:c.isActive, type:c.type, value:c.value, minOrderAmount:c.minOrderAmount||0, maxUses:c.maxUses||0, usedCount:c.usedCount||0, expiresAt:c.expiresAt||null} };
    refreshDiscounts();
    UI.toast('تم تطبيق الكوبون بنجاح 🎉');
    renderMain();
  }catch(err){
    console.error('applyCoupon failed', err);
    UI.toast('حصل خطأ أثناء التحقق من الكوبون');
  }
};
window.removeCoupon = ()=>{ S.appliedCoupon = null; refreshDiscounts(); renderMain(); };

window.openAddressForm = (existing)=>{
  UI.openModal(`
    <div class="modal-head"><h3>عنوان جديد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>مسمى العنوان</label><input id="afLabel" placeholder="المنزل، العمل..." value="المنزل"></div>
    ${locationPicker('af',{required:true,hood:true})}
    <div class="field"><label>الشارع</label><input id="afStreet" required></div>
    <div class="field"><label>رقم العمارة / الشقة</label><input id="afBuilding"></div>
    <div class="field"><label>ملاحظات</label><input id="afNotes"></div>
    <button class="btn btn-primary" onclick="saveAddress()">حفظ العنوان</button>
  `);
};
window.saveAddress = async ()=>{
  let loc;try{loc=EgyptLocations.read('af',{required:true});}catch(e){UI.toast(e.message);return;}
  const gov=loc.governorate,area=loc.area,neighborhood=loc.neighborhood,street=document.getElementById('afStreet').value.trim();
  if(!gov||!area||!neighborhood||!street){ UI.toast('من فضلك أكمل بيانات العنوان'); return; }
  const building = document.getElementById('afBuilding').value.trim();
  const notes = document.getElementById('afNotes').value.trim();
  const fullAddressText = `${gov} - ${area} - ${neighborhood} - ${/^\s*(ش\.|شارع)(\s|$)/.test(street)?street:'شارع '+street}${building?' - '+building:''}${notes?' ('+notes+')':''}`;
  await addDoc(collection(db,'addresses'), {
    userId:S.user.uid, label:document.getElementById('afLabel').value.trim()||'المنزل',
    governorate:gov, area, neighborhood, street, building, notes, fullAddressText,
    isDefault: S.myAddresses.length===0
  });
  UI.closeModal(); UI.toast('تم حفظ العنوان');
};
window.deleteAddress = async (id)=>{ if(!await uiConfirm('تحذف العنوان ده؟')) return; await deleteDoc(doc(db,'addresses',id)); UI.toast('تم حذف العنوان'); };

/* طرق الدفع. حاليًا COD بس.
   ملاحظة: الدفع الإلكتروني (بطاقات ومحافظ إلكترونية) مش مفعّل. لإضافة طريقة جديدة: ضيف عنصر هنا بـ enabled:true،
   وأنشئ الدفع من دالة (Cloud Function) على السيرفر، وبعد التأكيد سجّل paymentStatus على الطلب. شاشة الدفع بتقرا القايمة دي تلقائيًا. */
const PAYMENT_METHODS = [
  { id:'COD', label:'الدفع نقدًا عند الاستلام (COD)', enabled:true },
  { id:'CARD', label:'بطاقة بنكية', enabled:false, soon:true },
  { id:'WALLET', label:'محفظة إلكترونية', enabled:false, soon:true }
];
const paymentLabel = ()=> (PAYMENT_METHODS.find(m=>m.id===(S.paymentMethod||'COD')&&m.enabled) || PAYMENT_METHODS[0]).label;
window.submitOrder = async ()=>{
  if(RoleMode.cartHasOwnStore(S.realRole,S.profile,cartLines().map(l=>l.product&&l.product.merchantId))){ UI.toast('السلة فيها منتجات من متجرك. شيلها علشان تكمل الطلب.'); return; }
  const btn = document.querySelector('#mainContent button[onclick="submitOrder()"]');
  if(btn){ if(btn.disabled) return; btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري إنشاء الطلب...'; }
  try{
    const picked = document.querySelector('input[name=addrPick]:checked');
    if(!picked){
      if(!S.myAddresses.length){ UI.toast('لازم تضيف عنوان توصيل الأول'); openAddressForm(); }
      else UI.toast('اختر عنوان التوصيل أولاً');
      return;
    }
    if(!isEmailOk()){ openVerifyEmail(); return; }
    const address = S.myAddresses.find(a=>a._id===picked.value);
    const lines = cartLines();
    if(!lines.length) return;
    // التجميع حسب التاجر داخليًا فقط، لتقسيم SubOrders — لا يظهر هذا التجميع للعميل
    const groups = {}; lines.forEach(l=>{ (groups[l.product.merchantId]=groups[l.product.merchantId]||[]).push(l); });
    // تحقّق دفاعي من الحد الأدنى للطلب لكل تاجر (بالإضافة للتحقق الظاهر في شاشة الدفع)
    for(const [mid, items] of Object.entries(groups)){
      const m = getMerchant(mid);
      const subtotal = items.reduce((a,l)=>a+linePrice(l)*l.quantity,0);
      if(m && m.minOrderAmount && subtotal < m.minOrderAmount){
        UI.toast(`الحد الأدنى للطلب من ${m.businessName} هو ${fmtMoney(m.minOrderAmount)}`);
        return;
      }
    }
    for(const mid of Object.keys(groups)){
      const m = getMerchant(mid);
      if(m && m.temporarilyClosed===true){ UI.toast(`${m.businessName} مقفول مؤقتًا ومش بيستقبل طلبات دلوقتي، شيل منتجاته من السلة أو حاول بعدين`); return; }
    }
    if(Object.keys(groups).length>DeliveryBatch.MAX_STORES_PER_ORDER){ UI.toast(`الحد الأقصى ${DeliveryBatch.MAX_STORES_PER_ORDER} متاجر في الطلب الواحد`); return; }
    const notes = document.getElementById('orderNotes').value.trim();
    const ful=S.fulfill||'DELIVERY';
    const tableNo=ful==='DINE_IN'?String((document.getElementById('dineTable')||{}).value||(S.dineTable||'')).trim().slice(0,12):'';
    const quote = cartDeliveryQuote(chargeableStoreCount(Object.keys(groups))); const fee = ful==='DELIVERY'?quote.net:0;
    const coupon = S.appliedCoupon;
    const wantedPoints = S.appliedPoints ? S.appliedPoints.points : 0;
    const subtotalNow = cartTotal();
    let spDiscTotal = 0;
    let priced = null;   // الخصم بيتحسب جوه الـ Transaction من الكوبون ورصيد النقاط الحاليين ومن السلة الحالية
    const orderId = newOrderId();
    // نحسب subIds مقدّمًا قبل أي كتابة، عشان نكتب المستند مرة واحدة فقط
    // (Firestore بيرفض batch فيه set() و update() على نفس المستند في نفس الوقت)
    const subIds = Object.keys(groups).map((mid, idx)=>`SUB-${orderId}-${idx+1}`);
    // ⚠️ نستخدم Transaction (مش Batch عادي) عشان نتحقق من المخزون الفعلي في نفس لحظة الحفظ،
    // ونمنع بيع كمية أكبر من المتاح لو اتنين طلبوا نفس المنتج في نفس الثانية بالظبط
    // العربون = عربون التصميم × الكمية (عربون كل تصميم حدده الأدمن).
    const depositDueNow = Designs.depositDueOf(lines);
    await runTransaction(db, async (tx) => {
      // 1) لازم كل عمليات القراءة تحصل قبل أي كتابة في الـ Transaction
      const productRefs = lines.map(l=>doc(db,'products', l.productId));
      const productSnaps = await Promise.all(productRefs.map(ref=>tx.get(ref)));
      const snapById={};
      for(let i=0;i<lines.length;i++){
        const data = productSnaps[i].exists() ? productSnaps[i].data() : null;
        if(data) snapById[lines[i].productId]=data;
        const chosen = (lines[i].size && data) ? optionOf(data, lines[i].size) : null;
        const currentStock = chosen ? chosen.stock : (data ? (data.stock||0) : 0);
        if(currentStock < lines[i].quantity){
          const name = chosen ? `${lines[i].product.title} — ${chosen.label}` : lines[i].product.title;
          throw new Error(`عذرًا، الكمية المتاحة من "${name}" أصبحت ${currentStock} فقط، حدّث سلتك وحاول تاني`);
        }
      }
      const merchantEntries=Object.entries(groups);
      const merchantSnaps=await Promise.all(merchantEntries.map(([mid])=>tx.get(doc(db,'merchants',mid))));
      merchantSnaps.forEach(d=>{if(!d.exists() || !MerchantPlans.canOrder(d.data(),S.settings.subsEnforced)) throw new Error('أحد المتاجر لا يستقبل طلبات حاليًا، راجع السلة');});
      merchantSnaps.forEach(d=>{ if(d.data().temporarilyClosed===true) throw new Error(`${d.data().businessName||'أحد المتاجر'} مقفول مؤقتًا ومش بيستقبل طلبات دلوقتي، شيل منتجاته من السلة أو حاول بعدين`); });
      // نقاط المتاجر: بتتقرا وبتتحسب من جديد جوه الـ Transaction (قبل أي كتابة). الخصم بيتخصم من حساب التاجر نفسه.
      let spTx = {byStore:{}, total:0}, spBal = {};
      if(spOn()){
        const ids = merchantEntries.map(([mid])=>mid).filter(mid=>S.storePtsUse && S.storePtsUse[mid]);
        const balSnaps = await Promise.all(ids.map(mid=>tx.get(doc(db,'users',S.user.uid,'storePoints',mid))));
        const balances = {}, cfgBy = {}, goodsBy = spGoodsBy();
        ids.forEach((mid,i)=>{ balances[mid] = balSnaps[i].exists() ? (balSnaps[i].data().points||0) : 0; spBal[mid]=balances[mid]; });
        merchantEntries.forEach(([mid],i)=>{ cfgBy[mid] = merchantSnaps[i].data().storePoints; });
        spTx = StorePoints.planCart({use:S.storePtsUse||{}, balances, goodsBy, cfgBy});
        const shown = spPlan();
        if(Object.keys(shown.byStore).length!==Object.keys(spTx.byStore).length || Object.keys(shown.byStore).some(k=>!spTx.byStore[k] || spTx.byStore[k].points!==shown.byStore[k].points))
          throw new Error('رصيد نقاط المتجر أو إعداداته اتغيّر، راجع نقاط المتاجر في الدفع وحاول تاني');
      }
      spDiscTotal = spTx.total;
      let userSubPatch = null;
      if(ful==='DELIVERY' && quote.subDiscount>0){
        // نتأكد جوه الـ Transaction إن خصم الفترة دي ما اتاخدش قبل كده (مثلاً من تابين مفتوحين).
        const us = await tx.get(doc(db,'users',S.user.uid));
        const again = DeliverySub.applySub(DeliveryBatch.deliveryQuote(quote.storeCount, quote.baseFee, S.settings.multiStoreDeliveryDiscountPercent), us.data()||{}, S.settings, subtotalNow, nowMs());
        if(again.subDiscount!==quote.subDiscount) throw new Error('خصم اشتراك التوصيل اتغير، افتح السلة تاني وراجع الإجمالي');
        userSubPatch = {deliverySubUsedPeriod: quote.subPeriod};
        S.profile.deliverySubUsedPeriod = quote.subPeriod;
      }
      priced = await OrderTx.priceInTx(OT_API, db, tx, {coupon, wantedPoints, uid:S.user.uid, field:creditField(), subtotal:subtotalNow-spDiscTotal, fee, rate:S.settings.loyaltyRedeemValue||0, firstOrderPercent:firstOrderPercent(), now:nowMs()});
      // تحديث واحد لمستند المستخدم: عدّاد الطلبات + استهلاك خصم أول طلب + فترة اشتراك التوصيل (لو اتاخد).
      const userPatch = Object.assign({}, userSubPatch||{}, {ordersCount:(Number(priced.ordersBefore)||0)+1});
      if(priced.firstOrderDiscount>0) userPatch.firstOrderUsedAt = nowMs();
      if(priced.points>0) userPatch[creditField()] = increment(-priced.points);
      tx.set(doc(db,'users',S.user.uid), userPatch, {merge:true});
      if(priced.firstOrderDiscount>0){ S.profile.firstOrderUsedAt = userPatch.firstOrderUsedAt; S.profile.ordersCount = userPatch.ordersCount; }
      if(S.paymentMethod && S.paymentMethod!=='COD') throw new Error('الدفع كاش فقط حاليًا');
      // 2) دلوقتي مضمون إن المخزون كافي، نكمل كل عمليات الكتابة
      tx.set(doc(db,'orders',orderId), {
        id:orderId, customerId:S.user.uid, customerName:(S.profile.firstName+' '+S.profile.lastName).trim(),
        customerPhone:S.profile.phone, deliveryAddress:address.fullAddressText, notes,
        subtotal:subtotalNow, deliveryFee:fee, discount:priced.discount+spDiscTotal, storePointsDiscount:spDiscTotal, couponCode: (coupon && priced.couponDiscount>0)?coupon.code:null, couponDiscount:priced.couponDiscount,
        firstOrderDiscount:priced.firstOrderDiscount||0, firstOrderPercent:(priced.firstOrderDiscount>0?firstOrderPercent():0),
        pointsRedeemed: priced.points, ...(creditField()==='inviteCredit'?{pointsField:'inviteCredit'}:{}), pointsDiscount:priced.pointsDiscount, deliveryFeeGross: ful==='DELIVERY'?quote.gross:0, deliveryDiscountPercent:quote.percent, deliveryDiscount:quote.discount, deliverySubDiscount:quote.subDiscount||0, deliverySubCourierPay:quote.courierComp||0, deliverySubPeriod:quote.subPeriod??-1, total:priced.total,
        fulfillment:ful, ...(tableNo?{tableNo}:{}),
        status:orderInit().status, paymentMethod:paymentLabel(), paymentMethodId:(S.paymentMethod||'COD'), merchantCount:Object.keys(groups).length,
        depositDue: depositDueNow, depositStatus: depositDueNow>0?Designs.DEPOSIT_STATUS.PENDING:Designs.DEPOSIT_STATUS.NONE,
        subOrderIds: subIds, createdAt: nowMs()
      });
      // ملاحظة: الخصم (كوبون أو نقاط) بيتحمّله المنصة على مستوى الطلب فقط — subtotal كل SubOrder (المستخدم في حساب مستحقات التاجر) بيفضل كامل بدون تأثر
      Object.entries(groups).forEach(([mid, items], idx)=>{
        const m = merchantSnaps[idx].data();
        const subId = subIds[idx];
        // خصم نقاط المتجر بيتحمّله التاجر: subtotal بيبقى بعد الخصم (مستحقات التاجر والعمولة والتحصيل بتتحسب منه)، والسعر قبل الخصم محفوظ في subtotalGross
        const spo = spTx.byStore[mid];
        const goodsGross = items.reduce((a,l)=>a+linePrice(l)*l.quantity,0);
        const goodsNet = roundMoney(goodsGross-(spo?spo.discount:0));
        tx.set(doc(db,'subOrders',subId), {
          id:subId, parentOrderId:orderId, merchantId:mid, merchantName:m?m.businessName:'', merchantWhatsapp:'',
          subtotal: goodsNet,
          ...(spo?{subtotalGross:goodsGross, storePointsRedeemed:spo.points, storePointsDiscount:spo.discount}:{}),
          ...MerchantPlans.feeSnapshot(m,goodsNet),
          status:orderInit().status, ...orderInit().sub,
          customerId:S.user.uid,
          customerName:(S.profile.firstName+' '+S.profile.lastName).trim(), customerPhone:S.profile.phone,
          deliveryAddress:address.fullAddressText, notes, createdAt: nowMs(),
          fulfillment:ful, ...(tableNo?{tableNo}:{}),
          batchFlow:true, orderStoreCount:Object.keys(groups).length, orderDeliveryFee:fee, orderDiscount:priced.discount,
          merchantAddress:m?(m.address||''):'', merchantMapUrl:m?(m.googleMapsUrl||''):'',
          items: items.map(l=>({productId:l.productId, productTitle:l.product.title, price:linePrice(l), quantity:l.quantity, ...(l.size?{size:String(l.size)}:{}), ...(l.color?{color:String(l.color)}:{})})),
          depositDue: Designs.depositDueOf(items)
        });
        // خصم الكمية المطلوبة من مخزون كل منتج فور تأكيد الطلب
        // خصم مخزون الخيار (لو المنتج بخيارات) وتحديث مخزون المنتج الإجمالي
        const byProd={};
        items.forEach(l=>{ (byProd[l.productId]=byProd[l.productId]||[]).push(l); });
        Object.entries(byProd).forEach(([pid, lns])=>{
          const data=snapById[pid];
          const opts=data?Options.optionsOf(data):[];
          if(opts.length){
            const next=opts.map(o=>({...o}));
            lns.forEach(l=>{ const j=next.findIndex(o=>o.key===String(l.size||'')); if(j>=0) next[j].stock=Math.max(0,next[j].stock-l.quantity); });
            tx.update(doc(db,'products', pid), { options: next, stock: next.reduce((a,o)=>a+o.stock,0) });
          } else {
            tx.update(doc(db,'products', pid), { stock: increment(-lns.reduce((a,l)=>a+l.quantity,0)) });
          }
        });
      });
      if(coupon && priced.couponDiscount>0){ tx.update(doc(db,'coupons', coupon.code), { usedCount: increment(1), lastOrderId: orderId }); }
      // خصم النقاط بقى جزء من كتابة مستند المستخدم الواحدة فوق (userPatch) — مينفعش كتابتين لنفس المستند في نفس الـTransaction.
      Object.entries(spTx.byStore).forEach(([mid,r])=>{ const m=merchantSnaps[merchantEntries.findIndex(e=>e[0]===mid)].data(); tx.set(doc(db,'users',S.user.uid,'storePoints',mid), { points: spBal[mid]-r.points, storeName:String(m.businessName||'').slice(0,100), updatedAt: nowMs() }, {merge:true}); });
    });
    if(spDiscTotal>0){ S.storePtsUse={}; S.storePtsLoaded=false; }
    S.appliedCoupon = null;
    S.appliedPoints = null;
    // تنبيه التاجر لو مخزون أي منتج قرب يخلص أو خلص فعلاً بعد خصم هذا الطلب
    for(const l of lines){
      const newStock = (l.product.stock||0) - l.quantity;
      if(newStock<=0){
        await pushNotification('MERCHANT', l.product.merchantId, 'المنتج نفذ من المخزون ⚠️', `منتج "${l.product.title}" نفذ من المخزون تمامًا، حدّث الكمية أو أوقف تفعيله.`, l.productId);
      } else if(newStock<=5){
        await pushNotification('MERCHANT', l.product.merchantId, 'مخزون منخفض ⚠️', `منتج "${l.product.title}" باقي منه ${newStock} قطع بس، وقتها تجهّز كمية جديدة.`, l.productId);
      }
    }
    // لو قبول الطلبات التلقائي شغّال، التاجر بيتنبه فورًا. لو مقفول: ممنوع أي إشعار للتاجر قبل ما الأدمن يرسل.
    for(const [mid, items] of Object.entries(groups)){
      const sub = items.reduce((a,l)=>a+linePrice(l)*l.quantity,0);
      const full = `طلب #${orderId}\n`+items.map(l=>`• ${l.product.title}${l.size?' — '+(Options.optionByKey(l.product,l.size)?Options.optionByKey(l.product,l.size).label:'مقاس '+l.size):''} × ${l.quantity} = ${fmtMoney(linePrice(l)*l.quantity)}`).join('\n')+`\nإجمالي المنتجات: ${fmtMoney(sub)}\nالعميل: ${(S.profile.firstName+' '+S.profile.lastName).trim()}${S.profile.phone?' — '+S.profile.phone:''}\nالعنوان: ${address.fullAddressText}${notes?'\nملاحظات: '+notes:''}\nالدفع: ${paymentLabel()}`;
      await notifyMerchantAuto(orderId, mid, full);
    }
    // ❌ ممنوع تمامًا (وقت المراجعة اليدوية): لا يصل أي إشعار للتاجر عند إنشاء الطلب.
    // ✅ إشعار الأدمن فقط، ليراجع الطلب ويرسله للتاجر المناسب يدويًا.
    await pushNotification('ADMIN', 'ALL', 'طلب جديد 🔔', `تم استلام طلب جديد من ${(S.profile.firstName+' '+S.profile.lastName).trim()} برقم #${orderId}${autoApprove()?'، واتبعت للتاجر تلقائيًا.':'، في انتظار المراجعة والإرسال للتاجر.'}`, orderId);
    // إشعار تليجرام للإدارة بنفس نص إشعار التطبيق (fire-and-forget — فشله مش بيأثر على الطلب)
    TelegramNotify.send([TelegramNotify.ADMIN_KEY], 'طلب جديد 🔔', `تم استلام طلب جديد من ${(S.profile.firstName+' '+S.profile.lastName).trim()} برقم #${orderId}${autoApprove()?'، واتبعت للتاجر تلقائيًا.':'، في انتظار المراجعة والإرسال للتاجر.'}`);
    S.lastOrderSummary = { id:orderId, total:priced.total, fee, discount:priced.discount+spDiscTotal, address:address.fullAddressText, payment:paymentLabel(),
      items: lines.map(l=>({title:l.product.title, qty:l.quantity, price:linePrice(l), ...(l.size?{size:String(l.size)}:{})})) };
    S.tab = 'orderDone';   // قبل clearCart عشان شاشة الدفع الفاضية ماترجّعش للسلة
    window.clearCart();
    S.lastOrderId = orderId;
    UI.toast('تم تأكيد طلبك بنجاح 🎉');
    go('orderDone');
  } catch(err){
    console.error('submitOrder failed', err);
    UI.toast('حصل خطأ أثناء إنشاء الطلب: ' + (err && err.message ? err.message : err));
  } finally {
    if(btn){ btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-check"></i> تأكيد الطلب ('+paymentLabel()+')'; }
  }
};

/* ================= CUSTOMER: ORDER CONFIRMATION ================= */
function renderOrderDone(){
  const o = S.lastOrderSummary;
  if(!o) { setTimeout(()=>go('orders'),0); return ''; }
  return `
    <div class="card" style="text-align:center;padding:22px 16px">
      <div style="width:64px;height:64px;border-radius:50%;background:var(--teal-tint);color:var(--teal);display:flex;align-items:center;justify-content:center;font-size:28px;margin:0 auto 10px"><i class="fa-solid fa-check"></i></div>
      <h3 style="margin:0 0 4px">تم استلام طلبك 🎉</h3>
      <div style="font-size:13px;color:var(--ink-soft)">رقم الطلب</div>
      <div dir="ltr" style="font-size:18px;font-weight:800;letter-spacing:.5px;color:var(--teal);margin:4px 0 10px;overflow-wrap:anywhere">#${esc(o.id)}</div>
      <button class="btn btn-ghost btn-sm" style="width:auto" onclick="copyText('${esc(o.id)}')"><i class="fa-regular fa-copy"></i> نسخ رقم الطلب</button>
    </div>
    <div class="card" style="margin-top:12px">
      ${o.items.map(i=>`<div class="summary-row"><span>${esc(i.title)}${esc(sizeTag(i))} × ${i.qty}</span><span>${fmtMoney(i.price*i.qty)}</span></div>`).join('')}
      <div class="divider" style="margin:8px 0"></div>
      <div class="summary-row"><span>رسوم التوصيل</span><span>${fmtMoney(o.fee)}</span></div>
      ${o.discount>0?`<div class="summary-row" style="color:var(--success)"><span>الخصم</span><span>-${fmtMoney(o.discount)}</span></div>`:''}
      <div class="summary-row" style="font-weight:800"><span>الإجمالي</span><span>${fmtMoney(o.total)}</span></div>
      <div style="font-size:12.5px;color:var(--ink-soft);margin-top:8px;line-height:1.8"><i class="fa-solid fa-location-dot"></i> ${esc(o.address)}<br><i class="fa-solid fa-money-bill"></i> ${esc(o.payment)}</div>
    </div>
    <button class="btn btn-primary" style="margin-top:14px" onclick="openOrderDetail('${esc(o.id)}')"><i class="fa-solid fa-truck-fast"></i> تتبّع الطلب</button>
    <button class="btn btn-ghost" style="margin-top:8px" onclick="go('home')">متابعة التسوق</button>`;
}

/* ================= CUSTOMER: ORDERS ================= */
function orderSubItems(oid){ return S.mySubOrders.filter(x=>x.parentOrderId===oid).flatMap(x=>x.items||[]); }
function orderItemsSummary(oid){ const it=orderSubItems(oid); if(!it.length) return ''; const names=it.slice(0,2).map(x=>x.productTitle+(x.size?' ('+x.size+')':'')+(x.quantity>1?' × '+x.quantity:'')); return names.join('، ')+(it.length>2?' و'+(it.length-2)+' كمان':''); }
const TRACK_HEADLINE = {PENDING_ADMIN:'استلمنا طلبك وبنراجعه',SENT_TO_MERCHANT:'طلبك اتراجع وبيتبعت للتنفيذ',ACCEPTED:'طلبك اتقبل وهيبدأ التجهيز',PREPARING:'طلبك بيتجهز دلوقتي',OUT_FOR_DELIVERY:'طلبك في الطريق إليك',DELIVERED:'طلبك وصل، بالهنا والشفا'};
function orderHeadline(subs){ const live=subs.filter(x=>x.status!=='REJECTED'&&x.status!=='CANCELLED'); if(!subs.length) return ''; if(!live.length) return 'الطلب اتلغى'; const idx=Math.min(...live.map(x=>CUSTOMER_TRACK_STEPS.findIndex(([k])=>k===x.status))); const k=CUSTOMER_TRACK_STEPS[Math.max(idx,0)][0]; return TRACK_HEADLINE[k]||''; }
window.reorderOrder = (oid)=>{
  const items=orderSubItems(oid); if(!items.length){ UI.toast('تفاصيل الطلب مش متاحة'); return; }
  let added=0, skipped=0;
  for(const it of items){
    const p=getProduct(it.productId); const before=(S.cart.find(c=>c.productId===it.productId)||{}).quantity||0;
    if(!p||!p.isActive||!MerchantPlans.canOrder(getMerchant(p.merchantId),S.settings.subsEnforced)){ skipped++; continue; }
    const _t=UI.toast; UI.toast=()=>{}; try{ window.addToCart(it.productId,it.quantity); } finally { UI.toast=_t; }
    const after=(S.cart.find(c=>c.productId===it.productId)||{}).quantity||0;
    if(after>before) added++; else skipped++;
  }
  UI.toast(added? (skipped?`أضفنا ${added} منتج للسلة، و${skipped} مش متاحين دلوقتي`:'أضفنا منتجات الطلب للسلة 🛒') : 'المنتجات دي مش متاحة دلوقتي');
  if(added) go('cart');
};
// شاشة واحدة للطلبات: تبديل بين الطلبات والحجوزات بدل كروت مكررة في «حسابي»
function ordersSwitchHTML(active){
  const rows=[['orders','طلباتي'],['myBookings','حجوزاتي']];
  return `<div class="cat-scroll" style="margin-bottom:12px">${rows.map(([t,l])=>`<div class="cat-chip ${t===active?'active':''}" onclick="go('${t}')"><span>${l}</span></div>`).join('')}</div>`;
}
function renderOrders(){
  if(!S.myOrders.length) return ordersSwitchHTML('orders')+emptyState('fa-receipt','لا توجد طلبات بعد','ابدأ التسوق من المتاجر المتاحة');
  return ordersSwitchHTML('orders')+`<div class="list-gap">${S.myOrders.map(o=>{
    const st = ORDER_STATUS[o.status]||{};
    return `<div class="order-card" onclick="openOrderDetail('${o.id}')">
      <div class="top-row"><span class="oid">#${o.id}</span><span class="status-pill status-${st.color==='success'?'active':st.color==='danger'?'suspended':'pending'}"><i class="fa-solid ${o.status==='DELIVERED'?'fa-circle-check':(st.color==='danger')?'fa-circle-xmark':o.status==='OUT_FOR_DELIVERY'?'fa-motorcycle':o.status==='PREPARING'?'fa-box-open':'fa-clock'}"></i> ${st.label}</span></div>
      <div class="date"><i class="fa-regular fa-calendar"></i> ${fmtDate(o.createdAt)} · ${o.merchantCount} متجر</div>
      ${o.depositStatus===Designs.DEPOSIT_STATUS.PENDING?`<div class="hint-box" style="margin-top:8px">مستني عربون <b>${fmtMoney(o.depositDue||0)}</b> — الطلب بيتنفذ بعد ما العربون يتأكد.<br><span style="font-size:12px">${esc(depositMethodsText())}</span></div>`:''}
      <div class="order-items-line" style="font-size:12.5px;color:var(--ink-soft);margin-top:6px">${esc(orderItemsSummary(o.id))}</div>
      <div class="divider" style="margin:10px 0"></div>
      <div class="row-between"><span style="font-size:13px;color:var(--ink-soft)">الإجمالي</span><b>${fmtMoney(o.total)}</b></div>
      <button class="btn btn-ghost btn-sm" style="width:100%;margin-top:10px" onclick="event.stopPropagation();reorderOrder('${o.id}')"><i class="fa-solid fa-rotate-right"></i> اطلب تاني</button>
    </div>`;
  }).join('')}</div>`;
}
window.openOrderDetail = (oid)=>{ S.viewOrderId = oid; go('orderDetail'); };

/* ================= تقييم الطلب بعد التسليم (المتجر + المندوب + المنتجات) ================= */
window.openRateOrder = (subId)=>{
  const s = S.mySubOrders.find(x=>(x._id||x.id)===subId);
  if(!s) return;
  const stars = n => [1,2,3,4,5].map(v=>`<i class="fa-solid fa-star" data-v="${v}" onclick="pickStar('${n}',${v})"></i>`).join('');
  UI.openModal(`
    <div class="modal-head"><h3>قيّم طلبك</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field">
      <label>تقييمك للمتجر (${esc(s.merchantName)})</label>
      <div class="star-picker" id="starMerchant">${stars('starMerchant')}</div>
    </div>
    ${s.deliveryAgentId ? `<div class="field">
      <label>تقييمك لمندوب التوصيل${s.deliveryAgentName?' ('+esc(s.deliveryAgentName)+')':''}</label>
      <div class="star-picker" id="starAgent">${stars('starAgent')}</div>
    </div>` : ''}
    ${(s.items||[]).map((it,i)=>`<div class="field">
      <label>${esc(it.productTitle)}</label>
      <div class="star-picker" id="starProd${i}">${stars('starProd'+i)}</div>
    </div>`).join('')}
    <div class="field"><label>تعليق (اختياري)</label><textarea id="rateComment" placeholder="شاركنا رأيك في الطلب..."></textarea></div>
    <button class="btn btn-primary" onclick="submitOrderRating('${subId}')">إرسال التقييم</button>
  `);
};
window.pickStar = (containerId, val)=>{
  const el = document.getElementById(containerId);
  if(!el) return;
  el.dataset.value = val;
  [...el.children].forEach((star,i)=>{ star.style.color = i<val ? 'var(--gold)' : 'var(--line)'; });
};
window.submitOrderRating = async (subId)=>{
  const s = S.mySubOrders.find(x=>(x._id||x.id)===subId);
  if(!s) return;
  const merchantEl = document.getElementById('starMerchant');
  const merchantRating = parseInt((merchantEl&&merchantEl.dataset.value)||'0');
  if(!merchantRating){ UI.toast('قيّم المتجر على الأقل قبل الإرسال'); return; }
  const agentEl = document.getElementById('starAgent');
  const agentRating = agentEl ? parseInt(agentEl.dataset.value||'0') : 0;
  const comment = document.getElementById('rateComment').value.trim();
  const productRatings = (s.items||[]).map((it,i)=>{
    const el = document.getElementById('starProd'+i);
    const v = el ? parseInt(el.dataset.value||'0') : 0;
    return {productId: it.productId, rating: v};
  }).filter(r=>r.rating>0);

  const rateId = 'rate_'+subId;
  await setDoc(doc(db,'ratings', rateId), {
    id:rateId, subOrderId:subId, parentOrderId:s.parentOrderId, customerId:S.user.uid,
    merchantId:s.merchantId, merchantRating,
    agentId: s.deliveryAgentId||null, agentRating: agentRating||null,
    productRatings, comment, createdAt: nowMs()
  });

  await bumpAverageRating('merchants', s.merchantId, merchantRating);
  for(const pr of productRatings){ await bumpAverageRating('products', pr.productId, pr.rating); }
  if(s.deliveryAgentId && agentRating){ await bumpAverageRating('deliveryAgents', s.deliveryAgentId, agentRating); }

  UI.closeModal();
  UI.toast('شكرًا لتقييمك! 🌟');
};
/* يحدّث متوسط التقييم التراكمي (rating) لأي مستند — تاجر أو منتج أو مندوب — بإضافة تقييم جديد بدون الحاجة لقراءة كل التقييمات السابقة */
async function bumpAverageRating(collectionName, docId, newVal){
  try{
    const ref = doc(db, collectionName, docId);
    const snap = await getDoc(ref);
    if(!snap.exists()) return;
    const cur = snap.data();
    const count = (cur.ratingCount||0) + 1;
    const sum = (cur.ratingSum || (cur.rating||0)*(cur.ratingCount||0)) + newVal;
    const avg = Math.round((sum/count)*10)/10;
    await updateDoc(ref, {ratingCount:count, ratingSum:sum, rating:avg});
  }catch(e){ console.error('bumpAverageRating failed', e); }
}
const fmtTrackTime = ms => new Date(ms).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}) + ' · ' + new Date(ms).toLocaleDateString('ar-EG',{day:'numeric',month:'short'});
function renderOrderDetail(){
  const o = S.myOrders.find(x=>x.id===S.viewOrderId);
  if(!o) return emptyState('fa-triangle-exclamation','الطلب غير موجود','');
  const subs = S.mySubOrders.filter(s=>s.parentOrderId===o.id);
  const courierName = (subs.find(s=>s.deliveryAgentName)||{}).deliveryAgentName||'';
  return `
    <button class="btn-ghost btn btn-sm" style="width:auto;padding:8px 14px;margin-bottom:14px" onclick="goBack()"><i class="fa-solid fa-arrow-right"></i> رجوع</button>
    <div class="card">
      <div class="top-row"><span class="oid">#${o.id}</span><span class="date">${fmtDate(o.createdAt)}</span></div>
      <p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0"><i class="fa-solid fa-location-dot"></i> ${esc(o.deliveryAddress)}</p>
      ${o.merchantCount>1?`<div class="hint-box multi-store-track" style="margin-top:8px"><i class="fa-solid fa-motorcycle"></i> طلبك من ${o.merchantCount} متاجر وبيوصلك مع مندوب واحد في توصيلة واحدة.${courierName?` المندوب: <b>${esc(courierName)}</b>`:''}<div style="margin-top:6px;font-size:12px">استلم المندوب ${subs.filter(x=>x.pickedUpAt||x.status==='DELIVERED').length} من ${subs.filter(x=>x.status!=='REJECTED'&&x.status!=='CANCELLED').length} أجزاء</div></div>`:''}
    </div>
    ${orderHeadline(subs)?`<div class="card order-headline" style="margin-top:12px;text-align:center;font-weight:800;font-size:15px;color:var(--teal)">${orderHeadline(subs)}</div>`:''}
    ${subs.map((s,partIdx)=>{
      const stepIdx = CUSTOMER_TRACK_STEPS.findIndex(([k])=>k===s.status);
      const rejected = s.status==='REJECTED'||s.status==='CANCELLED';
      const myRating = (S.myRatings||[]).find(r=>r.subOrderId===(s._id||s.id));
      const trackOn = FeatureFlags.isOn(S.settings,'trackingTimelineEnabled');
      const courier = trackOn && !rejected && s.status!=='DELIVERED' ? OrderTimeline.courierInfo(s) : null;
      return `<div class="card" style="margin-top:12px">
        ${rejected? `<div class="status-pill status-suspended" style="display:inline-block">${ORDER_STATUS[s.status].label}</div>${s.cancelReason?`<p style="font-size:12.5px;color:var(--ink-soft);margin-top:8px"><i class="fa-solid fa-circle-info"></i> السبب: ${esc(s.cancelReason)}</p>`:''}` : `
        <div class="timeline">${CUSTOMER_TRACK_STEPS.map(([k,label],i)=>`
          <div class="step ${i<=stepIdx?'done':''}"><div class="dot">${i<=stepIdx?'<i class=\"fa-solid fa-check\"></i>':''}</div><div class="lbl">${label}${trackOn&&i<=stepIdx&&OrderTimeline.stepTime(s,k)?`<small style="display:block;font-size:10.5px;color:var(--ink-soft)">${esc(fmtTrackTime(OrderTimeline.stepTime(s,k)))}</small>`:''}</div></div>
        `).join('')}</div>`}
        ${courier?`<div class="hint-box" style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span><i class="fa-solid fa-motorcycle"></i> مندوب التوصيل: <b>${esc(courier.name)}</b></span>${courier.phone?`<a class="btn btn-ghost btn-sm" style="width:auto" href="tel:${esc(courier.phone)}"><i class="fa-solid fa-phone"></i> اتصل</a>`:''}</div>`:''}
        ${s.status==='OUT_FOR_DELIVERY'&&s.batchFlow?`<p class="part-pickup-line" style="font-size:12.5px;color:var(--teal);margin:8px 0 0"><i class="fa-solid ${s.pickedUpAt?'fa-box-open':'fa-hourglass-half'}"></i> ${s.pickedUpAt?'استلم المندوب هذا الجزء وفي الطريق إليك':'المندوب في الطريق لاستلام هذا الجزء'}</p>`:''}
        ${o.merchantCount>1?`<p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">الجزء ${partIdx+1} من ${subs.length}</p>`:''}
        <div class="divider"></div>
        ${(s.items||[]).map(it=>`<div class="row-between" style="font-size:13px;margin-bottom:6px"><span>${esc(it.productTitle)}${esc(sizeTag(it))} × ${it.quantity}</span><span>${fmtMoney(it.price*it.quantity)}</span></div>`).join('')}
        ${s.storePointsDiscount>0?`<div class="summary-row" style="color:var(--success)"><span>خصم نقاط المتجر (${s.storePointsRedeemed} نقطة)</span><span>-${fmtMoney(s.storePointsDiscount)}</span></div>`:''}
        <div class="summary-row total"><span>إجمالي هذا الجزء</span><span>${fmtMoney(s.subtotal)}</span></div>
        ${(s.status==='PENDING_ADMIN'||s.status==='SENT_TO_MERCHANT') ? `<button class="btn btn-danger btn-sm" style="width:100%;margin-top:10px" onclick="openCustomerCancel('${s._id||s.id}')"><i class="fa-solid fa-ban"></i> إلغاء الطلب</button><p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">تقدر تلغي قبل ما التاجر يقبل الطلب.</p>` : ''}
        ${s.status==='DELIVERED' ? (myRating
          ? `<div class="hint-box" style="margin-top:10px"><i class="fa-solid fa-star" style="color:var(--gold)"></i> شكرًا لتقييمك! قيّمت المتجر ${myRating.merchantRating}/5${myRating.comment?' — "'+esc(myRating.comment)+'"':''}</div>`
          : `<button class="btn btn-gold btn-sm" style="width:100%;margin-top:10px" onclick="openRateOrder('${s._id||s.id}')"><i class="fa-solid fa-star"></i> قيّم هذا الطلب</button>`
        ) : ''}
      </div>`;
    }).join('')}
    <div class="card" style="margin-top:12px">
      <div class="summary-row"><span>الإجمالي الفرعي</span><span>${fmtMoney(o.subtotal)}</span></div>
      ${o.deliveryDiscount>0?`<div class="summary-row"><span>رسوم التوصيل (${o.merchantCount} متاجر)</span><span>${fmtMoney(o.deliveryFeeGross)}</span></div><div class="summary-row" style="color:var(--success)"><span>خصم توصيل متعدد المتاجر (${o.deliveryDiscountPercent}%)</span><span>-${fmtMoney(o.deliveryDiscount)}</span></div>`:''}
      ${o.deliverySubDiscount>0?`<div class="summary-row" style="color:var(--success)"><span>اشتراك التوصيل</span><span>-${fmtMoney(o.deliverySubDiscount)}</span></div>`:''}
      <div class="summary-row"><span>${o.deliveryDiscount>0?'رسوم التوصيل بعد الخصم':'رسوم التوصيل'}</span><span>${fmtMoney(o.deliveryFee)}</span></div>
      ${o.couponDiscount>0?`<div class="summary-row" style="color:var(--success)"><span>خصم الكوبون${o.couponCode?' ('+esc(o.couponCode)+')':''}</span><span>-${fmtMoney(o.couponDiscount)}</span></div>`:''}
      ${o.firstOrderDiscount>0?`<div class="summary-row" style="color:var(--success)"><span>خصم أول طلب ${o.firstOrderPercent||''}${o.firstOrderPercent?'٪':''}</span><span>-${fmtMoney(o.firstOrderDiscount)}</span></div>`:''}
      ${o.pointsDiscount>0?`<div class="summary-row" style="color:var(--success)"><span>خصم نقاط الولاء (${o.pointsRedeemed} نقطة)</span><span>-${fmtMoney(o.pointsDiscount)}</span></div>`:''}
      ${o.storePointsDiscount>0?`<div class="summary-row" style="color:var(--success)"><span>خصم نقاط المتجر</span><span>-${fmtMoney(o.storePointsDiscount)}</span></div>`:''}
      ${!o.couponDiscount && !o.pointsDiscount && !o.storePointsDiscount && o.discount>0?`<div class="summary-row" style="color:var(--success)"><span>خصم${o.couponCode?' ('+esc(o.couponCode)+')':''}</span><span>-${fmtMoney(o.discount)}</span></div>`:''}
      <div class="summary-row total"><span>الإجمالي الكلي</span><span>${fmtMoney(o.total)}</span></div>
    </div>
    <button class="btn btn-primary" style="margin-top:14px" onclick="reorderOrder('${o.id}')"><i class="fa-solid fa-rotate-right"></i> اطلب تاني</button>
  `;
}

/* ================= CUSTOMER: PROFILE / ADDRESSES / NOTIFICATIONS ================= */
window.openJoinRequest = (kind)=>{
  if(S.role!=='customer' || !S.profile || !auth.currentUser || !['merchant','delivery','marketer','service'].includes(kind)) return;
  const available=!!MerchantPlans.supportPhone(S.settings.supportWhatsapp);
  let code=(new URLSearchParams(location.search).get('marketer')||'').trim().toUpperCase(); if(!code){ try{ code=(localStorage.getItem('bk_signup_code')||'').trim().toUpperCase(); }catch(e){} }
  let ccode=(new URLSearchParams(location.search).get('courier')||'').trim().toUpperCase(); if(!ccode){ try{ ccode=(localStorage.getItem('bk_courier_code')||'').trim().toUpperCase(); }catch(e){} }
  UI.openModal((kind==='marketer'?AdSlots.adSlotHTML(S.settings,'mkJoin',esc):'')+requestForm(kind,{...S.profile,marketerCode:/^[A-Z0-9-]{4,64}$/.test(code)?code:'',courierCode:CourierRefMod.validCode(ccode)?ccode:'',courierOn:CourierRefMod.globalOn(S.settings)},available,esc,locationPicker('rqLoc',{hood:true}),kind==='merchant'?typePicker('rqActivity','',esc,Services.servicesEnabled(S.settings),null,Services.hiddenTypes(S.settings)):kind==='service'?typePicker('rqActivity','',esc,true,Services.SERVICE_TYPES):''));
  addInAppRequestButton(kind);
};
const MR_KINDS={merchant:'store',service:'service',delivery:'courier'};
const MR_LABELS={store:'تسجيل متجر',service:'الانضمام كمقدم خدمة',courier:'الانضمام كمندوب'};
function memberRequestStatusHTML(){
  const r=S.myMemberRequest;if(!r) return '';
  const st=r.status==='APPROVED'?['تمت الموافقة','var(--teal)']:r.status==='REJECTED'?['مرفوض','var(--danger)']:['قيد المراجعة','var(--ink-soft)'];
  return `<div class="hint-box" role="status" style="margin-bottom:12px">طلبك (${esc(MR_LABELS[r.kind]||'')}): <b style="color:${st[1]}">${st[0]}</b>${r.status==='REJECTED'?' . تقدر تقدّم طلب جديد.':''}</div>`;
}
function addInAppRequestButton(kind){
  if(!MR_KINDS[kind]||S.settings.memberRequestsEnabled!==true) return;
  const form=document.querySelector('form[onsubmit^="prepareSupportRequest"]'),sub=form?.querySelector('button[type=submit]');if(!sub) return;
  const note=[...form.querySelectorAll('p')].find(p=>/مش بيتحفظ في التطبيق/.test(p.textContent));
  const intro=document.querySelector('#modalBody p, .modal p');
  const pending=S.myMemberRequest&&S.myMemberRequest.status!=='REJECTED';
  const b=document.createElement('button');b.type='button';b.className='btn btn-primary';b.style.marginBottom='8px';b.id='rqInApp';
  b.textContent=pending?'عندك طلب قيد المراجعة أو تمت الموافقة عليه':'إرسال الطلب للإدارة داخل التطبيق';b.disabled=!!pending;b.setAttribute('onclick',`submitMemberRequest('${kind}')`);
  if(MemberId.required(MR_KINDS[kind],S.settings)&&!pending){const box=document.createElement('div');box.innerHTML=MemberId.fieldsHTML(esc);form.insertBefore(box.firstElementChild,sub);}
  sub.parentNode.insertBefore(b,sub);sub.className='btn btn-ghost';sub.textContent='أو أرسل نسخة على واتساب';
  const msg=document.createElement('p');msg.id='rqInAppMsg';msg.setAttribute('role','status');msg.style.cssText='font-size:13px;line-height:1.8;margin-bottom:8px';b.parentNode.insertBefore(msg,b);
}
window.submitMemberRequest = async kind=>{
  if(S.role!=='customer'||!auth.currentUser||!MR_KINDS[kind]||S.settings.memberRequestsEnabled!==true) return;
  const btn=document.getElementById('rqInApp'),err=document.getElementById('requestError'),msg=document.getElementById('rqInAppMsg');if(!btn||btn.disabled) return;
  err.textContent='';btn.disabled=true;
  try{
    const form=document.querySelector('form[onsubmit^="prepareSupportRequest"]');
    if(!form.reportValidity()){btn.disabled=false;return;}
    const data=Object.fromEntries(new FormData(form));if(kind==='merchant'||kind==='service')data.activity=StoreTypes.read('rqActivity');data.area=EgyptLocations.address('rqLoc',data.area);
    requestMessage(kind,data,{});
    const c=(k,max=120)=>String(data[k]||'').trim().replace(/[\r\n\u0000-\u001f]/g,' ').slice(0,max);
    const u=auth.currentUser.uid,doc_={id:u,userId:u,kind:MR_KINDS[kind],name:c('name'),phone:c('phone',30),address:c('area',200),status:'PENDING',createdAt:nowMs()};
    // كود المسوّق اختياري للمتجر ومقدم الخدمة: لو اتكتب بنتحقق منه وبيتحفظ (عشان عمولة المسوّق)، ولو فاضي الطلب بيكمل.
    const mc=c('marketerCode',64).toUpperCase();
    if(mc){
      const mcOwner=await RefCodes.lookup({doc,getDoc},db,mc);
      if(!mcOwner||mc.startsWith('WL-')) throw Error('كود المسوّق اللي كتبته مش صح. صححه أو سيب الخانة فاضية.');
      doc_.marketerCode=mc;
    }
    // كود إحالة المندوب اختياري للمتجر: مساحة منفصلة عن كود المسوّق، ولو الميزة مقفولة الخانة مش بتظهر أصلاً.
    const cc=CourierRefMod.globalOn(S.settings)?c('courierCode',64).toUpperCase():'';
    if(cc){
      if(!CourierRefMod.validCode(cc)) throw Error('كود المندوب اللي كتبته مش صح. صححه أو سيب الخانة فاضية.');
      const agentId=await CourierRefMod.lookup({doc,getDoc},db,cc);
      if(!agentId) throw Error('كود المندوب اللي كتبته مش موجود. صححه أو سيب الخانة فاضية.');
      doc_.courierCode=cc;
    }
    if(kind!=='delivery'){doc_.business=c('business');doc_.activity=c('activity');}else doc_.vehicle=c('vehicle',50);
    const n=c('notes',400);if(n)doc_.notes=n;
    const needId=MemberId.required(MR_KINDS[kind],S.settings);let idDoc=null;
    if(needId){
      if(!document.getElementById('rqIdConsent')?.checked) throw Error('وافق على استخدام صورة البطاقة الأول');
      const im=MemberId.get();try{idDoc=MemberId.buildDoc({uid:u,kind:MR_KINDS[kind],front:im.front,back:im.back,now:nowMs()});}catch(e2){throw Error('ارفع صورة وش وضهر البطاقة');}
    }
    if(S.myMemberRequest&&S.myMemberRequest.status==='REJECTED'){ try{await deleteDoc(doc(db,'memberRequestIds',u));}catch(e3){} await deleteDoc(doc(db,'memberRequests',u)); }
    const wb=writeBatch(db);wb.set(doc(db,'memberRequests',u),doc_);if(idDoc) wb.set(doc(db,'memberRequestIds',u),idDoc);await wb.commit();MemberId.reset();
    // بعد الإرسال نقفل صفحة التقديم على طول، وحالة «قيد المراجعة» بتظهر في صفحته من الليسنر
    try{ UI.closeModal(); }catch(e){}
    try{ UI.toast('وصل طلبك للإدارة ✅ هتشوف حالته في صفحتك'); }catch(e){}
  }catch(e){ btn.disabled=false; err.textContent=e?.code==='permission-denied'?'تعذّر إرسال الطلب حاليًا. جرّب واتساب أو حاول لاحقًا.':(e?.message||'تعذّر إرسال الطلب'); }
};
window.pickMemberId = async (side,input)=>{ try{ await MemberId.pick(side,input,esc); }catch(e){ UI.toast(e&&e.message?e.message:'تعذّر قراءة الصورة'); } };
window.prepareSupportRequest = (ev,kind)=>{
  ev.preventDefault();
  if(S.role!=='customer' || !auth.currentUser) return;
  const preview=document.getElementById('requestPreview'), error=document.getElementById('requestError');
  preview.classList.add('hidden'); error.textContent='';
  try{
    const data=Object.fromEntries(new FormData(ev.target));if(kind==='merchant'||kind==='service')data.activity=StoreTypes.read('rqActivity');data.area=EgyptLocations.address('rqLoc',data.area);
    const message=requestMessage(kind,data,{uid:auth.currentUser.uid,email:auth.currentUser.email});
    const href=MerchantPlans.supportHref(S.settings.supportWhatsapp,message);
    if(!href) throw new Error('الدعم غير متاح حاليًا. حاول لاحقًا بعد ضبط رقم الدعم.');
    document.getElementById('requestText').textContent=message;
    document.getElementById('requestWhatsApp').href=href;
    preview.classList.remove('hidden');
    preview.scrollIntoView({behavior:'smooth',block:'nearest'});
  }catch(e){ error.textContent=e.message; }
};

function storePointsCard(){
  if(S.role!=='customer'||!FeatureFlags.isOn(S.settings,'storePointsEnabled')||!S.user) return '';
  if(!S.storePtsLoaded && !S.storePtsLoading){
    S.storePtsLoading=true;
    getDocs(collection(db,'users',S.user.uid,'storePoints')).then(snap=>{ S.storePts=snap.docs.map(d=>({id:d.id,...d.data()})); }).catch(e=>{ console.error('storePoints load failed',e); S.storePts=[]; }).finally(()=>{ S.storePtsLoaded=true; S.storePtsLoading=false; renderMain(); });
  }
  const list=(S.storePts||[]).filter(x=>(x.points||0)>0);
  return `<div class="card" style="margin-top:12px"><h3 style="font-size:16px;margin-bottom:8px"><i class="fa-solid fa-gift" style="color:var(--gold)"></i> نقطي في المتاجر</h3>`+
    (list.length?list.map(x=>`<div class="row-between" style="padding:6px 0;font-size:13.5px"><span>${esc(x.storeName||'متجر')}</span><b>${Number(x.points)||0} نقطة</b></div>`).join('')
      :`<p style="font-size:13px;color:var(--ink-soft);margin:0">${S.storePtsLoaded?'لسه معندكش نقط. اطلب من متجر عليه نقط وهتتجمع هنا بعد التسليم.':'جاري التحميل...'}</p>`)+`</div>`;
}
function roleSwitchCard(){
  if(!S.user) return '';
  const mk=MarketerRole.isMarketerAccount(S.profile),real=S.realRole||S.role,cards=[];
  const rm=(S._rawMerchants||[]).find(m=>m.id===S.profile.merchantId),prov=!!rm&&Services.isServiceProvider(rm),n=RoleMode.ordersBadge(real,S.mySubOrders);
  const btn=(cls,fn,label,hint,badge)=>`<button class="btn ${cls}" style="width:100%;display:flex;justify-content:space-between;align-items:center;margin-top:${cards.length?'8px':'0'}" onclick="${fn}"><span>${label}<small style="display:block;font-weight:500;opacity:.85">${hint}</small></span>${badge||'<i class="fa-solid fa-chevron-left"></i>'}</button>`;
  if(S.shopping && RoleMode.canShop(real)){
    const label=real==='merchant'?(prov?'لوحة مقدم الخدمة':rm?'لوحة التاجر':'لوحة نشاطك'):real==='delivery'?'لوحة المندوب':'لوحة المسوّق';
    const acad=!!rm&&Services.isAcademy(rm);
    const hint=real==='merchant'?(acad?'الفرق والحصص':prov?'الحجوزات والمواعيد':rm?'المنتجات والطلبات والتقارير':'إدارة نشاطك'):real==='delivery'?'مهام التوصيل':'عملاؤك ورصيدك';
    cards.push(btn('btn-primary','switchRoleMode(false)',label,hint,n?`<span class="badge-chip">${n} طلب جديد</span>`:''));
    // الحساب اللي صفته تاجر أو مندوب وكمان مسوّق: اللوحة التانية جنب لوحته الأساسية.
    if(mk && real!=='marketer') cards.push(btn('btn-primary','switchMarketerMode()','لوحة المسوّق','أكوادك وعمولاتك ورصيدك'));
  }
  if(!S.shopping){
    cards.push(btn('btn-ghost','switchRoleMode(true)','واجهة العميل','اطلب من المتاجر كعميل'));
    if(S.role==='marketer' && real!=='marketer' && (real==='merchant'||real==='delivery')) cards.push(btn('btn-ghost','switchRoleMode(false)',real==='merchant'?'لوحة التاجر':'لوحة المندوب',real==='merchant'?'إدارة متجرك':'مهام التوصيل'));
  }
  if(!cards.length) return '';
  return `<div class="card" style="margin-bottom:16px"><p style="margin:0 0 8px;font-weight:700;font-size:13px;color:var(--ink-soft)">حسابك التاني</p>${cards.join('')}</div>`;
}
// «المزيد» في حسابي: مداخل صغيرة بدل كروت كبيرة (كود التعيين، كود قيد اللاعب، التسويق، الانضمام للشركاء).
// المستخدم العادي مش بيشوف غير سطور قليلة، والكارت الكبير مش بيظهر خالص.
// صفحة مقدم الخدمة (صفحتي): كود التعيين وكود قيد اللاعب. الأدمن بيفعّل الحساب كمقدم خدمة وبعدها الموظف/ولي الأمر يدخل الكود هنا.
function providerCodesHTML(){
  if(!Services.academiesEnabled(S.settings)||!S.user) return '';
  const row=(icon,label,fn)=>`<div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="${fn}"><span><i class="fa-solid ${icon}" style="color:var(--teal);margin-left:8px"></i> ${label}</span><i class="fa-solid fa-chevron-left" style="color:var(--ink-soft)"></i></div>`;
  return `<div class="section-head"><h3>أكواد الأكاديمية</h3></div><div class="list-gap">${row('fa-user-tie','عندك كود تعيين؟ (كابتن / إداري)',"profileMoreOpen('staff')")}${row('fa-child-reaching','عندك كود قيد لاعب؟',"profileMoreOpen('child')")}</div>${academyParentCard()}`;
}
function profileMoreHTML(){
  const row=(icon,label,fn)=>`<div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="${fn}"><span><i class="fa-solid ${icon}" style="color:var(--teal);margin-left:8px"></i> ${label}</span><i class="fa-solid fa-chevron-left"></i></div>`;
  const acOn=Services.academiesEnabled(S.settings),out=[];
  // الصفين دول اتنقلوا لصفحة مقدم الخدمة (صفحتي). هنا: كود التعيين بيظهر لأي عميل مسجل يدخله بإيده، وكود القيد بيظهر لو جاي من رابط فيه كود (?ac=)
  if(acOn&&pendingStaffCode()) out.push(row('fa-user-tie','عندك كود تعيين؟ (كابتن / إداري)',"profileMoreOpen('staff')"));
  (S.myTJ||[]).filter(x=>x.status!=='REJECTED').forEach(x=>{ out.push(`<div class="card" style="font-size:13px"><i class="fa-solid fa-user-group" style="color:var(--teal);margin-left:8px"></i> انضمامك لفريق ${esc((getMerchant(x.ownerId)||{}).businessName||'المحل')}: <b>${x.status==='ACTIVE'?'اتوافق عليك':'مستني موافقة صاحب المحل'}</b></div>`); });
  if(acOn&&pendingAcCode()) out.push(row('fa-child-reaching','عندك كود قيد لاعب؟',"profileMoreOpen('child')"));
  if(acOn&&acActive()) out.push(row('fa-users-gear','الطاقم — أكواد ودعوات',"go('team')"));
  if(!MarketerRole.isMarketerAccount(S.profile)) out.push(row('fa-bullhorn','اشتغل مسوق مع على بابك',"profileMoreOpen('marketer')"));
  out.push(row('fa-palette','قسم المصممين — ارفع تصميمك','go(\'designers\')'));
  if(S.role==='customer') out.push(row('fa-handshake','انضم لشركاء على بابك (متجر / خدمة / مندوب)',"profileMoreOpen('partner')"));
  return out.join('');
}
// صندوق كود التعيين — بيتفتح من «المزيد» بس
function staffCodeBoxHTML(pre){
  const code=esc(String(pre||'').toUpperCase());
  return `<p style="font-size:12.5px;line-height:1.8;margin:6px 0">لو الأكاديمية بعتتلك كود تعيين (كابتن أو إداري)، اكتبه هنا${code?' — الكود اللي في الرابط اتكتب جاهز، اضغط تفعيل':''}.</p><div style="display:flex;gap:6px"><input id="acCapCode" dir="ltr" maxlength="6" value="${code}" placeholder="كود التعيين" style="flex:1;min-width:0;text-transform:uppercase"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acRedeemStaff()">تفعيل</button></div>`;
}
// صندوق كود قيد اللاعب — بيتفتح من «المزيد» بس
function childCodeBoxHTML(){
  return `<p style="font-size:12.5px;line-height:1.8;margin:6px 0">لو الأكاديمية بعتتلك كود قيد للفريق، اكتبه هنا.</p><div style="display:flex;gap:6px"><input id="acEnrollCode" dir="ltr" maxlength="6" value="${esc(pendingAcCode())}" placeholder="كود القيد" style="flex:1;min-width:0;text-transform:uppercase"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acEnrollStart()">متابعة</button></div>`;
}

/* ===== تصميمات المصممين على «فكرة» (المرحلة 1) =====
   المصمم يرفع صورة + اسم التصميم + اسمه، والأدمن يوافق ويحدد السعر.
   التصميم ما يظهرش للبيع قبل السعر، والتوريد للمطبعة يدوي من برّه الموقع. */
// متجر التصميمات (فكرة): المدخل بيظهر جوه صفحته وفي بانر الرئيسية
function isDesignsStore(m){ return !!m && String(m.businessName||'').trim()==='فكرة'; }
window.openDesignsStore=async()=>{
  const m=designsStoreMerchant()||await designsStoreMerchantAsync();
  if(m&&m.id){ openMerchant(m.id); return; }
  UI.toast('متجر فكرة مش متاح دلوقتي');
};
// «بصمة» — مدخل تصميمات المصممين جوه فكرة. الكارت في أول صفحة فكرة، والصفحة بتعرض التصميمات المعتمدة.
function basmaCard(){
  return `<div class="card" style="border-color:var(--gold,#c8892a);background:var(--gold-tint,#fdf3e3);margin-bottom:14px;cursor:pointer" onclick="go('basma')">
    <b style="font-size:15px"><i class="fa-solid fa-fingerprint" style="color:var(--gold-ink,#a8701c)"></i> بصمة</b>
    <p style="font-size:12.5px;line-height:1.8;margin:6px 0 10px;color:var(--ink-soft)">تصميمات مصممين على هودي وتيشيرت — كل تصميم بيتطبع بعد الطلب.</p>
    <button class="btn btn-primary btn-sm" style="width:auto" onclick="event.stopPropagation();go('basma')">شوف بصمة</button>
  </div>`;
}
async function loadBasma(force){
  if(S.basmaLoading) return;
  if(S.basmaLoaded&&!force) return;
  S.basmaLoading=true;
  try{
    const snap=await getDocs(query(collection(db,'designs'),where('status','==',Designs.DESIGN_STATUS.APPROVED),limit(60)));
    S.basmaDesigns=snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>dzTs(b.approvedAt)-dzTs(a.approvedAt));
    S.basmaLoaded=true;
  }catch(e){ S.basmaError=true; }
  S.basmaLoading=false;
  if(S.tab==='basma') renderMain();
}
function renderBasma(){
  const head=`<div class="section-head" style="margin-top:0"><h3><i class="fa-solid fa-fingerprint"></i> بصمة</h3></div>
    <p style="font-size:13px;color:var(--ink-soft);margin:-4px 0 14px">تصميمات مصممين على هودي وتيشيرت</p>`;
  if(!S.basmaLoaded) return head+`<p class="location-note">بنحمّل التصميمات…</p>`;
  if(!(S.basmaDesigns||[]).length) return head+`<div class="empty-state"><i class="fa-solid fa-shirt"></i><h4>لسه مفيش تصميمات منشورة</h4><p>أول ما تصميم يتعتمد بسعره هيظهر هنا.</p></div>`;
  return head+basmaGridHTML();
}
// شبكة التصميمات: نفس الشكل في صفحة بصمة وفي صفحة متجر بصمة المستقل.
function basmaGridHTML(){
  const list=S.basmaDesigns||[];
  return `<div class="product-grid pl-list">`+list.map(d=>{
    const hoodie='design_'+d.id+'_hoodie';
    const tee='design_'+d.id;
    const hasHoodie=!!getProduct(hoodie), hasTee=!!getProduct(tee);
    const price=Number(d.hoodiePrice||Designs.HOODIE_DEFAULT_PRICE);
    const img=d.imageUrl?`<img class="pl-big" src="${esc(Designs.mockupFor(d.id,'hoodie')||d.imageUrl)}" alt="" loading="lazy">`:`<span class="pl-icon">👕</span>`;
    const target=hasHoodie?hoodie:(hasTee?tee:'');
    return `<div class="pl-row">${img}
      <div class="pl-main"><div class="pl-title">${esc(d.title||'تصميم')}</div>
        <div class="pl-meta" style="font-size:12px;color:var(--ink-soft)">المصمم: ${esc(d.designerName||'—')}</div>
        <div class="pl-meta"><span class="pl-price">${fmtMoney(price)}</span></div></div>
      ${target?`<button type="button" class="pl-add" aria-label="شوف ${esc(d.title||'التصميم')}" onclick="openProduct('${target}')">+</button>`:''}</div>`;
  }).join('')+`</div>`;
}
// صفحة متجر «بصمة» المستقل (/s/basma): نفس تصميمات المصممين جوه صفحة المتجر نفسها.
function basmaStoreSection(){
  if(!S.basmaLoaded&&!S.basmaLoading) loadBasma();
  const head=`<div class="section-head" style="margin-top:0"><h3><i class="fa-solid fa-fingerprint"></i> تصميمات بصمة</h3></div>
    <p style="font-size:13px;color:var(--ink-soft);margin:-4px 0 12px">تصميمات مصممين على هودي وتيشيرت — اختار التصميم واطلبه مطبوع على القطعة اللي تحبها.</p>`;
  if(!S.basmaLoaded) return head+`<p class="location-note">بنحمّل التصميمات…</p>`;
  if(!(S.basmaDesigns||[]).length) return head+`<div class="empty-state"><i class="fa-solid fa-shirt"></i><h4>لسه مفيش تصميمات منشورة</h4><p>أول ما تصميم يتعتمد بسعره هيظهر هنا.</p></div>`;
  return head+basmaGridHTML();
}
function designsEntryCard(){
  return `<div class="card" style="border-color:var(--teal);background:var(--teal-tint,#eafaf8);margin-bottom:14px">
    <b style="font-size:15px"><i class="fa-solid fa-shirt" style="color:var(--teal)"></i> عندك تصميم؟ اعرضه هنا</b>
    <p style="font-size:12.5px;line-height:1.8;margin:6px 0 10px;color:var(--ink-soft)">ارفع صورة تصميمك واسمك، والإدارة تراجع التصميم وتحدد السعر. التصميم بيتطبع على تيشيرت أو هودي بعد الطلب، والعميل بيختار اللون والمقاس.</p>
    <button class="btn btn-primary btn-sm" style="width:auto" onclick="designerOpen()">ارفع تصميمك</button>
  </div>`;
}
function designsHomeBanner(){
  return `<div class="card" style="margin-bottom:14px;border-color:var(--teal)">
    <b style="font-size:15px"><i class="fa-solid fa-shirt" style="color:var(--teal)"></i> صمّم تيشيرت واعرضه في فكرة</b>
    <p style="font-size:12.5px;line-height:1.8;margin:6px 0 10px;color:var(--ink-soft)">ارفع تصميمك، والإدارة تراجعه وتحدد السعر. التصميم بيتطبع على تيشيرت أو هودي، والعميل بيختار اللون والمقاس.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-primary btn-sm" style="width:auto" onclick="designerOpen()">ارفع تصميمك</button>
      <button class="btn btn-ghost btn-sm" style="width:auto" onclick="openDesignsStore()">شوف التصميمات في فكرة</button>
    </div>
  </div>`;
}
const isBasmaStore=m=>{try{return BasmaStore.isBasmaStore(m);}catch(e){return false;}};
// إنشاء/إصلاح متجر «بصمة» التابع للموقع من لوحة الإدارة (بيتكرر بأمان).
// لازم سوبر أدمن: قواعد merchants بتسمح بإنشاء متجر لحساب adminRole مش STAFF بس.
// الخطوة بتتقال في رسالة الخطأ عشان لو حاجة رفضت نعرف هي المتجر ولا نسخته العامة.
window.seedBasmaStore=async()=>{
  if(!(window.S&&S.role==='admin')){ UI.toast('سجّل دخولك بحساب الإدارة الأول'); return; }
  let superOk=false; try{ superOk=isSuperAdmin(); }catch(e){}
  if(!superOk){ UI.toast('الزرار ده محتاج حساب سوبر أدمن'); return; }
  const now=Date.now();
  const data=BasmaStore.basmaStoreDoc(now, (S.user&&S.user.uid)||null);
  let step='merchants';
  try{
    await setDoc(doc(db,'merchants',BasmaStore.BASMA.id), data);
    step='publicMerchantProfiles';
    await setDoc(doc(db,'publicMerchantProfiles',BasmaStore.BASMA.id), BasmaStore.basmaPublicProfile(data, now));
    UI.toast('متجر بصمة جاهز ✅ '+BasmaStore.BASMA.link);
    setTimeout(()=>{ try{ location.reload(); }catch(e){} }, 1200);
  }catch(e){ UI.toast('تعذّر إنشاء متجر بصمة ('+step+'): '+((e&&(e.code||e.message))||'خطأ')); }
};
function designsStoreMerchant(){
  return [...(S.allMerchants||[]),...(S.merchants||[])].find(m=>m&&String(m.businessName||'').trim()==='فكرة')||null;
}
// لو متجر «فكرة» مش محمّل في القايمة اللي مع المستخدم، بنجيبه من قاعدة البيانات (الأدمن يقدر يقراه).
async function designsStoreMerchantAsync(){
  const m=designsStoreMerchant(); if(m) return m;
  try{
    const q=await getDocs(query(collection(db,'merchants'),where('businessName','==','فكرة')));
    if(q.docs.length) return {...q.docs[0].data(), id:q.docs[0].id};
  }catch(e){}
  return null;
}
// ===== العربون =====
// المستحق على الطلب: بناخده من التصميم نفسه (منتج فكرة) مش من رقم الزبون، ولو الرقم مش موجود بنحسبه من الأجزاء.
function orderDepositDue(o){
  const snap=Number(o&&o.depositDue);
  if(Number.isFinite(snap)&&snap>0) return snap;
  // لو الرقم مش متسجل: بنحسبه من عربون التصميم × الكمية
  let t=0;
  (S.allSubOrders||[]).filter(s=>s.parentOrderId===(o&&o.id)).forEach(s=>(s.items||[]).forEach(it=>{
    const p=getProduct(it.productId)||{}; const dep=Number(p.deposit)>0?Number(p.deposit):0;
    t+=dep*(Number(it.quantity)||0);
  }));
  return Math.round(t*100)/100;
}
function depositMethodsText(){ return Designs.depositMethods(S.settings); }
function depositNoticeHTML(lines){
  const due=Designs.depositDueOf(lines);
  if(!(due>0)) return '';
  return `<div class="hint-box" style="margin-bottom:12px"><b>عربون ${fmtMoney(due)}</b> بيتدفع قبل الطباعة، والباقي كاش عند الاستلام.<br><span style="font-size:12px">${esc(depositMethodsText())}</span></div>`;
}
function designFileToData(file){
  return new Promise((res,rej)=>{
    if(!file) return rej(new Error('nofile'));
    // صور الآيفون HEIC مش بتتقرا في المتصفح — بنقولها للمستخدم صريح بدل رسالة عامة
    if(/heic|heif/i.test(file.type||'')||/\.(heic|heif)$/i.test(file.name||'')) return rej(new Error('heic'));
    const fr=new FileReader();
    fr.onload=()=>{
      const img=new Image();
      img.onload=()=>{
        const cap=Designs.LIMITS.imageChars;
        let out='';
        for(const max of [720,600,500,420,340,280,220,180,150]){
          const sc=Math.min(1,max/Math.max(img.width||1,img.height||1));
          const c=document.createElement('canvas');
          c.width=Math.max(1,Math.round((img.width||1)*sc)); c.height=Math.max(1,Math.round((img.height||1)*sc));
          c.getContext('2d').drawImage(img,0,0,c.width,c.height);
          for(let q=0.8;q>=0.45;q-=0.1){ const t=c.toDataURL('image/jpeg',q); if(t.length<=cap){ out=t; break; } }
          if(out) break;
        }
        if(!out) return rej(new Error('big'));
        res(out);
      };
      img.onerror=()=>rej(new Error('decode'));
      img.src=fr.result;
    };
    fr.onerror=()=>rej(new Error('read'));
    fr.readAsDataURL(file);
  });
}
/* ===== قسم المصممين (قسم مستقل، مش جوه متجر فكرة) =====
   المصمم بيسجّل، الإدارة بتوافق عليه، بيرفع تصميماته (صورة + اسم + وصف + المقاسات المتاحة)،
   والأدمن بيعتمد التصميم ويحدد السعر والعربون وحصة المصمم على كل قطعة. */
// المدخل القديم (مودال الرفع جوه فكرة) بقى بيفتح القسم الجديد
window.designerOpen=()=>{ go('designers'); };
const dzTs=t=>{ try{ return typeof t.toMillis==='function'?t.toMillis():(Number(t)||0); }catch(e){ return 0; } };
async function loadDesignerSection(force){
  if(!S.user||S.dzLoading) return;
  if(S.dzLoaded&&!force) return;
  S.dzLoading=true;
  try{
    const ds=await getDoc(doc(db,'designers',S.user.uid));
    S.myDesigner=ds.exists()?{...ds.data(),uid:S.user.uid}:null;
    S.myDesigns=[];
    if(S.myDesigner){
      const snap=await getDocs(query(collection(db,'designs'),where('designerUid','==',S.user.uid)));
      S.myDesigns=snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>dzTs(b.createdAt)-dzTs(a.createdAt));
      S.dzSold=await soldCountsOf(S.myDesigns);
    }
  }catch(e){ S.myDesigner=null; S.myDesigns=[]; }
  S.dzLoaded=true; S.dzLoading=false; renderMain();
}
// مبيعات كل تصميم: عدّاد soldCount على منتج التيشيرت والهودي اللي التصميم بيتحول لهم في المتجر
async function soldCountsOf(designs){
  const out={};
  await Promise.all((designs||[]).filter(d=>Designers.isApproved(d)).map(async d=>{
    await Promise.all(Designers.designProductIds(d.id).map(async pid=>{
      try{ const p=await getDoc(doc(db,'products',pid)); if(p.exists()) out[pid]=Number(p.data().soldCount)||0; }catch(e){}
    }));
  }));
  return out;
}
function renderDesigners(){
  if(S.user&&!S.dzLoaded&&!S.dzLoading) loadDesignerSection();
  const head='<div class="section-head"><h3>قسم المصممين</h3></div>';
  const p=S.myDesigner;
  if(!p) return head+Designers.introHTML({esc,money:fmtMoney})+designerRegisterHTML();
  if(p.status!==Designers.STATUS.APPROVED) return head+Designers.statusCardHTML({esc,profile:p})+Designers.introHTML({esc,money:fmtMoney});
  const stats=Designers.summaryOf(S.myDesigns||[],S.dzSold||{});
  return head
    +Designers.profileCardHTML({esc,profile:p,share:'حصة القطعة بتتحدد من الإدارة وقت اعتماد كل تصميم، وبتتحسب على القطع اللي اتباعت.'})
    +Designers.statsHTML({esc,money:fmtMoney,stats})
    +`<div class="row-between" style="margin:6px 0 10px"><h3 style="font-size:15px;margin:0">تصميماتي</h3><button class="btn btn-primary btn-sm" style="width:auto" onclick="designerUploadOpen()">ارفع تصميم</button></div>`
    +Designers.designsListHTML({esc,money:fmtMoney,designs:S.myDesigns||[],soldById:S.dzSold||{}});
}
function designerRegisterHTML(){
  const p=S.profile||{}, d=S.myDesigner||{};
  return `<div class="card" style="margin-bottom:14px">
    <b style="font-size:15px"><i class="fa-solid fa-user-plus" style="color:var(--teal)"></i> سجّل كمصمم</b>
    <div class="field" style="margin-top:10px"><label>اسمك</label><input id="dzName" maxlength="${Designers.LIMITS.name}" value="${esc(d.name||p.firstName||'')}" oninput="designerCodeHint()"></div>
    <div class="field"><label>رقم الموبايل</label><input id="dzPhone" type="tel" inputmode="tel" dir="ltr" maxlength="${Designers.LIMITS.phone}" value="${esc(d.phone||p.phone||'')}" placeholder="01xxxxxxxxx"></div>
    <div class="field"><label>المحافظة / المدينة</label><input id="dzCity" maxlength="${Designers.LIMITS.city}" value="${esc(d.city||'')}" placeholder="مثال: الجيزة"></div>
    <div class="field"><label>نبذة قصيرة</label><textarea id="dzBio" rows="3" maxlength="${Designers.LIMITS.bio}" placeholder="بتصمم إيه؟ وإيه اللي يميز شغلك؟">${esc(d.bio||'')}</textarea></div>
    <div class="field"><label>صورتك (اختياري)</label><input id="dzPhoto" type="file" accept="image/jpeg,image/png,image/webp" onchange="designerPhotoPick(this)"><p id="dzPhotoInfo" style="font-size:11.5px;color:var(--ink-soft);margin:4px 0 0">بتظهر في صفحتك العامة.</p></div>
    <div class="field"><label>لينك صفحتك</label><div style="display:flex;align-items:center;gap:6px;direction:ltr"><span style="font-size:12.5px;color:var(--ink-soft)">3alababk.com/d/</span><input id="dzCode" maxlength="${Designers.LIMITS.code}" value="${esc(d.code||'')}" placeholder="ahmed-design" style="flex:1;min-width:0"></div><p style="font-size:11.5px;color:var(--ink-soft);margin:4px 0 0">حروف إنجليزي وأرقام وشرطة. سيبها فاضية ونعملها من اسمك.</p></div>
    <button class="btn btn-primary" onclick="designerRegister()">${d.status===Designers.STATUS.REJECTED?'ابعت الطلب تاني':'سجّل كمصمم'}</button>
  </div>`;
}
window.designerCodeHint=()=>{
  const n=document.getElementById('dzName'), c=document.getElementById('dzCode');
  if(!n||!c||String(c.value||'').trim()) return;
  c.placeholder=Designers.codeFrom(n.value,S.user&&S.user.uid)||'ahmed-design';
};
window.designerPhotoPick=async el=>{
  const f=el&&el.files&&el.files[0]; if(!f) return;
  try{ S._dzPhoto=await designFileToData(f); const i=document.getElementById('dzPhotoInfo'); if(i) i.textContent='صورتك اتقرت ✓'; }
  catch(e){ S._dzPhoto=''; UI.toast('مقدرناش نقرا الصورة، جرّب صورة تانية.'); }
};
// كود الصفحة لازم يبقى فاضي: لو مستخدم قبل كده بنزوّد رقم في الآخر
async function freeDesignerCode(code){
  let c=String(code||'').trim().toLowerCase();
  if(!Designers.validCode(c)) c=Designers.codeFrom(c,S.user&&S.user.uid);
  if(!Designers.validCode(c)) return '';
  for(let i=2;i<6;i++){
    try{
      const s=await getDoc(doc(db,'publicDesigners',c));
      if(!s.exists()) return c;
      const d=s.data()||{};
      if(d.uid===S.user.uid) return c;
    }catch(e){ return c; }
    c=c.replace(/-\d+$/,'')+'-'+i;
  }
  return '';
}
window.designerRegister=async()=>{
  if(!S.user) return;
  const nameVal=(document.getElementById('dzName')||{}).value;
  const v=Designers.validateProfile({
    name:nameVal,
    phone:(document.getElementById('dzPhone')||{}).value,
    city:(document.getElementById('dzCity')||{}).value,
    bio:(document.getElementById('dzBio')||{}).value,
    photoUrl:S._dzPhoto||'',
    code:(document.getElementById('dzCode')||{}).value||Designers.codeFrom(nameVal,S.user.uid)
  });
  if(!v.ok){ UI.toast(v.error); return; }
  const code=await freeDesignerCode(v.data.code);
  if(!code){ UI.toast('لينك صفحتك مش مناسب — جرّب اسم تاني'); return; }
  try{
    const prev=S.myDesigner||{};
    await setDoc(doc(db,'designers',S.user.uid),{
      uid:S.user.uid, name:v.data.name, phone:v.data.phone, city:v.data.city, bio:v.data.bio,
      photoUrl:v.data.photoUrl||'', code, status:Designers.STATUS.PENDING,
      createdAt:prev.createdAt||serverTimestamp()
    },{merge:true});
    S._dzPhoto=''; UI.toast('وصلنا طلبك، مستني موافقة الإدارة');
    S.dzLoaded=false; loadDesignerSection(true);
  }catch(e){ UI.toast(permMsg(e,'تعذّر إرسال الطلب','308')); }
};
window.designerPick=async el=>{
  const f=el&&el.files&&el.files[0]; if(!f) return;
  try{
    S._dzImg=await designFileToData(f);
    const prev=document.getElementById('dzPrev'), im=document.getElementById('dzPrevImg');
    if(prev&&im){ im.src=S._dzImg; prev.style.display='block'; }
    const lab=document.getElementById('dzFileInfo');
    if(lab) lab.textContent='الصورة اتقرت ✓ '+String(f.name||'')+' — '+Math.round((f.size||0)/1024)+' كيلوبايت';
  }catch(e){
    const code=String((e&&e.message)||'');
    const msg = code==='heic' ? 'الصورة بصيغة HEIC (صور الآيفون). حوّلها JPG أو PNG وجرّب تاني.'
      : code==='big' ? 'الصورة كبيرة أوي. صغّرها أو استخدم صورة أبسط.'
      : code==='decode' ? 'مش قادرين نقرا الصورة دي. جرّب JPG أو PNG.'
      : 'مقدرناش نقرا الصورة، جرّب صورة تانية.';
    UI.toast(msg);
  }
};
window.designerUploadOpen=()=>{
  if(!S.myDesigner||S.myDesigner.status!==Designers.STATUS.APPROVED){ UI.toast('حسابك كمصمم لازم يتوافق عليه الأول'); return; }
  S._dzImg=''; UI.openModal(Designers.uploadFormHTML({esc}));
};
window.designerDesignSubmit=async()=>{
  if(!S.user||!S.myDesigner) return;
  const sizes=Designers.SIZES.filter(k=>{ const el=document.getElementById('dzs_'+k); return !!(el&&el.checked); });
  const v=Designers.validateDesign({
    title:(document.getElementById('dzTitle')||{}).value,
    description:(document.getElementById('dzDesc')||{}).value,
    imageUrl:S._dzImg||'',
    sizes
  });
  if(!v.ok){ UI.toast(v.error); return; }
  try{
    await setDoc(doc(collection(db,'designs')),{
      title:v.data.title, description:v.data.description, imageUrl:v.data.imageUrl, sizesWanted:v.data.sizes,
      designerName:S.myDesigner.name, designerUid:S.user.uid, productType:'tshirt',
      status:Designs.DESIGN_STATUS.PENDING, createdAt:serverTimestamp()
    });
    S._dzImg=''; UI.closeModal(); UI.toast('وصلنا تصميمك، مستني مراجعة الإدارة');
    S.dzLoaded=false; loadDesignerSection(true);
  }catch(e){ UI.toast(permMsg(e,'تعذّر إرسال التصميم','308')); }
};
// الصفحة العامة: نسخة آمنة (اسم/صورة/نبذة/تصميمات معتمدة بس) في publicDesigners
async function syncDesignerPage(profile,designs){
  if(!profile||profile.status!==Designers.STATUS.APPROVED||!profile.code) return;
  const data=Designers.publicDoc(profile,designs||[]);
  await setDoc(doc(db,'publicDesigners',profile.code),{...data,publishedAt:serverTimestamp()});
}
window.designerSyncPage=async()=>{
  if(!S.myDesigner) return;
  try{ await syncDesignerPage(S.myDesigner,S.myDesigns||[]); UI.toast('صفحتك اتحدثت ✅'); }
  catch(e){ UI.toast(permMsg(e,'تعذّر تحديث الصفحة','308')); }
};
window.designerSharePage=async()=>{
  const code=S.myDesigner&&S.myDesigner.code; if(!code) return;
  const url=location.origin+Designers.publicPath(code);
  try{ if(navigator.share){ await navigator.share({title:'تصميماتي على على بابك',text:'شوف تصميماتي على على بابك',url}); return; } }catch(e){}
  try{ await navigator.clipboard.writeText(url); UI.toast('اللينك اتنسخ — ابعته لأي حد'); }
  catch(e){ UI.toast(url); }
};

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
// خانة العربون بتتعبّى لوحدها بنص السعر، ولو الأدمن كتب رقم بنفسه بنسيب رقمه.
window.designerDepositTyped=id=>{ const el=document.getElementById('dzDep_'+id); if(el) el.dataset.auto='0'; };

// مقاسات التصميم: لما يتعلم على مقاس بيفتح سعره وياخد سعر التصميم، والأدمن يقدر يغيّره.
window.designerSizeToggled=(id,k)=>{
  const cb=document.getElementById('dzSize_'+id+'_'+k), pi=document.getElementById('dzSize_P_'+id+'_'+k);
  if(!cb||!pi) return;
  pi.disabled=!cb.checked;
  if(cb.checked && String(pi.value||'').trim()===''){
    const pr=(document.getElementById('dzPrice_'+id)||{}).value;
    pi.value=pr?String(pr):''; pi.dataset.auto='1';
  }
};
window.designerESizeToggled=(id,k)=>{
  const cb=document.getElementById('dzESize_'+id+'_'+k), pi=document.getElementById('dzESize_P_'+id+'_'+k);
  if(!cb||!pi) return;
  pi.disabled=!cb.checked;
  if(cb.checked && String(pi.value||'').trim()===''){
    const pr=(document.getElementById('dzEPrice_'+id)||{}).value;
    pi.value=pr?String(pr):''; pi.dataset.auto='1';
  }
};
// بنقرا المقاسات من الشاشة ونحوّلها لخريطة {المقاس: السعر} — نفس الشكل اللي القواعد والمنتج بيستخدموه.
function readDesignSizes(prefix,id,price){
  const map={};
  Designs.SIZE_KEYS.forEach(k=>{
    const cb=document.getElementById(prefix+id+'_'+k);
    if(!cb || !cb.checked) return;
    const pi=document.getElementById(prefix+'P_'+id+'_'+k);
    const v=pi?String(pi.value||'').trim():'';
    map[k]=v!==''?v:price;
  });
  return Designs.normalizeSizes(map, price);
}
window.designerPriceTyped=id=>{
  const p=document.getElementById('dzPrice_'+id), d=document.getElementById('dzDep_'+id);
  if(!p||!d) return;
  Designs.SIZE_KEYS.forEach(k=>{ const pi=document.getElementById('dzSize_P_'+id+'_'+k); if(pi && pi.dataset.auto==='1') pi.value=String(p.value||''); });
  if(d.dataset.auto==='0' && String(d.value||'').trim()!=='') return;
  const sug=Designs.suggestDeposit(p.value);
  d.value=sug>0?sug:'';
  d.dataset.auto='1';
};
// التصميمات المعتمدة: الأدمن يقدر يغيّر السعر أو العربون في أي وقت، والتغيير بينزل على المنتج في فكرة.
window.adminDesignUpdate=async id=>{
  if(S.role!=='admin') return;
  const pv=Designs.validatePrice((document.getElementById('dzEPrice_'+id)||{}).value);
  if(!pv.ok){ UI.toast(pv.error); return; }
  const dv=Designs.validateDeposit((document.getElementById('dzEDep_'+id)||{}).value);
  if(!dv.ok){ UI.toast(dv.error); return; }
  const szv=readDesignSizes('dzESize_',id,pv.price);
  if(!szv.ok){ UI.toast(szv.error); return; }
  const sv=Designers.validateShare((document.getElementById('dzEShare_'+id)||{}).value);
  if(!sv.ok){ UI.toast(sv.error); return; }
  try{
    const dRef=doc(db,'designs',id);
    await setDoc(dRef,{price:pv.price, deposit:dv.deposit, sizes:szv.sizes, designerShare:sv.share},{merge:true});
    const ds=await getDoc(dRef); const d={...ds.data(),id};
    const store=await designsStoreMerchantAsync();
    if(store){
      const cats=await ensureDesignCategories();
      for(const t of Designs.GARMENT_TYPES){
        const prev=await getDoc(doc(db,'products',Designs.designProductId(d.id,t.key)));
        const keep=(prev.exists() && Array.isArray(prev.data().colors)) ? prev.data().colors : [];
        const prod=Designs.productFromDesign(d,{merchantId:store.id, garment:t.key, categoryId:cats[t.key], colors:keep});
        if(prod) await setDoc(doc(db,'products',prod.id),prod,{merge:true});
      }
    }
    await syncDesignerByUid(d.designerUid);
    UI.toast('اتحفظ ✅');
    adminDesignsOpen();
  }catch(e){ UI.toast('تعذّر الحفظ'); }
};
// ألوان التصميم: الأدمن هو اللي بيحددها (زي المقاسات) — بتتخزن على منتج التيشيرت والهودي،
// واختيار اللون عند العميل مايظهرش غير لو فيه ألوان محددة. مفيش أي لون افتراضي في الكود.
window.adminDesignSaveColors=async id=>{
  if(S.role!=='admin') return;
  const raw=(document.getElementById('dzEColors_'+id)||{}).value;
  const nv=Designs.normalizeColors(raw);
  if(!nv.ok){ UI.toast(nv.error); return; }
  try{
    let saved=0;
    for(const t of Designs.GARMENT_TYPES){
      const ref=doc(db,'products',Designs.designProductId(id,t.key));
      const cur=await getDoc(ref);
      if(!cur.exists()) continue;
      await setDoc(ref,{colors:nv.colors},{merge:true});
      saved++;
    }
    if(!saved){ UI.toast('منتج التصميم لسه ما اتعملش'); return; }
    UI.toast(nv.colors.length?'اتحفظت الألوان ✅':'اتشالت الألوان — العميل مش هيختار لون');
    adminDesignsOpen();
  }catch(e){ UI.toast(permMsg(e,'تعذّر حفظ الألوان','308')); }
};
// صفحة المصمم العامة بتتحدث من هنا كمان: أي تعديل سعر أو حصة من الأدمن بينزل عليها
async function syncDesignerByUid(uid){
  if(!uid) return;
  try{
    const ps=await getDoc(doc(db,'designers',uid));
    if(!ps.exists()) return;
    const p={...ps.data(),uid};
    const snap=await getDocs(query(collection(db,'designs'),where('designerUid','==',uid)));
    await syncDesignerPage(p,snap.docs.map(d=>({...d.data(),id:d.id})));
  }catch(e){}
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
window.adminDesignerSet=async(uid,status)=>{
  if(S.role!=='admin') return;
  try{
    await setDoc(doc(db,'designers',uid),{status,reviewedBy:S.user.uid,reviewedAt:nowMs()},{merge:true});
    if(status===Designers.STATUS.APPROVED) await syncDesignerByUid(uid);
    UI.toast(status===Designers.STATUS.APPROVED?'اتوافق على المصمم ✅':'اترفض');
    adminDesignsOpen();
  }catch(e){ UI.toast(permMsg(e,'تعذّر التحديث','308')); }
};
window.adminDesignsOpen=async()=>{
  if(S.role!=='admin') return;
  UI.openModal(`<div class="modal-head"><h3>تصميمات المصممين</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div><div id="dzAdminBox"><p class="location-note">بنحمّل…</p></div>`);
  try{
    const snap=await getDocs(query(collection(db,'designs'),where('status','==',Designs.DESIGN_STATUS.PENDING)));
    const rows=snap.docs.map(d=>({...d.data(),id:d.id}));
    let approved=[];
    try{ const ap=await getDocs(query(collection(db,'designs'),where('status','==',Designs.DESIGN_STATUS.APPROVED))); approved=ap.docs.map(d=>({...d.data(),id:d.id})); }catch(e){}
    // ألوان كل تصميم متخزنة على منتجه (تيشيرت/هودي) — بنقراها عشان الأدمن يشوفها ويعدّلها
    const colorMap={};
    await Promise.all(approved.map(async d=>{
      for(const t of Designs.GARMENT_TYPES){
        try{ const ps=await getDoc(doc(db,'products',Designs.designProductId(d.id,t.key)));
          if(ps.exists() && Array.isArray(ps.data().colors) && ps.data().colors.length){ colorMap[d.id]=ps.data().colors; break; }
        }catch(e){}
      }
    }));
    let designers=[];
    try{ const dsn=await getDocs(query(collection(db,'designers'),where('status','in',[Designers.STATUS.PENDING,Designers.STATUS.APPROVED]))); designers=dsn.docs.map(d=>({...d.data(),uid:d.id})); }catch(e){}
    const box=document.getElementById('dzAdminBox'); if(box) box.innerHTML=`<h3 style="font-size:15px;margin:2px 0 8px">المصممين — موافقة على الحسابات</h3>`+adminDesignersHTML(designers)+`<h3 style="font-size:15px;margin:18px 0 8px">تصميمات مستنية المراجعة</h3>`+adminDesignsHTML(rows)+`<h3 style="font-size:15px;margin:18px 0 8px">تصميمات معتمدة — تعديل السعر والعربون</h3>`
      +`<button class="btn btn-ghost btn-sm" style="width:auto;margin-bottom:10px" onclick="adminUpdateHoodiePrices()"><i class="fa-solid fa-tags"></i> حدّث سعر الهودي لكل التصميمات المعتمدة (${fmtMoney(Designs.HOODIE_DEFAULT_PRICE)})</button>`
      +adminScreen('adminApprovedDesignsHTML', approved, colorMap);
  }catch(e){ const box=document.getElementById('dzAdminBox'); if(box) box.innerHTML='<p class="location-note">تعذّر التحميل</p>'; }
};
// قسمين ثابتين في «فكرة»: تيشيرتات وهودي. بنتأكد إنهم موجودين وقت الاعتماد، ومعاهم id و displayOrder
// (من غير الحقلين دول القسم بيتكتب في Firestore وما بيظهرش في شاشة الأقسام).
async function ensureDesignCategories(){
  const cats=S.categories||[];
  const out={};
  for(const t of Designs.GARMENT_TYPES){
    const found=cats.find(c=>c.id===t.categoryId)||cats.find(c=>String(c.name||'').trim()===t.categoryName);
    if(found){ out[t.key]=found.id||t.categoryId; continue; }
    const data={id:t.categoryId, name:t.categoryName, iconEmoji:t.emoji, order:t.order, displayOrder:t.order, isActive:true};
    try{ await setDoc(doc(db,'categories',t.categoryId),data,{merge:true}); }catch(e){}
    out[t.key]=t.categoryId;
  }
  return out;
}
window.setDesignsType=k=>{ S._designsType=String(k||'ALL'); renderMain(); };
window.adminDesignApprove=async id=>{
  if(S.role!=='admin') return;
  const pv=Designs.validatePrice((document.getElementById('dzPrice_'+id)||{}).value);
  if(!pv.ok){ UI.toast(pv.error); return; }
  const dv=Designs.validateDeposit((document.getElementById('dzDep_'+id)||{}).value);
  if(!dv.ok){ UI.toast(dv.error); return; }
  const note=Designs.shareNote((document.getElementById('dzNote_'+id)||{}).value);
  const sv=Designers.validateShare((document.getElementById('dzShare_'+id)||{}).value);
  if(!sv.ok){ UI.toast(sv.error); return; }
  const szv=readDesignSizes('dzSize_',id,pv.price);
  if(!szv.ok){ UI.toast(szv.error); return; }
  const store=await designsStoreMerchantAsync();
  if(!store){ UI.toast('متجر فكرة مش موجود'); return; }
  try{
    const dRef=doc(db,'designs',id);
    const ds=await getDoc(dRef); if(!ds.exists()){ UI.toast('التصميم مش موجود'); return; }
    const d={...ds.data(),id};
    const upd={status:Designs.DESIGN_STATUS.APPROVED, price:pv.price, deposit:dv.deposit, sizes:szv.sizes, designerShare:sv.share, shareNote:note, approvedAt:nowMs(), reviewedBy:S.user.uid, reviewedAt:nowMs()};
    await setDoc(dRef,upd,{merge:true});
    const cats=await ensureDesignCategories();
    for(const t of Designs.GARMENT_TYPES){
      const prev=await getDoc(doc(db,'products',Designs.designProductId(d.id,t.key)));
      const keep=(prev.exists() && Array.isArray(prev.data().colors)) ? prev.data().colors : [];
      const prod=Designs.productFromDesign({...d,...upd},{merchantId:store.id, garment:t.key, categoryId:cats[t.key], colors:keep});
      if(prod) await setDoc(doc(db,'products',prod.id),prod,{merge:true});
    }
    await syncDesignerByUid(d.designerUid);
    UI.toast('اتعتمد — تيشيرت '+fmtMoney(pv.price)+' وهودي '+fmtMoney(Designs.HOODIE_DEFAULT_PRICE)+' · حصة المصمم '+fmtMoney(sv.share)+'/قطعة');
    adminDesignsOpen();
  }catch(e){ UI.toast('تعذّر الاعتماد'); }
};
// تحديث جماعي: سعر الهودي لكل التصميمات المعتمدة → السعر الافتراضي الحالي (٧٠٠)، والتيشيرت زي ما هو.
// بيعرض عدد التصميمات اللي هتتأثر الأول، ومابيلمسش أي تصميم سعره صح بالفعل.
window.adminUpdateHoodiePrices=async()=>{
  if(S.role!=='admin') return;
  const target=Designs.HOODIE_DEFAULT_PRICE;
  let rows=[];
  try{ const sn=await getDocs(query(collection(db,'designs'),where('status','==',Designs.DESIGN_STATUS.APPROVED))); rows=sn.docs.map(d=>({...d.data(),id:d.id})); }
  catch(e){ UI.toast('تعذّر قراءة التصميمات'); return; }
  const affected=rows.filter(d=>Number(d.hoodiePrice||0)!==target);
  if(!affected.length){ UI.toast('كل التصميمات المعتمدة سعر الهودي فيها '+fmtMoney(target)+' بالفعل'); return; }
  const ok=await uiConfirm(`هيتغيّر سعر الهودي لـ${fmtMoney(target)} في ${affected.length} تصميم معتمد من ${rows.length} (التيشيرت زي ما هو). تحب نكمل؟`);
  if(!ok) return;
  const store=await designsStoreMerchantAsync();
  if(!store){ UI.toast('متجر فكرة مش موجود'); return; }
  let n=0;
  for(const d of affected){
    const dep=Designs.suggestHoodieDeposit(target);
    const pid=Designs.designProductId(d.id,'hoodie');
    try{
      await setDoc(doc(db,'designs',d.id),{hoodiePrice:target,hoodieDeposit:dep},{merge:true});
      const prevP=await getDoc(doc(db,'products',pid));
      const keep=(prevP.exists() && Array.isArray(prevP.data().colors)) ? prevP.data().colors : [];
      const prod=Designs.productFromDesign({...d,hoodiePrice:target,hoodieDeposit:dep},{merchantId:store.id,garment:'hoodie',colors:keep});
      if(prod) await setDoc(doc(db,'products',pid),prod,{merge:true});
      n++;
    }catch(e){}
  }
  UI.toast(`اتحدّث سعر الهودي في ${n} تصميم ✅`);
  adminDesignsOpen();
};
window.adminDesignReject=async id=>{
  if(S.role!=='admin') return;
  try{ await setDoc(doc(db,'designs',id),{status:Designs.DESIGN_STATUS.REJECTED,reviewedBy:S.user.uid,reviewedAt:nowMs()},{merge:true}); UI.toast('اترفض'); adminDesignsOpen(); }
  catch(e){ UI.toast('تعذّر الرفض'); }
};

window.profileMoreOpen=kind=>{
  const head=t=>`<div class="modal-head"><h3>${t}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>`;
  if(kind==='staff') return UI.openModal(head('كود التعيين')+staffCodeBoxHTML(pendingStaffCode()));
  if(kind==='child') return UI.openModal(head('كود قيد لاعب')+childCodeBoxHTML());
  if(kind==='marketer') return UI.openModal(head('اشتغل مسوق مع على بابك')+`<div class="card" style="margin-bottom:16px"><h3>اشتغل مسوّق مع على بابك</h3><p style="line-height:1.9;margin:10px 0">عرّف التجار بعلى بابك وساعدهم يبدأوا، وتابع شغلك ورصيدك من حسابك.</p><ul style="line-height:2;padding-inline-start:22px;margin:0 0 10px;font-size:13px"><li>كود ورابط خاصين بيك تشاركهم مع التجار.</li><li>عمولة عن كل اشتراك مدفوع تعتمده إدارة الموقع ويتسجل بكودك.</li><li>مستويات بتزود نسبتك كل ما محلاتك النشطة تكتر.</li><li>حافز إضافي في أول مهلة بعد تعيينك لو حققت هدفها.</li></ul><p style="font-size:12px;line-height:1.8;color:var(--ink-soft);margin-bottom:12px">الشغل بالعمولة حسب المعتمد، مش مرتب ثابت ولا ضمان دخل معين. التعيين بيتم بعد مراجعة إدارة الموقع.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" style="flex:1;min-width:140px" onclick="openJoinRequest('marketer')">قدّم طلب انضمام كمسوّق</button><button class="btn btn-ghost" style="flex:1;min-width:140px" onclick="UI.closeModal();go('marketerBenefits')">التفاصيل والشروط</button></div></div>`);
  if(kind==='partner') return UI.openModal(head('انضم لشركاء على بابك')+`${S.role==='customer'?`<div class="card" style="margin-top:12px"><h3 style="font-size:16px;margin-bottom:8px">انضم لشركاء على بابك</h3>${memberRequestStatusHTML()}<p style="font-size:13px;line-height:1.8;margin-bottom:12px">قدّم طلبك للدعم عبر واتساب. حسابك يفضل عميل لحد مراجعة الإدارة.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost" style="flex:1;min-width:140px" onclick="openJoinRequest('merchant')">طلب تسجيل متجر</button>${Services.servicesEnabled(S.settings)?`<button class="btn btn-ghost" style="flex:1;min-width:140px" onclick="openJoinRequest('service')">طلب الانضمام كمقدم خدمة</button>`:''}<button class="btn btn-ghost" style="flex:1;min-width:140px" onclick="openJoinRequest('delivery')">طلب الانضمام كمندوب</button><button class="btn btn-ghost" style="flex:1;min-width:140px" onclick="openJoinRequest('marketer')">طلب الانضمام كمسوّق</button></div></div>`:''}`);
};

// صفحة الطاقم: مخفية من التاب بار، بتتفتح من «المزيد» لصاحب الأكاديمية بس.
// بتجمع أكواد الدعوة وروابطها (كابتن / إداري) ومين شغال في الطاقم.
function renderTeamPage(){
  if(!acActive()) return `<p style="font-size:13px;color:var(--ink-soft)">الصفحة دي لصاحب الأكاديمية بس.</p>`;
  acSubscribe(S.profile.merchantId); // من غيرها الصفحة بتفتح من غير أكواد ولا طاقم
  const now=Date.now();
  const invRows=S.acInvites.filter(i=>AcOwner.inviteState(i,now)!=='USED').slice(0,20).map(i=>{
    const st=AcOwner.inviteState(i,now),rl=esc(AcOwner.STAFF_ROLE_LABEL[AcOwner.normInviteRole(i.role)]);
    return `<div style="padding:8px 0;border-top:1px solid var(--line,#eee)"><div class="row-between"><span><b class="admin-code" dir="ltr" style="display:inline-block">${esc(i.id)}</b> <span style="font-size:11.5px;color:var(--ink-soft)">${rl} · ${esc(AcOwner.INVITE_LABEL[st])}${st==='ACTIVE'?' · باقي '+AcOwner.daysLeft(i,now)+' يوم':''}</span></span>${st==='ACTIVE'?`<span style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acCopyInviteLink('${esc(i.id)}')">رابط الدعوة</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acRevokeInvite('${esc(i.id)}')">إلغاء</button></span>`:''}</div></div>`;
  }).join('');
  const staffRows=S.acStaff.map(x=>{const rl=esc(AcOwner.STAFF_ROLE_LABEL[AcOwner.normInviteRole(x.role)]);const roleBtn=AcOwner.normInviteRole(x.role)==='coach'
    ? `<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acSetStaffRole('${esc(x.id)}','admin')">خليه إداري</button>`
    : `<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acSetStaffRole('${esc(x.id)}','coach')">خليه كابتن</button>`;
  return `<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line,#eee)"><span style="font-size:13px"><b>${esc(x.name||rl)}</b> <span style="font-size:11px;color:var(--ink-soft)">${rl} · ${x.active?'شغال':'موقوف'}</span></span><span style="display:flex;gap:6px">${roleBtn}<button class="btn btn-ghost btn-sm" style="width:auto" onclick="acToggleStaff('${esc(x.id)}')">${x.active?'إيقاف':'تشغيل'}</button></span></div>`;}).join('');
  return `
    <div class="section-head"><h3>الطاقم</h3></div>
    <div class="card" style="margin-bottom:14px">
      <div class="row-between"><h3 style="margin:0;font-size:16px"><i class="fa-solid fa-user-plus"></i> دعوة حد للطاقم</h3><span style="display:flex;gap:6px"><button class="btn btn-primary btn-sm" style="width:auto" onclick="acNewInvite()">كود كابتن</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="acNewAdminInvite()">كود إداري</button></span></div>
      <p style="font-size:12.5px;line-height:1.8;margin:6px 0">كل كود مرة واحدة وصالح ٧ أيام. «رابط الدعوة» بيفتح الموقع والكود جاهز في صندوق التعيين، والشخص بيدخل بحسابه ويضغط تفعيل. الكابتن بيسجّل حضور اللاعبين، والإداري بيدير الفرق والجداول ويأكد حضور الكباتن.</p>
      ${invRows||'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">مفيش أكواد شغالة دلوقتي.</p>'}
    </div>
    <div class="card">
      <h3 style="margin:0 0 6px;font-size:16px"><i class="fa-solid fa-user-tie"></i> الطاقم الحالي</h3>
      ${staffRows||'<p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">لسه محدش في الطاقم.</p>'}
    </div>`;
}
function renderProfile(){
  const points = myCredit();
  const redeemValue = S.settings.loyaltyRedeemValue || 0;
  // «أدوارك» بتظهر بس لو الحساب فعلاً عنده دور تاني. المستخدم العادي مش بيشوف غير طلباته وبياناته.
  const roleBits=[roleSwitchCard(),academyCaptainCard(),academyParentCard(),Program.candidate()].filter(Boolean).join('');
  const staffJoinCard=`<div class="card" style="margin-bottom:14px"><h3 style="margin:0 0 4px"><i class="fa-solid fa-bell-concierge"></i> موظف طلبات؟</h3><p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:6px 0">لو صاحب محل بعتلك كود موظف الطلبات، اكتبه هنا وهتفتح لك شاشة الطلبات بس.</p><button class="btn btn-ghost btn-sm" style="width:auto" onclick="osJoinFromProfile()">عندي كود</button></div>`;
  return `
    ${roleBits?`<div class="section-head"><h3>أدوارك</h3></div>${roleBits}`:''}
    ${staffJoinCard}
    <div class="section-head"><h3>بياناتي</h3></div>
    ${PhoneGate.needsPhone(S.profile)?PhoneGate.phoneNoticeHTML({esc}):''}
    ${Program.joinButton()}
    <div class="card" style="text-align:center;padding:24px">
      <div style="width:64px;height:64px;border-radius:50%;background:var(--teal-tint);color:var(--teal);display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 10px"><i class="fa-solid fa-user"></i></div>
      <h3 style="margin:0">${esc((S.profile.firstName||'')+' '+(S.profile.lastName||''))}</h3>
      <p style="color:var(--ink-soft);font-size:13px;margin:4px 0 0">${esc(S.profile.email||'')}</p>
      ${S.settings.loyaltyEnabled!==false&&!FeatureFlags.isOn(S.settings,'storePointsEnabled')?`<div class="badge-chip" style="margin-top:10px;display:inline-flex;gap:6px"><i class="fa-solid fa-gift" style="color:var(--gold)"></i> ${points} نقطة ولاء${redeemValue?' (تساوي '+fmtMoney(roundMoney(points*redeemValue))+')':''}</div>`:''}
    </div>
    ${doormanCard()}
    ${S.settings.deliverySubOn&&S.role==='customer'?(()=>{const st=DeliverySub.subState(S.profile,S.settings,nowMs()),c=st.cfg;
      const href=MerchantPlans.supportHref(S.settings.supportWhatsapp,'مرحبًا، عايز أشترك في اشتراك التوصيل');
      return `<div class="card" style="margin-top:12px"><p style="margin:0 0 6px;font-weight:700"><i class="fa-solid fa-crown" style="color:var(--gold)"></i> اشتراك التوصيل</p>`+
      (st.active?`<p style="margin:0;font-size:13px;line-height:1.8">شغال حتى ${new Date(S.profile.deliverySubUntil).toLocaleDateString('ar-EG')}. ${st.usedThis?'خصم الأسبوع ده اتستخدم، الجاي '+new Date(st.nextAt).toLocaleDateString('ar-EG')+'.':'توصيلة الأسبوع ده متاحة دلوقتي.'}</p>`
      :`<p style="margin:0 0 10px;font-size:13px;line-height:1.8">${fmtMoney(c.price)} في ${c.days} يوم: توصيل مجاني مرة كل 7 أيام للطلب من متجر واحد (أو خصم ${fmtMoney(c.discount)} لو من أكتر من متجر)، للطلبات من ${fmtMoney(c.minOrder)}. الدفع كاش.</p>${href?`<a class="btn btn-primary btn-sm" style="width:auto" href="${href}" target="_blank" rel="noopener">اشترك عن طريق الدعم</a>`:''}`)+`</div>`;})():''}
    ${storePointsCard()}
    ${S.profile.referralCode?`<div class="card" style="margin-top:12px;text-align:center">
      <p style="font-size:13px;color:var(--ink-soft);margin:0 0 8px"><i class="fa-solid fa-user-group" style="color:var(--teal)"></i> ادعُ صديقك وخدوا نقاط مع بعض</p>
      <div class="profile-referral-code" dir="ltr" style="font-size:19px;font-weight:800;letter-spacing:2px;color:var(--teal);margin-bottom:10px;max-width:100%;min-width:0;overflow-wrap:anywhere;word-break:break-all;white-space:normal;line-height:1.6;unicode-bidi:isolate">${esc(myCode())}</div>
      ${inviteOn()&&S.inviteCode?`<p style="font-size:12.5px;margin:0 0 10px;color:var(--ink-soft)">استخدمت ${S.inviteUsed||0} من ${inviteLimit()} دعوة</p>`:''}
      ${S.profile.invitedByName?`<p style="font-size:12.5px;margin:0 0 10px;color:var(--teal)">اتدعيت بواسطة ${esc(S.profile.invitedByName)}</p>`:''}
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn-primary btn-sm" style="width:auto" onclick="shareReferral()"><i class="fa-brands fa-whatsapp"></i> شارك كودك</button>
        <button class="btn btn-ghost btn-sm" style="width:auto" onclick="copyText('${esc(myCode())}')"><i class="fa-regular fa-copy"></i> نسخ الكود</button>
      </div>
    </div>`:''}
    ${S.role==='customer'&&S.profile.referralCode&&MarketerOffer.offer2Config(S.settings).on?(()=>{const o=MarketerOffer.offer2Config(S.settings);return `<div class="card" style="margin-top:12px"><h3 style="font-size:16px;margin-bottom:8px"><i class="fa-solid fa-shop" style="color:var(--teal)"></i> ادعُ تاجر أو مقدم خدمة واكسب</h3><p style="font-size:13px;line-height:1.8;margin:0 0 10px">لما التاجر أو مقدم الخدمة ينضم بكودك ويدفع ${fmtMoney(o.fee)}، بتاخد ${fmtMoney(o.flat)} عنه. بتتضاف في رصيدك بعد ما الإدارة تأكد تسجيله. ولما توصل ${o.target} متاجر بتاخد مكافأة ${fmtMoney(o.bonus)} مرة واحدة (غير مفعّلة لحد ما توصل الهدف).</p><button class="btn btn-primary btn-sm" style="width:auto" onclick="shareMerchantInvite()"><i class="fa-brands fa-whatsapp"></i> ابعت دعوة لتاجر</button></div>`;})():''}
    <div class="section-head"><h3>المزيد</h3></div>
    <div class="list-gap">${profileMoreHTML()}</div>
    <div class="section-head"><h3>الحساب</h3></div>
    <div class="list-gap">
      <div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="go('addresses')"><span><i class="fa-solid fa-location-dot" style="color:var(--teal);margin-left:8px"></i> عناويني</span><i class="fa-solid fa-chevron-left"></i></div>
      <div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="go('wishlist')"><span><i class="fa-solid fa-heart" style="color:var(--danger);margin-left:8px"></i> المفضلة${(S.wishlist||[]).length?' ('+S.wishlist.length+')':''}</span><i class="fa-solid fa-chevron-left"></i></div>
      <div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="go('recurringOrders')"><span><i class="fa-solid fa-repeat" style="color:var(--teal);margin-left:8px"></i> طلباتي الثابتة${(S.myRecurringOrders||[]).filter(r=>r.status==='ACTIVE').length?' ('+S.myRecurringOrders.filter(r=>r.status==='ACTIVE').length+')':''}</span><i class="fa-solid fa-chevron-left"></i></div>
      <div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="go('groupBuys')"><span><i class="fa-solid fa-people-group" style="color:var(--teal);margin-left:8px"></i> تجميعات الجيران</span><i class="fa-solid fa-chevron-left"></i></div>
      <div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="go('orders')"><span><i class="fa-solid fa-receipt" style="color:var(--teal);margin-left:8px"></i> طلباتي</span><i class="fa-solid fa-chevron-left"></i></div>
      <div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="openTelegramLink('customer')"><span><i class="fa-brands fa-telegram" style="color:var(--teal);margin-left:8px"></i> إشعارات الطلبات على تليجرام</span><i class="fa-solid fa-chevron-left"></i></div>
      ${MerchantPlans.supportHref(S.settings.supportWhatsapp,'مرحبًا، أحتاج مساعدة بخصوص طلب')?`<div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="openSupport('مرحبًا، أحتاج مساعدة بخصوص طلب')"><span><i class="fa-brands fa-whatsapp" style="color:var(--teal);margin-left:8px"></i> الدعم الفني</span><i class="fa-solid fa-chevron-left"></i></div>`:''}
      <a class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;text-decoration:none;color:inherit" href="/terms.html" target="_blank" rel="noopener"><span><i class="fa-solid fa-file-lines" style="color:var(--teal);margin-left:8px"></i> شروط الاستخدام</span><i class="fa-solid fa-chevron-left"></i></a>
      <button class="btn btn-danger" onclick="Auth.logout()"><i class="fa-solid fa-arrow-right-from-bracket"></i> تسجيل الخروج</button>
    </div>
  `;
}
function renderAddresses(){
  return `
    <button class="btn-ghost btn btn-sm" style="width:auto;padding:8px 14px;margin-bottom:14px" onclick="goBack()"><i class="fa-solid fa-arrow-right"></i> رجوع</button>
    <div class="section-head" style="margin-top:0"><h3>عناويني</h3><span class="more" onclick="openAddressForm()">+ إضافة عنوان</span></div>
    ${S.myAddresses.length? `<div class="list-gap">${S.myAddresses.map(a=>`
      <div class="card">
        <div class="row-between"><b style="font-size:13.5px">${esc(a.label)}</b>${a.isDefault?`<span class="badge-chip">افتراضي</span>`:''}</div>
        <p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0">${esc(a.fullAddressText||'')}</p>
        <button class="btn btn-danger btn-sm" style="width:auto" onclick="deleteAddress('${a._id}')"><i class="fa-solid fa-trash"></i> حذف</button>
      </div>`).join('')}</div>` : emptyState('fa-location-dot','لا توجد عناوين محفوظة','')}
  `;
}
function renderWishlist(){
  const prods = (S.wishlist||[]).map(pid=>getProduct(pid)).filter(p=>p && MerchantPlans.canOrder(getMerchant(p.merchantId),S.settings.subsEnforced));
  if(!prods.length) return emptyState('fa-heart','قائمة المفضلة فاضية','اضغط على أيقونة القلب في أي منتج عشان تضيفه هنا');
  return `
    <button class="btn-ghost btn btn-sm" style="width:auto;padding:8px 14px;margin-bottom:14px" onclick="goBack()"><i class="fa-solid fa-arrow-right"></i> رجوع</button>
    <div class="product-grid pl-list">${prods.map(productCard).join('')}</div>
  `;
}
function renderNotifications(){
  if(!S.notifications.length) return emptyState('fa-bell','لا توجد إشعارات بعد','');
  return `<div class="list-gap">${S.notifications.map(n=>`
    <div class="card" style="${n.isRead?'':'border-color:var(--teal)'}" onclick="markNotifRead('${n._id}')">
      <div class="row-between"><b style="font-size:13.5px">${esc(n.title)}</b><span style="font-size:11px;color:var(--ink-soft)">${fmtDate(n.createdAt)}</span></div>
      <p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 0">${esc(n.message)}</p>
    </div>`).join('')}</div>`;
}
function emptyState(icon,title,sub){
  return `<div class="empty-state"><i class="fa-solid ${icon}"></i><h4>${esc(title)}</h4><p>${esc(sub)}</p></div>`;
}

/* ================= MERCHANT VIEWS ================= */
/* ===== تقييمات العملاء للتاجر (مفتوحة بمفتاح من الإدارة) ===== */
function ensureRatingsSub(){
  if(S._ratSub||!S.myMerchant?.id) return;
  S._ratSub=true; S.myRatings=null;
  S.unsubs.push(onSnapshot(query(collection(db,'ratings'), where('merchantId','==',S.myMerchant.id), limit(200)), snap=>{ S.myRatings = snap.docs.map(d=>({...d.data(),id:d.id})); render(); }, ()=>{ S.myRatings=[]; render(); }));
}
const starsRow = n => [1,2,3,4,5].map(v=>`<i class="fa-${v<=Math.round(n)?'solid':'regular'} fa-star" style="color:var(--gold);font-size:13px"></i>`).join('');
function renderMerchantRatings(){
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
window.replyToRating = async (id)=>{
  const el=document.getElementById('rr_'+id); const txt=MerchantRatings.cleanReply(el&&el.value);
  if(!txt){ UI.toast('اكتب رد من سطر لحد '+MerchantRatings.MAX_REPLY+' حرف'); return; }
  const r=(S.myRatings||[]).find(x=>x.id===id); if(!r||r.merchantId!==S.myMerchant?.id) return;
  try{ await updateDoc(doc(db,'ratings',id),{merchantReply:txt,merchantReplyAt:nowMs()}); UI.toast('تم إرسال ردك'); }
  catch(e){ UI.toast('تعذر إرسال الرد'); }
};
function renderMerchantDashboard(){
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
function placedWhileClosedFlag(s){
  try{
    const m = getMerchant(s.merchantId) || (S.role==='merchant' ? S.myMerchant : null);
    return StoreHours.placedWhileClosed(m, StoreHours.toMillis(s.createdAt));
  }catch(e){ return false; }
}
function subOrderCard(s, forAdminOrMerchant=true){
  const st = ORDER_STATUS[s.status]||{};
  const pillCls = st.color==='success'?'status-active':st.color==='danger'?'status-suspended':'status-pending';
  const nextActions = {
    SENT_TO_MERCHANT: [['ACCEPTED','قبول الطلب','btn-primary'],['REJECTED','رفض الطلب','btn-danger']],
    ACCEPTED: [['PREPARING','بدء التجهيز','btn-primary']],
    PREPARING: [['OUT_FOR_DELIVERY','إسناد لمندوب توصيل','btn-primary']]
    // ملاحظة: انتقال "جاري التوصيل" → "تم التسليم" بقى مسؤولية مندوب التوصيل نفسه بعد التسليم الفعلي، مش التاجر
  }[s.status] || [];
  return `<div class="order-card">
    <div class="top-row"><span class="oid">#${s.id}</span><span class="status-pill ${pillCls}"><i class="fa-solid ${s.status==='DELIVERED'?'fa-circle-check':(st.color==='danger')?'fa-circle-xmark':s.status==='OUT_FOR_DELIVERY'?'fa-motorcycle':s.status==='PREPARING'?'fa-box-open':s.status==='ACCEPTED'?'fa-check':'fa-clock'}"></i> ${st.label}</span></div>
    <div class="date">${fmtDate(s.createdAt)}</div>
    ${placedWhileClosedFlag(s)?`<p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0"><i class="fa-solid fa-clock"></i> اتعمل والمتجر كان مقفول — هيتحضر أول ما يفتح</p>`:''}
    <div class="divider" style="margin:10px 0"></div>
    <p style="font-size:12.5px;margin:0 0 4px"><i class="fa-solid fa-user"></i> ${esc(s.customerName)} · ${esc(s.customerPhone)}</p>
    ${(s.fulfillment&&s.fulfillment!=='DELIVERY')?`<p style="font-size:12px;margin:0 0 8px"><b style="color:var(--teal)">${s.fulfillment==='PICKUP'?'استلام من المتجر':'في المكان'}${s.tableNo?' · ترابيزة '+esc(s.tableNo):''}</b></p>`:''}
    <p style="font-size:12px;color:var(--ink-soft);margin:0 0 8px"><i class="fa-solid fa-location-dot"></i> ${esc(s.deliveryAddress)}</p>
    ${s.deliveryAgentName?`<p style="font-size:12px;color:var(--ink-soft);margin:0 0 8px"><i class="fa-solid fa-motorcycle"></i> مسند لمندوب: ${esc(s.deliveryAgentName)}</p>`:''}
    ${s.cancelReason?`<p style="font-size:12px;color:var(--danger);margin:0 0 8px"><i class="fa-solid fa-circle-info"></i> سبب الإلغاء: ${esc(s.cancelReason)}</p>`:''}
    ${(s.items||[]).map(it=>`<div class="row-between order-item"><span><span class="qty-badge">${it.quantity}×</span> ${esc(it.productTitle)}${esc(sizeTag(it))}</span><span>${fmtMoney(it.price*it.quantity)}</span></div>`).join('')}
    ${s.storePointsDiscount>0?`<div class="summary-row" style="color:var(--danger)"><span>خصم نقاط العميل (على حسابك) ${s.storePointsRedeemed} نقطة</span><span>-${fmtMoney(s.storePointsDiscount)}</span></div>`:''}
    <div class="summary-row total"><span>الإجمالي</span><span>${fmtMoney(s.subtotal)}</span></div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      ${nextActions.map(([st2,label,cls])=>{
        let onclick;
        if(st2==='REJECTED'||st2==='CANCELLED') onclick = `openCancelSubOrder('${s._id||s.id}','MERCHANT')`;
        else if(st2==='OUT_FOR_DELIVERY') onclick = `openAssignAgent('${s._id||s.id}')`;
        else onclick = `updateSubOrderStatus('${s._id||s.id}','${st2}')`;
        return `<button class="btn ${cls} btn-sm" style="width:auto;flex:1" onclick="${onclick}">${label}</button>`;
      }).join('')}
      <a class="btn btn-ghost btn-sm" style="width:auto" href="${waLink(s.customerPhone, 'مرحبًا '+s.customerName+'، بخصوص طلبك رقم #'+s.parentOrderId)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i></a>
    </div>
  </div>`;
}
const OT_API = {doc, runTransaction, increment, collection, query, where, limit};
window.updateSubOrderStatus = async (subId, status, reason=null)=>{
  const s = [...(S.mySubOrders||[]), ...(S.allSubOrders||[]), ...(S.myAgentSubOrders||[])].find(x=>(x._id||x.id)===subId);
  if(!s) return;
  const extra = {status};
  if(status==='DELIVERED' && !s.deliveredAt) extra.deliveredAt=serverTimestamp();
  if(FeatureFlags.isOn(S.settings,'trackingTimelineEnabled') && status!=='REJECTED' && status!=='CANCELLED') extra['statusTimes.'+status]=nowMs();
  if(reason){ extra.cancelReason = reason; extra.cancelledAt = nowMs(); }
  let award = null;
  if(status==='REJECTED'||status==='CANCELLED'){
    // رفض/إلغاء: الحالة + رجوع المخزون (وبعد آخر طلب فرعي: الكوبون والنقاط) في Transaction واحدة، مرة واحدة فقط
    try{ await OrderTx.cancelSubOrderWithRestore(OT_API, db, s, extra); }
    catch(err){ console.error('cancel+restore failed', err); UI.toast('تعذّر الإلغاء وإرجاع المخزون: '+(err&&err.message?err.message:err)); return; }
  } else if(status==='DELIVERED'){
    // تسليم: الحالة + نقاط الولاء + مكافأة دعوة الصديق في Transaction واحدة، فمستحيل تتدفع مرتين لو ضغطتين مع بعض
    try{ award = await PointsTx.deliverSubOrder(OT_API, db, s, extra, {earnRate:S.settings.loyaltyEarnRate||0, loyaltyEnabled:S.settings.loyaltyEnabled!==false, bonusPoints:S.settings.referralBonusPoints||0, storePointsOn:FeatureFlags.isOn(S.settings,'storePointsEnabled')}); }
    catch(err){ console.error('deliver+points failed', err); UI.toast('تعذّر تحديث الحالة: '+(err&&err.message?err.message:err)); return; }
  } else {
    await updateDoc(doc(db,'subOrders', s.id), extra);
  }
  const ful=s.fulfillment||'DELIVERY';
  const readyTitle = ful==='DELIVERY' ? 'طلبك في الطريق 🛵' : 'طلبك جاهز ✅';
  const readyMsg = ful==='DELIVERY'
    ? `طلبك رقم #${s.parentOrderId} اتحرك مع المندوب وهيوصلك.`
    : `طلبك رقم #${s.parentOrderId} جاهز للاستلام${s.tableNo?' · ترابيزة '+s.tableNo:''}.`;
  const msg = reason ? `للأسف تم إلغاء طلبك رقم #${s.parentOrderId}. السبب: ${reason}`
    : status==='OUT_FOR_DELIVERY' ? readyMsg
    : `طلبك رقم #${s.parentOrderId} الآن: ${ORDER_STATUS[status].label}`;
  await pushNotification('CUSTOMER', s.customerId, status==='OUT_FOR_DELIVERY'?readyTitle:'تحديث حالة طلبك', msg, s.parentOrderId);
  await recomputeOrderStatus(s.parentOrderId);
  if(award && award.pointsEarned>0) await pushNotification('CUSTOMER', s.customerId, 'حصلت على نقاط ولاء 🎁', `أضفنا لك ${award.pointsEarned} نقطة بعد استلام طلبك رقم #${s.parentOrderId}.`, s.parentOrderId);
  if(award && award.bonus>0){
    await pushNotification('CUSTOMER', s.customerId, 'مكافأة دعوة صديق 🎉', `حصلت على ${award.bonus} نقطة إضافية بعد أول طلب ليك!`, s.parentOrderId);
    await pushNotification('CUSTOMER', award.referrerId, 'مكافأة دعوة صديق 🎉', `صديقك اللي دعيته أكمل أول طلب، خدت ${award.bonus} نقطة! 🎁`, s.parentOrderId);
  }
  UI.toast('تم تحديث حالة الطلب');
};
window.markDelivered = async (subId)=>{ await updateSubOrderStatus(subId,'DELIVERED'); };

/* ---- إلغاء/رفض طلب مع تسجيل السبب (من التاجر أو الأدمن) ---- */
window.openCancelSubOrder = (subId, who)=>{
  UI.openModal(`
    <div class="modal-head"><h3>سبب الإلغاء</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin-bottom:10px;line-height:1.7">اكتب سبب واضح لإلغاء الطلب، هيتسجل مع الطلب ويوصل إشعار به للعميل.</p>
    <div class="field"><label>سبب الإلغاء</label><textarea id="cancelReasonInput" placeholder="مثال: المنتج غير متوفر حاليًا"></textarea></div>
    <button class="btn btn-danger" onclick="confirmCancelSubOrder('${subId}','${who}')">تأكيد الإلغاء</button>
  `);
};
/* ---- العميل يلغي طلبه قبل قبول التاجر ---- */
window.openCustomerCancel = (subId)=>{
  UI.openModal(`
    <div class="modal-head"><h3>إلغاء الطلب</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:13.5px;margin-bottom:10px">هتلغي الطلب ده. المنتجات هترجع للمخزون، ولو استخدمت كوبون أو نقاط هيرجعوا لك بعد إلغاء آخر جزء في الطلب.</p>
    <div class="field"><label>سبب الإلغاء (اختياري)</label><textarea id="custCancelReason" placeholder="مثال: غيرت رأيي"></textarea></div>
    <button class="btn btn-danger" onclick="confirmCustomerCancel('${subId}')">تأكيد الإلغاء</button>
    <button class="btn btn-ghost" style="margin-top:8px" onclick="UI.closeModal()">رجوع</button>`);
};
window.confirmCustomerCancel = async (subId)=>{
  const s = (S.mySubOrders||[]).find(x=>(x._id||x.id)===subId);
  if(!s) return;
  const why = (document.getElementById('custCancelReason').value||'').trim();
  const reason = 'ألغاه العميل'+(why?': '+why:'');
  try{
    await OrderTx.cancelSubOrderWithRestore(OT_API, db, s, {status:'CANCELLED', cancelReason:reason, cancelledAt:nowMs()}, {onlyFrom:['PENDING_ADMIN','SENT_TO_MERCHANT']});
  }catch(err){ console.error('customer cancel failed', err); UI.toast('تعذّر إلغاء الطلب: '+(err&&err.message?err.message:err)); return; }
  try{ await pushNotification('MERCHANT', s.merchantId, 'العميل ألغى الطلب', `تم إلغاء الطلب رقم #${s.parentOrderId} من العميل قبل القبول.`, s.parentOrderId); }catch(e){}
  await recomputeOrderStatus(s.parentOrderId);
  UI.closeModal(); UI.toast('تم إلغاء الطلب');
};
window.confirmCancelSubOrder = async (subId, who)=>{
  const reason = document.getElementById('cancelReasonInput').value.trim();
  if(!reason){ UI.toast('اكتب سبب الإلغاء أولاً'); return; }
  const status = who==='MERCHANT' ? 'REJECTED' : 'CANCELLED';
  await updateSubOrderStatus(subId, status, reason);
  UI.closeModal();
};

/* ---- إسناد الطلب لمندوب توصيل عند خروجه من المتجر ---- */
window.openAssignAgent = async (subId)=>{
  let agents = S.activeAgents||[];
  // طلب من أكتر من متجر: كل الأجزاء لازم يوصّلها نفس المندوب في توصيلة واحدة
  let lockedNote='';
  try{
    const cur=[...(S.mySubOrders||[]), ...(S.allSubOrders||[])].find(x=>(x._id||x.id)===subId);
    if(cur&&cur.batchFlow&&cur.orderStoreCount>1){
      const sib=await getDocs(query(collection(db,'subOrders'), where('parentOrderId','==',cur.parentOrderId)));
      const lock=sib.docs.map(d=>d.data()).find(x=>x.id!==cur.id&&x.deliveryAgentId&&x.status!=='REJECTED'&&x.status!=='CANCELLED');
      if(lock){ agents=agents.filter(a=>a.id===lock.deliveryAgentId); lockedNote=`<p class="hint-box" style="font-size:12px;margin-bottom:10px">الطلب من أكتر من متجر، وباقي أجزائه مسندة بالفعل للمندوب ${esc(lock.deliveryAgentName||'')}. لازم نفس المندوب يوصّله في توصيلة واحدة.</p>`; }
    }
  }catch(e){ console.error('sibling check failed',e); }
  if(!agents.length){
    UI.openModal(`
      <div class="modal-head"><h3>لا يوجد مناديب متاحين</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
      <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.7">لازم يكون فيه مندوب توصيل نشط واحد على الأقل مسجّل بالنظام. تواصل مع الإدارة لإضافة مندوب.</p>
    `);
    return;
  }
  UI.openModal(`
    <div class="modal-head"><h3>اختيار مندوب التوصيل</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    ${lockedNote}<div class="field"><label>المندوب</label><select id="assignAgentSelect">${agents.map(a=>`<option value="${a.id}">${esc(a.name)} — ${esc(a.phone)}</option>`).join('')}</select></div>
    <button class="btn btn-primary" onclick="confirmAssignAgent('${subId}')">تأكيد وإرسال الطلب للتوصيل</button>
  `);
};
window.confirmAssignAgent = async (subId)=>{
  const agentId = document.getElementById('assignAgentSelect').value;
  const agent = (S.activeAgents||[]).find(a=>a.id===agentId);
  const s = [...(S.mySubOrders||[]), ...(S.allSubOrders||[])].find(x=>(x._id||x.id)===subId);
  if(!s) return;
  await updateDoc(doc(db,'subOrders', s.id), {
    status:'OUT_FOR_DELIVERY', deliveryAgentId:agentId, deliveryAgentName:agent?agent.name:'', deliveryAgentPhone:agent?agent.phone:'',
    ...(FeatureFlags.isOn(S.settings,'trackingTimelineEnabled')?{'statusTimes.OUT_FOR_DELIVERY':nowMs()}:{})
  });
  await pushNotification('DELIVERY', agentId, 'طلب توصيل جديد 🛵', `لديك طلب جديد رقم #${s.parentOrderId} لتوصيله`, s.parentOrderId);
  TelegramNotify.send([TelegramNotify.agentKey(agentId)], 'طلب توصيل جديد 🛵', `لديك طلب جديد رقم #${s.parentOrderId} لتوصيله\nالتاجر: ${s.merchantName||''}\nالعميل: ${s.customerName||''} — ${s.customerPhone||''}\nالعنوان: ${s.deliveryAddress||''}`);
  await pushNotification('CUSTOMER', s.customerId, 'تحديث حالة طلبك', `طلبك رقم #${s.parentOrderId} الآن: جاري التوصيل`, s.parentOrderId);
  await recomputeOrderStatus(s.parentOrderId);
  UI.closeModal();
  UI.toast('تم إسناد الطلب لمندوب التوصيل');
};

function renderMerchantProducts(){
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
window.openProductForm = (pid)=>{
  if(!merchantCanEditProducts()) return;
  const p = pid ? S.myProducts.find(x=>x.id===pid) : null;
  // v294: القسم إجباري وبخيار فاضي، والأقسام النشطة بس. لو قسم المنتج اتشال، التاجر يشوف ده قبل الحفظ.
  const catList = (S.categories||[]).filter(c=>c.isActive!==false);
  const curCat = p ? p.categoryId : '';
  const curCatOk = catList.some(c=>(c.id||c._id)===curCat);
  const catOptions = `<option value=""${curCatOk?'':' selected'}>اختار القسم</option>`
    + catList.map(c=>`<option value="${c.id||c._id}"${curCat===(c.id||c._id)?' selected':''}>${esc(c.name)}</option>`).join('');
  UI.openModal(`
    <div class="modal-head"><h3>${p?'تعديل المنتج':'منتج جديد'}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>اسم المنتج</label><input id="pfTitle" value="${p?esc(p.title):''}"></div>
    <div class="field"><label>الوصف</label><textarea id="pfDesc">${p?esc(p.description):''}</textarea></div>
    <div class="field"><label>القسم</label><select id="pfCat" required>${catOptions}</select>${!catList.length?`<div style="font-size:12px;color:var(--danger);margin-top:6px">مش قادرين نحمّل الأقسام دلوقتي — حدّث الصفحة وجرّب تاني.</div>`:(p&&!curCatOk?`<div style="font-size:12px;color:var(--danger);margin-top:6px">قسم المنتج القديم اتشال — اختار قسم جديد قبل الحفظ.</div>`:'')}</div>
    <div style="display:flex;gap:10px">
      <div class="field" style="flex:1"><label>السعر</label><input id="pfPrice" type="number" min="0.01" step="0.01" value="${p?p.price:''}"></div>
      <div class="field" style="flex:1"><label>السعر قبل الخصم</label><input id="pfOldPrice" type="number" min="0" step="0.01" value="${p&&p.oldPrice?p.oldPrice:''}"></div>
    </div>
    <div class="field"><label>الكمية بالمخزون</label><input id="pfStock" type="number" min="0" value="${p?p.stock:50}"></div>
    ${optionsEditorHTML('pfOptions', Options.optionsOf(p))}
    <div class="divider"></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 10px">⏰ عرض لفترة محدودة (اختياري): سعر أقل لعدة ساعات وبينتهي لوحده، ويظهر للعملاء في الرئيسية.${p&&flashActive(p)?` <b style="color:var(--danger)">العرض شغّال الآن وينتهي خلال ${flashLeft(p)}</b> — سيب المدة فاضية لإبقائه، أو اكتب 0 لإلغائه.`:''}</p>
    <div style="display:flex;gap:10px">
      <div class="field" style="flex:1"><label>سعر العرض</label><input id="pfFlashPrice" type="number" step="0.01" min="0" value="${p&&flashActive(p)?p.flashPrice:''}" placeholder="أقل من السعر"></div>
      <div class="field" style="flex:1"><label>مدة العرض (ساعات)</label><input id="pfFlashHours" type="number" min="0" max="168" placeholder="مثلًا 6"></div>
    </div>
    ${StorePhoto.productFieldHTML('pfImg',p?p.imageUrl:'',esc)}
    <div class="field"><label>حجم الصورة للعميل</label><select id="pfImgSize"><option value="small"${p&&p.imageSize!=='large'||!p?' selected':''}>صغيرة (جنب الاسم)</option><option value="large"${p&&p.imageSize==='large'?' selected':''}>كبيرة (فوق الاسم)</option></select></div>
    <div class="divider"></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 10px"><i class="fa-solid fa-people-group"></i> تجميعة الجيران (اختياري): خلّي العملاء يجمعوا طلبات مع جيرانهم ويكسبوا خصم أكبر</p>
    <div style="display:flex;gap:10px">
      <div class="field" style="flex:1"><label>نسبة خصم التجميعة %</label><input id="pfGroupDiscount" type="number" min="0" max="90" value="${p&&p.groupDiscountPercent?p.groupDiscountPercent:0}" placeholder="0 = معطّل"></div>
      <div class="field" style="flex:1"><label>الحد الأدنى للمشاركين</label><input id="pfGroupMin" type="number" min="2" value="${p&&p.groupMinParticipants?p.groupMinParticipants:3}"></div>
    </div>
    <button class="btn btn-primary" onclick="saveProduct(${p?`'${p.id}'`:'null'})">${p?'حفظ التعديلات':'إضافة المنتج'}</button>
  `);
};
// ===== محرر خيارات المنتج (أحجام/أوزان) — كل خيار بسعره ومخزونه =====
function optionRowHTML(o){
  const r = o || {};
  return `<div class="opt-row" data-opt-row style="display:flex;gap:6px;align-items:center;margin-bottom:6px">
    <input class="opt-label" maxlength="${Options.OPTION_LIMITS.label}" placeholder="اسم الخيار (مثال: ٥٠ مل)" value="${esc(r.label||'')}" style="flex:1.5;min-width:0;border:1px solid var(--line);border-radius:10px;padding:7px 9px;font-family:inherit">
    <input class="opt-price" type="number" min="1" step="1" placeholder="السعر" value="${r.price!=null?esc(r.price):''}" style="flex:1;min-width:0;border:1px solid var(--line);border-radius:10px;padding:7px 9px;font-family:inherit">
    <input class="opt-stock" type="number" min="0" step="1" placeholder="المخزون" value="${r.stock!=null?esc(r.stock):''}" style="flex:1;min-width:0;border:1px solid var(--line);border-radius:10px;padding:7px 9px;font-family:inherit">
    <button type="button" class="icon-btn" style="background:var(--danger-tint);color:var(--danger);flex:0 0 auto" onclick="this.closest('[data-opt-row]').remove()" aria-label="شيل الخيار"><i class="fa-solid fa-xmark"></i></button>
  </div>`;
}
function optionsEditorHTML(id, list){
  const rows = (Array.isArray(list) ? list : []).map(optionRowHTML).join('');
  return `<div class="field"><label>الخيارات (أحجام/أوزان) — كل خيار بسعره ومخزونه</label>
    <div id="${id}">${rows}</div>
    <button type="button" class="btn btn-ghost btn-sm" style="width:auto;margin-top:6px" onclick="addOptionRow('${id}')">+ ضيف خيار</button>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">لو ضفت خيارات، سعر المنتج والمخزون بيتحسبوا منها أوتوماتيك (أرخص خيار + مجموع المخزون). سيبها فاضية لو المنتج مالوش خيارات.</p>
  </div>`;
}
window.addOptionRow = id => { const box=document.getElementById(id); if(!box) return; box.insertAdjacentHTML('beforeend', optionRowHTML({})); };
function readOptionRows(id){
  const box=document.getElementById(id); if(!box) return [];
  return [...box.querySelectorAll('[data-opt-row]')].map(r=>({
    label:(r.querySelector('.opt-label')||{}).value||'',
    price:(r.querySelector('.opt-price')||{}).value||'',
    stock:(r.querySelector('.opt-stock')||{}).value||''
  })).filter(r=>String(r.label).trim()!=='');
}
// بيرجع {ok, options} — الخيارات الفاضية تمامًا معناها المنتج مالوش خيارات.
function optionsFromEditor(id){
  const rows = readOptionRows(id);
  if(!rows.length) return {ok:true, options:[]};
  return Options.normalizeOptions(rows);
}

window.saveProduct = async (pid)=>{
  if(!merchantCanEditProducts()) return;
  const title = document.getElementById('pfTitle').value.trim();
  let price = parseFloat(document.getElementById('pfPrice').value) || 0;
  const optRes = optionsFromEditor('pfOptions');
  if(!optRes.ok){ UI.toast(optRes.error); return; }
  const optList = optRes.options;
  if(optList.length) price = Math.min(...optList.map(o=>o.price));
  if(!title || !(price>0)){ UI.toast(optList.length?'اكتب اسم المنتج':'أدخل اسم وسعر المنتج (السعر أكبر من صفر)'); return; }
  const catVal = (document.getElementById('pfCat')||{}).value || '';
  if(!catVal){ UI.toast('اختار القسم الأول'); return; }
  { const _st=document.getElementById('pfStock').value, _op=document.getElementById('pfOldPrice').value;
    if(_st!=='' && !(parseInt(_st)>=0)){ UI.toast('الكمية لازم تكون صفر أو أكتر'); return; }
    if(_op!=='' && !(parseFloat(_op)>=0)){ UI.toast('السعر قبل الخصم لازم يكون صفر أو أكتر'); return; } }
  if(!pid && S.settings.subsEnforced){
    const pl = (S.plans||[]).find(x=>x._id===(S.myMerchant&&S.myMerchant.subPlanId));
    if(pl && pl.maxProducts>0 && (S.myProducts||[]).length>=pl.maxProducts){ UI.toast('وصلت للحد الأقصى لمنتجات باقتك ('+pl.maxProducts+'). رقّي باقتك لإضافة المزيد.'); return; }
  }
  const oldPrice = parseFloat(document.getElementById('pfOldPrice').value) || null;
  const discountPercent = oldPrice && oldPrice>price ? Math.round(((oldPrice-price)/oldPrice)*100) : 0;
  const data = {
    title, description:document.getElementById('pfDesc').value.trim(),
    categoryId:catVal, price, oldPrice, discountPercent,
    stock: optList.length ? optList.reduce((a,o)=>a+o.stock,0) : (parseInt(document.getElementById('pfStock').value)||0),
    options: optList,
    groupDiscountPercent: parseInt(document.getElementById('pfGroupDiscount').value)||0,
    groupMinParticipants: parseInt(document.getElementById('pfGroupMin').value)||3,
    imageUrl: StorePhoto.productImage('pfImg', document.getElementById('pfImg').value)
  };
  const bigImg = document.getElementById('pfImgSize').value==='large';
  // العرض المحدود
  const fPrice = parseFloat(document.getElementById('pfFlashPrice').value);
  const fHoursRaw = document.getElementById('pfFlashHours').value.trim();
  const fHours = parseFloat(fHoursRaw);
  const prev = pid ? S.myProducts.find(x=>x.id===pid) : null;
  if(fHoursRaw==='' && prev && flashActive(prev) && fPrice>0 && fPrice<price){
    data.flashPrice = fPrice; data.flashEndsAt = prev.flashEndsAt;          // نبقي العرض الحالي (ونسمح بتغيير السعر)
  } else if(fHoursRaw!=='' && fHours>0 && fPrice>0){
    if(fPrice>=price){ UI.toast('سعر العرض لازم يكون أقل من السعر العادي'); return; }
    data.flashPrice = fPrice; data.flashEndsAt = Date.now() + Math.min(fHours,168)*3600000;
  } else {
    data.flashPrice = null; data.flashEndsAt = null;                       // لا يوجد عرض / تم إلغاؤه
  }
  if(pid){
    await updateDoc(doc(db,'products',pid), {...data, imageSize: bigImg ? 'large' : deleteField()});
    UI.toast('تم حفظ التعديلات');
  } else {
    const id = 'prod_' + uid();
    if(bigImg) data.imageSize = 'large';
    await setDoc(doc(db,'products',id), {id, merchantId:S.profile.merchantId, isActive:true, isPopular:false, isNew:true, rating:4.7, createdAt:Date.now(), ...data});
    UI.toast('تمت إضافة المنتج بنجاح');
  }
  UI.closeModal();
};
window.deleteProduct = async (pid)=>{ if(await uiConfirm('هل أنت متأكد من حذف هذا المنتج؟')){ await deleteDoc(doc(db,'products',pid)); UI.toast('تم حذف المنتج'); } };
window.toggleProductActive = async (id, cur)=>{ await updateDoc(doc(db,'products',id), {isActive:!cur}); UI.toast(!cur?'تم تفعيل المنتج':'تم إلغاء تفعيل المنتج'); };

// شاشة المطبخ: نفس طلبات المتجر مقسومة جديد / بيتجهز / جاهز
function renderKitchen(){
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
// شاشة «اليوم» للتاجر: أرقام اليوم من طلباته
function renderToday(){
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
// قائمة انتظار الطلبات: طلبات اتعملت والمتجر كان مقفول — بتظهر للتاجر وللأدمن (بنفس منطق مواعيد المتجر)
function closedQueueList(list, opts={}){
  const withStore = opts.withStore===true;
  const rows = (list||[]).map(s=>{
    const m = getMerchant(s.merchantId) || (S.role==='merchant' ? S.myMerchant : null);
    return `<div class="order-card">
      <div class="top-row"><span class="oid">#${esc(s.id)}</span><span class="status-pill status-pending"><i class="fa-solid fa-clock"></i> مستني فتح المتجر</span></div>
      <div class="date">${fmtDate(s.createdAt)}${withStore&&m?` · ${esc(m.businessName||'')}`:''}</div>
      <p style="font-size:12.5px;margin:6px 0 4px"><i class="fa-solid fa-user"></i> ${esc(s.customerName||'')}${s.customerPhone?' · '+esc(s.customerPhone):''}</p>
      <div class="summary-row total"><span>الإجمالي</span><span>${fmtMoney(s.subtotal||0)}</span></div>
    </div>`;
  }).join('');
  return `<div class="hint-box" style="margin-bottom:12px"><i class="fa-solid fa-clock"></i> طلبات اتعملت والمتجر كان مقفول — هتتحضر أول ما المتجر يفتح. الأقدم الأول.</div>
    <div class="list-gap">${rows}</div>`;
}
function renderMerchantOrders(){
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

/* ================= تقرير أداء التاجر ================= */
function renderMerchantReports(){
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

function storePageCard(m){
  // عدّاد الأصناف المعروضة: من منتجات المتجر نفسه (نفس اللي بتظهر للزائر في الصفحة)
  const mine=(S.myProducts||[]).filter(p=>p&&(!p.merchantId||p.merchantId===m.id));
  const shown=mine.filter(p=>p.isActive!==false).length;
  const counter=mine.length?`<p style="font-size:12px;line-height:1.8;margin:0 0 10px"><i class="fa-solid fa-boxes-stacked"></i> الأصناف المعروضة على صفحتك: <b>${shown}</b>${mine.length!==shown?` من ${mine.length}`:''}</p>`:'';
  const note = (MerchantPlans.isNewMerchant(m) && !MerchantPlans.hasTerm(m)) ? '<p style="font-size:12px;line-height:1.7;margin:6px 0 10px">بعد اعتماد الاشتراك وتجهيز صلاحيات العرض، الزوار يقدروا يشوفوا أرقامك وعنوانك واللوكيشن من غير تسجيل دخول.</p>' : '<p style="font-size:12px;line-height:1.7;margin:6px 0 10px">اطبع كود QR وحطه فى المحل، والعميل يمسحه بالموبايل ويفتح صفحة متجرك على طول.</p>';
  return `<div class="card store-page-card" style="margin-top:14px"><b><i class="fa-solid fa-qrcode"></i> صفحة متجرك للعملاء</b>${note}${counter}<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost" style="flex:1;min-width:140px;text-align:center" href="${esc(publicStoreUrl(m.id))}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> شوف صفحة متجرك</a><button class="btn btn-primary" style="flex:1;min-width:140px" onclick="sendStoreLink('${m.id}')"><i class="fa-solid fa-share-nodes"></i> ابعت لينك المتجر</button><button class="btn btn-ghost" style="flex:1;min-width:140px" onclick="printStoreQr('${m.id}')"><i class="fa-solid fa-qrcode"></i> اطبع كود المتجر</button></div></div>`;
}
// «وقف المتجر مؤقتاً»: نفس الحقل اللي التطبيق بيقفل بيه الطلبات (temporarilyClosed)، وبيتنشر للزائر في البروفايل العام.
function storePauseCard(m){
  if(!m||!m.id) return '';
  const closed=m.temporarilyClosed===true;
  const at=m.temporarilyClosedAt&&typeof m.temporarilyClosedAt.toMillis==='function'?m.temporarilyClosedAt.toMillis():(typeof m.temporarilyClosedAt==='number'?m.temporarilyClosedAt:0);
  const when=at?new Date(at).toLocaleString('ar-EG',{timeZone:'Africa/Cairo'}):'';
  const who=String(m.temporarilyClosedByName||'');
  const last=closed&&(when||who)?`<p class="muted" style="font-size:12px;margin:8px 0 0">آخر تغيير: ${esc([when,who].filter(Boolean).join(' — '))}</p>`:'';
  return `<div class="card" style="margin-top:14px"><b><i class="fa-solid fa-store-slash"></i> حالة المتجر</b><p style="font-size:12.5px;line-height:1.8;margin:6px 0 10px">${closed?'متجرك مقفول مؤقتًا: الزوار بيشوفوا رسالة إن المحل مقفول، والطلبات متقفلة.':'متجرك شغال وبيستقبل طلبات.'}</p><button class="btn ${closed?'btn-primary':'btn-ghost'}" onclick="setStorePause(${closed?'false':'true'})">${closed?'<i class="fa-solid fa-play"></i> افتح المتجر تاني':'<i class="fa-solid fa-pause"></i> وقف المتجر مؤقتاً'}</button>${last}</div>`;
}
window.setStorePause=async on=>{
  const m=S.myMerchant;if(!m||!m.id)return;
  const msg=on?'الزوار هيشوفوا إن المحل مقفول مؤقتًا، والطلبات هتتقفل لحد ما تفتحه تاني. نكمل؟':'المتجر هيرجع يستقبل طلبات، وصفحته هتظهر إنه شغال. نكمل؟';
  if(!await uiConfirm(msg))return;
  try{await updateDoc(doc(db,'merchants',m.id),{temporarilyClosed:!!on});}
  catch(e){UI.toast('تعذر تغيير حالة المتجر. جرّب تاني.');return;}
  // مين عملها وامتى (مسجّل مع تغيير الحالة).
  try{await updateDoc(doc(db,'merchants',m.id),{temporarilyClosedAt:serverTimestamp(),temporarilyClosedBy:S.user.uid,temporarilyClosedByName:(S.profile&&(S.profile.name||S.profile.firstName))||''});}catch(e){}
  try{
    const d=await getDoc(doc(db,'merchants',m.id));
    const next={...d.data(),id:m.id};
    if(next.status==='ACTIVE')await setDoc(doc(db,'publicMerchantProfiles',m.id),publicMerchantData(next));
    S.myMerchant=next;
  }catch(e){console.warn('store pause publish failed',e);}
  renderMain();
  UI.toast(on?'المتجر اتقفل مؤقتًا':'المتجر رجع شغال');
};
function renderMerchantProfile(){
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
window.updateStoreMapPreview = id=>{const input=document.getElementById(id),preview=document.getElementById(id+'Preview');if(input&&preview)preview.innerHTML=MerchantPlans.mapPreviewHTML(input.value,esc);};
window.pickProductPhoto = async (id,el)=>{ try{ await StorePhoto.pickProduct(id,el,esc); }catch(e){ UI.toast(e.message||'تعذر قراءة الصورة'); } };
window.clearProductPhoto = id=>StorePhoto.clearProduct(id);
window.pickStorePhoto = async (id,el)=>{ try{ await StorePhoto.pick(id,el,esc); }catch(e){ UI.toast(e.message||'تعذر قراءة الصورة'); } };
window.openMerchantEdit = ()=>{
  const m = S.myMerchant;
  UI.openModal(`
    <div class="modal-head"><h3>تعديل بيانات المتجر</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>اسم المتجر</label><input id="meName" value="${esc(m.businessName)}"></div>
    <div class="field"><label>نوع المتجر</label><div id="meActivityReadOnly" class="hint-box">${esc(typeLabel(m))}</div><p style="font-size:11px;color:var(--ink-soft)">النوع بيتحدد عند التسجيل، ومش متاح تغييره بعد كده.</p></div>
    <div class="field"><label>وصف المتجر</label><textarea id="meDesc">${esc(m.description||'')}</textarea></div>
    <div class="hint-box">العنوان واللوكيشن بس هم اللي هيظهروا للعملاء. رقمك ورقم الواتساب محفوظين في مكان خاص مش بيتعرض لأي عميل. لما عميل ميلاقيش إجابته في الردود التلقائية، بيفتح واتساب معاك من غير ما يشوف رقمك.</div>
    <div class="field"><label>رقم التواصل</label><input id="mePhone" type="tel" value="${esc(phonesOf(m).phone)}"></div>
    <div class="field"><label>رقم واتساب</label><input id="meWa" type="tel" inputmode="tel" autocomplete="tel" value="${esc(phonesOf(m).whatsappNumber)}"></div>
    ${locationPicker('meLoc',{hood:true})}<div class="field"><label>العنوان الحالي / التفاصيل</label><input id="meAddr" value="${esc(m.address)}"></div>
    ${MerchantPlans.mapField('meMap',m,esc)}
    ${StorePhoto.isOn(S.settings)?StorePhoto.fieldHTML('meLogo',StorePhoto.labelFor(m,Services.isServiceProvider(m)),m.logoUrl,esc,false):`<div class="field"><label>رابط الشعار</label><input id="meLogo" value="${esc(m.logoUrl||'')}" placeholder="https://..."></div>`}
    ${Services.isServiceProvider(m)?'':`<div style="display:flex;gap:10px">
      <div class="field" style="flex:1"><label>وقت الفتح</label><input id="meOpen" type="time" value="${esc(m.openTime||'09:00')}"></div>
      <div class="field" style="flex:1"><label>وقت الغلق</label><input id="meClose" type="time" value="${esc(m.closeTime||'23:00')}"></div>
    </div>
    <div class="field"><label>أيام الإجازة الأسبوعية</label><div id="meDays" style="display:flex;flex-wrap:wrap;gap:8px">${StoreHours.DAY_NAMES.map((n,i)=>`<label style="display:flex;align-items:center;gap:4px;font-size:12.5px"><input type="checkbox" value="${i}" ${(m.closedDays||[]).map(Number).includes(i)?'checked':''}> ${n}</label>`).join('')}</div></div>
    <div class="field"><label>إغلاق مؤقت (المتجر مش هيستقبل طلبات لحد ما تفتحه)</label><select id="meTemp"><option value="0" ${m.temporarilyClosed===true?'':'selected'}>المتجر شغال</option><option value="1" ${m.temporarilyClosed===true?'selected':''}>مقفول مؤقتًا</option></select></div>
    <div class="field"><label>الحد الأدنى لقيمة الطلب (جنيه) — 0 يعني بدون حد أدنى</label><input id="meMinOrder" type="number" step="1" min="0" value="${m.minOrderAmount||0}"></div>
    <div class="field"><label>وقت التجهيز (دقايق) — اختياري</label><input id="mePrep" type="number" step="5" min="0" max="240" value="${Number(m.prepMinutes)>0?Number(m.prepMinutes):''}" placeholder="مثال: 30"><p style="font-size:11px;color:var(--ink-soft);margin:4px 0 0">بيظهر للعميل على كارت متجرك. سيبه فاضي لو مش عايز تعرضه.</p></div>
    ${FeatureFlags.isOn(S.settings,'storePointsEnabled')?(()=>{const sp=StorePoints.config(m.storePoints);const raw=m.storePoints||{};return `<div class="card" style="margin:10px 0"><b><i class="fa-solid fa-gift" style="color:var(--gold)"></i> نقط متجرك</b>
      <p style="font-size:12px;color:var(--ink-soft);margin:6px 0 10px;line-height:1.7">العميل يجمع نقط من طلباته المسلّمة عندك ويستبدلها عندك بس. الخصم بتتحمله إنت.</p>
      <div class="field"><label>نقط المتجر</label><select id="meSpOn"><option value="0" ${sp.on?'':'selected'}>مقفولة</option><option value="1" ${sp.on?'selected':''}>شغالة</option></select></div>
      <div class="field"><label>كل كام جنيه يكسب العميل نقطة؟</label><input id="meSpEgp" type="number" step="1" min="1" value="${raw.egpPerPoint||''}" oninput="spPreview()"></div>
      <div class="field"><label>قيمة النقطة عند الاستبدال (جنيه خصم)</label><input id="meSpVal" type="number" step="0.05" min="0.05" value="${raw.pointValue||''}" oninput="spPreview()"></div>
      <p id="meSpHint" style="font-size:12.5px;color:var(--teal);margin:0"></p></div>`})():''}`}
    ${MerchantContact.editorHTML(m,esc,Services.isServiceProvider(m))}
    <button class="btn btn-primary" onclick="saveMerchantEdit()">حفظ</button>
  `);
};
window.arFillTemplates = ()=>MerchantContact.fillTemplates(document);
window.spPreview = ()=>{
  const el=document.getElementById('meSpHint'); if(!el) return;
  const p=StorePoints.cashbackPercent({egpPerPoint:parseFloat(document.getElementById('meSpEgp').value)||0, pointValue:parseFloat(document.getElementById('meSpVal').value)||0});
  el.textContent = p>0 ? `يعني العميل بيرجّع له تقريبًا ${p}% من كل طلب، وإنت اللي بتدفعهم.` : '';
};
window.saveMerchantEdit = async ()=>{
  const m0=S.myMerchant;
  let spPatch={};
  if(document.getElementById('meSpOn')){
    const r=StorePoints.fromForm({on:document.getElementById('meSpOn').value==='1', egpPerPoint:document.getElementById('meSpEgp').value, pointValue:document.getElementById('meSpVal').value});
    if(r.error){ UI.toast(r.error); return; }
    spPatch={storePoints:r.value};
  }
  let locationAddress;try{locationAddress=EgyptLocations.address('meLoc',document.getElementById('meAddr').value);}catch(e){UI.toast(e.message);return;}
  let mapPatch;try{mapPatch=MerchantPlans.mapLocationPatch(document.getElementById('meMap').value,S.myMerchant);}catch{UI.toast('أدخل رابط Google Maps صحيح');return;}
  const newPhone=document.getElementById('mePhone').value.trim(), newWa=document.getElementById('meWa').value.trim();
  let legacyNums=false;
  try{ await writeMerchantNumbers(S.myMerchant.id,newPhone,newWa); S.myPriv={id:S.myMerchant.id,phone:newPhone,whatsappNumber:newWa}; }
  catch(e){ legacyNums=true; console.warn('merchantPrivate write failed, using legacy fields',e); }
  await updateDoc(doc(db,'merchants',S.myMerchant.id), {
    ...(legacyNums?{phone:newPhone,whatsappNumber:newWa}:{phone:deleteField(),whatsappNumber:deleteField()}),
    ...mapPatch,
    businessName: document.getElementById('meName').value.trim(),
    description: document.getElementById('meDesc').value.trim(),
    address: locationAddress,
    logoUrl: StorePhoto.isOn(S.settings)?StorePhoto.value('meLogo',m0.logoUrl):document.getElementById('meLogo').value.trim(),
    ...(document.getElementById('meOpen')?{openTime: document.getElementById('meOpen').value,
    closeTime: document.getElementById('meClose').value,
    closedDays: [...document.querySelectorAll('#meDays input:checked')].map(x=>Number(x.value)),
    temporarilyClosed: document.getElementById('meTemp').value==='1',
    minOrderAmount: Math.max(0, parseFloat(document.getElementById('meMinOrder').value)||0), ...spPatch}:{})
  });
  // وقت التجهيز: حقل جديد، وحفظه محتاج سطر في قواعد Firestore. بنكتبه في طلب لوحده عشان لو اترفض
  // بيانات المتجر تتحفظ عادي والقيمة دي بس هي اللي متتحفظش.
  const prepEl=document.getElementById('mePrep');
  if(prepEl){
    const prep=Math.max(0,Math.min(240,Math.round(parseFloat(prepEl.value)||0)));
    try{ await updateDoc(doc(db,'merchants',S.myMerchant.id),{prepMinutes:prep}); }
    catch(e){ console.warn('prepMinutes not saved (rules)',e); if(prep>0) UI.toast('وقت التجهيز هيتحفظ بعد تحديث قواعد النظام.'); }
  }
  if(document.getElementById('arOn')){
    const ar=MerchantContact.autoReplyFromForm(MerchantContact.readEditor(document));
    if(ar.error){ UI.toast(ar.error); return; }
    const prev=JSON.stringify(MerchantContact.cleanForCompare(m0.autoReply));
    if(JSON.stringify(ar.value)!==prev&&!(m0.autoReply==null&&!ar.value.enabled&&!ar.value.welcome&&!ar.value.items.length)){
      try{ await updateDoc(doc(db,'merchants',S.myMerchant.id),{autoReply:ar.value}); if(S.myMerchant.status==='ACTIVE'){ const d=await getDoc(doc(db,'merchants',S.myMerchant.id)); await setDoc(doc(db,'publicMerchantProfiles',S.myMerchant.id),publicMerchantData({...d.data(),id:S.myMerchant.id})); } }
      catch(e){ UI.toast('تم حفظ بيانات المتجر، لكن الرد التلقائي لسه مش متاح للحفظ. هيشتغل بعد تحديث الإدارة للنظام.'); return; }
    }
  }
  // v290: المزامنة لكل المتاجر (كانت لنظام الباقات الجديد بس)، عشان تعديل الاسم أو العنوان أو اللوجو أو المواعيد
  // مايطفّيش صفحة المتجر للزوار.
  if(!await syncPublicProfile(S.myMerchant.id)){
    UI.toast('بياناتك اتحفظت، بس صفحة متجرك العامة محتاجة تحديث ومحصلش. اضغط حفظ تاني، ولو فضلت كده كلّم الدعم.');
    return;
  }
  UI.closeModal(); UI.toast(Services.isServiceProvider(S.myMerchant)?'تم تحديث بيانات النشاط':'تم تحديث بيانات المتجر');
};

/* ================= DELIVERY AGENT VIEWS ================= */
function renderDeliveryDashboard(){
  if(S.agentNoLink) return `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><h4>حسابك غير مربوط بأي مندوب</h4><p>حسابك اتحدد كمندوب توصيل، بس لسه مش مربوط بملفك. كلّم الإدارة عشان تكمل الربط.</p></div>`;
  const a = S.myAgent;
  if(!a) return emptyState('fa-hourglass-half','جاري تحميل بياناتك','');
  if(a.status==='PENDING') return `<div class="empty-state"><i class="fa-solid fa-clock"></i><h4>طلبك قيد المراجعة</h4><p>الإدارة بتراجع طلبك كمندوب. لما توافق وتفعّل حسابك هيوصلك إشعار.</p></div>`;
  if(a.status==='SUSPENDED') return `<div class="empty-state"><i class="fa-solid fa-ban"></i><h4>حسابك معلّق حاليًا</h4><p>كلّم الإدارة عشان تعرف السبب.</p></div>`;
  const all = S.myAgentSubOrders||[];
  const trip = DeliveryBatch.courierTrip(all);
  const delivered = all.filter(s=>s.status==='DELIVERED');
  return `
    <div class="stat-grid">
      <div class="stat-card"><i class="stat-ic fa-solid fa-route"></i><div class="num">${trip.stopCount}</div><div class="lbl">محطات رحلتك</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-circle-check"></i><div class="num">${delivered.length}</div><div class="lbl">تم تسليمها</div></div>
    </div>
    ${trip.stopCount? `
    ${trip.pickups.length?`<div class="section-head"><h3>1) الاستلام من المتاجر</h3></div><div class="list-gap trip-pickups">${trip.pickups.map(pickupStopCard).join('')}</div>`:''}
    <div class="section-head"><h3>${trip.pickups.length?'2) ':''}التسليم للعملاء</h3></div>
    <div class="list-gap trip-deliveries">${trip.deliveries.map(deliveryStopCard).join('')}</div>`
    : emptyState('fa-motorcycle','لا توجد رحلة حالية','هتظهر هنا أول ما المتجر أو الإدارة يسندلك طلب')}
    ${CourierRefMod.cardHTML({agent:a,settings:S.settings,esc})}
  `;
}
function pickupStopCard(g){
  const ids=g.parts.map(x=>x._id||x.id).join(',');
  return `<div class="order-card pickup-stop">
    <div class="top-row"><span class="oid"><i class="fa-solid fa-shop"></i> ${esc(g.merchantName)}</span><span class="status-pill status-pending"><i class="fa-solid fa-box-open"></i> استلام</span></div>
    ${g.merchantAddress?`<p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0"><i class="fa-solid fa-location-dot"></i> ${esc(g.merchantAddress)}</p>`:''}
    <p style="font-size:12.5px;margin:6px 0 0">${g.parts.length} ${g.parts.length>1?'طلبات':'طلب'}: ${g.parts.map(x=>'<bdi>#'+esc(x.parentOrderId)+'</bdi>').join('، ')}</p>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      <button class="btn btn-primary btn-sm" style="width:auto;flex:1" onclick="markPickedUp('${ids}')"><i class="fa-solid fa-box-open"></i> تم الاستلام</button>
      ${g.merchantMapUrl?`<a class="btn btn-ghost btn-sm" style="width:auto" href="${esc(g.merchantMapUrl)}" target="_blank" rel="noopener"><i class="fa-solid fa-map-location-dot"></i></a>`:''}
      <button class="btn btn-ghost btn-sm" style="width:auto" onclick="courierMerchantWa('${esc(g.merchantId)}')" aria-label="واتساب التاجر"><i class="fa-brands fa-whatsapp"></i></button>
    </div>
  </div>`;
}
function deliveryStopCard(o){
  const ids=o.parts.map(x=>x._id||x.id).join(',');
  return `<div class="order-card delivery-stop">
    <div class="top-row"><span class="oid">#${esc(o.orderId)}</span><span class="status-pill ${o.ready?'status-active':'status-pending'}"><i class="fa-solid fa-motorcycle"></i> ${o.ready?'جاهز للتسليم':'في انتظار الاستلام'}</span></div>
    <div class="divider" style="margin:10px 0"></div>
    <p style="font-size:12.5px;margin:0 0 4px"><i class="fa-solid fa-shop"></i> من: ${o.parts.map(x=>esc(x.merchantName)+(x.batchFlow&&!x.pickedUpAt?' (لم يُستلم)':' (تم الاستلام)')).join('، ')}</p>
    <p style="font-size:12.5px;margin:0 0 4px"><i class="fa-solid fa-user"></i> تسليم إلى: ${esc(o.customerName)} · ${esc(o.customerPhone)}</p>
    <p style="font-size:12px;color:var(--ink-soft);margin:0 0 8px"><i class="fa-solid fa-location-dot"></i> ${esc(o.address)}</p>
    ${o.missingParts>0?`<p style="font-size:11.5px;color:var(--ink-soft);margin:0 0 8px"><i class="fa-solid fa-circle-info"></i> الطلب من ${o.parts.length+o.missingParts} متاجر. لو فيه جزء لسه ماتسندلكش راجع الإدارة قبل التسليم.</p>`:''}
    <div class="summary-row"><span>مشتريات</span><span>${fmtMoney(o.goods)}</span></div>
    <div class="summary-row"><span>رسوم التوصيل</span><span>${fmtMoney(o.fee)}</span></div>
    ${o.discount>0?`<div class="summary-row" style="color:var(--success)"><span>خصم</span><span>-${fmtMoney(o.discount)}</span></div>`:''}
    <div class="summary-row total"><span>قيمة التحصيل عند الاستلام</span><span>${fmtMoney(o.collect)}</span></div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      <button class="btn btn-primary btn-sm" style="width:auto;flex:1" ${o.ready?'':'disabled'} onclick="markTripDelivered('${ids}')"><i class="fa-solid fa-check"></i> تم التسليم</button>
      <a class="btn btn-ghost btn-sm" style="width:auto" href="${waLink(o.customerPhone,'مرحبًا، أنا مندوب التوصيل بخصوص طلبك رقم #'+o.orderId)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i></a>
    </div>
  </div>`;
}
window.markPickedUp = async (idsCsv)=>{
  const ids=String(idsCsv).split(',').filter(Boolean);
  const parts=ids.map(id=>(S.myAgentSubOrders||[]).find(x=>(x._id||x.id)===id)).filter(x=>x&&x.status==='OUT_FOR_DELIVERY'&&!x.pickedUpAt);
  if(!parts.length) return;
  try{
    for(const x of parts){
      await updateDoc(doc(db,'subOrders',x.id),{pickedUpAt:serverTimestamp()});
      await pushNotification('CUSTOMER', x.customerId, 'تحديث حالة طلبك', `استلم المندوب جزءًا من طلبك رقم #${x.parentOrderId} من المتجر وفي الطريق إليك`, x.parentOrderId);
    }
    UI.toast('تم تسجيل الاستلام');
  }catch(e){ console.error('markPickedUp failed',e); UI.toast('تعذر تسجيل الاستلام، حاول تاني'); }
};
window.markTripDelivered = async (idsCsv)=>{
  const ids=String(idsCsv).split(',').filter(Boolean);
  for(const id of ids){
    const x=(S.myAgentSubOrders||[]).find(y=>(y._id||y.id)===id);
    if(x&&x.batchFlow&&!x.pickedUpAt){ UI.toast('سجّل الاستلام من كل المتاجر الأول'); return; }
  }
  for(const id of ids) await updateSubOrderStatus(id,'DELIVERED');
};
function deliveryTaskCard(s){
  return `<div class="order-card">
    <div class="top-row"><span class="oid">#${s.parentOrderId}</span><span class="status-pill status-pending"><i class="fa-solid fa-motorcycle"></i> جاري التوصيل</span></div>
    <div class="date">${fmtDate(s.createdAt)}</div>
    <div class="divider" style="margin:10px 0"></div>
    <p style="font-size:12.5px;margin:0 0 4px"><i class="fa-solid fa-shop"></i> استلام من: ${esc(s.merchantName)}</p>
    <p style="font-size:12.5px;margin:0 0 4px"><i class="fa-solid fa-user"></i> تسليم إلى: ${esc(s.customerName)} · ${esc(s.customerPhone)}</p>
    <p style="font-size:12px;color:var(--ink-soft);margin:0 0 8px"><i class="fa-solid fa-location-dot"></i> ${esc(s.deliveryAddress)}</p>
    <div class="summary-row total"><span>قيمة التحصيل عند الاستلام</span><span>${fmtMoney(s.subtotal)}</span></div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      <button class="btn btn-primary btn-sm" style="width:auto;flex:1" onclick="markDelivered('${s._id||s.id}')"><i class="fa-solid fa-check"></i> تم التسليم</button>
      <a class="btn btn-ghost btn-sm" style="width:auto" href="${waLink(s.customerPhone,'مرحبًا، أنا مندوب التوصيل بخصوص طلبك رقم #'+s.parentOrderId)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i></a>
    </div>
  </div>`;
}
function renderDeliveryHistory(){
  const list = (S.myAgentSubOrders||[]).filter(s=>s.status==='DELIVERED'||s.status==='CANCELLED').sort((a,b)=>b.createdAt-a.createdAt);
  if(!list.length) return emptyState('fa-clock-rotate-left','لا يوجد سجل توصيل بعد','');
  return `<div class="list-gap">${list.map(s=>`
    <div class="order-card">
      <div class="top-row"><span class="oid">#${s.parentOrderId}</span><span class="status-pill ${s.status==='DELIVERED'?'status-active':'status-suspended'}"><i class="fa-solid ${s.status==='DELIVERED'?'fa-circle-check':'fa-circle-xmark'}"></i> ${s.status==='DELIVERED'?'تم التسليم':'ملغي'}</span></div>
      <div class="date">${fmtDate(s.createdAt)}</div>
      <p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0"><i class="fa-solid fa-location-dot"></i> ${esc(s.deliveryAddress)}</p>
    </div>`).join('')}</div>`;
}
function renderDeliveryProfile(){
  const a = S.myAgent;
  if(!a) return emptyState('fa-hourglass-half','جاري التحميل','');
  return `
    <div class="card" style="text-align:center;padding:22px">
      <div style="width:64px;height:64px;border-radius:50%;background:var(--teal-tint);color:var(--teal);display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 10px"><i class="fa-solid fa-motorcycle"></i></div>
      <h3 style="margin:0">${esc(a.name||'')}</h3>
      <p style="color:var(--ink-soft);font-size:13px;margin:4px 0 0">${esc(a.phone||'')}${a.vehicleType?' · '+esc(a.vehicleType):''}</p>
      <p style="color:var(--gold);font-size:13px;margin:6px 0 0">${Number(a.ratingCount)>0?`<i class="fa-solid fa-star"></i> ${a.rating||'—'} (${a.ratingCount} تقييم)`:'لسه مفيش تقييمات'}</p>
    </div>
    ${CourierRefMod.cardHTML({agent:a,settings:S.settings,esc})}
    <div class="list-gap" style="margin-top:16px">
      ${MerchantPlans.supportHref(S.settings.supportWhatsapp,'مرحبًا، أحتاج مساعدة كمندوب توصيل')?`<div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="openSupport('مرحبًا، أحتاج مساعدة كمندوب توصيل')"><span><i class="fa-brands fa-whatsapp" style="color:var(--teal);margin-left:8px"></i> الدعم الفني</span><i class="fa-solid fa-chevron-left"></i></div>`:''}
            <div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="openTelegramLink('delivery')"><span><i class="fa-brands fa-telegram" style="color:var(--teal);margin-left:8px"></i> إشعارات الطلبات على تليجرام</span><i class="fa-solid fa-chevron-left"></i></div>
      <button class="btn btn-danger" onclick="Auth.logout()"><i class="fa-solid fa-arrow-right-from-bracket"></i> تسجيل الخروج</button>
    </div>
  `;
}

/* ================= تنبيهات الطلبات (تليجرام + بوش) ================= */
// بطاقة في لوحة المتجر بتوري هل التنبيهات شغالة، وزرار واحد بيفتح نفس نافذة الربط (تليجرام + إشعارات المتصفح).
// الهدف: التاجر يعرف بالطلب الجديد وهو مش فاتح التطبيق، من غير أي خدمة مدفوعة (نفس الـWorker الموجود).
let _alertStatusLoading=false;
async function loadAlertStatus(){
  if(_alertStatusLoading||!S.user||S.role!=='merchant'||!S.profile||!S.profile.merchantId) return;
  _alertStatusLoading=true;
  let st={tg:null,push:null};
  try{
    const tk=await S.user.getIdToken();
    const ls=await TelegramNotify.linkStatus(tk);
    const e=await pushEnv();
    st={tg:!!(ls&&ls.linked),push:!!(e&&e.state==='on')};
  }catch(e){ st={tg:null,push:null}; }
  _alertStatusLoading=false;
  if(st.tg===S.alertTg&&st.push===S.alertPush) return;
  S.alertTg=st.tg; S.alertPush=st.push;
  try{ renderMain(); }catch(e){}
}
function alertsCardHTML(){
  if(S.role!=='merchant'||!S.myMerchant||!S.profile||!S.profile.merchantId) return '';
  if(S.alertTg===undefined){ S.alertTg=null; S.alertPush=null; loadAlertStatus(); }
  return MAlerts.cardHTML({tg:S.alertTg,push:S.alertPush},esc);
}
/* ================= TELEGRAM LINKING ================= */
// ربط حساب المستخدم (تاجر/مندوب/أدمن) ببوت تليجرام عشان توصله إشعارات الطلبات فورًا.
window.signupOwnerToggle = async (want)=>{
  const box=document.getElementById('signupOwnerBox'); if(!box||!S.user) return;
  try{
    const token=await S.user.getIdToken();
    const st=await TelegramNotify.signupOwner(want,token);
    box.innerHTML=st.enabled
      ?`<p style="color:var(--teal);font-weight:700;margin:0 0 8px">شغّال: التنبيهات بتوصل لتليجرام حسابك.</p><button class="btn btn-ghost btn-sm" style="width:auto" onclick="signupOwnerToggle(false)">إيقاف</button>`
      :`<p style="margin:0 0 8px">${st.otherOwner?'التنبيه مفعّل على حساب أدمن تاني.':'مش مفعّل.'}</p><button class="btn btn-primary btn-sm" style="width:auto" onclick="signupOwnerToggle(true)">فعّله على حسابي</button>`;
  }catch(e){ box.innerHTML=`<p style="color:var(--danger);margin:0 0 8px">${esc(String(e&&e.message).includes('409')?'اربط حسابك ببوت تليجرام الأول (إشعارات الطلبات).':'تعذّر. جرب تاني.')}</p><button class="btn btn-ghost btn-sm" style="width:auto" onclick="signupOwnerToggle()">حاول تاني</button>`; }
};
window.openTelegramLink = (kind)=>{
  S.tgLinkKind = kind;
  UI.openModal(`
    <div class="modal-head"><h3><i class="fa-brands fa-telegram" style="color:var(--teal)"></i> إشعارات تليجرام</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div id="tgLinkBody">${TelegramNotify.linkModalHTML('loading')}</div>
    ${FeatureFlags.isOn(S.settings,'pushNotificationsEnabled')?`<div style="margin-top:18px;border-top:1px solid var(--line,#ddd);padding-top:14px"><h4 style="margin:0 0 10px"><i class="fa-solid fa-bell" style="color:var(--teal)"></i> إشعارات فورية على الموبايل</h4><div id="pushBody">${PushClient.modalHTML('loading')}</div></div>`:''}
  `);
  checkTelegramLink();
  if(FeatureFlags.isOn(S.settings,'pushNotificationsEnabled')) refreshPush();
};
async function pushEnv(){
  const hasSW='serviceWorker' in navigator, hasPush='PushManager' in window, hasNotification='Notification' in window;
  let reg=null,subscribed=false;
  if(hasSW){try{reg=await navigator.serviceWorker.ready;subscribed=!!(hasPush&&await reg.pushManager.getSubscription());}catch(e){}}
  const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const standalone=window.navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
  return {reg,state:PushClient.pushState({hasSW,hasPush,hasNotification,permission:hasNotification?Notification.permission:'denied',isIOS,standalone,subscribed})};
}
window.refreshPush = async ()=>{ const b=document.getElementById('pushBody'); if(!b) return; const e=await pushEnv(); b.innerHTML=PushClient.modalHTML(e.state); };
window.enablePush = async ()=>{
  const b=document.getElementById('pushBody'); if(!b) return;
  b.innerHTML=PushClient.modalHTML('loading');
  try{
    const e=await pushEnv();
    const kind=S.tgLinkKind;const keys=kind==='merchant'?[TelegramNotify.merchantKey(S.profile.merchantId)]:kind==='delivery'?[TelegramNotify.agentKey(S.profile.deliveryAgentId)]:kind==='admin'?[TelegramNotify.ADMIN_KEY]:[];
    const r=await PushClient.enable({keys,reg:e.reg,token:await S.user.getIdToken(),workerUrl:TelegramNotify.WORKER_URL,fetchImpl:(u,o)=>fetch(u,o),requestPermission:()=>Notification.requestPermission()});
    b.innerHTML=PushClient.modalHTML(r);
  }catch(err){ b.innerHTML=PushClient.modalHTML('unavailable'); }
};
window.disablePush = async ()=>{
  const b=document.getElementById('pushBody'); if(!b) return;
  try{ const e=await pushEnv(); await PushClient.disable({reg:e.reg,token:await S.user.getIdToken(),workerUrl:TelegramNotify.WORKER_URL,fetchImpl:(u,o)=>fetch(u,o)}); UI.toast('اتوقفت الإشعارات الفورية على الجهاز ده'); }catch(err){}
  refreshPush();
};
window.checkTelegramLink = async ()=>{
  const body = document.getElementById('tgLinkBody'); if(!body) return;
  try{
    const token = await S.user.getIdToken();
    const st = await TelegramNotify.linkStatus(token);
    body.innerHTML = TelegramNotify.linkModalHTML(st.linked ? 'linked' : 'unlinked');
  }catch(e){ body.innerHTML = TelegramNotify.linkModalHTML('unavailable'); }
};
window.startTelegramLink = async ()=>{
  const body = document.getElementById('tgLinkBody'); if(!body) return;
  body.innerHTML = TelegramNotify.linkModalHTML('loading');
  try{
    const token = await S.user.getIdToken();
    const kind = S.tgLinkKind;
    const ids = kind==='merchant' ? {merchantId:S.profile.merchantId} : kind==='delivery' ? {deliveryAgentId:S.profile.deliveryAgentId} : kind==='customer' ? {customer:true} : kind==='marketer' ? {marketer:true} : {admin:true};
    const {url} = await TelegramNotify.linkStart({token, ...ids});
    window.open(url, '_blank');
    body.innerHTML = TelegramNotify.linkModalHTML('pending');
  }catch(e){ body.innerHTML = TelegramNotify.linkModalHTML('unavailable'); }
};
window.unlinkTelegram = async ()=>{
  const body = document.getElementById('tgLinkBody'); if(!body) return;
  body.innerHTML = TelegramNotify.linkModalHTML('loading');
  try{
    const token = await S.user.getIdToken();
    await TelegramNotify.linkStop(token);
    UI.toast('اتلغى ربط تليجرام');
    body.innerHTML = TelegramNotify.linkModalHTML('unlinked');
  }catch(e){ body.innerHTML = TelegramNotify.linkModalHTML('unavailable'); }
};

/* ---- بث الأدمن على تليجرام ---- */
// خطوتين: معاينة النص النهائي أولًا، وبعدين تأكيد صريح قبل الإرسال — البث بيتم باسم المنصة فلازم موافقة على النص بالظبط.
function targetedBroadcastFields(){
  const people=(S.allUsers||[]).slice(0,3000);
  return `<div class="field"><label>الجمهور</label><select id="tgBcAudience" onchange="document.getElementById('tgBcOneBox').style.display=this.value==='ONE'?'block':'none'">${BcAud.AUDIENCES.map(a=>`<option value="${a.id}">${a.label}</option>`).join('')}</select></div>
      <div class="field" id="tgBcOneBox" style="display:none"><label>الشخص (اكتب الاسم أو الرقم واختار)</label><input id="tgBcPerson" list="tgBcPeople" autocomplete="off"><datalist id="tgBcPeople">${people.map(u=>`<option value="${esc(BcAud.personLabel(u))}">`).join('')}</datalist></div>
      <div class="field"><label>نص الإشعار</label><textarea id="tgBcText" rows="4" maxlength="3000" placeholder="اكتب نص الإشعار..."></textarea></div>
      <button class="btn btn-primary" onclick="previewTargetedBroadcast()"><i class="fa-solid fa-eye"></i> معاينة قبل الإرسال</button>`;
}
function bcResolve(audience){
  const personVal=(document.getElementById('tgBcPerson')||{}).value||'';
  const person=(S.allUsers||[]).find(u=>BcAud.personLabel(u)===personVal);
  return BcAud.resolve(audience,{users:S.allUsers||[],merchants:S.allMerchants||[],isProvider:m=>Services.isServiceProvider(m),personId:person?person._id:''});
}
window.previewTargetedBroadcast = ()=>{
  const aud=(document.getElementById('tgBcAudience')||{}).value, txt=((document.getElementById('tgBcText')||{}).value||'').trim();
  if(!txt){ UI.toast('اكتب نص الرسالة الأول'); return; }
  const r=bcResolve(aud);
  if(!r.keys.length){ UI.toast(aud==='ONE'?'اختار الشخص من القائمة':'مفيش حسابات في الفئة دي'); return; }
  S.tgBroadcast={audience:aud,text:txt,keys:r.keys};
  const who=aud==='ONE'?esc(r.names[0]):`${esc(BcAud.labelOf(aud))} (${r.keys.length} حساب)`;
  UI.openModal(`<div class="modal-head"><h3><i class="fa-solid fa-bullhorn" style="color:var(--teal)"></i> تأكيد بث الإشعار</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div id="tgBcBody"><p style="font-size:13px;line-height:1.9;margin:0 0 10px">الرسالة هتتبعت كما هي بالظبط لـ: <b>${who}</b>. بتوصل بس لمين ربط تليجرام أو فعّل الإشعارات الفورية.</p>
    <div class="hint-box" style="padding:12px;margin:0 0 14px;white-space:pre-wrap;line-height:1.9">${esc(txt)}</div>
    <div style="display:flex;gap:8px"><button class="btn btn-primary" onclick="sendTargetedBroadcast()"><i class="fa-solid fa-paper-plane"></i> إرسال</button><button class="btn btn-ghost" onclick="UI.closeModal()">رجوع</button></div></div>`);
};
window.sendTargetedBroadcast = async ()=>{
  const body=document.getElementById('tgBcBody'); const b=S.tgBroadcast; if(!body||!b||!b.keys) return;
  body.innerHTML=TelegramNotify.linkModalHTML('loading'); S.tgBroadcast=null;
  try{
    const token=await S.user.getIdToken(); const parts=[];
    for(const ks of BcAud.chunk(b.keys)) parts.push(await TelegramNotify.broadcastKeys(ks,b.text,token));
    const t=BcAud.sumResults(parts);
    body.innerHTML=t.ok?`<p class="hint-box" style="padding:12px;margin:0">تم ✅ — وصلت على تليجرام لـ ${t.sent}، وإشعار فوري لـ ${t.pushed}، من ${t.total} مربوط. الباقي مربطش أو وقف البوت.${t.failed?` فشل ${t.failed}.`:''}</p>`:'<p class="hint-box" style="padding:12px;margin:0">حصلت مشكلة أثناء الإرسال. جرّب تاني بعد شوية.</p>';
    if(t.ok){ const x=document.getElementById('tgBcText'); if(x) x.value=''; }
  }catch(e){ body.innerHTML=TelegramNotify.linkModalHTML('unavailable'); }
};
window.previewTelegramBroadcast = ()=>{
  const aud = document.getElementById('tgBcAudience');
  const txt = document.getElementById('tgBcText');
  if(!aud || !txt) return;
  const text = (txt.value||'').trim();
  if(!text){ UI.toast('اكتب نص الرسالة الأول'); return; }
  S.tgBroadcast = {audience: aud.value, text};
  UI.openModal(`
    <div class="modal-head"><h3><i class="fa-solid fa-bullhorn" style="color:var(--teal)"></i> تأكيد بث الإشعار</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div id="tgBcBody">${TelegramNotify.broadcastPreviewHTML(aud.value, text)}</div>
  `);
};
window.sendTelegramBroadcast = async ()=>{
  const body = document.getElementById('tgBcBody'); if(!body || !S.tgBroadcast) return;
  body.innerHTML = TelegramNotify.linkModalHTML('loading');
  try{
    const token = await S.user.getIdToken();
    const r = await TelegramNotify.broadcast(S.tgBroadcast.audience, S.tgBroadcast.text, token);
    body.innerHTML = TelegramNotify.broadcastResultHTML(r);
    if(r && r.ok){ const txt = document.getElementById('tgBcText'); if(txt) txt.value=''; }
  }catch(e){ body.innerHTML = TelegramNotify.linkModalHTML('unavailable'); }
};

/* ================= ADMIN VIEWS ================= */
window.loadAdminRecurringOrders = async ()=>{
  if(S.role!=='admin' || !S.user) return;
  const uid = S.user.uid;
  S.adminRecurringLoading = true; S.adminRecurringError = ''; renderMain();
  try{
    const snap = await getDocs(query(collection(db,'recurringOrders'), orderBy('createdAt','desc'), limit(100)));
    if(S.role!=='admin' || S.user?.uid!==uid) return;
    S.allRecurringOrders = snap.docs.map(d=>({...d.data(),_id:d.id}));
  }catch(e){
    if(S.role==='admin' && S.user?.uid===uid) S.adminRecurringError = 'تعذّر تحميل التذكيرات الأسبوعية. تحقق من صلاحيات حساب الأدمن ثم أعد المحاولة.';
  }finally{
    if(S.role==='admin' && S.user?.uid===uid){
      S.adminRecurringLoading = false; S.adminRecurringLoaded = true; renderMain();
    }
  }
};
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
/* أقسام شاملة مبنية على دراسة تطبيقات التوصيل المصرية الشهيرة (طلبات، أكلني، بريدفاست، إنستاشوب، يوداوي، روكيت) */
const CATEGORY_SEED = [
  ['مطاعم ومأكولات','أشهى الوجبات السريعة والمشويات والمأكولات الجاهزة','🍔'],
  ['سوبر ماركت','المواد الغذائية ومستلزمات المنزل والبقالة','🛒'],
  ['خضار وفاكهة','خضروات وفواكه طازجة يوميًا','🥦'],
  ['لحوم ودواجن وأسماك','لحوم ودواجن وأسماك طازجة ومجمدة','🍗'],
  ['حلويات ومخبوزات','كيك وحلويات ومخبوزات طازجة','🍰'],
  ['مشروبات ومياه','مياه وعصائر ومشروبات غازية وساخنة','🥤'],
  ['صيدلية وعناية','أدوية ومستلزمات العناية الصحية','💊'],
  ['عناية وتجميل','مستحضرات تجميل وعناية بالبشرة والشعر','💄'],
  ['مستلزمات أطفال','ألعاب ومستلزمات ولوازم الأطفال والرضع','🧸'],
  ['مستلزمات منزلية','أدوات وتجهيزات ومستلزمات المنزل','🏠'],
  ['ورد وهدايا','باقات ورد وهدايا لكل المناسبات','💐'],
  ['أدوات مكتبية','أدوات مكتبية وقرطاسية ومستلزمات دراسية','📚'],
  ['مخابز وأفران','عيش وفطير ومخبوزات طازجة من الأفران','🥖'],
  ['مغاسل ومكوجى','غسيل وكوي ملابس واستلام وتسليم لحد الباب','👔'],
  ['ملابس وأزياء','ملابس رجالي وحريمي وأطفال وأحذية وإكسسوارات','👕'],
  ['عطور','عطور ومعطرات وبخور وزيوت عطرية','🧴'],
  ['دعاية وإعلان ومطبوعات','طباعة مجات وتيشرتات وأفلام وأعلام ولافتات وهدايا دعائية','📣'],
  ['أحذية وحقائب','أحذية وشنط وحقائب سفر ومدرسية','👟'],
  ['إلكترونيات وموبايلات','موبايلات وإكسسواراتها وسماعات وشواحن وأجهزة ذكية','📱'],
  ['ساعات ونظارات وإكسسوارات','ساعات ونظارات وإكسسوارات شخصية وهدايا','⌚'],
  ['أجهزة كهربائية','أجهزة منزلية صغيرة وكبيرة ومستلزمات كهربائية','🔌'],
  ['أثاث وديكور','أثاث ومفروشات وإضاءة وديكورات للبيت','🛋️'],
  ['منتجات بلدية وعسل وسمن','عسل وسمن وجبن ومنتجات بلدية طبيعية','🍯'],
  ['عطارة ومكسرات وتمور','أعشاب وتوابل ومكسرات وتمور وياميش','🌰'],
  ['مستلزمات حفلات وأفراح','زينة وبالونات وتوزيعات ومستلزمات المناسبات','🎉'],
  ['قطع غيار وإكسسوارات سيارات','قطع غيار وزيوت وإكسسوارات وعناية بالسيارات','🚗'],
  ['أدوات بناء وسباكة وكهرباء','مواد بناء وأدوات سباكة وكهرباء وعدد يدوية','🔧']
];
/* يضيف فقط الأقسام المفقودة من القائمة المقترحة، من غير ما يكرر أو يمسّ أي قسم موجود بالفعل */
window.syncCategories = async ()=>{
  const existingNames = new Set(S.categories.map(c=>c.name));
  const missing = CATEGORY_SEED.filter(([name])=>!existingNames.has(name) && !S.categories.some(c=>categoryFamily(name) && categoryFamily(c.name)===categoryFamily(name)));
  if(!missing.length){ UI.toast('كل الأقسام المقترحة موجودة بالفعل'); return; }
  const batch = writeBatch(db);
  const startOrder = S.categories.length;
  missing.forEach(([name,desc,icon],i)=>{
    const id = 'cat_'+uid();
    batch.set(doc(db,'categories',id), {id,name,description:desc,iconEmoji:icon,isActive:true,displayOrder:startOrder+i+1});
  });
  await batch.commit();
  UI.toast(`تمت إضافة ${missing.length} قسم جديد`);
};
/* منتجات تجريبية واقعية لكل قسم — تُربط بتاجر تجريبي واحد لتجربة المنصة فورًا */
const DEMO_PRODUCTS_BY_CATEGORY = {
  'مطاعم ومأكولات':[['برجر لحم مزدوج','ساندوتش برجر لحم بقري مع جبنة وصوص خاص',95,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500'],['بيتزا خضار مشكلة','بيتزا إيطالية بعجينة رفيعة وخضار طازجة',110,'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500'],['وجبة شاورما فراخ','شاورما فراخ مع أرز وسلطة وبطاطس',85,'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=500']],
  'سوبر ماركت':[['أرز أبيض مصري 5 كجم','أرز مصري فاخر عبوة 5 كيلو',180,'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500'],['زيت عباد الشمس 1.5 لتر','زيت طبخ صافي عبوة بلاستيك',95,'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500'],['سكر أبيض 1 كجم','سكر أبيض ناعم عبوة كيلو',35,'https://images.unsplash.com/photo-1610725664285-7c57e6eeac3f?w=500']],
  'خضار وفاكهة':[['طماطم بلدي 1 كجم','طماطم طازجة مختارة',20,'https://images.unsplash.com/photo-1546470427-e26264be0b0d?w=500'],['موز 1 كجم','موز طازج حلو المذاق',30,'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500'],['خيار 1 كجم','خيار بلدي طازج',18,'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=500']],
  'لحوم ودواجن وأسماك':[['فراخ بيضاء كاملة','فرخة بيضاء طازجة نظيفة',150,'https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=500'],['لحم بقري مفروم 1 كجم','لحم بقري طازج مفروم للكفتة والبرجر',320,'https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?w=500'],['سمك بلطي طازج 1 كجم','سمك بلطي مصري طازج',110,'https://images.unsplash.com/photo-1524704796725-9fc3044a58b2?w=500']],
  'حلويات ومخبوزات':[['كيك شوكولاتة','قطعة كيك شوكولاتة غنية بالطبقات',140,'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500'],['كرواسون زبدة','كرواسون فرنسي طازج بالزبدة',25,'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500'],['بسبوسة بالقشطة','بسبوسة شرقية طازجة بالقشطة',60,'https://images.unsplash.com/photo-1519676867240-f03562e64548?w=500']],
  'مشروبات ومياه':[['مياه معدنية كرتونة 12 زجاجة','مياه معدنية نقية عبوة كرتونة',48,'https://images.unsplash.com/photo-1560023907-5f339617ea30?w=500'],['عصير برتقال طازج 1 لتر','عصير برتقال طبيعي 100%',45,'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500'],['قهوة تركي معلبة 250 جم','بن تركي محمص ومطحون',85,'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500']],
  'صيدلية وعناية':[['باراسيتامول 500 مجم','مسكن وخافض حرارة، علبة 20 قرص',15,'https://images.unsplash.com/photo-1584308972272-9e4e7685e80f?w=500'],['فيتامين سي فوار','فيتامين سي فوار لتقوية المناعة',60,'https://images.unsplash.com/photo-1550572017-edd951b55104?w=500'],['كمامات طبية علبة 50 قطعة','كمامات طبية ثلاثية الطبقات',45,'https://images.unsplash.com/photo-1584634731339-252c581abfc5?w=500']],
  'عناية وتجميل':[['كريم مرطب للوجه','كريم ترطيب يومي لجميع أنواع البشرة',150,'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500'],['شامبو للشعر الجاف','شامبو مغذي للشعر الجاف والتالف',95,'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500'],['أحمر شفاه مطفي','أحمر شفاه بتركيبة مطفية طويلة الثبات',110,'https://images.unsplash.com/photo-1631214540242-3cd8c4b0b3c9?w=500']],
  'مستلزمات أطفال':[['حفاضات أطفال مقاس 3','عبوة حفاضات أطفال فائقة الامتصاص',220,'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=500'],['لبن أطفال صناعي','لبن أطفال مدعم بالفيتامينات',280,'https://images.unsplash.com/photo-1620394654706-5c88fce54619?w=500'],['لعبة تعليمية للأطفال','لعبة تعليمية تنمي مهارات الطفل',150,'https://images.unsplash.com/photo-1558877385-81a1c7e67d72?w=500']],
  'مستلزمات منزلية':[['طقم أواني طهي','طقم أواني طهي غير لاصقة 5 قطع',850,'https://images.unsplash.com/photo-1584990347449-a5d9f800a783?w=500'],['منظف أرضيات معطر','منظف أرضيات برائحة منعشة 1 لتر',40,'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=500'],['مفارش سرير قطن','طقم مفارش سرير قطن مقاس مزدوج',380,'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500']],
  'ورد وهدايا':[['باقة ورد جوري','باقة ورد جوري طبيعي فاخرة',350,'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500'],['بوكيه ورد مشكل مع شوكولاتة','بوكيه ورد متنوع مع علبة شوكولاتة',420,'https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?w=500'],['صندوق هدايا مناسبات','صندوق هدية أنيق لجميع المناسبات',250,'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=500']],
  'أدوات مكتبية':[['كراسة 100 ورقة','كراسة مدرسية مسطرة 100 ورقة',15,'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500'],['طقم أقلام رصاص وألوان','طقم أقلام رصاص وألوان خشبية',45,'https://images.unsplash.com/photo-1600861194942-f883de0dfe96?w=500'],['حقيبة مدرسية','حقيبة ظهر مدرسية متينة وعملية',280,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500']]
};
window.seedDemoProducts = async ()=>{
  if(!S.categories.length){ UI.toast('حمّل الأقسام أولًا'); return; }
  let merchantId = (S.allMerchants||[]).find(m=>m.isDemo===true || (m.businessName==='متجر على بابك التجريبي' && !m.ownerId))?.id || null;
  const batch = writeBatch(db);
  if(!merchantId){
    merchantId = 'merch_'+uid();
    batch.set(doc(db,'merchants',merchantId), {
      id:merchantId, isDemo:true, businessName:'متجر على بابك التجريبي', managerName:'إدارة المنصة',
      phone:'01000000000', whatsappNumber:'01000000000', email:'', activityType:'سوبر ماركت',
      categoryIds:'', address:'القاهرة، مصر', description:'متجر تجريبي لعرض المنتجات على المنصة',
      logoUrl:'', coverUrl:'', status:'ACTIVE', rating:4.8, totalOrdersCount:0,
      ownerId:null, registeredAt:nowMs()
    });
  }
  const existingTitles = new Set(S.products.map(p=>p.categoryId+'|'+p.title));
  let addedCount = 0;
  const DEMO_SKIP = ['إلكترونيات وأجهزة','ملابس وأزياء','حيوانات أليفة'];   // خارج هوية طلبات البيت والسوبر ماركت
  displayCategories().forEach(cat=>{
    if(DEMO_SKIP.includes(cat.name)) return;
    const items = DEMO_PRODUCTS_BY_CATEGORY[cat.name];
    if(!items) return;
    items.forEach(([title,desc,price,img])=>{
      if(existingTitles.has(cat.id+'|'+title)) return;
      const id = 'prod_'+uid();
      batch.set(doc(db,'products',id), {
        id, merchantId, categoryId:cat.id, title, description:desc, price, oldPrice:null, discountPercent:0,
        stock:50, imageUrl:img, isActive:true, isDemo:true, isPopular:false, isNew:true, rating:4.7, createdAt:Date.now()
      });
      addedCount++;
    });
  });
  if(!addedCount){ UI.toast('كل المنتجات التجريبية لهذه الأقسام موجودة بالفعل'); return; }
  await batch.commit();
  UI.toast(`تمت إضافة ${addedCount} منتج تجريبي جديد`);
};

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
window.adminSendToMerchant = async (subId)=>{
  const s = S.allSubOrders.find(x=>(x._id||x.id)===subId);
  if(!s) return;
  try{
    const itemsText = (s.items||[]).map((it,i)=>`${i+1}- ${it.productTitle}${it.size?'\nالمقاس: '+it.size:''}\nالكمية: ${it.quantity}\nالسعر: ${fmtMoney(it.price*it.quantity)}`).join('\n\n');
    const msg = `مرحبًا من على بابك 👋\n\nلديك طلب جديد:\n\nرقم الطلب: #${s.parentOrderId}\n\nبيانات العميل:\nالاسم: ${s.customerName}\nالهاتف: ${s.customerPhone}\nالعنوان: ${s.deliveryAddress}\n${s.notes?'ملاحظات: '+s.notes+'\n':''}\nالمنتجات:\n\n${itemsText}\n\nإجمالي منتجاتك: ${fmtMoney(s.subtotal)}\n\nيرجى تأكيد استلام الطلب.`;
    if(!await openMerchantWa(s.merchantId, msg, s.merchantWhatsapp)) return;
    await updateDoc(doc(db,'subOrders', s.id), {
      status:'SENT_TO_MERCHANT', merchantContactStatus:'SENT', merchantContactedAt: nowMs(), sentByAdminId: S.user.uid
    });
    // ✅ التاجر يستلم إشعارًا فقط الآن، بعد إرسال الأدمن، وليس عند إنشاء العميل للطلب
    await pushNotification('MERCHANT', s.merchantId, 'لديك طلب جديد من على بابك', `رقم الطلب: #${s.parentOrderId}`, s.parentOrderId);
    // نفس رسالة واتساب بتتبعت للتاجر على تليجرام لو رابط حسابه
    TelegramNotify.send([TelegramNotify.merchantKey(s.merchantId)], 'لديك طلب جديد من على بابك 🔔', msg);
    await recomputeOrderStatus(s.parentOrderId);
    UI.toast('تم إرسال الطلب للتاجر عبر واتساب');
  }catch(err){
    console.error('adminSendToMerchant failed', err);
    UI.toast('⚠️ فشل إرسال الطلب: ' + (err&&err.message?err.message:err));
  }
};

function renderAdminProviders(){ return adminScreen('renderAdminMerchants', true); }
/* ظهور المتاجر للزوار: الأدمن يحدد المتاجر اللي تظهر في شاشة الزائر (القايمة العامة).
   التخزين: settings/app → guestHiddenStores (مصفوفة أرقام متاجر). فاضية أو مش موجودة = كله ظاهر.
   المخفي بيتخفي عن الزوار بس؛ المستخدم المسجل بيفضل شايفه عادي. */
// v301: المخفي عن الزوار بقى مخفي عن العميل المسجّل كمان — قايمة واحدة ومعناها واحد. بنتجاهل أي قيمة فاضية أو undefined.
const guestHiddenSet=()=>new Set((Array.isArray(S.settings&&S.settings.guestHiddenStores)?S.settings.guestHiddenStores:[]).map(String).filter(x=>x&&x!=='undefined'&&x!=='null'));
window.toggleGuestVisibility=async id=>{
  const sid=String(id), cur=guestHiddenSet();
  const name=((S.allMerchants||[]).find(m=>String(m.id)===sid)||{}).businessName||'';
  const hide=!cur.has(sid);
  if(hide) cur.add(sid); else cur.delete(sid);
  const arr=[...cur];
  try{
    await setDoc(doc(db,'settings','app'),{guestHiddenStores:arr},{merge:true});
    S.settings={...S.settings,guestHiddenStores:arr};
    await logAudit('ظهور المتجر للزوار',(hide?'إخفاء':'إظهار')+' — '+name);
    UI.toast(hide?'المتجر اتخفى عن الزوار (المسجلين بيفضلوا شايفينه)':'المتجر بقى ظاهر للزوار');
    renderMain();
  }catch(e){ UI.toast('تعذّر الحفظ، حاول تاني'); }
};
window.openAdminMerchantForm = ()=>{
  UI.openModal(`
    <div class="modal-head"><h3>تاجر جديد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>اسم المتجر</label><input id="amBusinessName" placeholder="مثال: سوبر ماركت الأمانة"></div>
    <div class="field"><label>اسم المسؤول</label><input id="amManagerName"></div>
    <div class="field"><label>رقم الهاتف</label><input id="amPhone" type="tel" placeholder="01xxxxxxxxx"></div>
    <div class="field"><label>رقم واتساب المتجر</label><input id="amWhatsapp" type="tel" placeholder="01xxxxxxxxx"></div>
    ${typePicker('amActivityType','',esc,Services.servicesEnabled(S.settings),null,Services.hiddenTypes(S.settings))}
    ${locationPicker('amLoc',{hood:true})}<div class="field"><label>العنوان التفصيلي</label><input id="amAddress"></div>
    ${MerchantPlans.mapField('amMap',{},esc)}
    <div class="field"><label>نبذة عن المتجر (اختياري)</label><textarea id="amDescription"></textarea></div>
    <div class="field"><label>نسبة عمولة المنصة لهذا التاجر (%) — اختياري</label><input id="amCommission" type="number" step="0.1" min="0" max="100" placeholder="افتراضي: ${S.settings.platformCommissionPercent}%"></div>
    ${StorePhoto.isOn(S.settings)?StorePhoto.fieldHTML('amPhoto','صورة المتجر (أو صورة شخصية لو مقدم خدمة)','',esc,true):''}
    <div class="divider"></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 8px">حساب دخول التاجر (اختياري، ويمكن إنشاؤه لاحقًا):</p>
    <div class="field"><label>اسم المستخدم (إنجليزي)</label><input id="amUser" dir="ltr" autocapitalize="none" style="text-align:right"></div>
    <div class="field"><label>كلمة المرور</label><input id="amPass" dir="ltr" style="text-align:right"></div>
    <button class="btn btn-primary" onclick="saveAdminMerchant()">حفظ وتفعيل التاجر</button>
  `);
};
window.saveAdminMerchant = async ()=>{
  let activityType;try{activityType=StoreTypes.read('amActivityType');}catch(e){UI.toast(e.message);return;}
  let mapPatch;try{mapPatch=MerchantPlans.mapLocationPatch(document.getElementById('amMap').value);}catch{UI.toast('أدخل رابط Google Maps صحيح');return;}
  let locationAddress;try{locationAddress=EgyptLocations.address('amLoc',document.getElementById('amAddress').value);}catch(e){UI.toast(e.message);return;}
  const businessName = document.getElementById('amBusinessName').value.trim();
  const phone = document.getElementById('amPhone').value.trim();
  const whatsappNumber = document.getElementById('amWhatsapp').value.trim() || phone;
  if(!businessName || !phone){ UI.toast('أدخل اسم المتجر ورقم الهاتف على الأقل'); return; }
  const photo=StorePhoto.isOn(S.settings)?StorePhoto.value('amPhoto',''):'';
  if(StorePhoto.isOn(S.settings)&&!StorePhoto.validNew(photo)){ UI.toast('الصورة مطلوبة: اختار صورة المتجر أو الصورة الشخصية'); return; }
  const merchantId = 'merch_' + uid();
  const commRaw = document.getElementById('amCommission').value;
  const commissionPercent = commRaw==='' ? null : Math.max(0, Math.min(100, parseFloat(commRaw)));
  await setDoc(doc(db,'merchants',merchantId), {
    id: merchantId, businessName,
    managerName: document.getElementById('amManagerName').value.trim(),
    email:'', activityType,
    categoryIds:'', address: locationAddress, ...mapPatch,
    description: document.getElementById('amDescription').value.trim(),
    logoUrl:photo, coverUrl:'', status:'ACTIVE', rating:4.8, totalOrdersCount:0,
    commissionPercent,
    ownerId: null, registeredAt: nowMs()
  });
  try{ await writeMerchantNumbers(merchantId,phone,whatsappNumber); }
  catch(e){ try{ await updateDoc(doc(db,'merchants',merchantId),{phone,whatsappNumber}); }catch(e2){ console.error(e2); } }
  // v290: المتجر بيتضاف مفعّل على طول، فلازم نسخته العامة تتنشر هنا — من غيرها بيتضاف وميبانش للزوار.
  const newPubOk=await syncPublicProfile(merchantId);
  const newPubWarn=newPubOk?'':' — بس صفحته العامة محتاجة تحديث، افتح «تعديل بيانات المتجر» واحفظ مرة تانية';
  const au = document.getElementById('amUser').value.trim(), ap = document.getElementById('amPass').value;
  if(au || ap){
    try{
      S.allMerchants = (S.allMerchants||[]).some(x=>x.id===merchantId) ? S.allMerchants : [...(S.allMerchants||[]), {id:merchantId, businessName, managerName:document.getElementById('amManagerName').value.trim(), phone}];
      await createMerchantAccount(merchantId, au, ap);
      UI.closeModal(); UI.toast('تمت إضافة التاجر وإنشاء حسابه ✅ (اسم المستخدم: '+au.toLowerCase()+')'+newPubWarn); return;
    }catch(err){ UI.toast('تمت إضافة التاجر لكن تعذر إنشاء الحساب: '+(err.message||err)); UI.closeModal(); return; }
  }
  UI.closeModal();
  UI.toast('تمت إضافة التاجر بنجاح ✅'+newPubWarn);
};
/* تعديل بيانات متجر من الإدارة — للمتاجر اللي ملهاش حساب تاجر (ownerId فاضي). */
window.openAdminStoreSettings = (mid)=>{
  const m=(S.allMerchants||[]).find(x=>x.id===mid); if(!m) return;
  const ph=phonesOf(m), loc=parseAdminStoreAddress(m.address||'');
  UI.openModal(`
    <div class="modal-head"><h3>تعديل بيانات المتجر — ${esc(m.businessName||'')}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.7;margin:0 0 10px">ده للمتاجر اللي ملهاش حساب دخول تاجر. لو للمتجر صاحب بحساب، يعدل من حسابه.</p>
    <div class="field"><label>اسم المتجر</label><input id="asName" value="${esc(m.businessName||'')}"></div>
    <div class="field"><label>وصف المتجر</label><textarea id="asDesc">${esc(m.description||'')}</textarea></div>
    <div style="display:flex;gap:10px">
      <div class="field" style="flex:1"><label>رقم التليفون</label><input id="asPhone" type="tel" dir="ltr" value="${esc(ph.phone||'')}"></div>
      <div class="field" style="flex:1"><label>رقم الواتساب</label><input id="asWa" type="tel" dir="ltr" value="${esc(ph.whatsappNumber||'')}"></div>
    </div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:0 0 8px">الأرقام بتتحفظ في مكان خاص ومش بتظهر للعميل. فاضي = من غير تغيير.</p>
    ${locationPicker('asLoc',{hood:true})}
    <div class="field"><label>تفاصيل العنوان</label><input id="asAddr" value="${esc(loc.details||'')}" placeholder="اسم الشارع أو علامة مميزة"></div>
    ${StorePhoto.isOn(S.settings)?StorePhoto.fieldHTML('asLogo',StorePhoto.labelFor(m,Services.isServiceProvider(m)),m.logoUrl,esc,false):`<div class="field"><label>رابط الشعار</label><input id="asLogo" value="${esc(m.logoUrl||'')}" placeholder="https://..."></div>`}
    <div style="display:flex;gap:10px">
      <div class="field" style="flex:1"><label>وقت الفتح</label><input id="asOpen" type="time" value="${esc(m.openTime||'09:00')}"></div>
      <div class="field" style="flex:1"><label>وقت الغلق</label><input id="asClose" type="time" value="${esc(m.closeTime||'23:00')}"></div>
    </div>
    <div class="field"><label>أيام الإجازة الأسبوعية</label><div id="asDays" style="display:flex;flex-wrap:wrap;gap:8px">${StoreHours.DAY_NAMES.map((n,i)=>`<label style="display:flex;align-items:center;gap:4px;font-size:12.5px"><input type="checkbox" value="${i}" ${(m.closedDays||[]).map(Number).includes(i)?'checked':''}> ${n}</label>`).join('')}</div></div>
    <div class="field"><label>حالة المتجر</label><select id="asTemp"><option value="0" ${m.temporarilyClosed===true?'':'selected'}>المتجر شغال</option><option value="1" ${m.temporarilyClosed===true?'selected':''}>مقفول مؤقتًا</option></select></div>
    <div class="field"><label>أقل قيمة للطلب (جنيه) — 0 يعني بدون حد أدنى</label><input id="asMin" type="number" min="0" step="1" value="${m.minOrderAmount||0}"></div>
    <div class="field"><label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="asPlatform" style="width:auto" ${m.platformStore===true?'checked':''}> متجر تابع للموقع (يظهر لكل المحافظات واشتراكه دائم)</label><p style="font-size:11.5px;color:var(--ink-soft);margin:4px 0 0">مش محتاج اشتراك ولا تجديد، وبيظهر لكل العملاء مهما كانت منطقتهم.</p></div>
    <button class="btn btn-primary" onclick="saveAdminStoreSettings('${mid}')">حفظ</button>
  `);
  // تعبئة المحافظة والمنطقة والحي من العنوان المحفوظ
  const gov=document.getElementById('asLocGov');
  if(gov&&loc.governorate){ gov.value=loc.governorate; EgyptLocations.changeGovernorate('asLoc'); }
  const areaEl=document.getElementById('asLocArea');
  if(areaEl&&loc.area){
    if([...areaEl.options].some(o=>o.value===loc.area)) areaEl.value=loc.area;
    else { areaEl.value='__other__'; const otherEl=document.getElementById('asLocOther'); if(otherEl) otherEl.value=loc.area; }
    EgyptLocations.changeArea('asLoc');
  }
  const hoodEl=document.getElementById('asLocHood');
  if(hoodEl&&loc.neighborhood) hoodEl.value=loc.neighborhood;
};
window.saveAdminStoreSettings = async (mid)=>{
  const m=(S.allMerchants||[]).find(x=>x.id===mid); if(!m) return;
  const {errors,patch:basePatch}=buildAdminStorePatch({
    businessName:document.getElementById('asName').value,
    description:document.getElementById('asDesc').value,
    openTime:document.getElementById('asOpen').value,
    closeTime:document.getElementById('asClose').value,
    closedDays:[...document.querySelectorAll('#asDays input:checked')].map(x=>x.value),
    temporarilyClosed:document.getElementById('asTemp').value==='1',
    minOrderAmount:document.getElementById('asMin').value
  });
  if(errors.length){ UI.toast(errors[0]); return; }
  const contact=buildAdminStoreContact({phone:document.getElementById('asPhone').value, whatsappNumber:document.getElementById('asWa').value});
  if(contact.errors.length){ UI.toast(contact.errors[0]); return; }
  let addressText; try{ addressText=EgyptLocations.address('asLoc',document.getElementById('asAddr').value); }catch(e){ UI.toast(e.message); return; }
  const addr=adminStoreAddressParts(parseAdminStoreAddress(addressText));
  if(addr.errors.length){ UI.toast(addr.errors[0]); return; }
  const logoEl=document.getElementById('asLogo');
  const logoUrl=StorePhoto.isOn(S.settings)?StorePhoto.value('asLogo',m.logoUrl):(logoEl?logoEl.value.trim():(m.logoUrl||''));
  const patch={...basePatch, address:addressText, logoUrl, platformStore:document.getElementById('asPlatform').checked===true};
  await updateDoc(doc(db,'merchants',mid),patch);
  if(contact.phone){
    try{ await writeMerchantNumbers(mid,contact.phone,contact.whatsappNumber||contact.phone); await updateDoc(doc(db,'merchants',mid),{phone:deleteField(),whatsappNumber:deleteField()}); }
    catch(e){ console.warn('merchant numbers write failed',e); }
  }
  const next={...m,...patch};
  if(next.status==='ACTIVE'){ try{ await setDoc(doc(db,'publicMerchantProfiles',mid),publicMerchantData(next)); }catch(e){ console.warn('public profile sync failed',e); } }
  try{ await logAudit('تعديل بيانات متجر من الإدارة', mid); }catch(e){}
  UI.closeModal(); UI.toast('تم حفظ بيانات المتجر ✅ '+adminStoreSummary(patch));
};
window.openMerchantActivity = (id)=>{
  if(!isSuperAdmin()) return;
  const m = S.allMerchants.find(x=>x.id===id); if(!m) return;
  UI.openModal(`
    <div class="modal-head"><h3>نوع النشاط — ${esc(m.businessName)}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin-bottom:12px;line-height:1.7">الحالي: <b>${esc(m.activityType||'—')}</b>. جدول الحجوزات والمواعيد بيظهر بس لو النوع من أنواع الخدمات (عيادات، مدرسين، صيانة منزلية، تدريب بدني، صالونات، تنظيف، نقل، سيارات، تصوير وحفلات، رعاية، بيطري).</p>
    ${typePicker('maActivityType',m.activityType||'',esc,true,null,Services.hiddenTypes(S.settings))}
    <button class="btn btn-primary" onclick="saveMerchantActivity('${id}')">حفظ</button>`);
};
window.saveMerchantActivity = async (id)=>{
  if(!isSuperAdmin()) return;
  let activityType; try{ activityType=StoreTypes.read('maActivityType'); }catch(e){ UI.toast(e.message); return; }
  await updateDoc(doc(db,'merchants',id),{activityType});
  await logAudit('تعديل نوع نشاط متجر', id+' → '+activityType);
  // v290: نوع النشاط ظاهر في البروفايل العام، فبيتزامن مع التعديل وإلا صفحة المتجر تطفى
  const actPubOk=await syncPublicProfile(id);
  UI.closeModal(); UI.toast(actPubOk?'تم تحديث نوع النشاط ✅':'تم تحديث نوع النشاط، لكن الصفحة العامة محتاجة تحديث. جرّب تحفظ تاني.');
};
window.openMerchantCommission = (id)=>{
  if(MerchantPlans.isNewMerchant(S.allMerchants.find(m=>m.id===id))){UI.toast('عمولة الباقة الجديدة ثابتة: الطلبات 2% والتعريفية بدون طلبات. النسبة القديمة محفوظة للتسويات السابقة.');return;}
  const m = S.allMerchants.find(x=>x.id===id);
  if(!m) return;
  UI.openModal(`
    <div class="modal-head"><h3>نسبة العمولة — ${esc(m.businessName)}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin-bottom:12px;line-height:1.7">دي نسبة عمولة المنصة اللي بتتخصم من مستحقات هذا التاجر أسبوعيًا. اتركها فاضية عشان يتم استخدام النسبة الافتراضية للمنصة (${S.settings.platformCommissionPercent}%).</p>
    <div class="field"><label>نسبة العمولة (%)</label><input id="mcPercent" type="number" step="0.1" min="0" max="100" value="${m.commissionPercent!=null?m.commissionPercent:''}" placeholder="افتراضي: ${S.settings.platformCommissionPercent}%"></div>
    <button class="btn btn-primary" onclick="saveMerchantCommission('${id}')">حفظ</button>
  `);
};
window.saveMerchantCommission = async (id)=>{
  const raw = document.getElementById('mcPercent').value;
  const commissionPercent = raw==='' ? null : Math.max(0, Math.min(100, parseFloat(raw)));
  await updateDoc(doc(db,'merchants',id), {commissionPercent});
  UI.closeModal();
  UI.toast('تم تحديث نسبة العمولة');
};
window.openRejectMerchant = (id)=>{
  if(S.role!=='admin') return;
  const m = S.allMerchants.find(x=>x.id===id);
  if(!m || m.status!=='PENDING') return;
  UI.openModal(`<div class="modal-head"><h3>رفض طلب انضمام متجر</h3><button class="modal-close" aria-label="إغلاق" onclick="UI.closeModal()">×</button></div>
    <p style="line-height:1.8">${esc(m.businessName)}. المتجر مش هيظهر للعملاء. تقدر ترجّع الطلب للمراجعة بعدين.</p>
    <div class="field"><label for="merchantRejectReason">سبب الرفض</label><textarea id="merchantRejectReason" maxlength="500" required></textarea></div>
    <button class="btn btn-danger" id="merchantRejectConfirm" onclick="confirmRejectMerchant('${id}')">تأكيد الرفض</button>`);
};
window.confirmRejectMerchant = async (id)=>{
  if(S.role!=='admin' || S.merchantReviewBusy) return;
  const m = S.allMerchants.find(x=>x.id===id);
  const reason = (document.getElementById('merchantRejectReason')?.value||'').trim();
  if(!m || m.status!=='PENDING') return;
  if(!reason){ UI.toast('اكتب سبب الرفض أولًا'); return; }
  S.merchantReviewBusy = true;
  const button = document.getElementById('merchantRejectConfirm'); if(button) button.disabled = true;
  try{
    await updateDoc(doc(db,'merchants',id), {status:'REJECTED',rejectionReason:reason.slice(0,500)});
    try{ await deleteDoc(doc(db,'publicMerchantProfiles',id)); }catch(e){} // احتياط: متجر مرفوض مالوش بروفايل عام
    await logAudit('رفض طلب انضمام متجر', id+' — '+reason.slice(0,500));
    UI.closeModal(); UI.toast('تم رفض الطلب، ويمكن إعادته للمراجعة');
  }catch(e){ UI.toast('تعذّر رفض الطلب، تحقق من الصلاحيات وحاول مرة أخرى'); }
  finally{ S.merchantReviewBusy = false; if(button) button.disabled = false; }
};
window.returnMerchantToReview = async (id)=>{
  if(S.role!=='admin' || S.merchantReviewBusy) return;
  const m = S.allMerchants.find(x=>x.id===id);
  if(!m || m.status!=='REJECTED') return;
  if(!await uiConfirm('إعادة طلب المتجر للمراجعة؟ سيظل غير ظاهر للعملاء حتى التفعيل.')) return;
  S.merchantReviewBusy = true;
  try{
    await updateDoc(doc(db,'merchants',id), {status:'PENDING',rejectionReason:null});
    await logAudit('إعادة متجر للمراجعة', id); UI.toast('تمت إعادة الطلب للمراجعة');
  }catch(e){ UI.toast('تعذّرت إعادة الطلب للمراجعة، تحقق من الصلاحيات'); }
  finally{ S.merchantReviewBusy = false; }
};
window.pubBackfillAll=async()=>{
  if(S.role!=='admin') return;
  const list=(S._rawMerchants||[]), plan=Pub.backfillPlan(list,nowMs());
  if(!plan.publish.length){ UI.toast('مفيش أنشطة مفعّلة'); return; }
  if(!await uiConfirm('نشر بروفايل عام لـ'+plan.publish.length+' نشاط؟')) return;
  let ok=0;
  for(let i=0;i<plan.publish.length;i+=400){
    const batch=writeBatch(db);
    plan.publish.slice(i,i+400).forEach(p=>batch.set(doc(db,'publicMerchantProfiles',p.id),p.data));
    try{ await batch.commit(); ok+=Math.min(400,plan.publish.length-i); }
    catch(e){ UI.toast('وقفت عند '+ok+' — '+((e&&e.code)||'خطأ')); break; }
  }
  if(ok) UI.toast('اتنشر '+ok+' بروفايل عام ✅');
};
window.setMerchantStatus = async (id,status)=>{
  if(status==='ACTIVE'){ const mm=(S.allMerchants||[]).find(x=>x.id===id); if(mm){ try{ await sealMerchant(mm,{publish:false}); }catch(e){ console.warn('seal on approve',e); } } }
  await updateDoc(doc(db,'merchants',id), {status});
  // v31: أول ما النشاط يتفعّل، بروفايله العام بيتنشر (عشان الزائر والعميل يشوفوه من غير قراءة merchants)
  if(status==='ACTIVE'){ try{ const d=await getDoc(doc(db,'merchants',id)); if(d.exists()) await setDoc(doc(db,'publicMerchantProfiles',id), publicMerchantData({...d.data(),id})); }catch(e){} }
  // أول ما النشاط يخرج من ACTIVE (تعليق/رفض/مراجعة) البروفايل العام بيتشال، عشان مايفضلش مقروء للعامة وهو مش موافق عليه
  else { try{ await deleteDoc(doc(db,'publicMerchantProfiles',id)); }catch(e){} }
  await logAudit('تغيير حالة تاجر', `${id} → ${MERCHANT_STATUS[status].label}`); UI.toast('تم تحديث حالة التاجر إلى: '+MERCHANT_STATUS[status].label); };
window.removeMerchant = async (id)=>{
  if(!isSuperAdmin()){ UI.toast('حذف التجار متاح لإدارة الموقع فقط'); return; }
  if(await uiConfirm('حذف هذا التاجر نهائيًا من المنصة؟')){
    // البروفايل العام بيتشال الأول، عشان مايفضلش بروفايل لمتجر محذوف
    try{ await deleteDoc(doc(db,'publicMerchantProfiles',id)); }catch(e){}
    await deleteDoc(doc(db,'merchants',id));
    await logAudit('حذف تاجر', id);
    UI.toast('تم حذف التاجر');
  }
};


/* ================= حسابات التجار باسم مستخدم (يحددها الأدمن) =================
   Firebase Auth بيدخل بالإيميل، فاسم المستخدم بيتحوّل داخليًا لإيميل شكلي username@users.alababak.app.
   الأدمن بينشئ الحساب من نسخة Firebase ثانوية عشان جلسته ما تتأثرش. كلمة المرور لا تُخزَّن في أي مكان. */
const USERNAME_DOMAIN = 'users.alababak.app';
const toLoginEmail = (v)=>{ v=(v||'').trim(); return v.includes('@') ? v : v.toLowerCase()+'@'+USERNAME_DOMAIN; };
const validUsername = (u)=>/^[a-z0-9._-]{3,30}$/.test(u);
async function createMerchantAccount(merchantId, username, password){
  username = (username||'').trim().toLowerCase();
  if(!validUsername(username)) throw new Error('اسم المستخدم لازم يكون 3-30 حرف إنجليزي صغير أو أرقام أو . _ -');
  const policyError=passwordError(password);if(policyError)throw new Error(policyError);
  const m = S.allMerchants.find(x=>x.id===merchantId);
  if(!m) throw new Error('المتجر غير موجود');
  const email = username+'@'+USERNAME_DOMAIN;
  const secApp = initializeApp(firebaseConfig, 'sec_'+uid());
  let newUid;
  try{
    const secAuth = getAuth(secApp);
    const cred = await createUserWithEmailAndPassword(secAuth, email, password);
    newUid = cred.user.uid;
    await signOut(secAuth);
  }catch(err){
    if((err.code||'').includes('email-already-in-use')) throw new Error('اسم المستخدم ده مستخدم بالفعل، اختر غيره');
    if((err.code||'').includes('weak-password')) throw new Error('كلمة المرور ضعيفة');
    throw err;
  }
  // لو كان للمتجر حساب قديم: نشيل صلاحيته (الحساب القديم مش بيتحذف من Firebase، بس مبقاش تاجر)
  if(m.ownerId && m.ownerId!==newUid){ try{ await updateDoc(doc(db,'users',m.ownerId), { role:'CUSTOMER', merchantId:null }); }catch(e){} }
  const accountCode=(await newReferralCode(newUid)).replace(/^MK-/,'').slice(-6);
  await setDoc(doc(db,'users',newUid), {
    id:newUid, firstName:(m.managerName||m.businessName||'تاجر'), lastName:'', phone:phonesOf(m).phone||'', email, username,
    role:'MERCHANT', merchantId, deliveryAgentId:null, loyaltyPoints:0, referralCode:accountCode,
    createdAt:nowMs(), createdByAdmin:true
  });
  await updateDoc(doc(db,'merchants',merchantId), { ownerId:newUid, ownerUsername:username });
  await logAudit('إنشاء حساب دخول لتاجر', `${merchantId} — ${username}`);
  return { username };
}
window.openMerchantAccount = (mid)=>{
  const m = S.allMerchants.find(x=>x.id===mid); if(!m) return;
  const gen = generateAccountPassword();
  UI.openModal(`
    <div class="modal-head"><h3>حساب دخول «${esc(m.businessName)}»</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    ${m.ownerId?`<div class="hint-box" style="margin-bottom:12px"><i class="fa-solid fa-triangle-exclamation"></i> المتجر له حساب حالي${m.ownerUsername?` (<b dir="ltr">${esc(m.ownerUsername)}</b>)`:''}. إنشاء حساب جديد هيشيل صلاحية التاجر من القديم.</div>`:''}
    <div class="field"><label>اسم المستخدم (إنجليزي)</label><input id="maUser" dir="ltr" autocapitalize="none" placeholder="مثال: alnoor.market" style="text-align:right"></div>
    <p class="password-hint">${PASSWORD_HINT}</p><div class="field"><label>كلمة المرور</label><div style="display:flex;gap:8px"><input id="maPass" dir="ltr" value="${gen}" style="flex:1;text-align:right"><button class="btn btn-ghost btn-sm" style="width:auto" onclick="document.getElementById('maPass').value=generateAccountPassword()"><i class="fa-solid fa-rotate"></i></button></div></div>
    <p style="font-size:12px;color:var(--ink-soft);line-height:1.7">كلمة المرور بتظهر مرة واحدة بس بعد الإنشاء — انسخها وابعتها للتاجر. التاجر يقدر يغيّرها من «متجري».</p>
    <button class="btn btn-primary" id="maBtn" onclick="saveMerchantAccount('${mid}')">إنشاء الحساب</button>
    ${m.ownerId ? `<button class="btn btn-ghost" style="margin-top:10px" onclick="resetMerchantPassword('${m.ownerId}')"><i class="fa-solid fa-key"></i> إرسال رابط تغيير كلمة المرور</button>`:''}`);
};
/* تغيير كلمة مرور حساب تاجر: من غير مفتاح خدمة فايربيز مفيش طريقة آمنة إننا نحدد كلمة سر بنفسنا،
   فبنبعت للمستخدم رابط رسمي من فايربيز وهو اللي يحدد كلمة السر الجديدة. الحسابات اللي مالها بريد مش ممكن تتفعل كده. */
window.resetMerchantPassword = async (userId)=>{
  if(!isSuperAdmin()) return;
  const u = (S.allUsers||[]).find(x=>(x._id||x.id)===userId);
  const email = u && u.email ? String(u.email).trim() : '';
  if(!email){ UI.toast('الحساب ده مالوش بريد إلكتروني — مش ممكن نبعتله رابط تغيير كلمة السر. ضيفله بريد من بيانات العضو الأول.'); return; }
  if(!await uiConfirm(`هنبعت رابط تغيير كلمة السر على بريد ${email}. المستخدم هو اللي هيحدد كلمة السر الجديدة. نكمل؟`)) return;
  try{ await sendPasswordResetEmail(auth, email); UI.toast('اتبعت رابط تغيير كلمة السر على '+email+' ✅'); }
  catch(e){ UI.toast('⚠️ تعذر إرسال الرابط: '+(e.code||e.message||e)); }
};
window.saveMerchantAccount = async (mid)=>{
  const btn = document.getElementById('maBtn'); btn.disabled = true;
  const u = document.getElementById('maUser').value, pw = document.getElementById('maPass').value;
  try{
    const r = await createMerchantAccount(mid, u, pw);
    window._lastCred = 'اسم المستخدم: '+r.username+'\nكلمة المرور: '+pw;
    UI.openModal(`
      <div class="modal-head"><h3>تم إنشاء الحساب ✅</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="card" style="line-height:2.2"><div>اسم المستخدم: <b dir="ltr">${esc(r.username)}</b></div><div>كلمة المرور: <b dir="ltr">${esc(pw)}</b></div></div>
      <button class="btn btn-primary" style="margin-top:12px" onclick="copyText(window._lastCred)"><i class="fa-solid fa-copy"></i> نسخ البيانات</button>
      <p style="font-size:12px;color:var(--danger);margin-top:10px">احفظها الآن — مش هتظهر تاني.</p>`);
  }catch(err){ btn.disabled = false; UI.toast('⚠️ '+(err&&err.message?err.message:err)); }
};
window.copyText = window.copyText || (async (t)=>{ try{ await navigator.clipboard.writeText(t); UI.toast('تم النسخ ✅'); }catch(e){ UI.toast(t); } });
window.generateAccountPassword=generateAccountPassword;
window.updatePasswordChecklist=(input,target)=>{
  const el=document.getElementById(target);if(el)el.innerHTML=passwordChecklist(input.value);
};
window.openChangePassword = ()=>{
  UI.openModal(`
    <div class="modal-head"><h3>تغيير كلمة المرور</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>كلمة المرور الحالية</label><input id="cpOld" type="password" autocomplete="current-password"></div>
    <div class="field"><label for="cpNew">كلمة المرور الجديدة</label><input id="cpNew" type="password" minlength="8" autocomplete="new-password" aria-describedby="cpHint cpChecks cpError" oninput="updatePasswordChecklist(this,'cpChecks')"><p id="cpHint" class="password-hint">${PASSWORD_HINT}</p><div id="cpChecks">${passwordChecklist('')}</div><p id="cpError" class="password-error" role="alert"></p></div>
    <button class="btn btn-primary" onclick="saveChangePassword()">حفظ</button>`);
};
window.saveChangePassword = async ()=>{
  const oldP = document.getElementById('cpOld').value, newP = document.getElementById('cpNew').value;
  const policyError=passwordError(newP),error=document.getElementById('cpError');
  if(error)error.textContent=policyError;
  if(policyError){document.getElementById('cpNew').focus();return;}
  try{
    const u = auth.currentUser;
    await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, oldP));
    await updatePassword(u, newP);
    UI.closeModal(); UI.toast('تم تغيير كلمة المرور ✅');
  }catch(err){
    if((err.code||'').includes('weak-password')||(err.code||'').includes('password-does-not-meet-requirements')){if(error)error.textContent='كلمة المرور لا تطابق شروط الأمان. '+PASSWORD_HINT;return;}
    UI.toast((err.code||'').includes('invalid-credential')||(err.code||'').includes('wrong-password') ? 'كلمة المرور الحالية غير صحيحة' : '⚠️ تعذر التغيير: '+(err.message||err));
  }
};

window.openLinkMerchantUser = (merchantId)=>{
  const m = S.allMerchants.find(x=>x.id===merchantId);
  const candidates = (S.allUsers||[]).filter(u=>(u.role||'').toUpperCase()!=='ADMIN');
  if(!candidates.length){ UI.toast('لا يوجد مستخدمين مسجّلين لربطهم بعد'); return; }
  UI.openModal(`
    <div class="modal-head"><h3>ربط حساب دخول بـ«${esc(m?m.businessName:'')}»</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin-bottom:12px">اختار حساب الشخص اللي هيدير المتجر. لما تكمل، دوره هيتغير لـ«تاجر».</p>
    <div class="field"><label>المستخدم</label>
      <select id="lmuUser">${candidates.map(u=>`<option value="${u._id}">${esc((u.firstName||'')+' '+(u.lastName||''))} — ${esc(u.email||u.phone||'')}${(u.role||'').toUpperCase()==='MERCHANT'?' (تاجر حاليًا)':''}</option>`).join('')}</select>
    </div>
    <button class="btn btn-primary" onclick="linkMerchantUser('${merchantId}')">ربط الحساب</button>
  `);
};
window.linkMerchantUser = async (merchantId)=>{
  const uidSel = document.getElementById('lmuUser').value;
  if(!uidSel) return;
  try{
    await updateDoc(doc(db,'users',uidSel), { role:'MERCHANT', merchantId });
    await updateDoc(doc(db,'merchants',merchantId), { ownerId: uidSel });
    UI.closeModal();
    UI.toast('تم ربط الحساب بالمتجر بنجاح ✅');
  }catch(err){
    console.error('linkMerchantUser failed', err);
    UI.toast('⚠️ فشل الربط: ' + (err&&err.message?err.message:err));
  }
};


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
window.openCategoryForm = (cid)=>{
  const c = cid ? S.categories.find(x=>x.id===cid) : null;
  UI.openModal(`
    <div class="modal-head"><h3>${c?'تعديل القسم':'قسم جديد'}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>اسم القسم</label><input id="cfName" value="${c?esc(c.name):''}"></div>
    <div class="field"><label>الوصف</label><input id="cfDesc" value="${c?esc(c.description||''):''}"></div>
    <div class="field"><label>إيموجي مميز</label><input id="cfIcon" placeholder="🛍️" value="${c?esc(c.iconEmoji||'🛍️'):'🛍️'}"></div>
    <div class="field"><label>ترتيب الظهور</label><input id="cfOrder" type="number" value="${c?c.displayOrder||1:S.categories.length+1}"></div>
    <button class="btn btn-primary" onclick="saveCategory(${c?`'${c.id}'`:'null'})">${c?'حفظ التعديلات':'إضافة'}</button>
  `);
};
window.saveCategory = async (cid)=>{
  const name = document.getElementById('cfName').value.trim();
  if(!name){ UI.toast('أدخل اسم القسم'); return; }
  const data = {
    name, description:document.getElementById('cfDesc').value.trim(),
    iconEmoji:document.getElementById('cfIcon').value.trim()||'🛍️',
    displayOrder: parseInt(document.getElementById('cfOrder').value)||1
  };
  if(cid){
    await updateDoc(doc(db,'categories',cid), data);
    UI.toast('تم حفظ التعديلات');
  } else {
    const id = 'cat_'+uid();
    await setDoc(doc(db,'categories',id), {id, isActive:true, ...data});
    UI.toast('تمت إضافة القسم');
  }
  UI.closeModal();
};
window.removeCategory = async (id)=>{ if(await uiConfirm('حذف هذا القسم؟')){ await deleteDoc(doc(db,'categories',id)); UI.toast('تم حذف القسم'); } };
window.toggleCategoryActive = async (id, cur)=>{ await updateDoc(doc(db,'categories',id), {isActive:!cur}); UI.toast(!cur?'تم تفعيل القسم':'تم تعطيل القسم'); };

window.openAdminProductForm = (pid)=>{
  const p = pid ? S.products.find(x=>x.id===pid) : null;
  if(!S.allMerchants.length){
    UI.openModal(`
      <div class="modal-head"><h3>لا يوجد تجار بعد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
      <p style="font-size:13.5px;color:var(--ink-soft);line-height:1.7">لازم يكون عندك تاجر واحد على الأقل مسجّل بالنظام قبل ما تضيف منتج، لأن كل منتج لازم يكون مرتبط بتاجر معيّن.</p>
      <button class="btn btn-primary" style="margin-top:10px" onclick="UI.closeModal();openAdminMerchantForm()"><i class="fa-solid fa-plus"></i> إضافة تاجر الآن</button>
    `);
    return;
  }
  UI.openModal(`
    <div class="modal-head"><h3>${p?'تعديل المنتج':'منتج جديد'}</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>التاجر</label><select id="apfMerchant" ${p?'disabled':''}>${S.allMerchants.map(m=>`<option value="${m.id}" ${p&&p.merchantId===m.id?'selected':''}>${esc(m.businessName)}</option>`).join('')}</select></div>
    <div class="field"><label>اسم المنتج</label><input id="apfTitle" value="${p?esc(p.title):''}"></div>
    <div class="field"><label>الوصف</label><textarea id="apfDesc">${p?esc(p.description||''):''}</textarea></div>
    <div class="field"><label>القسم</label><select id="apfCat">${S.categories.map(c=>`<option value="${c.id}" ${p&&p.categoryId===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
    <div style="display:flex;gap:10px">
      <div class="field" style="flex:1"><label>السعر</label><input id="apfPrice" type="number" min="0.01" step="0.01" value="${p?p.price:''}"></div>
      <div class="field" style="flex:1"><label>السعر قبل الخصم</label><input id="apfOldPrice" type="number" min="0" step="0.01" value="${p&&p.oldPrice?p.oldPrice:''}"></div>
    </div>
    <div class="field"><label>الكمية بالمخزون</label><input id="apfStock" type="number" min="0" value="${p?p.stock:50}"></div>
    ${optionsEditorHTML('apfOptions', Options.optionsOf(p))}
    ${StorePhoto.productFieldHTML('apfImg',p?p.imageUrl:'',esc)}
    <div class="field"><label>حجم الصورة للعميل</label><select id="apfImgSize"><option value="small"${p&&p.imageSize!=='large'||!p?' selected':''}>صغيرة (جنب الاسم)</option><option value="large"${p&&p.imageSize==='large'?' selected':''}>كبيرة (فوق الاسم)</option></select></div>
    <div class="divider"></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 10px"><i class="fa-solid fa-people-group"></i> تجميعة الجيران (اختياري)</p>
    <div style="display:flex;gap:10px">
      <div class="field" style="flex:1"><label>نسبة خصم التجميعة %</label><input id="apfGroupDiscount" type="number" min="0" max="90" value="${p&&p.groupDiscountPercent?p.groupDiscountPercent:0}" placeholder="0 = معطّل"></div>
      <div class="field" style="flex:1"><label>الحد الأدنى للمشاركين</label><input id="apfGroupMin" type="number" min="2" value="${p&&p.groupMinParticipants?p.groupMinParticipants:3}"></div>
    </div>
    <button class="btn btn-primary" onclick="saveAdminProduct(${p?`'${p.id}'`:'null'})">${p?'حفظ التعديلات':'إضافة المنتج'}</button>
  `);
};
window.saveAdminProduct = async (pid)=>{
  const title = document.getElementById('apfTitle').value.trim();
  let price = parseFloat(document.getElementById('apfPrice').value) || 0;
  const optRes = optionsFromEditor('apfOptions');
  if(!optRes.ok){ UI.toast(optRes.error); return; }
  const optList = optRes.options;
  if(optList.length) price = Math.min(...optList.map(o=>o.price));
  if(!title || !(price>0)){ UI.toast(optList.length?'اكتب اسم المنتج':'أدخل اسم وسعر المنتج (السعر أكبر من صفر)'); return; }
  { const _st=document.getElementById('apfStock').value, _op=document.getElementById('apfOldPrice').value;
    if(_st!=='' && !(parseInt(_st)>=0)){ UI.toast('الكمية لازم تكون صفر أو أكتر'); return; }
    if(_op!=='' && !(parseFloat(_op)>=0)){ UI.toast('السعر قبل الخصم لازم يكون صفر أو أكتر'); return; } }
  const oldPrice = parseFloat(document.getElementById('apfOldPrice').value) || null;
  const discountPercent = oldPrice && oldPrice>price ? Math.round(((oldPrice-price)/oldPrice)*100) : 0;
  const data = {
    title, description:document.getElementById('apfDesc').value.trim(),
    categoryId:document.getElementById('apfCat').value, price, oldPrice, discountPercent,
    stock: optList.length ? optList.reduce((a,o)=>a+o.stock,0) : (parseInt(document.getElementById('apfStock').value)||0),
    options: optList,
    groupDiscountPercent: parseInt(document.getElementById('apfGroupDiscount').value)||0,
    groupMinParticipants: parseInt(document.getElementById('apfGroupMin').value)||3,
    imageUrl: StorePhoto.productImage('apfImg', document.getElementById('apfImg').value)
  };
  const bigImg = document.getElementById('apfImgSize').value==='large';
  if(pid){
    await updateDoc(doc(db,'products',pid), {...data, imageSize: bigImg ? 'large' : deleteField()});
    UI.toast('تم حفظ التعديلات');
  } else {
    const merchantId = document.getElementById('apfMerchant').value;
    if(bigImg) data.imageSize = 'large';
    if(!merchantId){ UI.toast('اختر التاجر'); return; }
    const id = 'prod_' + uid();
    await setDoc(doc(db,'products',id), {id, merchantId, isActive:true, isPopular:false, isNew:true, rating:4.7, createdAt:Date.now(), ...data});
    UI.toast('تمت إضافة المنتج بنجاح');
  }
  UI.closeModal();
};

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

// تحصيل العربون بيحصل بره الموقع؛ الأدمن بيسجل المبلغ والتاريخ ومين أكده.
window.adminDepositConfirm=orderId=>{
  const o=(S.allOrders||[]).find(x=>x.id===orderId); if(!o) return;
  const due=orderDepositDue(o);
  UI.openModal(`<div class="modal-head"><h3>تأكيد تحصيل العربون</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <p class="location-note" style="margin:0 0 12px">التحصيل بيتم بره الموقع (فودافون كاش/إنستاباي/تحويل). اكتب المبلغ اللي وصل فعلاً — والطلب ما يبدأش تنفيذ غير بعد كده.</p>
    <div class="field"><label>المبلغ اللي اتحصّل (جنيه)</label><input id="depAmt" type="number" inputmode="decimal" min="1" step="1" value="${due>0?due:''}"></div>
    <div class="field"><label>طريقة التحصيل</label><input id="depMethod" maxlength="120" value="${esc(depositMethodsText())}"></div>
    <button class="btn btn-primary" onclick="adminDepositSave('${esc(orderId)}')">اتحصّل — ابدأ التنفيذ</button>`);
};
window.adminDepositSave=async orderId=>{
  if(S.role!=='admin') return;
  const v=Designs.validatePrice((document.getElementById('depAmt')||{}).value);
  if(!v.ok){ UI.toast(v.error); return; }
  const method=String((document.getElementById('depMethod')||{}).value||'').trim().slice(0,120);
  const name=((S.profile&&((S.profile.firstName||'')+' '+(S.profile.lastName||'')))||'').trim();
  try{
    await setDoc(doc(db,'orders',orderId),{depositStatus:Designs.DEPOSIT_STATUS.PAID, depositPaidAmount:v.price, depositPaidAt:nowMs(), depositConfirmedBy:S.user.uid, depositConfirmedByName:name, depositMethod:method},{merge:true});
    await logAudit('تأكيد عربون طلب', '#'+orderId+' — '+v.price);
    UI.toast('اتسجل العربون ✅');
    UI.closeModal(); renderMain();
  }catch(e){ UI.toast('تعذّر التسجيل: '+(e.code||e.message)); }
};

/* ================= أكواد الخصم (الكوبونات) ================= */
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
window.openCouponForm = ()=>{
  UI.openModal(`
    <div class="modal-head"><h3>كوبون خصم جديد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>كود الكوبون</label><input id="cpCode" placeholder="مثال: WELCOME10" style="text-transform:uppercase"></div>
    <div class="field"><label>نوع الخصم</label>
      <select id="cpType"><option value="PERCENT">نسبة مئوية (%)</option><option value="FIXED">مبلغ ثابت (جنيه)</option></select>
    </div>
    <div class="field"><label>قيمة الخصم</label><input id="cpValue" type="number" step="0.5" min="0"></div>
    <div class="field"><label>حد أدنى لقيمة السلة (اختياري)</label><input id="cpMinOrder" type="number" step="1" min="0" placeholder="0 = بدون حد أدنى"></div>
    <div class="field"><label>أقصى عدد مرات استخدام (اختياري)</label><input id="cpMaxUses" type="number" step="1" min="0" placeholder="اتركه فاضي لاستخدام غير محدود"></div>
    <div class="field"><label>تاريخ الانتهاء (اختياري)</label><input id="cpExpiry" type="date"></div>
    <p style="font-size:12px;color:var(--ink-soft);margin-bottom:12px;line-height:1.7"><i class="fa-solid fa-circle-info"></i> الخصم بيتحمّله المنصة، وبيتخصم من إجمالي فاتورة العميل فقط — مستحقات التاجر الأسبوعية (التسويات) بتفضل محسوبة على السعر الأصلي كامل بدون تأثر بالكوبون.</p>
    <button class="btn btn-primary" onclick="saveCoupon()">إنشاء الكوبون</button>
  `);
};
window.saveCoupon = async ()=>{
  if(!isSuperAdmin()){ UI.toast('إنشاء الكوبونات متاح لإدارة الموقع فقط'); return; }
  const code = document.getElementById('cpCode').value.trim().toUpperCase();
  const value = parseFloat(document.getElementById('cpValue').value);
  if(!code || !value || value<=0){ UI.toast('أدخل كود الكوبون وقيمة خصم صحيحة'); return; }
  const existing = (S.allCoupons||[]).find(c=>c.code===code);
  if(existing){ UI.toast('يوجد كوبون بنفس الكود بالفعل'); return; }
  const type = document.getElementById('cpType').value;
  if(type==='PERCENT' && value>100){ UI.toast('نسبة الخصم لا يمكن أن تتجاوز 100%'); return; }
  const minOrderAmount = Math.max(0, parseFloat(document.getElementById('cpMinOrder').value)||0);
  const maxUsesRaw = document.getElementById('cpMaxUses').value;
  const maxUses = maxUsesRaw ? Math.max(1, parseInt(maxUsesRaw)) : null;
  const expiryRaw = document.getElementById('cpExpiry').value;
  const expiresAt = expiryRaw ? new Date(expiryRaw+'T23:59:59').getTime() : null;
  await setDoc(doc(db,'coupons',code), {
    code, type, value, minOrderAmount, maxUses, usedCount:0, expiresAt, isActive:true, createdAt: nowMs()
  });
  await logAudit('إنشاء كوبون', code);
  UI.closeModal();
  UI.toast('تم إنشاء الكوبون بنجاح ✅');
};
window.setCouponActive = async (code, isActive)=>{
  if(!isSuperAdmin()){ UI.toast('هذا الإجراء متاح لإدارة الموقع فقط'); return; }
  await updateDoc(doc(db,'coupons',code), {isActive});
  await logAudit(isActive?'تفعيل كوبون':'إيقاف كوبون', code);
  UI.toast(isActive?'تم تفعيل الكوبون':'تم إيقاف الكوبون');
};
window.removeCouponAdmin = async (code)=>{
  if(!isSuperAdmin()){ UI.toast('هذا الإجراء متاح لإدارة الموقع فقط'); return; }
  if(await uiConfirm('حذف هذا الكوبون نهائيًا؟')){
    await deleteDoc(doc(db,'coupons',code));
    await logAudit('حذف كوبون', code);
    UI.toast('تم حذف الكوبون');
  }
};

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
  const delivered = subs.filter(s=>s.status==='DELIVERED');
  if(!delivered.length) return emptyState('fa-chart-pie','لا توجد بيانات كافية بعد','التقارير هتظهر أول ما تكتمل طلبات على المنصة');
  const revenue = delivered.reduce((a,s)=>a+(s.subtotal||0),0);
  const cancelled = subs.filter(s=>s.status==='REJECTED'||s.status==='CANCELLED').length;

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
    <div class="stat-grid">
      <div class="stat-card"><i class="stat-ic fa-solid fa-sack-dollar"></i><div class="num">${fmtMoney(revenue)}</div><div class="lbl">إجمالي المبيعات (مكتمل)</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-circle-check"></i><div class="num">${delivered.length}</div><div class="lbl">طلبات مكتملة</div></div>
      <div class="stat-card"><div class="num">${S.allMerchants.filter(m=>m.status==='ACTIVE').length}</div><div class="lbl">تاجر نشط</div></div>
      <div class="stat-card"><div class="num">${cancelled}</div><div class="lbl">طلبات ملغية/مرفوضة</div></div>
    </div>

    <div class="section-head"><h3>المبيعات آخر 7 أيام</h3></div>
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

/* ================= إدارة مناديب التوصيل ================= */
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
window.openAgentForm = ()=>{
  UI.openModal(`
    <div class="modal-head"><h3>مندوب توصيل جديد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="field"><label>اسم المندوب</label><input id="agName"></div>
    <div class="field"><label>رقم الهاتف</label><input id="agPhone" type="tel" placeholder="01xxxxxxxxx"></div>
    <div class="field"><label>رقم واتساب</label><input id="agWhatsapp" type="tel" placeholder="01xxxxxxxxx"></div>
    <div class="field"><label>وسيلة التوصيل</label>
      <select id="agVehicle"><option value="موتوسيكل">موتوسيكل</option><option value="دراجة">دراجة</option><option value="سيارة">سيارة</option></select>
    </div>
    <button class="btn btn-primary" onclick="saveAgent()">حفظ وتفعيل المندوب</button>
  `);
};
window.saveAgent = async ()=>{
  const name = document.getElementById('agName').value.trim();
  const phone = document.getElementById('agPhone').value.trim();
  if(!name || !phone){ UI.toast('أدخل اسم المندوب ورقم الهاتف على الأقل'); return; }
  const id = 'agent_' + uid();
  await setDoc(doc(db,'deliveryAgents',id), {
    id, name, phone, whatsapp: document.getElementById('agWhatsapp').value.trim() || phone,
    vehicleType: document.getElementById('agVehicle').value, status:'ACTIVE',
    rating:5, ratingCount:0, ratingSum:0, ownerId:null, registeredAt: nowMs()
  });
  UI.closeModal();
  UI.toast('تمت إضافة المندوب بنجاح ✅');
};
window.setAgentStatus = async (id,status)=>{ await updateDoc(doc(db,'deliveryAgents',id), {status}); await logAudit('تغيير حالة مندوب', `${id} → ${status}`); UI.toast('تم تحديث حالة المندوب'); };
window.removeAgent = async (id)=>{
  if(!isSuperAdmin()){ UI.toast('حذف المناديب متاح لإدارة الموقع فقط'); return; }
  if(await uiConfirm('حذف هذا المندوب نهائيًا من المنصة؟')){
    await deleteDoc(doc(db,'deliveryAgents',id));
    await logAudit('حذف مندوب', id);
    UI.toast('تم حذف المندوب');
  }
};
window.openLinkAgentUser = (agentId)=>{
  const a = S.allDeliveryAgents.find(x=>x.id===agentId);
  const candidates = (S.allUsers||[]).filter(u=>(u.role||'').toUpperCase()!=='ADMIN');
  if(!candidates.length){ UI.toast('لا يوجد مستخدمين مسجّلين لربطهم بعد'); return; }
  UI.openModal(`
    <div class="modal-head"><h3>ربط حساب دخول بمندوب «${esc(a?a.name:'')}»</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin-bottom:12px">اختار حساب الشخص اللي هيشتغل مندوب. لما تكمل، دوره هيتغير لـ«مندوب توصيل».</p>
    <div class="field"><label>المستخدم</label>
      <select id="lauUser">${candidates.map(u=>`<option value="${u._id}">${esc((u.firstName||'')+' '+(u.lastName||''))} — ${esc(u.email||u.phone||'')}${(u.role||'').toUpperCase()==='DELIVERY'?' (مندوب حاليًا)':''}</option>`).join('')}</select>
    </div>
    <button class="btn btn-primary" onclick="linkAgentUser('${agentId}')">ربط الحساب</button>
  `);
};
window.linkAgentUser = async (agentId)=>{
  const uidSel = document.getElementById('lauUser').value;
  if(!uidSel) return;
  try{
    await updateDoc(doc(db,'users',uidSel), { role:'DELIVERY', deliveryAgentId: agentId });
    await updateDoc(doc(db,'deliveryAgents',agentId), { ownerId: uidSel });
    UI.closeModal();
    UI.toast('تم ربط الحساب بالمندوب بنجاح ✅');
  }catch(err){
    console.error('linkAgentUser failed', err);
    UI.toast('⚠️ فشل الربط: ' + (err&&err.message?err.message:err));
  }
};

/* ================= التسويات الأسبوعية للتجار ================= */
/* بتجمع كل الطلبات الفرعية "المكتملة/DELIVERED" لكل تاجر في أسبوع محاسبي (سبت→جمعة)،
   وتقسمها لنسبتين حسب عمولة المنصة (المخصصة للتاجر أو الافتراضية من الإعدادات):
   - عمولة المنصة
   - صافي مستحق التاجر
   وتسمح للأدمن بتأكيد دفع تسوية أسبوع معيّن، وتُحفظ القيم وقت الدفع حتى لو اتغيّرت النسبة بعدين. */
function renderAdminSettlements(){
  return renderMonthlyCommissionStatements(S.allSubOrders||[])+adminScreen('renderLegacyAdminSettlements');
}
window.markSettlementPaid = async (merchantId, wk, gross, pct)=>{
  if(!isSuperAdmin()){ UI.toast('تأكيد المدفوعات متاح لإدارة الموقع فقط'); return; }
  const id = merchantId+'_'+wk;
  const commissionAmount = roundMoney(gross*pct/100);
  const netAmount = roundMoney(gross-commissionAmount);
  await setDoc(doc(db,'settlements', id), {
    id, merchantId, weekKey:wk, gross, commissionPercent:pct, commissionAmount, netAmount,
    paid:true, paidAt: nowMs(), paidByAdminId: S.user.uid
  });
  await logAudit('تسجيل تسوية كمدفوعة', `تاجر ${merchantId} — أسبوع ${wk} — صافي ${netAmount}`);
  UI.toast('تم تسجيل تسوية الأسبوع كمدفوعة ✅');
};
window.unmarkSettlementPaid = async (id)=>{
  if(!isSuperAdmin()){ UI.toast('هذا الإجراء متاح لإدارة الموقع فقط'); return; }
  await deleteDoc(doc(db,'settlements', id));
  await logAudit('التراجع عن تسوية مدفوعة', id);
  UI.toast('تم التراجع عن حالة الدفع');
};

/* ================= إعدادات المنصة العامة ================= */
// حفظ الإعدادات: بنقرأ المستند من السيرفر لحظتها ونكتب الحقول اللي اتغيرت فعلًا بس، فمفيش كتابة قيمة قديمة فوق قيمة جديدة.
async function saveSettingsDiff(patch){
  const d=await getDoc(doc(db,'settings','app')); const cur=d.exists()?d.data():{};
  const out={}; for(const k in patch){ if(JSON.stringify(cur[k])!==JSON.stringify(patch[k])) out[k]=patch[k]; }
  if(Object.keys(out).length) await setDoc(doc(db,'settings','app'), out, {merge:true});
  S._settingsDirty=false;
  return out;
}
/* ===== أكواد التسجيل (لينك بكود): الأدمن بيضيف/يعدّل/يقفل الكود ويشوف مين سجل بيه ===== */
window.saveSignupCode = async ()=>{
  const code=SignupCodes.clean((document.getElementById('scCode')||{}).value);
  const label=String((document.getElementById('scLabel')||{}).value||'').replace(/\s+/g,' ').trim();
  if(!SignupCodes.valid(code)){ UI.toast('الكود لازم ٤ لـ ١٦ حرف إنجليزي أو رقم'); return; }
  const next={...SignupCodes.all(S.settings)};
  next[code]={label:(label||(next[code]&&next[code].label)||code).slice(0,60), active:true};
  try{
    await saveSettingsDiff({signupCodes:next});
    S.settings={...S.settings, signupCodes:next};
    try{ await logAudit('حفظ كود تسجيل', code); }catch(e){}
    UI.toast('اتحفظ ✅ اللينك: '+SignupCodes.linkFor(code));
    renderMain();
  }catch(e){ UI.toast('تعذّر الحفظ، جرّب بعد شوية'); }
};
window.toggleSignupCode = async (code, active)=>{
  const next={...SignupCodes.all(S.settings)};
  const c=SignupCodes.clean(code); if(!next[c]) return;
  next[c]={...next[c], active:!!active};
  try{
    await saveSettingsDiff({signupCodes:next});
    S.settings={...S.settings, signupCodes:next};
    try{ await logAudit(active?'فتح كود تسجيل':'قفل كود تسجيل', c); }catch(e){}
    UI.toast(active?'الكود شغال تاني ✅':'الكود اتقفل');
    renderMain();
  }catch(e){ UI.toast('تعذّر الحفظ، جرّب بعد شوية'); }
};
window.copySignupCodeLink = code=>{ try{ window.copyText(SignupCodes.linkFor(code)); }catch(e){ UI.toast('انسخ اللينك من الكارت'); } };
window.showSignupCodeList = code=>{ UI.openModal(SignupCodes.listHTML(S.allUsers, code, esc)); };
window.showWaitlist = ()=>{
  // قائمة الانتظار اتشالت من التسجيل — دي بس حسابات قديمة اتسجلت قبل كده ولسه عليها العلامة.
  const list=(S.allUsers||[]).filter(u=>u.waitlisted===true).sort((a,b)=>(a.waitlistedAt||0)-(b.waitlistedAt||0));
  const rows=list.map(u=>{ const t=u.waitlistedAt?new Date(u.waitlistedAt).toLocaleString('ar-EG',{timeZone:'Africa/Cairo'}):'';
    return `<div class="card" style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${esc(((u.firstName||'')+' '+(u.lastName||'')).trim())}</b><a dir="ltr" href="${waLink(u.phone||'','')}" target="_blank" rel="noopener">${esc(u.phone||'')}</a></div><div dir="ltr" style="font-size:12px;color:var(--ink-soft);margin:4px 0 0;text-align:right">${esc(u.email||'')}</div><div style="font-size:12px;color:var(--ink-soft);margin:2px 0 8px">${esc(t)}</div><span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" style="width:auto" onclick="activateWaitlisted('${esc(u._id)}')">شيل العلامة وابعتله رسالة</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="rejectWaitlisted('${esc(u._id)}')">حظر</button></span></div>`; }).join('');
  UI.openModal(`<div class="modal-head"><h3>علامة الانتظار القديمة (${list.length})</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div><p class="hint-box">قائمة الانتظار اتشالت من التسجيل: أي حد يسجّل جديد بيتفعّل على طول. دي حسابات قديمة لسه عليها العلامة، والعلامة مش بتمنعهم من الدخول. «شيل العلامة» بينضّف السجل ويبعتله رسالة ترحيب.</p>${S.allUsersReady===true?'':'<p class="hint-box">لسه بيحمّل المستخدمين، افتحها تاني بعد ثواني.</p>'}${rows||'<p>مفيش حسابات قديمة عليها العلامة.</p>'}`);
};
// تفعيل: بيشيل علامة الانتظار، وبعدين رسالة تليجرام (لو مربوط) ورابط واتساب.
window.activateWaitlisted = async uid=>{
  const u=(S.allUsers||[]).find(x=>x._id===uid); if(!u) return;
  try{
    await updateDoc(doc(db,'users',uid),{waitlisted:false}); u.waitlisted=false;
    try{ TelegramNotify.waitlistDrop(uid, await S.user.getIdToken()); }catch(e){} // ملوش لازمة في الكرون بعد التفعيل اليدوي
    try{ await logAudit('تفعيل حساب من قائمة الانتظار',uid); }catch(e){}
    const msg='أهلاً '+(u.firstName||'')+'، حسابك في تطبيق على بابك اتفعّل ✅ تقدر تدخل دلوقتي: https://3alababk.com/';
    let tg=false; try{ const r=await TelegramNotify.broadcastKeys(['uid:'+uid], msg, await S.user.getIdToken()); tg=!!(r&&(r.sent>0||r.pushed>0)); }catch(e){}
    UI.openModal(`<div class="modal-head"><h3>تم التفعيل ✅</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div><p style="line-height:1.9">${tg?'اتبعتتله رسالة على تليجرام.':'مش مربوط تليجرام، ابعتله من واتساب:'}</p><a class="btn btn-primary" target="_blank" rel="noopener" href="${waLink(u.phone||'',msg)}"><i class="fa-brands fa-whatsapp"></i> رسالة واتساب</a><button class="btn btn-ghost" style="margin-top:8px" onclick="showWaitlist()">رجوع للقائمة</button>`);
  }catch(e){ UI.toast('تعذّر التفعيل'); }
};
// رفض حساب من قائمة الانتظار: حظر + شيل علامة الانتظار، فمايتفعّلش لوحده بعد كده
window.rejectWaitlisted = async uid_=>{
  const u=(S.allUsers||[]).find(x=>x._id===uid_);
  if(!isSuperAdmin()||!u||!canBan(true,u,S.user.uid)){ UI.toast('مش مسموح'); return; }
  const name=((u.firstName||'')+' '+(u.lastName||'')).trim()||u.email||'العضو';
  const reason=prompt('رفض '+name+' من قائمة الانتظار؟ الحساب هيتحظر ومش هيتفعّل تلقائيًا.\nسبب الرفض (اختياري):');
  if(reason===null) return;
  try{
    await updateDoc(doc(db,'users',uid_), {...banPatch(S.user.uid,reason,nowMs()), waitlisted:false});
    Object.assign(u, banPatch(S.user.uid,reason,nowMs())); u.waitlisted=false;
    try{ TelegramNotify.waitlistDrop(uid_, await S.user.getIdToken()); }catch(e){} // مرفوض: مفيش رسالة تفعيل
    try{ await logAudit('رفض حساب من قائمة الانتظار', uid_); }catch(e){}
    UI.toast('تم رفض الحساب');
    window.showWaitlist();
  }catch(e){ console.error('reject failed',e); UI.toast('تعذّر الرفض'); }
};
window.saveDeliverySubSettings = async ()=>{
  const n=(id,d)=>{ const v=parseFloat(document.getElementById(id).value); return Number.isFinite(v)&&v>=0?v:d; };
  const v={deliverySubOn:!!document.getElementById('setDsubOn').checked, deliverySubPrice:n('setDsubPrice',100), deliverySubDiscount:n('setDsubDiscount',40), deliverySubCourierPay:n('setDsubCourier',25), deliverySubMinOrder:n('setDsubMin',150), deliverySubDays:Math.max(1,Math.floor(n('setDsubDays',30)))};
  await saveSettingsDiff(v);
  await logAudit('تعديل إعدادات اشتراك التوصيل', JSON.stringify(v));
  UI.toast('تم حفظ إعدادات اشتراك التوصيل ✅');
};
window.activateDeliverySub = async (uid)=>{
  const u=(S.allUsers||[]).find(x=>x._id===uid); if(!u) return;
  const cfg=DeliverySub.subSettings(S.settings), now=nowMs();
  const active=DeliverySub.subPeriod(u,now)>=0;
  if(!await uiConfirm(active?`تمديد اشتراك التوصيل ${cfg.days} يوم؟`:`تفعيل اشتراك التوصيل ${cfg.days} يوم؟ اتأكد إنك استلمت ${cfg.price} جنيه.`)) return;
  const patch = active ? {deliverySubUntil:Number(u.deliverySubUntil)+cfg.days*86400000}
    : {deliverySubStartedAt:now, deliverySubUntil:now+cfg.days*86400000, deliverySubUsedPeriod:-1};
  await updateDoc(doc(db,'users',uid), patch);
  await logAudit('تفعيل اشتراك التوصيل', `${u.email||uid}`);
  Object.assign(u, patch); UI.toast('تم تفعيل الاشتراك ✅'); go(S.tab);
};
window.saveReferralSettings = async ()=>{
  const referralBonusPoints = Math.max(0, parseInt(document.getElementById('setReferralBonus').value)||0);
  const inviteOnly = !!document.getElementById('setInviteOnly')?.checked;
  const inviteLimit = Math.min(1000, Math.max(1, parseInt(document.getElementById('setInviteLimit')?.value)||10));
  await saveSettingsDiff({referralBonusPoints, inviteOnly, inviteLimit});
  await logAudit('تعديل إعدادات دعوة الصديق', `نقاط المكافأة: ${referralBonusPoints}`);
  UI.toast('تم حفظ إعدادات دعوة الصديق ✅');
};
window.saveLoyaltySettings = async ()=>{
  const loyaltyEnabled = true;
  const loyaltyEarnRate = Math.max(0, parseFloat(document.getElementById('setLoyaltyEarn').value)||0);
  const loyaltyRedeemValue = Math.max(0, parseFloat(document.getElementById('setLoyaltyRedeem').value)||0);
  await saveSettingsDiff({loyaltyEnabled, loyaltyEarnRate, loyaltyRedeemValue});
  await logAudit('تعديل إعدادات نقاط الولاء', `مفعّل: ${loyaltyEnabled} — كسب: ${loyaltyEarnRate} — استبدال: ${loyaltyRedeemValue}`);
  UI.toast('تم حفظ إعدادات نقاط الولاء ✅');
};
window.saveFirstOrderSettings = async ()=>{
  if(!isSuperAdmin()){ UI.toast('هذا الإجراء متاح لإدارة الموقع فقط'); return; }
  const pct = Math.max(0, Math.min(100, Math.round(parseFloat(document.getElementById('setFirstOrderPct').value)||0)));
  await saveSettingsDiff({firstOrderDiscountPercent: pct});
  await logAudit('تعديل خصم أول طلب', `النسبة: ${pct}%`);
  UI.toast(pct>0?`تم حفظ خصم أول طلب ${pct}% ✅`:'تم قفل خصم أول طلب ✅');
};
window.pickAdImage = async (id,el)=>{ try{ await AdSlots.pickAd(id,el,esc); }catch(e){ UI.toast(e.message||'تعذر قراءة الصورة'); } };
window.clearAdImage = id=>AdSlots.clearAd(id);
window.saveAdSlots = async ()=>{
  if(!isSuperAdmin()){ UI.toast('هذا الإجراء متاح لإدارة الموقع فقط'); return; }
  const el=(id,f)=>document.getElementById('ad_'+id+'_'+f);
  const r=AdSlots.readAdForm((id,f)=>f==='on'?el(id,f).checked:f==='imageUrl'?AdSlots.adImageValue(id,el(id,f).value):el(id,f).value);
  if(r.error){ UI.toast(r.error); return; }
  await setDoc(doc(db,'settings','app'), {adSlots:r.slots}, {merge:true});
  await logAudit('تعديل الإعلانات الثابتة', AdSlots.AD_SLOT_IDS.map(id=>id+':'+(r.slots[id].on?'on':'off')).join(' '));
  UI.toast('تم حفظ الإعلانات ✅');
};
window.saveMarketerBanner = async ()=>{
  const marketerBannerOff=document.getElementById('setMkBanOff').checked;
  await saveSettingsDiff({marketerBannerOff});
  await logAudit('بانر المسوقين', marketerBannerOff?'إخفاء':'إظهار');
  UI.toast(marketerBannerOff?'البانر اتشال من الرئيسية':'البانر ظاهر في الرئيسية ✅');
};
window.saveCourierBanner = async ()=>{
  const courierBannerOff=document.getElementById('setCrBanOff').checked;
  await saveSettingsDiff({courierBannerOff});
  await logAudit('بانر المندوبين', courierBannerOff?'إخفاء':'إظهار');
  UI.toast(courierBannerOff?'بانر المندوبين اتشال من الرئيسية':'بانر المندوبين ظاهر في الرئيسية ✅');
};
// عمولة المحل: نسبة من أرباح كل حلاق (shops/{mid}.commissionPct)
window.saveShopCommission=async()=>{
  const mid=S.profile.merchantId, sh=S.myShop; if(!mid||!sh) return;
  const raw=String((document.getElementById('shopCommPct')||{}).value||'').trim();
  const pct=raw===''?0:Number(raw);
  if(!isFinite(pct)||pct<0||pct>100){ UI.toast('اكتب نسبة من 0 لـ 100'); return; }
  try{
    await setDoc(doc(db,'shops',mid),{commissionPct:pct},{merge:true});
    S.myShop={...sh,commissionPct:pct}; UI.toast(pct>0?'اتحفظت العمولة '+pct+'% ✅':'العمولة اتشالت ✅'); render();
  }catch(e){ UI.toast('تعذّر الحفظ دلوقتي — النسبة محتاجة قواعد v54'); }
};
window.saveSupportPhone = async ()=>{
  if(!isSuperAdmin()){ UI.toast('تعديل رقم الدعم لإدارة الموقع فقط'); return; }
  const raw=document.getElementById('setSupport').value.trim();
  const clean=raw?MerchantPlans.supportPhone(raw):'';
  if(raw && !clean){ UI.toast('رقم غير صحيح. اكتب رقم واتساب كامل، مثال 01012345678'); return; }
  const before=MerchantPlans.supportPhone(S.settings.supportWhatsapp)||'—';
  await saveSettingsDiff({supportWhatsapp:clean});
  await logAudit('تعديل رقم الدعم الفني', `من: ${before} — إلى: ${clean||'—'}`);
  UI.toast('تم حفظ رقم الدعم ✅');
};

/* ---- إدارة مساعد الدعم الذكي (إدارة الموقع بس) ---- */
window.supportFaqAdd = async ()=>{
  if(!isSuperAdmin()){ UI.toast('إضافة الأسئلة لإدارة الموقع فقط'); return; }
  const q=document.getElementById('sfQ').value, answer=document.getElementById('sfAnswer').value;
  const keys=document.getElementById('sfKeys').value.split(/[،,]/).map(k=>k.trim()).filter(Boolean);
  if(!await ensureSupportChat()){ UI.toast('تعذر تحميل مساعد الدعم. جرّب تاني.'); return; }
  const v=SupportChat.validFaqInput({q, keys, answer});
  if(!v.ok){ UI.toast(v.error); return; }
  const goRaw=(document.getElementById('sfGo').value||'').trim();
  let goLabel='', goHref='';
  if(goRaw){ const parts=goRaw.split('|'); if(parts.length===2 && /^\/[a-z0-9\/_-]*$/i.test(parts[1].trim())){ goLabel=parts[0].trim(); goHref=parts[1].trim(); } else { UI.toast('صيغة الزرار: اسم الزرار|/مسار-الصفحة'); return; } }
  try{
    await addDoc(collection(db,'supportFaq'), SupportChat.faqPayload({q, keys: v.keys, answer, goLabel, goHref, createdAt: serverTimestamp()}));
    await logAudit('إضافة سؤال لمساعد الدعم', String(q).slice(0,80));
    UI.toast('اتضاف السؤال ✅');
  }catch(e){ UI.toast('تعذّرت الإضافة: '+(e.code||e.message)); }
};
window.supportFaqDelete = async (id)=>{
  if(!isSuperAdmin()) return;
  try{ await deleteDoc(doc(db,'supportFaq', id)); await logAudit('حذف سؤال من مساعد الدعم', id); UI.toast('اتحذف'); }
  catch(e){ UI.toast('تعذّر الحذف: '+(e.code||e.message)); }
};
window.supportMissClear = async (ids)=>{
  if(!isSuperAdmin()) return;
  try{ for(const id of String(ids).split(',')) if(id) await deleteDoc(doc(db,'supportUnanswered', id)); UI.toast('اتمسح'); }
  catch(e){ UI.toast('تعذّر المسح: '+(e.code||e.message)); }
};
window.supportAnswerPrefill = (question)=>{
  const q=document.getElementById('sfQ'); if(!q) return;
  q.value=question;
  document.getElementById('sfKeys').value=question;
  document.getElementById('sfAnswer').focus();
  UI.toast('اكتب الإجابة ودوس «إضافة السؤال»');
};
window.saveAppSettings = async ()=>{
  const platformCommissionPercent = Math.max(0, Math.min(100, parseFloat(document.getElementById('setCommission').value)||0));
  const defaultDeliveryFee = Math.max(0, parseFloat(document.getElementById('setDeliveryFee').value)||0);
  const marketerCommissionPercent = Math.max(0, Math.min(100, parseFloat(document.getElementById('setMkPct').value)||0));
  const marketerCommissionMonths = Math.max(0, Math.min(120, parseInt(document.getElementById('setMkMonths').value)||0));
  const multiStoreDeliveryDiscountPercent = DeliveryBatch.discountPercent(document.getElementById('setMultiStoreDiscount').value);
  const depositPayMethods = String((document.getElementById('setDepositMethods')||{}).value||'').trim().slice(0,300);
  await saveSettingsDiff({platformCommissionPercent, defaultDeliveryFee, marketerCommissionPercent, marketerCommissionMonths, multiStoreDeliveryDiscountPercent, depositPayMethods});
  await logAudit('تعديل الإعدادات العامة', `عمولة: ${platformCommissionPercent}% — توصيل: ${defaultDeliveryFee} — طرق دفع العربون: ${depositPayMethods?'متسجلة':'فاضية'}`);
  UI.toast('تم حفظ الإعدادات بنجاح ✅');
};

window.openAdminMenu=()=>{if(S.role==='admin')UI.openModal(adminMenu(isSuperAdmin()));};
window.goUsersPage=n=>{S.aUserPage=n;renderMain();window.scrollTo({top:0});};
window.searchAdminMembers=value=>{
 S.aUserSearch=value;S.aUserPage=1;renderMain();
 const input=document.getElementById('adminMemberSearch');if(input){input.focus();input.setSelectionRange(value.length,value.length);}
};
function memberRequestsHTML(){
  if(!isSuperAdmin()) return '';
  const list=(S.memberRequests||[]).filter(r=>r.status==='PENDING').sort((a,b)=>(a.createdAt||0)-(b.createdAt||0));
  if(!list.length&&S.settings.memberRequestsEnabled!==true) return '';
  return `<section class="card" style="margin-bottom:16px"><h3 style="margin:0 0 10px;font-size:15px"><i class="fa-solid fa-inbox" style="color:var(--teal)"></i> طلبات الانضمام (${list.length})</h3>${list.length?list.map(r=>`<div class="hint-box" style="margin-bottom:10px;line-height:1.9"><b>${esc(MR_LABELS[r.kind]||'')}</b> . ${esc(r.name)} . ${esc(r.phone)}<br>${r.business?esc(r.business)+' . '+esc(r.activity||'')+'<br>':''}${r.vehicle?'وسيلة التوصيل: '+esc(r.vehicle)+'<br>':''}${esc(r.address||'')}${r.marketerCode?'<br>كود المسوّق: '+esc(r.marketerCode):''}${r.courierCode?'<br>كود المندوب: '+esc(r.courierCode):''}${r.notes?'<br>ملاحظات: '+esc(r.notes):''}<div style="display:flex;gap:8px;margin-top:8px"><button class="btn btn-primary btn-sm" style="flex:1" onclick="approveMemberRequest('${esc(r.id)}')">موافقة</button><button class="btn btn-ghost btn-sm" style="flex:1" onclick="rejectMemberRequest('${esc(r.id)}')">رفض</button></div><button class="btn btn-ghost btn-sm" style="margin-top:8px" onclick="viewMemberId('${esc(r.id)}')"><i class="fa-solid fa-id-card"></i> عرض بطاقة الهوية</button></div>`).join(''):'<p style="font-size:13px;color:var(--ink-soft);margin:0">مفيش طلبات جديدة.</p>'}</section>`;
}
window.viewMemberId = async rid=>{
  if(!isSuperAdmin()) return;
  try{
    const s=await getDoc(doc(db,'memberRequestIds',rid));
    if(!s.exists()){ UI.toast('مفيش صورة بطاقة لطلب ده'); return; }
    const d=s.data(),img=u=>MemberId.validImage(u)?`<img loading="lazy" decoding="async" src="${esc(u)}" alt="" style="width:100%;border-radius:12px;margin-bottom:10px">`:'';
    UI.openModal(`<div class="modal-head"><h3>بطاقة الهوية</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div><p style="font-size:12px;color:var(--danger);line-height:1.8">بيانات حساسة. متشاركهاش ولا تصوّر الشاشة.</p>${img(d.front)}${img(d.back)}`);
    try{await logAudit('عرض بطاقة هوية',rid);}catch(e){}
  }catch(e){ UI.toast('تعذّر عرض البطاقة'); }
};
window.approveMemberRequest = async rid=>{
  if(!isSuperAdmin()) return;
  const r=(S.memberRequests||[]).find(x=>x.id===rid);if(!r||r.status!=='PENDING') return;
  if(MemberId.required(r.kind,S.settings)){ let has=false; try{has=(await getDoc(doc(db,'memberRequestIds',rid))).exists();}catch(e){} if(!has){ UI.toast('الطلب ده من غير صورة بطاقة. اطلبها من صاحب الطلب الأول'); return; } }
  const role=r.kind==='courier'?'DELIVERY':'MERCHANT';
  if(!await uiConfirm('الموافقة هتفعّل السجل على طول وتربطه بحساب العضو. تكمل؟')) return;
  try{
    const input={name:role==='MERCHANT'?r.business:r.name,manager:r.name,phone:r.phone,whatsapp:r.phone,activity:r.activity||'',vehicle:r.vehicle||'',address:r.address||'',description:'',marketerCode:r.marketerCode||'',courierCode:role==='MERCHANT'?(r.courierCode||''):''};
    if(r.kind==='service'&&!Services.SERVICE_TYPES.includes(input.activity)) throw Error('missing-store-details');
    if(input.marketerCode){
      const matches=await getDocs(query(collection(db,'users'),where('referralCode','==',input.marketerCode),limit(2)));
      if(matches.docs.length===1&&MarketerRole.isMarketerAccount(matches.docs[0].data())) input.marketerId=matches.docs[0].id;
      else if(matches.docs.length===1&&matches.docs[0].data().role==='CUSTOMER'&&MarketerOffer.offer2Config(S.settings).on&&!Program.enabled()&&isSuperAdmin()){
        // العميل اللي جاب التاجر بكوده بيبقى مسوّق أوتوماتيك (عرض الإطلاق شغال وبرنامج المسوّقين الجديد مقفول)
        const ref=matches.docs[0];
        const autoCode=matches.docs[0].data().referralCode?'':await newReferralCode(ref.id);
        await updateDoc(doc(db,'users',ref.id),{role:'MARKETER',...userDefaults(ref.id,ref.data(),autoCode)});
        if(autoCode) RefCodes.mirror({doc,getDoc,setDoc},db,ref.id,autoCode).catch(e=>console.warn('referral code mirror',e&&e.code));
        await logAudit('تعيين مسوّق تلقائي (جاب تاجر)',ref.id);
        input.marketerId=ref.id;
      } else input.marketerCode='';
    }
    const recordId=(role==='MERCHANT'?'merch_':'agent_')+uid();
    await createMemberRecord({db,doc,runTransaction,actorId:auth.currentUser?.uid,userId:rid,recordId,role,input,now:nowMs(),status:'ACTIVE'});
    try{await updateDoc(doc(db,'memberRequests',rid),{status:'APPROVED',reviewedAt:nowMs(),reviewedBy:auth.currentUser.uid});}catch(e){UI.toast('تم إنشاء السجل، لكن تعذّر تحديث حالة الطلب');return;}
    UI.toast('تمت الموافقة وتفعيل السجل وربط العضو');
    try{await logAudit('موافقة على طلب انضمام',rid+' / '+recordId);}catch(e){}
  }catch(e){ UI.toast(e?.message==='customer-required'?'العضو لم يعد عميلًا متاحًا للتعيين':e?.message==='record-already-exists'?'السجل موجود بالفعل':'تعذّرت الموافقة. حدّث الصفحة وحاول تاني'); }
};
window.rejectMemberRequest = async rid=>{
  if(!isSuperAdmin()) return;
  if(!await uiConfirm('رفض الطلب؟')) return;
  try{await updateDoc(doc(db,'memberRequests',rid),{status:'REJECTED',reviewedAt:nowMs(),reviewedBy:auth.currentUser.uid});UI.toast('تم رفض الطلب');try{await logAudit('رفض طلب انضمام',rid);}catch(e){}}catch(e){UI.toast('تعذّر رفض الطلب');}
};
window.openAssignMemberRole = (userId,role,kind)=>{
  const svc=role==='MERCHANT'&&kind==='service';
  if(!isSuperAdmin()) return;
  const type=assignmentType(role), user=(S.allUsers||[]).find(u=>u._id===userId);
  if(!type || !user || user.role!=='CUSTOMER' || user.merchantId || user.deliveryAgentId){ UI.toast('العضو لم يعد عميلًا متاحًا للتعيين'); return; }
  window._memberRecordDraft={userId,role,svc,recordId:(role==='MERCHANT'?'merch_':'agent_')+uid()};
  UI.openModal(memberRecordForm(user,role,esc,locationPicker('memberLoc',{hood:true}),role==='MERCHANT'?MerchantPlans.mapField('memberRecordMap',{},esc):'',role==='MERCHANT'?svc?typePicker('memberRecordActivity','',esc,true,Services.visibleTypes(S.settings)):typePicker('memberRecordActivity','',esc,Services.servicesEnabled(S.settings)):'',svc));
};
window.fillMemberRecordFromRequest = role=>{
  const draft=window._memberRecordDraft;if(!draft || draft.role!==role) return;
  const text=document.getElementById('memberRequestPaste')?.value||'',result=parseMemberRequest(text,role);
  const ids={name:'memberRecordName',manager:'memberRecordManager',phone:'memberRecordPhone',whatsapp:'memberRecordWhatsapp',activity:'memberRecordActivity',vehicle:'memberRecordVehicle',address:'memberRecordAddress',marketerCode:'memberRecordMarketer'};
  for(const [key,value] of Object.entries(result.fields)){if(key==='activity'){StoreTypes.set('memberRecordActivity',value);continue;}const el=document.getElementById(ids[key]);if(el)el.value=value;}
  const notice=document.getElementById('memberPasteNotice');
  notice.textContent=result.accountId && result.accountId!==draft.userId?'تنبيه: معرّف الحساب في الرسالة مختلف عن العضو المختار. راجع العضو والرسالة قبل الإنشاء.':Object.keys(result.fields).length?'تمت تعبئة الحقول المعروفة. راجع الاسم والهاتف وباقي البيانات قبل الإنشاء.':'لم أجد حقولًا معروفة. يمكنك إكمال البيانات يدويًا.';
  notice.style.color=result.accountId && result.accountId!==draft.userId?'var(--danger)':'var(--ink-soft)';
};
window.saveMemberRole = async (userId,role)=>{
  if(!isSuperAdmin()) return;
  const draft=window._memberRecordDraft,btn=document.getElementById('memberRoleSave'),error=document.getElementById('memberRecordError');
  if(!draft || draft.userId!==userId || draft.role!==role || !btn || btn.disabled) return;
  const value=id=>document.getElementById(id)?.value||'';
  const input={name:value('memberRecordName'),manager:value('memberRecordManager'),phone:value('memberRecordPhone'),whatsapp:value('memberRecordWhatsapp'),activity:value('memberRecordActivity'),vehicle:value('memberRecordVehicle'),address:value('memberRecordAddress'),description:value('memberRecordDescription'),marketerCode:role==='MERCHANT'?value('memberRecordMarketer').trim().toUpperCase():'',courierCode:role==='MERCHANT'?value('memberRecordCourier').trim().toUpperCase():''};
  error.textContent=''; btn.disabled=true;
  try{
    input.address=EgyptLocations.address('memberLoc',input.address);
    if(role==='MERCHANT')input.activity=StoreTypes.read('memberRecordActivity');
    if(draft.svc && !Services.SERVICE_TYPES.includes(input.activity)) throw Error('missing-store-details');
    if(role==='MERCHANT')input.mapLocation=MerchantPlans.mapLocationPatch(value('memberRecordMap'));
    if(input.marketerCode){
      if(!/^[A-Z0-9-]{4,64}$/.test(input.marketerCode)) throw Error('marketer-unavailable');
      const matches=await getDocs(query(collection(db,'users'),where('referralCode','==',input.marketerCode),limit(2)));
      if(matches.docs.length!==1 || !MarketerRole.isMarketerAccount(matches.docs[0].data())) throw Error('marketer-unavailable');
      input.marketerId=matches.docs[0].id;
    }
    await createMemberRecord({db,doc,runTransaction,actorId:auth.currentUser?.uid,userId,recordId:draft.recordId,role,input,now:nowMs()});
    window._memberRecordDraft=null;UI.closeModal();UI.toast('تم إنشاء السجل قيد المراجعة وربطه بالعضو');
    try{await logAudit('إنشاء وتعيين '+assignmentType(role).label,userId+' / '+draft.recordId);}catch(e){UI.toast('تم الإنشاء، لكن تعذّر تسجيله في سجل التدقيق');}
  }catch(e){
    btn.disabled=false;
    const messages={'marketer-unavailable':'كود المسوّق غير صالح أو غير فريد. راجعه قبل إنشاء المتجر.','invalid-contact':'أدخل الاسم ورقم هاتف وواتساب صحيحين.','missing-store-details':'أدخل نوع النشاط وعنوان المتجر.','missing-courier-details':'أدخل وسيلة التوصيل ومنطقة العمل.','customer-required':'العضو لم يعد عميلًا غير مربوط. أغلق النافذة وراجع حسابه.','record-already-exists':'السجل موجود بالفعل. أغلق النافذة وحدّث قائمة الأعضاء قبل المحاولة.','super-required':'الإنشاء والتعيين متاحان لإدارة الموقع فقط.'};
    error.textContent=(e?.message==='invalid-map-link'?'أدخل رابط Google Maps صحيح':messages[e?.message])||(/^اختار نوع/.test(e?.message||'')?(draft.svc?'اختار نوع الخدمة من القايمة.':e.message):'')||'تعذّر تأكيد الإنشاء. حدّث قائمة الأعضاء قبل المحاولة مجددًا. لا يتم حفظ ربط جزئي.';
  }
};
window.promoteToAdmin = async (uid_)=>{
  if(!isSuperAdmin()) return;
  await updateDoc(doc(db,'users',uid_), { role:'ADMIN', adminRole:'STAFF' });
  await logAudit('ترقية عضو لأدمن مساعد', uid_);
  UI.toast('تمت ترقية العضو لأدمن مساعد');
};
window.promoteToSuperAdmin = async (uid_)=>{
  if(!isSuperAdmin()) return;
  await updateDoc(doc(db,'users',uid_), { adminRole:'SUPER' });
  await logAudit('ترقية أدمن مساعد لإدارة الموقع', uid_);
  UI.toast('تمت الترقية لإدارة الموقع');
};
window.banMember = async uid_=>{
  const u=(S.allUsers||[]).find(x=>x._id===uid_);
  if(!isSuperAdmin()||!canBan(true,u,S.user.uid)){ UI.toast('مش مسموح'); return; }
  const name=((u.firstName||'')+' '+(u.lastName||'')).trim()||u.email||'العضو';
  const extra=(u.role==='MERCHANT'||u.role==='DELIVERY')?'\nملاحظة: متجره أو حسابه كمندوب مش بيتعلّق لوحده. علّقه من صفحة التجار أو المناديب.':'';
  const reason=prompt('حظر '+name+'؟ هيتمنع من الدخول للموقع لحد ما تفك الحظر.\nسبب الحظر (اختياري، بيظهر للإدارة بس):'+extra);
  if(reason===null) return;
  try{
    await updateDoc(doc(db,'users',uid_), banPatch(S.user.uid,reason,nowMs()));
    Object.assign(u, banPatch(S.user.uid,reason,nowMs()));
    await logAudit('حظر عضو', uid_);
    UI.toast('تم حظر العضو'); renderMain();
  }catch(e){ console.error('ban failed',e); UI.toast('تعذّر الحظر'); }
};
window.unbanMember = async uid_=>{
  const u=(S.allUsers||[]).find(x=>x._id===uid_);
  if(!isSuperAdmin()||!u) return;
  if(!await uiConfirm('فك الحظر عن هذا العضو؟')) return;
  try{
    await updateDoc(doc(db,'users',uid_), unbanPatch());
    Object.assign(u, unbanPatch());
    await logAudit('فك حظر عضو', uid_);
    UI.toast('تم فك الحظر'); renderMain();
  }catch(e){ console.error('unban failed',e); UI.toast('تعذّر فك الحظر'); }
};
window.demoteAdmin = async (uid_)=>{
  if(!isSuperAdmin()) return;
  if(!await uiConfirm('إلغاء صلاحية الإدارة عن هذا العضو؟')) return;
  await updateDoc(doc(db,'users',uid_), { role:'CUSTOMER', adminRole: null });
  await logAudit('إلغاء صلاحية أدمن', uid_);
  UI.toast('تم إلغاء صلاحية الإدارة');
};

/* أدوات المسوّق والكتالوج المشترك وليدز المسوقين: موديولات تاجر/مسوّق/أدمن — بتتحمّل لما شاشتها تفتح بس.
   نفس طريقة مساعد الدعم والوظايف: لودر واحد، محفوظ بعد أول مرة، ورسالة بدل شاشة مكسورة لو فشل. */
const LEADS_COLLECTION='adminLeads'; // نفس قيمة lead-list.js — عشان ما نحمّلش الموديول عشان قيمة واحدة
let LeadList=null, _leadsLoading=null;
function ensureLeadList(){
  if(LeadList) return Promise.resolve(LeadList);
  if(_leadsLoading) return _leadsLoading;
  _leadsLoading = import('/lead-list.js?v=leads-1').then(mod=>{ LeadList=mod; return mod; })
    .catch(e=>{ _leadsLoading=null; console.warn('lead list load', e); return null; });
  return _leadsLoading;
}
let MarketerToolsMod=null, _mkToolsLoading=null;
function ensureMarketerTools(){
  if(MarketerToolsMod) return Promise.resolve(MarketerToolsMod);
  if(_mkToolsLoading) return _mkToolsLoading;
  _mkToolsLoading = import('/marketer-tools.js?v=guide-1').then(mod=>{
    MarketerToolsMod=mod;
    window.MarketerTools = mod.createMarketerTools({state:()=>S, ui:UI, escape:esc,
      callBackend:async(name,data)=>{
        if(!MARKETING_CONFIG.backendEnabled) throw new Error('marketing-backend-disabled');
        return (await callCloud(name,data)).data;
      }});
    return mod;
  }).catch(e=>{ _mkToolsLoading=null; console.warn('marketer tools load', e); return null; });
  return _mkToolsLoading;
}
installSheet({S,db,doc,writeBatch,UI,renderMain,canEdit:merchantCanEditProducts});
installPaste({S,db,doc,writeBatch,UI,renderMain,canEdit:merchantCanEditProducts});
let SharedCatalog=null, _catalogLoading=null;
function ensureCatalog(){
  if(SharedCatalog) return Promise.resolve(SharedCatalog);
  if(_catalogLoading) return _catalogLoading;
  _catalogLoading = import('/shared-catalog-ui.js?v=shared-5').then(mod=>{
    SharedCatalog = mod.installCatalog({S,db,collection,query,where,orderBy,documentId,limit,startAfter,getDocs,doc,runTransaction,writeBatch,UI,renderMain,canEdit:merchantCanEditProducts,isSuper:isSuperAdmin,now:nowMs});
    return SharedCatalog;
  }).catch(e=>{ _catalogLoading=null; console.warn('catalog load', e); return null; });
  return _catalogLoading;
}
let _appliedMarketerLanding = false;
function applyMarketerLanding(){
  if(_appliedMarketerLanding) return;
  _appliedMarketerLanding=true;
  const code=(new URLSearchParams(location.search).get('marketer')||'').trim().toUpperCase();
  if(!/^[A-Z0-9-]{4,64}$/.test(code)) return;
  Auth.switchTab('register');
  if(MARKETING_CONFIG.backendEnabled){
    try{
      const key='marketer-visit-'+code;
      let visitId=sessionStorage.getItem(key);
      if(!visitId){visitId=crypto.randomUUID();sessionStorage.setItem(key,visitId);}
      callCloud('trackMarketerVisit',{code,visitId}).catch(()=>{});
    }catch(e){}
  }
}
