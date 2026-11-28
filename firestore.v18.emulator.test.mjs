// Rules v18 test (academies phase 1): the academy type is accepted only while settings/app.academiesEnabled is true. Other types are unaffected.
// Needs the Firestore emulator on 127.0.0.1:8092. Run with no argument for v18, or with 'v17' to show v17 refuses the academy type.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,writeBatch} from 'firebase/firestore';
const V17=process.argv[2]==='v17';
const rules=readFileSync(new URL(V17?'./firestore.v17.proposed.rules':'./firestore.v18.proposed.rules',import.meta.url),'utf8');
let n=0;const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){console.error('FAIL (should work):',m,e.message.slice(0,200));process.exitCode=1;}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){console.error('FAIL (should be denied):',m);process.exitCode=1;}};
const env=await initializeTestEnvironment({projectId:V17?'demo-a17':'demo-a18',firestore:{host:'127.0.0.1',port:8092,rules}});
const AC='أكاديميات رياضية';
const seed=async on=>{await env.clearFirestore();await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore();const S=(p,id,d)=>setDoc(doc(db,p,id),d);
  await S('settings','app',{servicesEnabled:true,...(on?{academiesEnabled:true}:{})});
  await S('users','own',{role:'MERCHANT',merchantId:'acad'});await S('users','own2',{role:'MERCHANT',merchantId:'barb'});await S('users','cus',{role:'CUSTOMER'});
  await S('merchants','acad',{id:'acad',ownerId:'own',activityType:AC,status:'ACTIVE'});
  await S('merchants','barb',{id:'barb',ownerId:'own2',activityType:'حلاقة رجالي',status:'ACTIVE'});
  await S('merchants','shop',{id:'shop',ownerId:'own2',activityType:'سوبر ماركت',status:'ACTIVE'});
  const sch={merchantId:'acad',slotMinutes:60,closedDates:[],days:{},capacity:10,updatedAt:1};
  await S('serviceSchedules','acad',sch);await S('serviceSchedules','barb',{...sch,merchantId:'barb',capacity:1});
});};
const sched=(mid)=>({merchantId:mid,slotMinutes:60,closedDates:[],days:{},capacity:10,updatedAt:2});
const book=(db,mid,seat)=>{const sid=mid+'_2026-12-01_1000'+(seat>1?'_s'+seat:'');const b=writeBatch(db);
  b.set(doc(db,'bookedSlots',sid),{merchantId:mid,date:'2026-12-01',time:'10:00',active:true,customerId:'cus',...(seat>1?{seat}:{})});
  b.set(doc(db,'bookings',sid),{merchantId:mid,merchantName:'x',merchantPhone:'',customerId:'cus',customerName:'علي',customerPhone:'01012345678',date:'2026-12-01',time:'10:00',slotMinutes:60,note:'نوع الطلب: حصة تجريبية',status:'PENDING',createdAt:1,updatedAt:1,...(seat>1?{seat}:{})});
  return b.commit();};
// switch OFF
await seed(false);
{const O=id=>env.authenticatedContext(id).firestore();
 if(V17){await no(setDoc(doc(O('own'),'serviceSchedules','acad'),sched('acad')),'v17 refuses the academy type (v18 must be published first)');}
 else{
 await no(setDoc(doc(O('own'),'serviceSchedules','acad'),sched('acad')),'academy schedule refused while switch is off');
 await no(book(O('cus'),'acad',1),'academy booking refused while switch is off');
 await no(book(O('cus'),'acad',2),'academy group seat refused while switch is off');
 await ok(setDoc(doc(O('own2'),'serviceSchedules','barb'),{...sched('barb'),capacity:1}),'barber schedule still works');
 await ok(book(O('cus'),'barb',1),'barber booking still works');
 await no(setDoc(doc(O('own2'),'serviceSchedules','shop'),sched('shop')),'a store is still not a provider');}
}
if(V17){console.log('v17 check done',n);await env.cleanup();process.exit();}
// switch ON
await seed(true);
{const O=id=>env.authenticatedContext(id).firestore();
 await ok(setDoc(doc(O('own'),'serviceSchedules','acad'),sched('acad')),'academy schedule works when switch is on');
 await ok(book(O('cus'),'acad',1),'academy booking works when switch is on');
 await ok(book(O('cus'),'acad',2),'academy second seat in the same slot (group capacity)');
 await no(setDoc(doc(O('cus'),'serviceSchedules','acad'),sched('acad')),'a customer cannot write the academy schedule');
 await no(setDoc(doc(O('own2'),'serviceSchedules','acad'),sched('acad')),'another merchant cannot write it');
 await ok(book(O('cus'),'barb',1),'barber booking works');
}
// switch back OFF: new bookings stop again
await seed(false);
{const O=id=>env.authenticatedContext(id).firestore();await no(book(O('cus'),'acad',1),'back off: academy booking refused');}
console.log('passed',n);
await env.cleanup();
