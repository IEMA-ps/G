import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
const load=async f=>import('data:text/javascript;base64,'+Buffer.from(readFileSync(f)).toString('base64'));
const {typeOptions,filterStoresByType}=await load('store-types.js');
const {nearbyStores,storedLocation,isSiteStore}=await load('nearby-stores.js');
const pref={governorate:'الجيزة',area:'الدقي'};
const stores=[{id:'near',businessName:'متجر تجربة في الدقي',address:'المحافظة: الجيزة | المنطقة: الدقي | شارع تجربة'},{id:'far',businessName:'متجر تجربة في مدينة نصر',address:'المحافظة: القاهرة | المنطقة: مدينة نصر | شارع تجربة'},{id:'legacy',businessName:'متجر قديم، المنطقة غير محددة',address:'الدقي، الجيزة'}];
assert.equal(storedLocation('الدقي - الجيزة'),null);assert.equal(nearbyStores(stores,pref).mode,'nearby');assert.deepEqual(nearbyStores(stores,pref).stores.map(x=>x.id),['near']);assert.equal(nearbyStores(stores,{...pref,area:'مكان آخر'}).mode,'none');assert.equal(nearbyStores(stores,{...pref,area:'مكان آخر'}).stores.length,0);assert.equal(nearbyStores(stores,null).mode,'unselected');assert.equal(nearbyStores(stores,null).stores.length,0);assert.equal(nearbyStores(stores,pref,true).stores.length,3);
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
const els=new Map();const el=id=>{if(!els.has(id))els.set(id,{value:'',disabled:false,textContent:'',style:{},classList:{add(){},remove(){},toggle(){}},focus(){}});return els.get(id)};
let created=0,failPref=false;const writes=[];
// الشريحة بقت بتنادي TermsConsent وSignupCodes (موديولات مستوردة) وS (الإعدادات) — بنحطهم هنا.
const signupStub={resolve:()=>({status:'off',code:''}),recordable:()=>false,clean:v=>String(v||'').trim(),remember:()=>{},remembered:()=>''};
const stub={PhoneGate:{normalizeEgPhone:v=>v,phoneError:()=>''},saveTermsConsent:async()=>{},TelegramNotify:{signupNotify(){}},newReferralCode:async()=>'',FastBoot:{note(){},mark(){}},StorePhoto:{isOn:()=>false,value:()=>'',fieldHTML:()=>'',labelFor:()=>''}};
const ctx={window:{},...stub,SignupCodes:signupStub,TermsConsent:{requireSignupConsent:()=>true},S:{settings:{}},EgyptLocations:{read:()=>{if(ctx.invalid)throw Error('اختار المحافظة.');return pref}},document:{getElementById:el},passwordError:()=>'',INTERNAL_EMAIL:/@users\.alababak\.app$/i,auth:{currentUser:null},createUserWithEmailAndPassword:async()=>{created++;return {user:{uid:'new'}}},updateProfile:async()=>{},setDoc:async(r,d)=>writes.push({kind:'create',d}),updateDoc:async(r,d)=>{if(failPref)throw Error('denied');writes.push({kind:'update',d})},sendEmailVerification:async()=>{},doc:()=>'',db:{},userDefaults:()=>({referralCode:'MK-NEW',loyaltyPoints:0}),nowMs:()=>123,Date,UI:{toast(){}},console};
vm.createContext(ctx);vm.runInContext(html.slice(html.indexOf('const Auth = {'),html.indexOf('window.Auth = Auth;')+'window.Auth = Auth;'.length),ctx);
el('regFirst').value='محمد';el('regPhone').value='01000000000';el('regEmail').value='test@example.test';ctx.invalid=true;await ctx.window.Auth.register({preventDefault(){}});assert.equal(created,0);assert.match(el('authError').textContent,/المحافظة/);
ctx.invalid=false;await ctx.window.Auth.register({preventDefault(){}});assert.equal(created,1);assert.equal(writes.length,2);assert.equal(writes[0].d.preferredLocation,undefined);assert.deepEqual(writes[1].d.preferredLocation,pref);
failPref=true;await ctx.window.Auth.register({preventDefault(){}});assert.equal(created,2);assert.equal(ctx.window.Auth.registering,false);
// الشريحة بقت بتنادي دوال تانية من الملف (مفضلة، فلتر النوع، البحث، فتح المنطقة).
// أي اسم مش معرّف هنا بيترجع دالة فاضية، عشان الاختبار يفضل على اللي بيفحصه: فلترة المتاجر حسب المنطقة.
// 'then' لازم يفضل undefined وإلا أي await على اسم مجهول هيعلّق (البروكسي بيبان كـ thenable).
const noopFn=new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:(k===Symbol.toPrimitive?(()=>''):noopFn),apply:()=>''});
const renderBase={favOn:()=>false,applyStoreFilter:list=>list,isSiteStore,S:{profile:{preferredLocation:pref},merchants:stores,showAllStores:false},nearbyStores,esc:s=>String(s).replaceAll('<','&lt;'),merchantCard:m=>`<div class="merchant-card"><div class="info"><h4>${m.businessName}</h4><p class="location-note">${m.address}</p></div></div>`,window:{}};
const renderCtx=new Proxy(renderBase,{has:()=>true,get:(t,k)=>Object.prototype.hasOwnProperty.call(t,k)?t[k]:noopFn});
vm.createContext(renderCtx);vm.runInContext(html.slice(html.indexOf('function renderCustomerStores(){'),html.indexOf('window.openCustomerLocation=')),renderCtx);
const direct=renderCtx.renderCustomerStores();
assert.match(direct,/متجر تجربة في الدقي/);assert.doesNotMatch(direct,/متجر تجربة في مدينة نصر/);assert.doesNotMatch(direct,/متجر قديم/);
for(const removed of ['نفس منطقتك','تغيير منطقتي','عرض كل المتاجر','storeTypeFilter','تصفية حسب نوع المتجر','<section class="card"'])assert.ok(!direct.includes(removed),removed);
assert.doesNotMatch(direct,/اختار منطقتك/);
renderCtx.S.profile.preferredLocation={...pref,area:'أخرى'};const fallback=renderCtx.renderCustomerStores();assert.doesNotMatch(fallback,/متجر قديم/);assert.doesNotMatch(fallback,/متجر تجربة في مدينة نصر/);assert.match(fallback,/مفيش متاجر في أخرى/);assert.match(fallback,/openCustomerLocation\(\)/);
renderCtx.S.profile.preferredLocation=null;const unselected=renderCtx.renderCustomerStores();assert.match(unselected,/اختار منطقتك/);assert.match(unselected,/openCustomerLocation\(\)/);assert.doesNotMatch(unselected,/متجر قديم/);assert.doesNotMatch(unselected,/متجر تجربة في/);
console.log('PASS exact-area stores only, legacy never guessed, all-store fallback and toggle, signup validates before account creation, preference is separate update, failure leaves account intact');
if(process.argv.includes('--preview')){
 const dataURI=f=>'data:text/javascript;base64,'+Buffer.from(readFileSync(f)).toString('base64');const source=readFileSync('egypt-locations.js','utf8').replace("'./egypt-locations-data.js?v=eg-1'",JSON.stringify(dataURI('egypt-locations-data.js')));const p=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const css=html.match(/<style>([\s\S]*?)<\/style>/)[1]+readFileSync('brand.css','utf8');const head=`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap"><style>${css}body{padding:14px}.preview{max-width:480px;margin:auto}.merchant-card{min-width:0;overflow-wrap:anywhere}</style><body><main class="preview"><p class="location-note">معاينة للمراجعة، متاجر وبيانات وهمية</p>`;
 renderCtx.S.profile.preferredLocation=pref;writeFileSync('/downloads/nearby-stores-preview.html',head+renderCtx.renderCustomerStores()+'</main></html>');renderCtx.S.profile.preferredLocation={...pref,area:'منطقة تجربة'};writeFileSync('/downloads/nearby-fallback-preview.html',head+renderCtx.renderCustomerStores()+'</main></html>');
 const picker=p.locationPicker('regLoc',{required:true}).replace('<option value="الجيزة">','<option selected value="الجيزة">').replace('id="regLocSearch" type="search" disabled','id="regLocSearch" type="search" value="الدقي"').replace('id="regLocArea" disabled','id="regLocArea"').replace(p.areaOptions(''),p.areaOptions('الجيزة','الدقي','الدقي')).replace('اختار المحافظة أولًا.','تم اختيار الدقي.');
 writeFileSync('/downloads/signup-location-preview.html',head+`<section class="card"><h3>حساب عميل جديد</h3><div class="field"><label>البريد الإلكتروني</label><input value="customer@example.test"></div><p class="location-note">اختار منطقتك عشان تشوف المتاجر المسجلة في نفس المنطقة. عنوان التوصيل بالتفصيل تضيفه بعد الدخول.</p>${picker}<button class="btn btn-primary">إنشاء الحساب</button></section></main></html>`);
}

// منطقة العميل فاضية: متاجر المنصة بتظهر تحت «متاجر على بابك» بدل كارت فاضي، وزرار «غيّر منطقتي» بيفضل موجود.
renderBase.S.profile.preferredLocation={governorate:'الجيزة',area:'الهرم'};
renderBase.S.merchants=[{id:'site1',businessName:'متجر المنصة',address:'',platformStore:true},{id:'far2',businessName:'متجر بعيد',address:'المحافظة: القاهرة | المنطقة: مدينة نصر'}];
const siteOnly=renderCtx.renderCustomerStores();
assert.match(siteOnly,/متاجر على بابك/);
assert.match(siteOnly,/متجر المنصة/);
assert.match(siteOnly,/غيّر منطقتي/);
// القسم بيظهر كمان لو منطقة العميل فيها متاجر: متاجر المنطقة فوق، ومتاجر على بابك تحت
renderBase.S.profile.preferredLocation={governorate:'الجيزة',area:'الدقي'};
renderBase.S.merchants=[{id:'site1',businessName:'متجر المنصة',address:'',platformStore:true},{id:'loc1',businessName:'متجر الدقي',address:'المحافظة: الجيزة | المنطقة: الدقي | شارع'}];
const both=renderCtx.renderCustomerStores();
assert.match(both,/متاجر على بابك/);
assert.match(both,/متجر المنصة/);
assert.match(both,/متجر الدقي/);
assert.ok(both.indexOf('متجر الدقي')<both.indexOf('متجر المنصة'),'متاجر المنطقة قبل متاجر المنصة');
renderBase.S.profile.preferredLocation={governorate:'الجيزة',area:'الهرم'};
renderBase.S.merchants=[{id:'site1',businessName:'متجر المنصة',address:'',platformStore:true},{id:'far2',businessName:'متجر بعيد',address:'المحافظة: القاهرة | المنطقة: مدينة نصر'}];
// القايمة لسه بتحمّل (مفيش متاجر خالص): بنقول بنحمّل، مش «مفيش متاجر»
renderBase.S.merchants=[];
const loadingHtml=renderCtx.renderCustomerStores();
assert.match(loadingHtml,/بنحمّل المتاجر/);
assert.doesNotMatch(loadingHtml,/لسه مفيش متاجر في منطقتك/);
// منطقة فاضية ومفيش متاجر منصة: سطر توضيحي بسيط + زرار تغيير المنطقة، من غير كارت كبير
renderBase.S.merchants=[{id:'far3',businessName:'متجر بعيد',address:'المحافظة: القاهرة | المنطقة: مدينة نصر'}];
const noSite=renderCtx.renderCustomerStores();
assert.match(noSite,/مفيش متاجر في الهرم/);
assert.match(noSite,/غيّر منطقتي/);
assert.doesNotMatch(noSite,/متاجر على بابك/);
console.log('nearby-stores: منطقة فاضية بقت تعرض متاجر على بابك');
