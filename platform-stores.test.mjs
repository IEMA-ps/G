import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cacheVersion} from './tools/sw-cache.mjs';
const load=async f=>import('data:text/javascript;base64,'+Buffer.from(readFileSync(f)).toString('base64'));
const {nearbyStores,isSiteStore}=await load('nearby-stores.js');
const P=await load('merchant-plans.js');

// ===== متجر تابع للموقع بيظهر لكل العملاء =====
const pref={governorate:'الجيزة',area:'الدقي'};
const stores=[
 {id:'site',businessName:'متجر الموقع',platformStore:true,address:'المحافظة: الجيزة | المنطقة: السادس من أكتوبر'},
 {id:'near',businessName:'متجر قريب',address:'المحافظة: الجيزة | المنطقة: الدقي'},
 {id:'far',businessName:'متجر بعيد',address:'المحافظة: القاهرة | المنطقة: مدينة نصر'},
];
assert.equal(isSiteStore(stores[0]),true);assert.equal(isSiteStore(stores[1]),false);
// منطقة تانية: متجر الموقع بس
assert.deepEqual(nearbyStores(stores,{governorate:'أسوان',area:'أسوان'}).stores.map(x=>x.id),['site']);
// من غير منطقة: متجر الموقع بس، والوضع لسه unselected
const un=nearbyStores(stores,null);
assert.equal(un.mode,'unselected');assert.deepEqual(un.stores.map(x=>x.id),['site']);
// نفس المنطقة: متجر الموقع الأول وبعده القريب
assert.deepEqual(nearbyStores(stores,pref).stores.map(x=>x.id),['site','near']);
assert.equal(nearbyStores(stores,pref).mode,'nearby');
// عرض الكل زي ما هو
assert.deepEqual(nearbyStores(stores,pref,true).stores.map(x=>x.id),['site','near','far']);
// من غير أي متجر موقع: نفس السلوك القديم بالحرف
assert.deepEqual(nearbyStores([stores[1],stores[2]],{governorate:'أسوان',area:'أسوان'}).stores,[]);
assert.equal(nearbyStores([stores[1],stores[2]],null).mode,'unselected');

// ===== اشتراك دائم =====
const now=1700000000000;
const siteNoTerm={id:'s',platformStore:true,status:'ACTIVE',subscriptionModel:P.MODEL,subPlanType:'ORDERING'};
assert.equal(P.hasTerm(siteNoTerm,now),true);
assert.equal(P.visibleMerchant(siteNoTerm,true,now),true);          // متجر موقع من غير تاريخ: ظاهر
assert.equal(P.canOrder(siteNoTerm,true,now),true);
const normalExpired={id:'n',status:'ACTIVE',subscriptionModel:P.MODEL,subPlanType:'ORDERING',subEndsAt:now-1000};
assert.equal(P.hasTerm(normalExpired,now),false);
assert.equal(P.visibleMerchant(normalExpired,true,now),false);      // متجر عادي منتهي: لسه مخفي
const normalFuture={...normalExpired,subEndsAt:now+86400000};
assert.equal(P.visibleMerchant(normalFuture,true,now),true);
const legacy={id:'l',status:'ACTIVE'};
assert.equal(P.visibleMerchant(legacy,false,now),true);             // القديم من غير إلزام: زي ما هو
assert.equal(P.isSiteStore({platformStore:'yes'}),false);           // الفلاج لازم يكون true بالحرف

// ===== الواجهة =====
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
assert.ok(html.includes("const subOk = m => !!m && (MerchantPlans.isSiteStore(m) || (m.subEndsAt||0) > Date.now() || MerchantPlans.waived(m));"),'subOk بيعدّي متجر الموقع والمتجر المعفى');
assert.ok(html.includes("دائم — متجر تابع للموقع"),'شاشة الاشتراك بتوري دائم');
assert.ok(html.includes("اشتراك دائم، مش محتاج تجديد."),'شاشة الاشتراك بتوضّح إنه مش محتاج تجديد');
assert.ok(html.includes("دائم (متجر تابع للموقع)"),'كارت الأدمن بيوري دائم');
assert.ok(html.includes('/nearby-stores.js?v=nearby-4'),'نسخة nearby-stores اتزقت');
assert.ok(/\/merchant-plans\.js\?v=[\w-]+/.test(html),'نسخة merchant-plans متحمّلة بباراميتر كاش');
// ===== الشيك بوكس في شاشة تعديل بيانات المتجر =====
assert.ok(html.includes('id="asPlatform"'),'شيك بوكس «متجر تابع للموقع»');
assert.ok(html.includes("platformStore:document.getElementById('asPlatform').checked===true"),'الاختيار بيتحفظ على مستند المتجر');
// ===== رسوم التوصيل: متاجر الموقع مش بتتحسب عليها =====
assert.ok(html.includes('function chargeableStoreCount(ids)'),'دالة عدد المتاجر اللي عليها رسوم');
assert.ok(html.includes('function cartChargeableCount()'),'عدد المتاجر في السلة بدون متاجر الموقع');
assert.ok(html.includes('cartDeliveryQuote(chargeableStoreCount(Object.keys(groups)))'),'الطلب بيحسب الرسوم على المتاجر العادية بس');
assert.ok(html.includes('التوصيل بيتظبط مع التاجر مباشرة'),'رسالة التوصيل بالاتفاق مع التاجر');
const {deliveryQuote}=await load('delivery-batch.js');
assert.equal(deliveryQuote(0,25,30).net,0);
assert.equal(deliveryQuote(2,25,30).net,35);
const sw=readFileSync('sw.js','utf8');
assert.ok(cacheVersion(sw)>=212,'نسخة الكاش مش أقل من v212');
console.log('PASS site stores show in every governorate, permanent term without an expiry date, normal merchants unchanged');
