// قواعد v58 على المحاكي: موظف الطلبات مالوش أي وصول لـ orders / subOrders، وبيقرا نسخة من غير مبالغ بس.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,updateDoc,deleteDoc} from 'firebase/firestore';
const rules=readFileSync(new URL('./firestore.v58.full.rules',import.meta.url),'utf8');
let n=0,failed=0;
const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){failed++;console.error('FAIL (should work):',m,String(e.message).slice(0,200));}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){failed++;console.error('FAIL (should be denied):',m);}};
const env=await initializeTestEnvironment({projectId:'demo-v58-staff',firestore:{host:'127.0.0.1',port:8092,rules}});
await env.clearFirestore();
await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore(),S=(p,id,d)=>setDoc(doc(db,p,id),d);
  await S('settings','app',{});
  await S('users','own',{role:'MERCHANT',merchantId:'m1'});
  await S('users','own2',{role:'MERCHANT',merchantId:'m2'});
  await S('users','stf',{role:'CUSTOMER'});
  await S('users','stf2',{role:'CUSTOMER'});
  await S('users','cu',{role:'CUSTOMER'});
  await S('merchants','m1',{ownerId:'own',status:'ACTIVE'});
  await S('merchants','m2',{ownerId:'own2',status:'ACTIVE'});
  await S('orderStaff','stf',{ownerId:'m1',uid:'stf',active:true,role:'ORDERS',name:'موظف'});
  await S('orderStaff','stf2',{ownerId:'m2',uid:'stf2',active:true,role:'ORDERS',name:'موظف'});
  await S('orders','O1',{customerId:'cu',total:260,subOrderIds:['SUB1']});
  await S('subOrders','SUB1',{merchantId:'m1',customerId:'cu',parentOrderId:'O1',status:'SENT_TO_MERCHANT',subtotal:260,commissionModel:'MERCHANT_V2'});
  await S('subOrders','SUB2',{merchantId:'m2',customerId:'cu',parentOrderId:'O2',status:'SENT_TO_MERCHANT',subtotal:90});
});
const _c={};const as=u=>_c[u]||(_c[u]=env.authenticatedContext(u).firestore());
const feed=(m)=>({merchantId:m,parentShort:'0001',status:'SENT_TO_MERCHANT',items:[{name:'بيتزا',qty:2}],fulfillment:'DELIVERY',tableNo:'',customerName:'منى',note:'',createdAt:1,updatedAt:2});

// الموظف مالوش أي وصول على الطلبات الأصلية
await no(getDoc(doc(as('stf'),'subOrders','SUB1')),'الموظف مايقراش subOrder محله');
await no(getDoc(doc(as('stf'),'orders','O1')),'الموظف مايقراش order');
await no(updateDoc(doc(as('stf'),'subOrders','SUB1'),{status:'ACCEPTED',updatedAt:1}),'الموظف مايغيّرش حالة subOrder');
await no(updateDoc(doc(as('stf'),'orders','O1'),{status:'ACCEPTED'}),'الموظف مايغيّرش حالة order');
// صاحب المحل بيكتب النسخة (وللمحل بتاعه بس)
await ok(setDoc(doc(as('own'),'orderStaffFeed','SUB1'),feed('m1')),'صاحب المحل يكتب النسخة');
await no(setDoc(doc(as('own2'),'orderStaffFeed','SUB1'),feed('m2')),'محل تاني مايكتبش نسخة طلب مش بتاعه');
await no(setDoc(doc(as('own'),'orderStaffFeed','SUB2'),feed('m1')),'مايكتبش نسخة لطلب محل تاني');
await no(setDoc(doc(as('own'),'orderStaffFeed','SUB1'),{...feed('m1'),total:260}),'حقل مبلغ مرفوض');
await no(setDoc(doc(as('stf'),'orderStaffFeed','SUB1'),feed('m1')),'الموظف مايكتبش النسخة');
await no(setDoc(doc(as('cu'),'orderStaffFeed','SUB1'),feed('m1')),'العميل مايكتبش النسخة');
// قراءة النسخة: موظف المحل بس
await ok(getDoc(doc(as('stf'),'orderStaffFeed','SUB1')),'موظف المحل يقرا النسخة');
await no(getDoc(doc(as('stf2'),'orderStaffFeed','SUB1')),'موظف محل تاني مايقراش');
await no(getDoc(doc(as('cu'),'orderStaffFeed','SUB1')),'عميل مايقراش');
await ok(getDoc(doc(as('own'),'orderStaffFeed','SUB1')),'صاحب المحل يقرا');
await no(getDoc(doc(env.unauthenticatedContext().firestore(),'orderStaffFeed','SUB1')),'غير مسجّل مايقراش');
// طلب تغيير الحالة
const act=(to,from)=>({merchantId:'m1',uid:'stf',to,from,at:1});
await ok(setDoc(doc(as('stf'),'orderStaffActions','SUB1'),act('ACCEPTED','SENT_TO_MERCHANT')),'الموظف يطلب قبول');
await no(setDoc(doc(as('stf'),'orderStaffActions','SUB1'),act('OUT_FOR_DELIVERY','PREPARING')),'مايطلبش خروج');
await no(setDoc(doc(as('stf'),'orderStaffActions','SUB1'),act('DELIVERED','OUT_FOR_DELIVERY')),'مايطلبش تم');
await no(setDoc(doc(as('stf2'),'orderStaffActions','SUB1'),{merchantId:'m1',uid:'stf2',to:'ACCEPTED',from:'SENT_TO_MERCHANT',at:1}),'موظف محل تاني مايطلبش');
await no(setDoc(doc(as('stf'),'orderStaffActions','SUB1'),{...act('ACCEPTED','SENT_TO_MERCHANT'),extra:1}),'حقل زيادة');
await ok(getDoc(doc(as('own'),'orderStaffActions','SUB1')),'صاحب المحل يقرا الطلب');
await no(getDoc(doc(as('own2'),'orderStaffActions','SUB1')),'محل تاني مايقراش');
await no(deleteDoc(doc(as('stf2'),'orderStaffActions','SUB1')),'موظف تاني مايمسحش');
await ok(deleteDoc(doc(as('own'),'orderStaffActions','SUB1')),'صاحب المحل يمسح بعد التطبيق');
// الكود والموظف زي v57
await ok(setDoc(doc(as('own'),'orderStaffInvites','OS-AAAAA'),{ownerId:'m1',storeName:'م',active:true,updatedAt:1,updatedBy:'own'}),'صاحب المحل يطلّع كود');
await no(setDoc(doc(as('own2'),'orderStaffInvites','OS-BBBBB'),{ownerId:'m1',storeName:'م',active:true,updatedAt:1,updatedBy:'own2'}),'كود على محل مش بتاعه');
await ok(setDoc(doc(as('cu'),'orderStaff','cu'),{ownerId:'m1',uid:'cu',name:'عميل',code:'OS-AAAAA',role:'ORDERS',active:true,storeName:'م',createdAt:1}),'الموظف يسجّل بكود شغال');
await no(setDoc(doc(as('own'),'orderStaff','own'),{ownerId:'m1',uid:'own',name:'صاحب',code:'OS-AAAAA',role:'ORDERS',active:true,storeName:'م',createdAt:1}),'صاحب المحل مايسجّلش نفسه');
// الطلبات العادية لسه شغالة زي v56
await ok(getDoc(doc(as('cu'),'orders','O1')),'العميل يقرا طلبه');
await ok(getDoc(doc(as('own'),'subOrders','SUB1')),'التاجر يقرا طلبه');
await ok(updateDoc(doc(as('own'),'subOrders','SUB1'),{status:'ACCEPTED'}),'التاجر يقبل الطلب زي الأول');
await env.cleanup();
console.log(failed?`FAILED ${failed}`:`PASS v58: ${n} فحص`);
process.exit(failed?1:0);
