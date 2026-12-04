// قواعد v48 على المحاكي: الحلاق الشغال في محل (كرسي ACTIVE) تحت باقة المحل، من غير باقة لحسابه.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,collection,updateDoc,runTransaction} from 'firebase/firestore';
const rules=readFileSync(new URL('./firestore.v48.full.rules',import.meta.url),'utf8');
let n=0;const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){console.error('FAIL (should work):',m,e.message.slice(0,300));process.exitCode=1;}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){console.error('FAIL (should be denied):',m);process.exitCode=1;}};
const env=await initializeTestEnvironment({projectId:'demo-v48',firestore:{host:'127.0.0.1',port:8092,rules}});
const D='2026-12-04';
await env.clearFirestore();
await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore(),S=(p,id,d)=>setDoc(doc(db,p,id),d);
  for(const [u,r,m] of [['own','MERCHANT','m1'],['own2','MERCHANT','mx'],['bar1','MERCHANT','b1'],['bar2','MERCHANT','b2'],['bar3','MERCHANT','b3'],['bar4','MERCHANT','b4'],['bar5','MERCHANT','b5'],['cu','CUSTOMER',null]])
    await S('users',u,{role:r,...(m?{merchantId:m}:{})});
  await S('settings','app',{servicesEnabled:true,shopsEnabled:true,queueEnabled:true,teamJoinEnabled:true});
  const PLAN={subscriptionModel:'MERCHANT_V2',subPlanType:'ORDERING',subEndsAt:Date.now()+90*86400000};
  const NOPLAN={subscriptionModel:'MERCHANT_V2',subPlanType:null};
  await S('merchants','m1',{ownerId:'own',businessName:'محل',status:'ACTIVE',activityType:'حلاقة رجالي',...PLAN});
  await S('merchants','mx',{ownerId:'own2',businessName:'محل منتهي',status:'ACTIVE',activityType:'حلاقة رجالي',subscriptionModel:'MERCHANT_V2',subPlanType:'ORDERING',subEndsAt:Date.now()-86400000});
  await S('merchants','b1',{ownerId:'bar1',businessName:'حلاق من غير كرسي',status:'ACTIVE',activityType:'حلاقة رجالي',...NOPLAN});
  await S('merchants','b2',{ownerId:'bar2',businessName:'حلاق شغال',status:'ACTIVE',activityType:'حلاقة رجالي',...NOPLAN});
  await S('merchants','b3',{ownerId:'bar3',businessName:'حلاق عند محل منتهي',status:'ACTIVE',activityType:'حلاقة رجالي',...NOPLAN});
  await S('merchants','b4',{ownerId:'bar4',businessName:'حلاق طلبه معلق',status:'ACTIVE',activityType:'حلاقة رجالي',...NOPLAN});
  await S('merchants','b5',{ownerId:'bar5',businessName:'عيادة',status:'ACTIVE',activityType:'عيادات',...NOPLAN});
  await S('shops','m1',{merchantId:'m1',code:'ST-ABC123',status:'ACTIVE'});
  await S('shops','mx',{merchantId:'mx',code:'ST-XYZ789',status:'ACTIVE'});
  await S('shopChairs','b2',{barberId:'bar2',shopId:'m1',code:'ST-ABC123',name:'سيد',status:'ACTIVE'});
  await S('shopChairs','b3',{barberId:'bar3',shopId:'mx',code:'ST-XYZ789',name:'علي',status:'ACTIVE'});
  await S('shopChairs','b4',{barberId:'bar4',shopId:'m1',code:'ST-ABC123',name:'محمد',status:'PENDING'});
  await S('serviceItems','b2',{merchantId:'b2',items:[{name:'قص شعر',minutes:30}],updatedAt:1});
  await S('serviceItems','b3',{merchantId:'b3',items:[{name:'قص شعر',minutes:30}],updatedAt:1});
  await S('serviceItems','b4',{merchantId:'b4',items:[{name:'قص شعر',minutes:30}],updatedAt:1});
});
const _c={};const as=u=>_c[u]||(_c[u]=env.authenticatedContext(u).firestore());
const guest=env.unauthenticatedContext().firestore();
const takeTurn=(u,ticket,name)=>runTransaction(as(u),async tx=>{const db=as(u),day=`${ticket.chairId}_${ticket.date}`,tid=`${day}_${ticket.number}`;
  const ref=doc(db,'queueDays',day),snap=await tx.get(ref);
  tx.set(ref,{chairId:ticket.chairId,shopId:ticket.shopId,date:ticket.date,next:ticket.number,updatedAt:1});
  tx.set(doc(db,'queueTickets',tid),ticket);
  if(name) tx.set(doc(db,'queueNames',tid),{chairId:ticket.chairId,shopId:ticket.shopId,customerId:ticket.customerId,name});
});
// ---- (1) الإلغاء من مقدم الخدمة
const T=(o)=>({chairId:'b2',shopId:'m1',customerId:'cu',serviceName:'قص شعر',minutes:30,number:1,date:D,status:'waiting',createdAt:1,updatedAt:1,...o});
// حلاق من غير باقة، من غير كرسي
await ok(setDoc(doc(as('bar1'),'serviceItems','b1'),{merchantId:'b1',items:[{name:'قص شعر',minutes:30}],updatedAt:2}),'no-plan barber can save his services');
await ok(setDoc(doc(as('bar1'),'shopChairs','b1'),{barberId:'b1',shopId:'m1',code:'ST-ABC123',name:'حلاق',status:'PENDING',requestedAt:1}),'no-plan barber can request a chair');
await no(setDoc(doc(as('bar1'),'shopChairs','b1x'),{barberId:'b1',shopId:'m1',code:'ST-ABC123',name:'x',status:'PENDING',requestedAt:1}),'chair doc id must be the barber merchant');
await no(takeTurn('cu',T({chairId:'b1'}),'إسلام'),'no chair: customer cannot take a turn on a no-plan barber');
await no(setDoc(doc(as('bar5'),'shopChairs','b5'),{barberId:'b5',shopId:'m1',code:'ST-ABC123',name:'عيادة',status:'PENDING',requestedAt:1}),'non-shop type cannot request a chair');
// الكرسي ACTIVE تحت محل بباقة سارية
await ok(takeTurn('cu',T({chairId:'b2'}),'إسلام'),'active chair under a shop with a valid plan: customer takes a turn');
// المحل باقته خلصت
await no(takeTurn('cu',T({chairId:'b3',shopId:'mx'}),'إسلام'),'shop plan expired: no turns on its chairs');
// طلب معلق
await no(takeTurn('cu',T({chairId:'b4'}),'إسلام'),'pending chair: no turns');
// صاحب المحل لسه محتاج باقة لكود الفريق
await ok(setDoc(doc(as('own'),'shops','m1'),{merchantId:'m1',code:'ST-ABC123',status:'ACTIVE',updatedAt:3}),'owner with plan updates the shop');
await no(setDoc(doc(as('own2'),'shops','mx'),{merchantId:'mx',code:'ST-XYZ789',status:'ACTIVE',updatedAt:3}),'owner without a valid plan cannot manage the shop');
await env.cleanup();
console.log('v48 emulator: '+n+' checks ok');
