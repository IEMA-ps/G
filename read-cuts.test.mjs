// تقليل قراءات Firestore: كاش المتصفح، منتجات عند الطلب، تجميعات عند فتح تبويبها، خدمات الحلاقين بالكاش، ومنع التزاحم
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw=fs.readFileSync('./sw.js','utf8');

// 1) كاش المتصفح موجود وبيستخدم في الأقسام والأسئلة والمتاجر
assert.ok(html.includes('const RD = {')&&html.includes('inflight:new Map()'),'كاش المتصفح مش موجود');
const shared=html.slice(html.indexOf('function subscribeShared(){'),html.indexOf('// عدد التجميعات المفتوحة'));
assert.ok(shared.includes("RD.get('cats',RD_TTL.cats)"),'الأقسام مش من الكاش');
assert.ok(shared.includes("RD.get('faq',RD_TTL.faq)"),'الأسئلة مش من الكاش');
assert.ok(shared.includes("RD.get('merchants',RD_TTL.merchants)"),'المتاجر مش من الكاش');
assert.ok(shared.includes('rdLater('),'مفيش تجديد مؤجل للكاش');
assert.ok(shared.includes("RD.set('cats'")&&shared.includes("RD.set('merchants'"),'الكاش مش بيتحدث بعد القراءة');

// 2) فتحة التطبيق مابتحمّلش منتجات ولا كل التجميعات
assert.ok(!shared.includes("loadProductsFor('home')"),'المنتجات لسه بتتحمّل في الفتحة');
assert.ok(!shared.includes("where('status','==','OPEN'), limit(80)"),'التجميعات لسه بتتحمّل في الفتحة');
assert.ok(shared.includes('loadOpenGroupBuysCount()'),'عدد التجميعات مش بيتجاب');
assert.ok(html.includes('getCountFromServer(query(collection(db,\'groupBuys\')'),'العدد مش بـ getCountFromServer');
assert.ok(html.includes("RD.get('gbCount',RD_TTL.gbCount)"),'عدد التجميعات مش متخزن');

// 3) المنتجات: كاش + منع تزاحم + تحميل عند البحث/الأقسام
const prod=html.slice(html.indexOf('window.loadProductsFor = async'),html.indexOf('// منتجات محتاجها'));
assert.ok(prod.includes("RD.get('products',RD_TTL.products)"),'منتجات الرئيسية مش من الكاش');
assert.ok(prod.includes("RD.set('products', list)"),'منتجات الرئيسية مش بتتخزن');
assert.ok(prod.includes('S._pBusy'),'مفيش منع تزاحم في تحميل المنتجات');
const home=html.slice(html.indexOf('function renderHome(){'),html.indexOf('function merchantCard(m)'));
assert.ok(home.includes("loadProductsFor('home')"),'البحث مش بيحمّل المنتجات');
assert.ok(!home.includes('nearbyGroups.length'),'الرئيسية لسه بتستنى التجميعات كلها');
const browse=html.slice(html.indexOf('function renderBrowse(){'),html.indexOf('function renderBrowse(){')+200);
assert.ok(browse.includes("loadProductsFor('home')"),'الأقسام مش بتتحمّل منتجاتها');

// 4) التجميعات: مستمع واحد بس بيتفتح مع تبويبها
assert.ok(html.includes('function subscribeOpenGroupBuys(){'),'مفيش تحميل للتجميعات عند الطلب');
assert.ok(html.includes("if(!S.user||S._gbSub) return;"),'مفيش حماية من تكرار المستمع');
const gb=html.slice(html.indexOf('function renderGroupBuys(){'),html.indexOf('function renderGroupBuys(){')+200);
assert.ok(gb.includes('subscribeOpenGroupBuys()'),'تبويب التجميعات مش بيحمّلها');

// 5) صفحة المحل: خدمات الحلاقين بالكاش ومن غير تزاحم
const shop=html.slice(html.indexOf('async function loadShopPublic(mid){'),html.indexOf('function shopBarbersHTML(m){'));
assert.ok(shop.includes("RD.get(k,RD_TTL.chairSvc)"),'خدمات الحلاقين مش من الكاش');
assert.ok(shop.includes('RD.once(k,'),'مفيش طلب واحد لكل حلاق');
assert.ok(shop.includes('S._shopPubBusy'),'مفيش منع تزاحم في صفحة المحل');

// 6) نسخة الكاش اتغيرت
assert.ok(/alababak-services-v(19\d|[2-9]\d\d)/.test(sw),'نسخة الكاش مش متحدثة');

// 7) سلوك الكاش نفسه (مش بس وجوده في النص): طازة، منتهي، ومنع التزاحم
const blockStart=html.indexOf('const RD = {');
const rdStart=html.indexOf('function rdLater(key,ttl,attach){');
let i=html.indexOf('{',rdStart), depth=0, end=-1;
for(let j=i;j<html.length;j++){ const c=html[j]; if(c==='{')depth++; else if(c==='}'){ depth--; if(depth===0){ end=j+1; break; } } }
const block=html.slice(blockStart,end);
const store=new Map();
const fakeLS={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
const timers=[];
const fakeTimeout=(fn,ms)=>{ timers.push({fn,ms}); return timers.length; };
const S={user:{uid:'u'}}, auth={currentUser:{uid:'u'}};
const {RD,RD_TTL,rdLater}=new Function('localStorage','S','auth','setTimeout',block+'; return {RD,RD_TTL,rdLater};')(fakeLS,S,auth,fakeTimeout);

assert.equal(RD.get('x',1000),null,'كاش فاضي بيرجع null');
RD.set('x',[1,2]);
assert.deepEqual(RD.get('x',1000),[1,2],'الكاش بيرجع اللي اتخزن');
const raw=JSON.parse(store.get(RD.key('x'))); raw.at=Date.now()-5000; store.set(RD.key('x'),JSON.stringify(raw));
assert.equal(RD.get('x',1000),null,'النسخة القديمة مرفوضة');

// منع التزاحم: طلب واحد بس لنفس المفتاح
let calls=0; const slow=()=>{ calls++; return new Promise(r=>setTimeout(()=>r('v'),10)); };
const p1=RD.once('k',slow), p2=RD.once('k',slow);
assert.equal(p1,p2,'نفس الوعد لنفس المفتاح');
await p1; assert.equal(calls,1,'دالة الجلب اتنادت مرة واحدة بس');
await RD.once('k',slow); assert.equal(calls,2,'بعد ما خلص، طلب جديد بيشتغل');

// rdLater: نسخة طازة → مفيش جلب فوري، بس تجديد مؤجل. مفيش نسخة → جلب فوري
let attached=0;
RD.set('fresh',[1]);
rdLater('fresh',RD_TTL.cats,()=>attached++);
assert.equal(attached,0,'نسخة طازة مفيش جلب فوري');
assert.equal(timers.length,1,'اتجدول تجديد واحد');
assert.ok(timers[0].ms>=30000,'التجديد المؤجل مش أقل من ٣٠ ثانية');
timers[0].fn(); assert.equal(attached,1,'لما المدة تخلص بيجيب نسخة جديدة');
rdLater('missing',RD_TTL.cats,()=>attached++);
assert.equal(attached,2,'مفيش نسخة → جلب فوري');

console.log('read-cuts: ok');
