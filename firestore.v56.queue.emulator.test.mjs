// الحجز المتتالي على نفس الكرسي في نفس اليوم: عميلين ورا بعض.
// بيتشغّل على v56 (لازم ينجح) وعلى v54 (لازم يفشل عند العميل التاني) عشان يبان إن إصلاح الطابور موجود فعلاً.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,writeBatch,setDoc} from 'firebase/firestore';

const v56=readFileSync(new URL('./firestore.v56.full.rules',import.meta.url),'utf8');
const v54=readFileSync(new URL('./firestore.v54.full.rules',import.meta.url),'utf8');
const DATE='2026-12-06',CHAIR='b1',SHOP='m1';
let n=0,failed=0;
const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){failed++;console.error('FAIL (should work):',m,String(e.message).slice(0,220));}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){failed++;console.error('FAIL (should be denied):',m);}};

async function setup(projectId,rules){
  const env=await initializeTestEnvironment({projectId,firestore:{host:'127.0.0.1',port:8092,rules}});
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async ctx=>{
    const db=ctx.firestore(),S=(p,id,d)=>setDoc(doc(db,p,id),d);
    await S('settings','app',{servicesEnabled:true,shopsEnabled:true,queueEnabled:true});
    for(const u of ['cu1','cu2','cu3','bar']) await S('users',u,{role:'CUSTOMER',firstName:u});
    await S('users','own',{role:'MERCHANT',merchantId:SHOP});
    await S('merchants',SHOP,{id:SHOP,ownerId:'own',businessName:'صالون',status:'ACTIVE',activityType:'حلاقة رجالي'});
    await S('merchants',CHAIR,{id:CHAIR,ownerId:'bar',businessName:'كرسي أ',status:'ACTIVE',activityType:'حلاقة رجالي'});
    await S('shopChairs',CHAIR,{barberId:'bar',shopId:SHOP,code:'ST-ABC123',name:'أ',status:'ACTIVE'});
  });
  return env;
}
const ticket=(uid,number)=>({chairId:CHAIR,shopId:SHOP,customerId:uid,serviceName:'حلاقة',minutes:20,number,date:DATE,status:'waiting',createdAt:1,updatedAt:1});
const day=(next)=>({chairId:CHAIR,shopId:SHOP,date:DATE,next,updatedAt:1});

// العميل بيزوّد العدّاد ويكتب تذكرته في نفس العملية
function book(db,uid,next){
  const b=writeBatch(db);
  if(next===1) b.set(doc(db,'queueDays',CHAIR+'_'+DATE),day(1));
  else b.update(doc(db,'queueDays',CHAIR+'_'+DATE),{next,updatedAt:2});
  b.set(doc(db,'queueTickets',CHAIR+'_'+DATE+'_'+next),ticket(uid,next));
  return b.commit();
}

// ===== v56: عميلين ورا بعض لازم يعدّوا =====
const e56=await setup('demo-v56-queue',v56);
const d56=uid=>e56.authenticatedContext(uid).firestore();
await ok(book(d56('cu1'),'cu1',1),'v56: العميل الأول ياخد رقم ١');
await ok(book(d56('cu2'),'cu2',2),'v56: العميل التاني ياخد رقم ٢ في نفس اليوم');
await ok(book(d56('cu3'),'cu3',3),'v56: العميل التالت ياخد رقم ٣');
// الحمايات لسه شغالة
await no(book(d56('cu1'),'cu1',9),'v56: القفز من ٣ لـ ٩ مرفوض');
await ok(book(d56('cu1'),'cu1',4),'v56: العميل الرابع ياخد رقم ٤ (+1 بس)');
await ok(book(d56('cu2'),'cu2',5),'v56: العميل الخامس ياخد رقم ٥');
await no(setDoc(doc(d56('cu2'),'queueTickets',CHAIR+'_'+DATE+'_6'),ticket('cu3',6)),'v56: مايعملش تذكرة بحساب غيره');
await e56.cleanup();

// ===== v54: نفس السيناريو لازم يفشل عند العميل التاني (ده الفرق اللي إصلاح الطابور بيعالجه) =====
const e54=await setup('demo-v54-queue',v54);
const d54=uid=>e54.authenticatedContext(uid).firestore();
await ok(book(d54('cu1'),'cu1',1),'v54: العميل الأول ياخد رقم ١');
let secondDenied=false;
try{await book(d54('cu2'),'cu2',2);}catch(e){secondDenied=true;}
if(!secondDenied){failed++;console.error('FAIL: v54 كان المفروض يرفض العميل التاني');}
else n++;
await e54.cleanup();

console.log(failed?`queue rules FAILED (${failed} من ${n+failed})`:`queue rules ok, checks: ${n} (v56 بيقبل العميل التاني، v54 بيرفضه)`);
if(failed) process.exitCode=1;
