// البروفايل العام: الحقول الآمنة بس + خطة النشر الجماعي (backfill).
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import * as P from './public-profiles.js';
import fs from 'node:fs';

// 1) نسخة آمنة: مفيش أي حقل شغل
const m={id:'m1',businessName:'سوبر ماركت الحسام',description:'بقالة',address:'الجيزة',phone:'01000000000',
  whatsappNumber:'201000000000',latitude:30.1,longitude:31.2,googleMapsUrl:'https://maps.app.goo.gl/x',logoUrl:'https://x/y.png',
  activityType:'متاجر',openTime:'09:00',closeTime:'23:00',status:'ACTIVE',subEndsAt:1800000000000,subPlanType:'ORDERING',
  ownerId:'u-secret',commissionRate:7,merchantCode:'ABC',balance:1200,internalNote:'ملاحظة داخلية'};
const p=P.publicProfile(m,1700000000000);
assert.equal(p.publishedAt,1700000000000);
for(const k of ['ownerId','commissionRate','merchantCode','balance','internalNote']) assert.ok(!(k in p),'حقل شغل اتسرّب: '+k);
for(const k of Object.keys(p)) assert.ok([...P.PUBLIC_KEYS,'publishedAt','temporarilyClosed'].includes(k),'حقل غير مسموح: '+k);
assert.equal(p.businessName,'سوبر ماركت الحسام');
assert.equal(p.activityType,'متاجر');
assert.deepEqual(Object.keys(P.publicProfile({},1)),['publishedAt'],'النسخة الفاضية مفيهاش حقل شغل');
// v68: «مقفول مؤقتًا» بيتنشر بس لما يكون مقفول فعلاً، عشان مايتكتبش حقل مش مسموح في القواعد القديمة
assert.ok(!('temporarilyClosed' in P.publicProfile({...m,temporarilyClosed:false},1)),'المتجر الشغال مايتنشرش معاه حقل الوقف');
assert.equal(P.publicProfile({...m,temporarilyClosed:true},1).temporarilyClosed,true,'المتجر المقفول لازم الزائر يشوف حالته');
assert.ok(!('temporarilyClosed' in P.publicProfile(m,1)),'من غير الحقل خالص');

// 2) مين ليه بروفايل عام: أي نشاط مفعّل (متجر أو مقدم خدمة)
assert.equal(P.isPublic({status:'ACTIVE'}),true);
assert.equal(P.isPublic({status:'ACTIVE',activityType:'مدرسين'}),true,'مقدم خدمة مفعّل لازم يكون عنده بروفايل');
assert.equal(P.isPublic({status:'PENDING'}),false);
assert.equal(P.isPublic({status:'SUSPENDED'}),false);
assert.equal(P.isPublic(null),false);

// 3) خطة النشر الجماعي
const plan=P.backfillPlan([{id:'a',status:'ACTIVE',businessName:'أ'},{id:'b',status:'PENDING'},{id:'c',status:'ACTIVE',activityType:'مدرسين'},{status:'ACTIVE'},null],5);
assert.equal(plan.total,5);
assert.deepEqual(plan.publish.map(x=>x.id),['a','c'],'الأنشطة المفعّلة بس');
assert.deepEqual(plan.skip,['b'],'المش مفعّل بيتخطى');
assert.ok(plan.publish.every(x=>x.data.publishedAt===5),'وقت النشر واحد للكل');
assert.ok(plan.publish.every(x=>x.data.id===x.id),'id لازم يطابق اسم المستند');
console.log('public-profiles: ok');

// 4) الربط في التطبيق: هوكس رفيعة بس
const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8'), sw=fs.readFileSync('sw.js','utf8');
assert.ok(/import \* as Pub from '\/public-profiles\.js\?v=pub-\d+';/.test(html),'الموديول مش متحمّل');
assert.ok(/function publicMerchantData\(m\)\{[\s\S]{0,900}Pub\.publicProfile\(m,nowMs\(\)\)/.test(html),'النسخة العامة لازم تيجي من الموديول');
assert.ok(html.includes("delete d.logoUrl")&&html.includes("'publicStoreMedia'"),'الصور لازم تتكتب في publicStoreMedia وتتشال من البروفايل');
assert.ok(html.includes("if(mMerged.status==='ACTIVE') mb.set(doc(db,'publicMerchantProfiles'"),'النشر مش لكل نشاط مفعّل');
assert.ok(html.includes("if(merged.status==='ACTIVE') b.set(doc(db,'publicMerchantProfiles'"),'النشر عند تغيير الاشتراك');
assert.ok(html.includes('window.pubBackfillAll=async()=>'),'زرار النشر الجماعي مش موجود');
assert.ok(html.includes("if(status==='ACTIVE'){ try{ const d=await getDoc(doc(db,'merchants',id));"),'تفعيل نشاط مش بينشر بروفايله');
assert.ok(cacheVersion(sw)>=392&&sw.includes("'/public-profiles.js'"),'الكاش/الـSHELL مش متظبطين');
console.log('public-profiles wiring: ok');
