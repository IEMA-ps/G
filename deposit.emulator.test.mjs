// قواعد v300: عربون التصميم بيدخله الأدمن، وعربون الطلب = عربون التصميم × الكمية.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,updateDoc,serverTimestamp} from 'firebase/firestore';

const rules=readFileSync(new URL('./firestore.v300.full.rules',import.meta.url),'utf8');
let n=0,failed=0;
const ok=async(p,m)=>{try{await assertSucceeds(p);n++;console.log('PASS |',m);}catch(e){failed++;console.log('FAIL (should work) |',m,String(e.message).slice(0,110));}};
const no=async(p,m)=>{try{await assertFails(p);n++;console.log('PASS |',m);}catch(e){failed++;console.log('FAIL (should be denied) |',m);}};

const env=await initializeTestEnvironment({projectId:'demo-dep300',firestore:{host:'127.0.0.1',port:8092,rules}});
await env.clearFirestore();
const DB={}; const as=u=>DB[u]||(DB[u]=env.authenticatedContext(u).firestore());
const ADMIN='admUid', CUST='c1', OTHER='c2';
await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore();
  await setDoc(doc(db,'users',ADMIN),{role:'ADMIN',adminRole:'SUPER'});
  await setDoc(doc(db,'users',CUST),{role:'CUSTOMER',firstName:'أحمد'});
  await setDoc(doc(db,'users',OTHER),{role:'CUSTOMER',firstName:'حد تاني'});
  await setDoc(doc(db,'orders','seed1'),{id:'seed1',customerId:CUST,total:450,subtotal:450,status:'PENDING_ADMIN',depositDue:225,depositStatus:'PENDING',createdAt:Date.now()});
  await setDoc(doc(db,'designs','d1'),{title:'قطة على السطوح',designerName:'سارة',imageUrl:'data:image/jpeg;base64,AAAA',productType:'tshirt',designerUid:CUST,status:'PENDING',price:null,deposit:null,createdAt:Date.now()});
});

// ===== التصميم: الأدمن بس بيحدد العربون =====
await no(setDoc(doc(as(CUST),'designs','d2'),{title:'تصميم تاني',designerName:'سارة',imageUrl:'data:image/jpeg;base64,AAAA',productType:'tshirt',designerUid:CUST,status:'PENDING',price:null,deposit:150,createdAt:serverTimestamp()}),'المصمم مايقدرش يحدد العربون وقت الرفع');
await no(updateDoc(doc(as(ADMIN),'designs','d1'),{status:'APPROVED',price:450}),'اعتماد من غير عربون يترفض');
await no(updateDoc(doc(as(ADMIN),'designs','d1'),{status:'APPROVED',price:450,deposit:0}),'اعتماد بعربون صفر يترفض');
await ok(updateDoc(doc(as(ADMIN),'designs','d1'),{status:'APPROVED',price:450,deposit:225}),'الأدمن يعتمد بسعر وعربون (225 = نص السعر)');
await ok(updateDoc(doc(as(ADMIN),'designs','d1'),{deposit:120}),'الأدمن يغيّر العربون لرقم مختلف عن النص');
await no(updateDoc(doc(as(CUST),'designs','d1'),{deposit:1}),'المصمم مايغيّرش العربون');

// ===== الطلبات =====
async function newOrder(id, orderExtra, subExtra){
  const sid='s_'+id;
  await env.withSecurityRulesDisabled(async ctx=>{
    await setDoc(doc(ctx.firestore(),'subOrders',sid),{parentOrderId:id,customerId:CUST,merchantId:'m1',subtotal:450,...subExtra});
  });
  return setDoc(doc(as(CUST),'orders',id),{customerId:CUST,customerName:'أحمد',subtotal:450,deliveryFee:25,discount:0,pointsRedeemed:0,total:450,status:'PENDING_ADMIN',subOrderIds:[sid],createdAt:Date.now(),...orderExtra});
}
await ok(newOrder('o_ok',{depositDue:240,depositStatus:'PENDING'},{depositDue:240}),'طلب بعربون 240 = عربون الجزء يعدي');
await no(newOrder('o_bad',{depositDue:225,depositStatus:'PENDING'},{depositDue:240}),'طلب بعربون مختلف عن عربون الجزء يترفض');
await no(newOrder('o_zero',{depositDue:0,depositStatus:'PENDING'},{depositDue:0}),'طلب PENDING بعربون صفر يترفض');
await ok(newOrder('o_none',{depositDue:0,depositStatus:'NONE'},{depositDue:0}),'طلب من غير عربون (NONE) يعدي');
await ok(newOrder('o_multi',{depositDue:120,depositStatus:'PENDING'},{depositDue:120}),'جزء بعربون 120 + طلب 120 يعدي (عينة تانية)');
await no(newOrder('o_paid',{depositDue:240,depositStatus:'PENDING',depositPaidAt:Date.now()},{depositDue:240}),'طلب جديد فيه تاريخ تحصيل يترفض');

// ===== تحديث الطلب =====
await no(updateDoc(doc(as(CUST),'orders','seed1'),{depositStatus:'PAID'}),'الزبون مايعلّمش عربونه مدفوع');
await no(updateDoc(doc(as(CUST),'orders','seed1'),{depositDue:0}),'الزبون مايغيّرش مبلغ العربون');
await ok(updateDoc(doc(as(CUST),'orders','seed1'),{notes:'الدور الرابع'}),'الزبون لسه يعدل ملاحظاته');
await ok(updateDoc(doc(as(ADMIN),'orders','seed1'),{depositStatus:'PAID',depositPaidAmount:225,depositPaidAt:Date.now(),depositConfirmedBy:ADMIN,depositConfirmedByName:'إدارة على بابك',depositMethod:'فودافون كاش'}),'الأدمن يسجل تحصيل العربون');
const o=await getDoc(doc(as(ADMIN),'orders','seed1'));
console.log((o.data().depositStatus==='PAID'&&Number(o.data().depositPaidAmount)===225?'PASS':'FAIL')+' | حالة العربون والمبلغ اتسجلوا');
if(o.data().depositStatus==='PAID'&&Number(o.data().depositPaidAmount)===225) n++; else failed++;
await env.cleanup();
console.log(`\ndeposit (v300): ${n} checks, ${failed} failed`);
process.exit(failed?1:0);
