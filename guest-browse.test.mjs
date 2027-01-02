// تصفح الزوار: فلترة المتاجر والمنتجات اللي تظهر من غير حساب.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isTestStore,visibleStores,visibleProducts,storesHTML,productsHTML,storePageHTML,productPageHTML,storeTypeLabel,hiddenStoreIds} from './guest-browse.js';

const money=n=>n+' ج.م';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('المتاجر التجريبية بتتعرف بالاسم', ()=>{
  assert.equal(isTestStore({businessName:'TEST Academy'}),true);
  assert.equal(isTestStore({businessName:'مخبز تجريبي'}),true);
  assert.equal(isTestStore({businessName:'test store'}),true);
  assert.equal(isTestStore({businessName:'مطعم النور'}),false);
  assert.equal(isTestStore({businessName:'أكاديمية تجربة'}),true);
  assert.equal(isTestStore({businessName:'مدرس تست'}),true);
  assert.equal(isTestStore({businessName:'أكاديمية النور',isTest:true}),true);
  assert.equal(isTestStore(null),false);
});

test('الزائر يشوف المتاجر النشطة بس ومش التجريبية', ()=>{
  const list=visibleStores([
    {id:'a',businessName:'مطعم النور',status:'ACTIVE'},
    {id:'b',businessName:'TEST Academy',status:'ACTIVE'},
    {id:'c',businessName:'متجر موقوف',status:'SUSPENDED'},
    {id:'d',businessName:'بلا حالة'}
  ]);
  assert.deepEqual(list.map(m=>m.id),['a','d']);
});

test('الزائر يشوف المنتجات المتاحة بس', ()=>{
  const list=visibleProducts([{id:'p1',isActive:true},{id:'p2',isActive:false},{id:'p3'}]);
  assert.deepEqual(list.map(p=>p.id),['p1','p3']);
});

test('كروت المتاجر بتشيل الاسم المشفّر وبتفتح صفحة المتجر', ()=>{
  const html=storesHTML([{id:'a',businessName:'<b>مطعم</b>',status:'ACTIVE',area:'الدقي',activityType:'مطعم'},{id:'t',businessName:'TEST x',status:'ACTIVE'}],{esc,money});
  assert.ok(html.includes('&lt;b&gt;مطعم&lt;/b&gt;'));
  assert.ok(!html.includes('TEST x'));
  assert.ok(html.includes("Guest.openStore('a')"));
});

test('صفوف المنتجات بتعرض السعر وبتطلب تسجيل الدخول بدل الإضافة للسلة', ()=>{
  const html=productsHTML([{id:'p1',title:'شاي',price:25,unit:'كيس',isActive:true}],{esc,money});
  assert.ok(html.includes('25 ج.م'));
  assert.ok(html.includes('Guest.needLogin()'));
  assert.ok(!html.includes('addToCart'));
});

test('صفحة المتجر فيها زرار دخول علشان تطلب', ()=>{
  const html=storePageHTML({id:'a',businessName:'مطعم النور',status:'ACTIVE'},[{id:'p1',title:'شاي',price:25,isActive:true}],{esc,money});
  assert.ok(html.includes('المنتجات'));
  assert.ok(!html.includes('رجوع للمتاجر'),'زرار الرجوع في هيدر الصفحة، مش جوه المحتوى (عشان ميتكررش)');
  assert.ok(html.includes('سجل دخولك علشان تطلب'));
});

test('اسم النشاط بيتكتب «خدمة» لو مفيش نوع', ()=>{
  assert.equal(storeTypeLabel({businessName:'x'}),'متجر');
  assert.equal(storeTypeLabel({businessName:'x',activityType:'عيادة'}),'عيادة');
});

// الربط: المتاجر من publicMerchantProfiles (نسخة آمنة) مش من merchants
import fs from 'node:fs';
test('الزائر بيقرا البروفايلات العامة مش مجموعة merchants', ()=>{
  const src=fs.readFileSync(new URL('./guest-browse.js',import.meta.url),'utf8');
  assert.ok(src.includes("collection(db,'publicMerchantProfiles')"),'لازم يقرا من البروفايلات العامة');
  assert.ok(!/collection\(db,'merchants'\)/.test(src),'ممنوع يقرا merchants (بيانات شغل)');
  const sw=fs.readFileSync(new URL('./sw.js',import.meta.url),'utf8');
  assert.ok(sw.includes("'/guest-browse.js'"),'الموديول لازم يكون في SHELL عشان التصفح يشتغل أوفلاين');
  // الكاش بقى بصمة محتوى وقت البناء (alababak-sw-<hash>) بدل ترقيم يدوي
  assert.ok(/const CACHE='alababak-sw-(__BUILD__|[0-9a-f]{10})'/.test(sw),'الكاش متظبط');
  const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8')+fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
  assert.ok(/import \* as GuestBrowse from '\/guest-browse\.js\?v=guest-\d+'/.test(html),'الموديول مش متحمّل');
});

import {shouldShowGuestBrowse,storeLogo,openState,filterStores,storeCategories,areaMatch,storesForArea} from './guest-browse.js';

test('الزائر بيشوف التصفح على الرئيسية وصفحة المتجر', ()=>{
  assert.equal(shouldShowGuestBrowse('/',''),true);
  assert.equal(shouldShowGuestBrowse('/store/abc',''),true);
  assert.equal(shouldShowGuestBrowse('/guest',''),true);
});

test('صفحات الدخول والدعوات بتفضل على صفحة الدخول', ()=>{
  assert.equal(shouldShowGuestBrowse('/login',''),false);
  assert.equal(shouldShowGuestBrowse('/register',''),false);
  assert.equal(shouldShowGuestBrowse('/','?team=1'),false);
  assert.equal(shouldShowGuestBrowse('/','?shop=abc'),false);
  assert.equal(shouldShowGuestBrowse('/','?invite=x'),false);
});

test('الخروج والقفل بيرجّعوا صفحة الدخول', ()=>{
  assert.equal(shouldShowGuestBrowse('/','',true),false);
});

test('اللوجو: المنصة الافتراضي بيتعامل كإنه مفيش لوجو', ()=>{
  assert.equal(storeLogo({logoUrl:'/logo.svg'}),'');
  assert.equal(storeLogo({logoUrl:'https://3alababk.com/brand-lockup.svg'}),'');
  assert.equal(storeLogo({logoUrl:''}),'');
  assert.equal(storeLogo({logoUrl:'http://x.com/a.png'}),'');
  assert.equal(storeLogo({logoUrl:'https://cdn.example.com/a.png'}),'https://cdn.example.com/a.png');
});

test('مفتوح/مقفول من مواعيد العمل', ()=>{
  const at=h=>new Date(2026,11,5,h,0).getTime();
  assert.equal(openState({openTime:'09:00',closeTime:'17:00'},at(12)),'open');
  assert.equal(openState({openTime:'09:00',closeTime:'17:00'},at(19)),'closed');
  assert.equal(openState({},at(12)),null);
});

test('البحث والأقسام بيفلتروا المتاجر', ()=>{
  const list=[
    {id:'a',businessName:'Elshrok',activityType:'سوبر ماركت',status:'ACTIVE'},
    {id:'b',businessName:'صالون سليم',activityType:'حلاقة رجالي',status:'ACTIVE'}
  ];
  assert.deepEqual(filterStores(list,{q:'elsh'}).map(m=>m.id),['a']);
  assert.deepEqual(filterStores(list,{type:'حلاقة رجالي'}).map(m=>m.id),['b']);
  assert.deepEqual(filterStores(list,{}).map(m=>m.id),['a','b']);
  assert.deepEqual(storeCategories(list),['سوبر ماركت','حلاقة رجالي']);
});

test('المتاجر المخفية من الأدمن مش بتظهر للزائر', ()=>{
  const list=[
    {id:'a',businessName:'Elshrok',activityType:'سوبر ماركت',status:'ACTIVE'},
    {id:'b',businessName:'IEMA Stor',activityType:'عطور',status:'ACTIVE'},
    {id:'c',businessName:'مخبز النور',activityType:'مخبوزات',status:'ACTIVE'}
  ];
  // مفيش إعدادات = كله ظاهر (الافتراضي)
  assert.deepEqual(visibleStores(list).map(m=>m.id),['a','b','c']);
  assert.deepEqual(visibleStores(list,{guestHiddenStores:[]}).map(m=>m.id),['a','b','c']);
  // متجر مخفي واحد
  assert.deepEqual(visibleStores(list,{guestHiddenStores:['b']}).map(m=>m.id),['a','c']);
  assert.deepEqual(visibleStores(list,new Set(['a','c'])).map(m=>m.id),['b']);
  // قيم غريبة أو مش مصفوفة بتتجاهل
  assert.deepEqual(hiddenStoreIds({guestHiddenStores:'x'}).size,0);
  assert.deepEqual(hiddenStoreIds(null).size,0);
  assert.deepEqual([...hiddenStoreIds({guestHiddenStores:['b','',null,42]})],['b','42']);
  // الفلاتر والأقسام بتحترم الإخفاء
  const hidden=hiddenStoreIds({guestHiddenStores:['b']});
  assert.deepEqual(filterStores(list,{q:'iema'}).length,1); // من غير الإخفاء
  assert.deepEqual(visibleStores(list,hidden).map(m=>m.id),['a','c']);
  assert.equal(storeCategories(visibleStores(list,hidden)).includes('عطور'),false);
});

test('كارت المتجر الكبير: صورة بعرض الكارت ومتجر واحد في الصف', ()=>{
  const html=storesHTML([{id:'a',businessName:'IEMA Stor',status:'ACTIVE',activityType:'عطور',logoUrl:'data:image/png;base64,iVBORw0KGgo='}],{esc,money});
  assert.ok(html.includes('g-card big'));
  assert.ok(html.includes('g-cover'));
  assert.ok(html.includes('g-row'));
  assert.ok(html.includes('<img'));
  const html2=storesHTML([{id:'b',businessName:'مخبز',status:'ACTIVE'}],{esc,money});
  assert.ok(html2.includes('g-cover'));
  // المتجر اللي مالهوش لوجو بقى بياخد صورة افتراضية بشعار الموقع (مش أيقونة فاضية) — قرار اتغيّر بقصد.
  assert.ok(html2.includes('g-ph'),'صورة افتراضية بشعار الموقع');
  assert.ok(html2.includes('src="/logo.svg"'));
  assert.ok(!html2.includes('fa-shop'),'مفيش أيقونة فاضية');
});

// منطقة الزائر: المتجر بيتطابق بالمحافظة والمنطقة، واللي عنوانه مش مقروء ميتعرضش لأي منطقة مختارة.
{
  const area={governorate:'الجيزة',area:'الدقي'};
  assert.equal(areaMatch({id:'a',governorate:'الجيزة',area:'الدقي'},area),true);
  assert.equal(areaMatch({id:'b',governorate:'الجيزة',area:'الهرم'},area),false);
  assert.equal(areaMatch({id:'c',address:'المحافظة: الجيزة | المنطقة: الدقي | ٥ شارع'},area),true);
  // 474: عنوان مش بصيغة «المحافظة: … | المنطقة: …» ميتطابقش (قبل كده كان بيظهر في كل المحافظات)
  assert.equal(areaMatch({id:'d'},area),false);
  assert.equal(areaMatch({id:'d2',address:'Zayd'},area),false);
  assert.equal(areaMatch({id:'d3',address:'الجيزة، مصر'},area),false);
  // محافظة من غير منطقة: بيظهر في كل مناطق محافظته
  assert.equal(areaMatch({id:'f',governorate:'الجيزة'},area),true);
  assert.equal(areaMatch({id:'g',governorate:'الدقهلية'},area),false);
  assert.equal(areaMatch({id:'e',governorate:'الجيزة',area:'الهرم'},null),true);
  assert.equal(areaMatch({id:'h'},{}),true);
  console.log('PASS منطقة الزائر: مطابقة المحافظة والمنطقة، والعنوان غير المقروء ميتعرضش.');
}
// 474: المنطقة اللي مفيهاش متجر مطابق بتعرض متاجر الموقع بس، مش كل المتاجر
{
  const stores=[
    {id:'fresh',businessName:'أسواق فريش للدواجن',status:'ACTIVE',address:'المحافظة: الجيزة | المنطقة: الشيخ زايد | الحي: الحي ١٣'},
    {id:'site1',businessName:'فكرة',status:'ACTIVE',platformStore:true,address:'المحافظة: الجيزة | المنطقة: السادس من أكتوبر'},
    {id:'site2',businessName:'IEMA Stor',status:'ACTIVE',platformStore:true,address:'المحافظة: الجيزة | المنطقة: الشيخ زايد'},
  ];
  const mansoura=storesForArea(stores,{governorate:'الدقهلية',area:'المنصورة'});
  assert.equal(mansoura.matched.length,0);
  assert.deepEqual(mansoura.list.map(m=>m.id),['site1','site2']);
  const zayed=storesForArea(stores,{governorate:'الجيزة',area:'الشيخ زايد'});
  assert.deepEqual(zayed.list.map(m=>m.id),['site1','site2','fresh']);
  assert.equal(storesForArea(stores,null).list.length,3);
  console.log('PASS منطقة الزائر: مفيش رجوع لكل المتاجر، ومتاجر الموقع بتفضل ظاهرة.');
}

test('صفحة منتج الزائر: بتوري الألوان والمقاسات والسعر، وكل طلب بيروح لتسجيل الدخول، ومفيش بيانات متجر', () => {
  const G = {productPageHTML};
  const prod = {id:'p1', title:'نسر', price:700, description:'تصميم نسر — هودي', imageUrl:'',
    colors:[{key:'black',label:'أسود',hex:'#131313'},{key:'white',label:'أبيض',hex:'#FFFFFF'}],
    sizes:{S:700,M:700,XL:720}};
  const html = G.productPageHTML(prod,{esc:s=>String(s==null?'':s),money:n=>String(n),storeName:'فكرة'});
  assert.ok(html.includes('أسود'), 'لون أسود ظاهر');
  assert.ok(html.includes('أبيض'), 'لون أبيض ظاهر');
  assert.ok(html.includes('الألوان المتاحة'), 'عنوان الألوان');
  assert.ok(html.includes('المقاسات'), 'عنوان المقاسات');
  assert.ok(html.includes('700'), 'السعر ظاهر');
  assert.ok(html.includes('720'), 'سعر المقاس المختلف ظاهر');
  assert.ok(html.includes('Guest.needLogin()'), 'زرار الطلب بيروح لتسجيل الدخول');
  assert.ok(html.includes('فكرة'), 'اسم المتجر ظاهر');
  // مفيش أي بيانات متجر خاصة
  assert.ok(!/رقم|هاتف|عنوان|مبيعات|whatsapp/i.test(html), 'مفيش بيانات متجر خاصة');
});

test('لوجو بصمة الاحتياطي: بيظهر من غير ما يتحفظ في البيانات', () => {
  assert.equal(storeLogo({businessName: 'بصمة'}), '/img/basma-logo.png', 'بصمة من غير لوجو → لوجو الموقع');
  assert.equal(storeLogo({businessName: 'بصمة', logoUrl: 'https://x.test/a.png'}), 'https://x.test/a.png', 'اللوجو المسجل بيفضل الأول');
  assert.equal(storeLogo({businessName: 'فكرة'}), '', 'متجر تاني من غير لوجو مفيش له احتياطي');
});
