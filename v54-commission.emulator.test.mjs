// قواعد v54 على المحاكي: commissionPct في shops + الحلاق يقرا مدفوعات كرسيه.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc} from 'firebase/firestore';
const rules=readFileSync(new URL('./firestore.v54.full.rules',import.meta.url),'utf8');
let n=0;
const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){console.error('FAIL (should work):',m,e.message.slice(0,300));process.exitCode=1;}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){console.error('FAIL (should be denied):',m);process.exitCode=1;}};
const env=await initializeTestEnvironment({projectId:'demo-v54',firestore:{host:'127.0.0.1',port:8092,rules}});
await env.clearFirestore();
await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore(),S=(p,id,d)=>setDoc(doc(db,p,id),d);
  await S('users','own',{role:'MERCHANT',merchantId:'m1'});
  await S('users','bar1',{role:'MERCHANT',merchantId:'b1'});
  await S('users','other',{role:'MERCHANT',merchantId:'b2'});
  await S('settings','app',{servicesEnabled:true,shopsEnabled:true,queueEnabled:true});
  await S('merchants','m1',{ownerId:'own',businessName:'m1',status:'ACTIVE',activityType:'حلاقة رجالي'});
  await S('merchants','b1',{ownerId:'bar1',businessName:'b1',status:'ACTIVE',activityType:'حلاقة رجالي'});
  await S('merchants','b2',{ownerId:'other',businessName:'b2',status:'ACTIVE',activityType:'حلاقة رجالي'});
  await S('shops','m1',{merchantId:'m1',code:'ST-ABC123',status:'ACTIVE',updatedAt:1});
  await S('shopChairs','b1',{barberId:'bar1',shopId:'m1',code:'ST-ABC123',name:'أ',status:'ACTIVE'});
  await S('queuePayments','t1',{shopId:'m1',chairId:'b1',ticketId:'t1',amount:50,by:'own',at:1,updatedAt:1});
});
const _c={};const as=u=>_c[u]||(_c[u]=env.authenticatedContext(u).firestore());
// 1) صاحب المحل يحفظ نسبة العمولة
await ok(setDoc(doc(as('own'),'shops','m1'),{commissionPct:15},{merge:true}),'صاحب المحل يحفظ commissionPct 15');
await ok(setDoc(doc(as('own'),'shops','m1'),{commissionPct:0},{merge:true}),'نسبة صفر مسموحة');
await ok(setDoc(doc(as('own'),'shops','m1'),{commissionPct:100},{merge:true}),'نسبة 100 مسموحة');
await no(setDoc(doc(as('own'),'shops','m1'),{commissionPct:150},{merge:true}),'نسبة 150 مرفوضة');
await no(setDoc(doc(as('own'),'shops','m1'),{commissionPct:-1},{merge:true}),'نسبة سالبة مرفوضة');
await no(setDoc(doc(as('own'),'shops','m1'),{commissionPct:'15'},{merge:true}),'نسبة كنص مرفوضة');
await no(setDoc(doc(as('other'),'shops','m1'),{commissionPct:10},{merge:true}),'تاجر تاني ما يعدلش المحل');
// 2) الحلاق صاحب الكرسي يقرا مدفوعات كرسيه
await ok(getDoc(doc(as('bar1'),'queuePayments','t1')),'الحلاق يقرا مدفوعات كرسيه');
await no(getDoc(doc(as('other'),'queuePayments','t1')),'تاجر تاني ما يقراش مدفوعات مش كرسيه');
await ok(getDoc(doc(as('own'),'queuePayments','t1')),'صاحب المحل يقرا المدفوعات');
console.log('v54 checks passed:',n,'exitCode',process.exitCode||0);
await env.cleanup();
