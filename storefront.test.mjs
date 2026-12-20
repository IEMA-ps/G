// واجهة المتجر العامة: خصم وعرض محدود وأكثر طلباً ووصل حديثاً وأقسام وشارات ثقة — كله من بيانات حقيقية.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as S from './storefront.js';

const now=Date.parse('2026-12-10T00:00:00Z');

assert.deepEqual(S.priceOf({price:100},now),{price:100,base:100,flash:false,from:false});
assert.deepEqual(S.priceOf({price:100,flashPrice:70,flashEndsAt:now+3600000},now),{price:70,base:100,flash:true,from:false});
assert.equal(S.priceOf({price:100,flashPrice:70,flashEndsAt:now-1},now).price,100,'العرض المنتهي مايتحسبش');
assert.equal(S.priceOf({price:100,flashPrice:120,flashEndsAt:now+1},now).price,100,'عرض أغلى من السعر مايتحسبش');

assert.deepEqual(S.discountOf({price:80,oldPrice:100},now),{oldPrice:100,percent:20});
assert.deepEqual(S.discountOf({price:100,oldPrice:100},now),{oldPrice:0,percent:0},'السعر زي القديم = مفيش خصم');
assert.deepEqual(S.discountOf({price:100},now),{oldPrice:0,percent:0});
assert.deepEqual(S.discountOf({price:100,oldPrice:'abc'},now),{oldPrice:0,percent:0});

assert.deepEqual(S.topSellers([{id:'a',soldCount:0},{id:'b'}],6),[],'مفيش بيع = مفيش سكشن');
assert.deepEqual(S.topSellers([{id:'a',soldCount:3},{id:'b',soldCount:9},{id:'c',soldCount:3}],2).map(p=>p.id),['b','a']);

assert.deepEqual(S.newArrivals([{id:'a',createdAt:10},{id:'b',createdAt:30},{id:'c'}],2).map(p=>p.id),['b','a']);
assert.deepEqual(S.newArrivals([{id:'a'}],6),[]);

const products=[{categoryId:'c1'},{categoryId:'c1'},{categoryId:'c2'},{categoryId:''}];
assert.deepEqual(S.categoryCounts(products),[{id:'c1',count:2},{id:'c2',count:1}]);
assert.deepEqual(S.visibleCategories(products,[{id:'c1',name:'مطبوعات',iconEmoji:'🖨'},{id:'c2',name:'هدايا'}]),
  [{id:'c1',name:'مطبوعات',emoji:'🖨',count:2},{id:'c2',name:'هدايا',emoji:'',count:1}]);
assert.deepEqual(S.visibleCategories(products,[]),[],'من غير أسماء مبنخترعش');

const t=S.trustFacts({defaultDeliveryFee:40,multiStoreDeliveryDiscountPercent:30});
assert.deepEqual(t,{cashOnDelivery:true,deliveryFee:40,multiStoreDiscount:30});
assert.deepEqual(S.trustFacts({}),{cashOnDelivery:true,deliveryFee:0,multiStoreDiscount:0});
assert.deepEqual(Object.keys(t).sort(),['cashOnDelivery','deliveryFee','multiStoreDiscount']);

assert.equal(S.activeCount([{isActive:true},{},{isActive:false}]),2);

const page=fs.readFileSync('store.html','utf8');
for(const re of [/\/store-data\//,/visibleCategories\(/,/topSellers\(/,/newArrivals\(/,/trustFacts\(/,/discountOf\(/,/priceOf\(/]) assert.match(page,re);
assert.match(fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8'),/الأصناف المعروضة على صفحتك/);
const rules=fs.readFileSync('firestore.v69.full.rules','utf8');
assert.ok(rules.includes('allow get, list: if true; allow write: if isAdmin();'),'قراءة الأقسام للزائر مش في v69');
assert.equal((rules.match(/\{/g)||[]).length,(rules.match(/\}/g)||[]).length,'الأقواس متوازنة');
assert.ok(fs.readFileSync('RULES.md','utf8').includes('`firestore.v69.full.rules`'),'v69 مش في الفهرس');
assert.ok(fs.readFileSync('sw.js','utf8').includes("'/storefront.js'"),'الموديول مش في SHELL');
assert.ok(fs.existsSync('functions/store-data/[[path]].js'),'دالة الداتا ناقصة');
console.log('PASS واجهة المتجر: خصم من oldPrice، عرض محدود ساري، الأكثر طلباً من soldCount، وصل حديثاً من createTime، أقسام بأسماء حقيقية، شارات ثقة بدون اختراع');

// بوابة الطلب: وعود الدفع والتوصيل مسموحة بس لصفحة بتستقبل طلبات فعلًا.
assert.equal(S.orderableProfile({status:'ACTIVE',subPlanType:'ORDERING',subEndsAt:now+1},now),true);
assert.equal(S.orderableProfile({status:'ACTIVE',subPlanType:'PROFILE',subEndsAt:now+1},now),false,'صفحة تعريفية ممنوعة توعد بطلب');
assert.equal(S.orderableProfile({status:'ACTIVE',subPlanType:'ORDERING',subEndsAt:now+1,temporarilyClosed:true},now),false,'المحل الموقوف ممنوع يوعد بطلب');
assert.equal(S.orderableProfile({status:'ACTIVE',subPlanType:'ORDERING',subEndsAt:now-1},now),false,'الباقة المنتهية ممنوعة');
assert.equal(S.orderableProfile({status:'PENDING',subPlanType:'ORDERING',subEndsAt:now+1},now),false,'النشاط غير المفعّل ممنوع');
assert.equal(S.orderableProfile(null,now),false);
assert.equal(S.orderableProfile({},now),false);

// الخيارات: السعر المعروض أرخص خيار وبيتكتب «من»
{
  const p = {price:300, options:[{label:'تستر',price:50},{label:'٥٠ مل',price:500}]};
  const r = S.priceOf(p, now);
  assert.equal(r.price, 50, 'أرخص خيار');
  assert.equal(r.from, true, 'بيتكتب «من»');
  const plain = S.priceOf({price:275}, now);
  assert.equal(plain.price, 275);
  assert.equal(plain.from, false);
}

// متجر تابع للموقع (اشتراك معفى منه) لازم يبقى قابل للطلب مهما كان subEndsAt
assert.equal(S.orderableProfile({status:'ACTIVE',subPlanType:'ORDERING',subEndsAt:0,subWaived:true},now),true,'المتجر المعفى من الاشتراك قابل للطلب');
assert.equal(S.orderableProfile({status:'ACTIVE',subWaived:true,temporarilyClosed:true},now),false,'الوقف المؤقت بيمنع الطلب حتى لو معفى');
assert.equal(S.orderableProfile({status:'PENDING',subWaived:true},now),false,'غير المفعّل ممنوع');

// متجر تابع للموقع (النسخة العامة فيه platformStore) لازم يبقى قابل للطلب
assert.equal(S.orderableProfile({status:'ACTIVE',subPlanType:'ORDERING',subEndsAt:0,platformStore:true},now),true,'المتجر التابع للموقع قابل للطلب');
assert.equal(S.orderableProfile({status:'ACTIVE',platformStore:true,temporarilyClosed:true},now),false,'الوقف المؤقت بيمنع حتى متجر الموقع');
