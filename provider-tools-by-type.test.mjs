// كل نوع نشاط يشوف أدواته بس: كروت المحل/الكراسي للحلاقة والسالون، والطلاب/الامتحانات للمدرس.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as S from './services.js';

// 1) كروت المحل (خدمات بالدقيقة + كراسي + انضمام لمحل) للحلاقة والسالون بس
assert.deepEqual(S.SHOP_TYPES,['حلاقة رجالي','صالون تجميل وميك أب']);
for(const t of ['حلاقة رجالي','صالون تجميل وميك أب']) assert.equal(S.isShopType({activityType:t}),true,t);
for(const t of ['مدرسين','عيادات','صيانة منزلية','تدريب بدني شخصي','أكاديميات رياضية','تنظيف منازل','نقل أثاث وونش','تصوير','بيطري وخدمات حيوانات','']){
  assert.equal(S.isShopType({activityType:t}),false,'نوع مالوش كراسي ظهر له الكارت: '+t);
}
assert.equal(S.isShopType(null),false);
assert.equal(S.isShopType({}),false);
// كل الأنواع دي لسه مقدمي خدمة عاديين (مفيش كسر للتصنيف)
for(const t of S.SHOP_TYPES) assert.equal(S.isServiceProvider({activityType:t}),true);
assert.equal(S.isAcademy({activityType:'أكاديميات رياضية'}),true);

// 2) الربط في الشاشات: الكارتين بيتفلتروا بالنوع
const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8');
const shopProv=html.slice(html.indexOf('function shopProviderCard(){'),html.indexOf('function shopProviderCard(){')+400);
assert.ok(shopProv.includes('Services.isShopType(S.myMerchant)'),'كارت المحل لازم يتفلتر بالنوع');
assert.ok(!shopProv.includes('Services.isServiceProvider(S.myMerchant)'),'مينفعش يظهر لأي مقدم خدمة');
const shopPub=html.slice(html.indexOf('function shopPublicCard(m){'),html.indexOf('function shopPublicCard(m){')+220);
assert.ok(shopPub.includes('Services.isShopType(m)'),'كارت المحل في صفحة النشاط لازم يتفلتر بالنوع');
// الطلاب والامتحانات للمدرس بس زي ما هي
assert.ok(html.includes("function stuIsTeacher(m){ return String((m&&m.activityType)||'').trim()==='مدرسين'; }"));
assert.ok(html.includes("if(stuClientsOn(S.myMerchant)) navItems.splice(1,0,['m_students','fa-users',stuIsTeacher(S.myMerchant)?'طلابي':'متدرّبيني'])"),'تاب طلابي/متدرّبيني متوصل بالنافبار حسب نوع الحساب');
// الأكاديمية: شاشتها الفرق بس
assert.ok(html.includes("function acActive(){ return S.role==='merchant'&&S.myMerchant&&Services.isAcademy(S.myMerchant)"));
console.log('provider-tools-by-type: ok');
