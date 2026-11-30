// فحص قواعد v31: v30 مع تغييرات محددة في publicMerchantProfiles بس (مفيش أي حاجة تانية).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const v30=fs.readFileSync('firestore.v30.full.rules','utf8');
const v31=fs.readFileSync('firestore.v31.full.rules','utf8');
const frag=fs.readFileSync('firestore.v31.public-profiles.fragment.rules','utf8');

assert.ok(v31.startsWith('// v31'),'ترويسة v31 ناقصة');
assert.ok(v31.includes('firestore.v30.full.rules'),'الرجوع لازم يقول v30');

// 1) البلوك اللي اتغير + إن مفيش أي تغيير تاني
const oldLive=`    function publicLive(m){
      return m.get('subscriptionModel','') == 'MERCHANT_V2' && m.get('status','') == 'ACTIVE'
        && m.get('subPlanType','') in ['PROFILE','ORDERING'] && m.get('subEndsAt',0) > request.time.toMillis();
    }`;
const newLive=`    // v31: أي نشاط مفعّل ليه بروفايل عام (مش بس اللي على باقة مدفوعة)، عشان الزائر يتصفح من غير بيانات شغل.
    function publicLive(m){
      return m.get('status','') == 'ACTIVE';
    }`;
const oldList='      allow list: if isAdmin();\n      allow create, update: if (isSuper() || ownsMerchant(mid))';
const newList='      allow list: if true; // v31: قايمة البروفايلات العامة (حقول آمنة بس) للزائر والعميل، بدل قراءة merchants\n      allow create, update: if (isSuper() || isAdmin() || ownsMerchant(mid))';
assert.equal(v30.split(oldLive).length,2,'دالة publicLive القديمة مش موجودة مرة واحدة');
assert.equal(v30.split(oldList).length,2,'بلوك list القديم مش موجود مرة واحدة');
const expected=v30.replace(oldLive,newLive).replace(oldList,newList);
const body=v31.split('\n').slice(5).join('\n'); // بعد الترويسة (٥ سطور)
assert.equal(body,expected,'v31 لازم يكون v30 + تغييرات البروفايل العام بس');

// 2) الحقول الآمنة ما اتغيرتش + مفيش فتح لمجموعة merchants
const pubKeys=s=>{const i=s.indexOf('function publicKeys(d){');return s.slice(i,s.indexOf('\n    }',i)+6);};
assert.equal(pubKeys(v31),pubKeys(v30),'قايمة الحقول الآمنة اتغيرت');
const pk=pubKeys(v31);
assert.ok(pk.includes('activityType')&&pk.includes('businessName'));
for(const bad of ['ownerId','commission','balance','merchantCode','internalNote','staff']) assert.ok(!pk.includes(bad),'حقل شغل في القايمة الآمنة: '+bad);
const merStart=v31.indexOf('match /merchants/{mid}');
assert.ok(merStart>0,'بلوك merchants مش موجود');
const mer=v31.slice(merStart,merStart+1200);
assert.ok(!/allow (get|list): if true;/.test(mer),'merchants مفتوحة للعامة — ممنوع');
assert.equal((v31.match(/allow list: if true;/g)||[]).length,1,'مفيش غير list واحدة بتتفتح (البروفايلات العامة)');

// 3) الشكل + الفراجمنت
const noComments=v31.split('\n').filter(l=>!l.trim().startsWith('//')).join('\n');
assert.equal(noComments.split('{').length,noComments.split('}').length,'أقواس مش متوازنة');
assert.ok(frag.includes('allow list: if true;')&&frag.includes("m.get('status','') == 'ACTIVE'")&&frag.includes('isAdmin()'));
console.log('firestore.v31.rules: ok');
