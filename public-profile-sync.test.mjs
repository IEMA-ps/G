// v290: مزامنة النسخة العامة للمتجر من مكان واحد — أي مسار بيعدّل حقل ظاهر للزائر لازم يمرّ من الدالة.
// القواعد بتقارن البروفايل العام بمستند المتجر حقل بحقل، فلو حقل اتغيّر من غير مزامنة الصفحة تطفى للزائر.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as P from './public-profiles.js';
const idx=readFileSync('index.html','utf8'), sw=readFileSync('sw.js','utf8');

// 1) الدالة المساعدة: بتنشر لو ACTIVE، وبتشيل النسخة لو مش مفعّل، وبتحاول مرتين
const helper=/async function syncPublicProfile\(mid\)\{[\s\S]*?\n\}/.exec(idx);
assert.ok(helper,'دالة syncPublicProfile مش موجودة');
assert.match(helper[0],/getDoc\(doc\(db,'merchants',mid\)\)/);
assert.match(helper[0],/if\(String\(m\.status\|\|''\)\.trim\(\)==='ACTIVE'\) await setDoc\(doc\(db,'publicMerchantProfiles',mid\),publicMerchantData\(m\)\)/);
assert.match(helper[0],/deleteDoc\(doc\(db,'publicMerchantProfiles',mid\)\)/);
assert.match(helper[0],/attempt<2/);

// 2) حفظ بيانات المتجر من التاجر: بيتزامن لكل المتاجر، ومفيش بوابة «نظام الباقات الجديد» حوالين النشر
assert.match(idx,/if\(!await syncPublicProfile\(S\.myMerchant\.id\)\)\{/);
assert.match(idx,/بياناتك اتحفظت، بس صفحة متجرك العامة محتاجة تحديث ومحصلش/);
assert.doesNotMatch(idx,/if\(MerchantPlans\.isNewMerchant\(S\.myMerchant\)\)\{\s*try\{const d=await getDoc\(doc\(db,'merchants',S\.myMerchant\.id\)\)/,
  'المزامنة لسه مربوطة بنظام الباقات الجديد');

// 3) نوع النشاط (ظاهر في البروفايل العام)
assert.match(idx,/await updateDoc\(doc\(db,'merchants',id\),\{activityType\}\);[\s\S]{0,220}const actPubOk=await syncPublicProfile\(id\);/);

// 4) إضافة تاجر من الإدارة: المتجر بيتضاف ACTIVE، فلازم نسخته العامة تتنشر قبل ما الشاشة تقفل
assert.match(idx,/const newPubOk=await syncPublicProfile\(merchantId\);/);
assert.match(idx,/تمت إضافة التاجر بنجاح ✅'\+newPubWarn/);

// 5) المسارات اللي كانت بتزامن فعلًا مااتغيرتش (القفل المؤقت، حالة المتجر، موافقة الاشتراك، تعديل الإدارة)
assert.match(idx,/if\(next\.status==='ACTIVE'\)await setDoc\(doc\(db,'publicMerchantProfiles',m\.id\),publicMerchantData\(next\)\)/);
assert.match(idx,/if\(status==='ACTIVE'\)\{ try\{ const d=await getDoc\(doc\(db,'merchants',id\)\); if\(d\.exists\(\)\) await setDoc\(doc\(db,'publicMerchantProfiles',id\), publicMerchantData\(\{\.\.\.d\.data\(\),id\}\)\); \}/);
assert.match(idx,/if\(next\.status==='ACTIVE'\)\{ try\{ await setDoc\(doc\(db,'publicMerchantProfiles',mid\),publicMerchantData\(next\)\); \}/);

// 6) النسخة العامة بعد تعديل الاسم بتطابق المستند الجديد (نفس اللي القواعد بتقارنه)
const before={id:'merch_x',businessName:'الاسم القديم',status:'ACTIVE',address:'الجيزة',activityType:'سوبر ماركت',openTime:'09:00',closeTime:'23:00',description:''};
const after={...before,businessName:'الاسم الجديد'};
const pb=P.publicProfile(before,1), pa=P.publicProfile(after,2);
assert.equal(pb.businessName,'الاسم القديم');
assert.equal(pa.businessName,'الاسم الجديد');
assert.deepEqual(Object.keys(pa),Object.keys(pb),'نفس الحقول بالظبط، مفيش حقل زاد أو نقص');
for(const k of P.PUBLIC_KEYS) if(k in after) assert.equal(pa[k],after[k],'حقل مش مطابق للمتجر: '+k);

// 7) الكاش اتحرك
assert.match(sw,/CACHE='alababak-services-v\d+'/);
assert.ok(Number(/CACHE='alababak-services-v(\d+)'/.exec(sw)[1])>=289,'لازم كاش جديد');
console.log('public-profile sync wiring tests passed');
