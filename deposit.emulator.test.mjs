// قواعد v299: العربون = نص قيمة المنتجات (من غير التوصيل)، بيتحسب لوحده والأدمن بس بيأكد تحصيله.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,updateDoc,serverTimestamp} from 'firebase/firestore';

const rules=readFileSync(new URL('./firestore.v299.full.rules',import.meta.url),'utf8');
let n=0,failed=0;
const ok=async(p,m)=>{try{await assertSucceeds(p);n++;console.log('PASS |',m);}catch(e){failed++;console.log('FAIL (should work) |',m,String(e.message).slice(0,110));}};
const no=async(p,m)=>{try{await assertFails(p);n++;console.log('PASS |',m);}catch(e){failed++;console.log('FAIL (should be denied) |',m);}};

const env=await initializeTestEnvironment({projectId:'demo-dep299',firestore:{host:'127.0.0.1',port:8092,rules}});
await env.clearFirestore();
const DB={}; const as=u=>DB[u]||(DB[u]=env.authenticatedContext(u).firestore());
const ADMIN='admUid', CUST='c1', OTHER='c2';
await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore();
  await setDoc(doc(db,'users',ADMIN),{role:'ADMIN',adminRole:'SUPER'});
  await setDoc(doc(db,'users',CUST),{role:'CUSTOMER',firstName:'أحمد'});
  await setDoc(doc(db,'users',OTHER),{role:'CUSTOMER',firstName:'حد تاني'});
  await setDoc(doc(db,'orders','seed1'),{id:'seed1',customerId:CUST,total:450,subtotal:450,status:'PENDING_ADMIN',depositDue:225,depositStatus:'PENDING',createdAt:Date.now()});
  await setDoc(doc(db,'designs','d1'),{title:'قطة على السطوح',designerName:'سارة',imageUrl:'data:image/jpeg;base64,AAAA',productType:'tshirt',designerUid:CUST,status:'APPROVED',price:450,createdAt:Date.now()});
});

// ===== التصميم: مفيش خانة عربون خالص =====
await no(setDoc(doc(as(CUST),'designs','d2'),{title:'تصميم',designerName:'سارة',imageUrl:'data:image/jpeg;base64,AAAA',productType:'tshirt',designerUid:CUST,status:'PENDING',price:null,deposit:150,createdAt:serverTimestamp()}),'رفع تصميم بخانة عربون يترفض (مابقاش فيه عربون على التصميم)');
await no(updateDoc(doc(as(ADMIN),'designs','d1'),{deposit:150}),'الأدمن مايقدرش يحط عربون على التصميم');
await ok(updateDoc(doc(as(ADMIN),'designs','d1'),{price:500}),'الأدمن يغيّر السعر عادي');

// ===== إنشاء طلب: العربون نص قيمة المنتجات =====
async function newOrder(id, orderExtra, subtotal=450){
  const sid='s_'+id;
  await env.withSecurityRulesDisabled(async ctx=>{
    await setDoc(doc(ctx.firestore(),'subOrders',sid),{parentOrderId:id,customerId:CUST,merchantId:'m1',subtotal});
  });
  const db=as(CUST);
  return setDoc(doc(db,'orders',id),{customerId:CUST,customerName:'أحمد',subtotal,deliveryFee:25,discount:0,pointsRedeemed:0,total:subtotal,status:'PENDING_ADMIN',subOrderIds:[sid],createdAt:Date.now(),...orderExtra});
}
await ok(newOrder('o_ok',{depositDue:225,depositStatus:'PENDING'}),'طلب 450 بعربون 225 (نص القيمة) يعدي');
await no(newOrder('o_low',{depositDue:150,depositStatus:'PENDING'}),'طلب 450 بعربون 150 (أقل من النص) يترفض');
await no(newOrder('o_off',{depositDue:224,depositStatus:'PENDING'}),'طلب 450 بعربون 224 (تقريب غلط) يترفض');
await ok(newOrder('o_none',{depositDue:0,depositStatus:'NONE'}),'طلب من غير عربون (NONE) يعدي');
await ok(newOrder('o_round',{depositDue:226,depositStatus:'PENDING'},451),'451 جنيه بعربون 226 (تقريب لفوق) يعدي');
await ok(newOrder('o_round2',{depositDue:225,depositStatus:'PENDING'},451),'451 جنيه بعربون 225 (تقريب لتحت) يعدي');
await no(newOrder('o_round3',{depositDue:200,depositStatus:'PENDING'},451),'451 جنيه بعربون 200 يترفض');
await no(newOrder('o_paid',{depositDue:225,depositStatus:'PENDING',depositPaidAt:Date.now()},450),'طلب جديد فيه تاريخ تحصيل يترفض');

// ===== تحديث الطلب =====
await no(updateDoc(doc(as(CUST),'orders','seed1'),{depositStatus:'PAID'}),'الزبون مايعلّمش عربونه مدفوع');
await no(updateDoc(doc(as(CUST),'orders','seed1'),{depositDue:0}),'الزبون مايغيّرش مبلغ العربون');
await ok(updateDoc(doc(as(CUST),'orders','seed1'),{notes:'الدور الرابع'}),'الزبون لسه يعدل ملاحظاته');
await ok(updateDoc(doc(as(ADMIN),'orders','seed1'),{depositStatus:'PAID',depositPaidAmount:225,depositPaidAt:Date.now(),depositConfirmedBy:ADMIN,depositConfirmedByName:'إدارة على بابك',depositMethod:'فودافون كاش'}),'الأدمن يسجل تحصيل العربون');
const o=await getDoc(doc(as(ADMIN),'orders','seed1'));
console.log((o.data().depositStatus==='PAID'&&Number(o.data().depositPaidAmount)===225?'PASS':'FAIL')+' | حالة العربون والمبلغ اتسجلوا');
if(o.data().depositStatus==='PAID'&&Number(o.data().depositPaidAmount)===225) n++; else failed++;
await env.cleanup();
console.log(`\ndeposit (v299): ${n} checks, ${failed} failed`);
process.exit(failed?1:0);
