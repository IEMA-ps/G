// قواعد v58 على المحاكي: كود إحالة المندوب (courierCodes + courierReferralPayouts + كود في الطلب + حقول الربط).
// المساحة منفصلة عن أكواد المسوقين، والمبالغ بإدخال المشرف العام بس.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,updateDoc,deleteDoc} from 'firebase/firestore';

const rules=readFileSync(new URL('./firestore.v58.full.rules',import.meta.url),'utf8');
let n=0,failed=0;
const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){failed++;console.error('FAIL (should work):',m,String(e.message).slice(0,220));}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){failed++;console.error('FAIL (should be denied):',m);}};

const env=await initializeTestEnvironment({projectId:'demo-v58-courier',firestore:{host:'127.0.0.1',port:8092,rules}});
await env.clearFirestore();
await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore(),S=(p,id,d)=>setDoc(doc(db,p,id),d);
  await S('settings','app',{memberRequestsEnabled:true,memberIdRequired:false,shopsEnabled:true,servicesEnabled:true,courierReferralEnabled:true});
  await S('users','cu',{role:'CUSTOMER',firstName:'زبون'});
  await S('users','cu2',{role:'CUSTOMER',firstName:'زبون ٢'});
  await S('users','agentuser',{role:'DELIVERY',deliveryAgentId:'agent_1'});
  await S('users','other',{role:'DELIVERY',deliveryAgentId:'agent_2'});
  await S('users','adm',{role:'ADMIN',adminRole:'SUPER'});
  await S('users','stf',{role:'ADMIN',adminRole:'STAFF'});
  await S('deliveryAgents','agent_1',{ownerId:'agentuser',status:'ACTIVE',name:'محمد المندوب',referralCode:'DL-AGENT_1',referralEnabled:true});
  await S('deliveryAgents','agent_2',{ownerId:'other',status:'ACTIVE',name:'سامي'});
});
const _c={};const as=u=>_c[u]||(_c[u]=env.authenticatedContext(u).firestore());

// 1) المندوب بيكتب نسخة كوده هو بس
await ok(setDoc(doc(as('agentuser'),'courierCodes','DL-AGENT_1'),{agentId:'agent_1'}),'المندوب ينشئ نسخة كوده');
await no(setDoc(doc(as('other'),'courierCodes','DL-AGENT_1'),{agentId:'agent_1'}),'مندوب تاني مايكتبش كود غير كوده');
await no(setDoc(doc(as('agentuser'),'courierCodes','DL-AGENT_9'),{agentId:'agent_1'}),'الكود لازم يطابق معرّف المندوب');
await no(setDoc(doc(as('agentuser'),'courierCodes','DL-AGENT_2'),{agentId:'agent_2'}),'مايكتبش كود مندوب تاني');
await no(setDoc(doc(as('agentuser'),'courierCodes','DL-AGENT_1'),{agentId:'agent_1',extra:1}),'حقل زيادة مرفوض');
await ok(setDoc(doc(as('adm'),'courierCodes','DL-AGENT_2'),{agentId:'agent_2'}),'الإدارة تنشئ نسخة كود لمندوب');
// 2) البحث بالكود متاح لأي مسجّل
await ok(getDoc(doc(as('cu'),'courierCodes','DL-AGENT_1')),'زبون يقرا كود المندوب');
await no(getDoc(doc(env.unauthenticatedContext().firestore(),'courierCodes','DL-AGENT_1')),'غير مسجّل مايقراش');

// 3) كود المندوب في طلب الانضمام
const req={id:'cu2',userId:'cu2',kind:'store',name:'اسم',phone:'01012345678',address:'مدينة الاختبار',status:'PENDING',createdAt:1,courierCode:'DL-AGENT_1'};
await ok(setDoc(doc(as('cu2'),'memberRequests','cu2'),req),'طلب متجر بكود مندوب');
await no(setDoc(doc(as('cu2'),'memberRequests','cu2'),{...req,courierCode:'X'.repeat(70)}),'كود أطول من 64 مرفوض');
await no(setDoc(doc(as('cu2'),'memberRequests','cu2'),{...req,courierCode:5}),'كود مش نص مرفوض');

// 4) مبالغ الإحالة: المشرف العام بس بيكتب، والإدارة بتقرا
const pay={merchantId:'m1',courierId:'agent_1',amount:200,status:'DUE',updatedAt:1,updatedBy:'adm'};
await ok(setDoc(doc(as('adm'),'courierReferralPayouts','m1'),pay),'المشرف العام يدخل مبلغ');
await ok(updateDoc(doc(as('adm'),'courierReferralPayouts','m1'),{status:'PAID',updatedAt:2}),'المشرف العام يعلّم مدفوع');
await no(setDoc(doc(as('stf'),'courierReferralPayouts','m2'),{...pay,merchantId:'m2',updatedBy:'stf'}),'أدمن مساعد مايكتبش مبلغ');
await no(setDoc(doc(as('cu'),'courierReferralPayouts','m3'),{...pay,merchantId:'m3'}),'زبون مايكتبش مبلغ');
await no(setDoc(doc(as('adm'),'courierReferralPayouts','m1'),{...pay,amount:-5}),'مبلغ سالب مرفوض');
await no(setDoc(doc(as('adm'),'courierReferralPayouts','m1'),{...pay,status:'WAIT'}),'حالة غير معروفة مرفوضة');
await no(setDoc(doc(as('adm'),'courierReferralPayouts','m1'),{...pay,extra:1}),'حقل زيادة في المبلغ مرفوض');
await ok(getDoc(doc(as('stf'),'courierReferralPayouts','m1')),'أدمن مساعد يقرا المبالغ');
await no(getDoc(doc(as('cu'),'courierReferralPayouts','m1')),'زبون مايقراش المبالغ');

await no(deleteDoc(doc(as('adm'),'courierReferralPayouts','m1')),'حتى المشرف العام مايمسحش سجل المكافأة');
await ok(updateDoc(doc(as('adm'),'courierReferralPayouts','m1'),{amount:300}),'المشرف العام يعدّل المبلغ لوحده والحالة بتفضل زي ما هي');
await ok(updateDoc(doc(as('adm'),'courierReferralPayouts','m1'),{merchantId:'m1',courierId:'agent_1',amount:300,status:'DUE',updatedAt:3,updatedBy:'adm'}),'المشرف العام يغيّر المبلغ بحالة مستحق');
await ok(updateDoc(doc(as('adm'),'courierReferralPayouts','m1'),{merchantId:'m1',courierId:'agent_1',amount:300,status:'PAID',updatedAt:4,updatedBy:'adm'}),'ويرجّعها مدفوع تاني');
await no(updateDoc(doc(as('adm'),'courierReferralPayouts','m1'),{merchantId:'m1',courierId:'agent_1',amount:300,status:'PAID',updatedAt:4,updatedBy:'adm',courierName:'x'}),'حقل زيادة في التحديث مرفوض');

// 5) تسجيل تاجر بكود مندوب: حقول الربط مسموحة، وأي حقل غريب مرفوض
const reg={id:'m9',businessName:'متجر النور',managerName:'مسؤول',phone:'01012345678',whatsappNumber:'01012345678',email:'',activityType:'بقالة',categoryIds:'',address:'عنوان المتجر',description:'',logoUrl:'',coverUrl:'',status:'PENDING',rating:0,totalOrdersCount:0,ownerId:'cu',registeredAt:1,googleMapsUrl:'',courierId:'agent_1',courierName:'محمد المندوب',courierCode:'DL-AGENT_1',courierSince:1};
await ok(setDoc(doc(as('cu'),'merchants','m9'),reg),'تسجيل تاجر بحقول ربط المندوب');
await no(setDoc(doc(as('cu'),'merchants','m9'),{...reg,unknownKey:'x'}),'حقل غريب في تسجيل التاجر مرفوض');

console.log(failed?`courier v58 rules FAILED (${failed} من ${n+failed})`:`courier v58 rules ok, checks: ${n}`);
await env.cleanup();
if(failed) process.exitCode=1;
