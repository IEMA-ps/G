// قواعد v51 على المحاكي: قسم «شغل» (jobs, jobApplications, jobReports).
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,updateDoc,deleteDoc,collection,query,where,serverTimestamp} from 'firebase/firestore';
const rules=readFileSync(new URL('./firestore.v51.full.rules',import.meta.url),'utf8');
let n=0;
const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){console.error('FAIL (should work):',m,e.message.slice(0,300));process.exitCode=1;}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){console.error('FAIL (should be denied):',m);process.exitCode=1;}};
const env=await initializeTestEnvironment({projectId:'demo-v51',firestore:{host:'127.0.0.1',port:8092,rules}});
await env.clearFirestore();
await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore(),S=(p,id,d)=>setDoc(doc(db,p,id),d);
  await S('users','adm',{role:'ADMIN'}); await S('users','u1',{role:'CUSTOMER'}); await S('users','u2',{role:'CUSTOMER'}); await S('users','u3',{role:'CUSTOMER'});
  await S('jobs','ok1',{type:'HIRING',title:'كاشير',area:'زايد',description:'دوام كامل',ownerUid:'u1',status:'APPROVED',createdAt:1,approvedAt:1});
  await S('jobs','pend1',{type:'SEEKING',title:'محاسب',area:'الجيزة',description:'خبرة سنتين',ownerUid:'u2',status:'PENDING',createdAt:1});
});
const as=u=>env.authenticatedContext(u).firestore(), anon=()=>env.unauthenticatedContext().firestore();
const ts=serverTimestamp;
const J=(o={})=>({type:'HIRING',title:'سواق توصيل',area:'الحي السابع',description:'مطعم محتاج مندوب',ownerUid:'u1',status:'PENDING',createdAt:ts(),...o});
// قراية
await ok(getDocs(query(collection(anon(),'jobs'),where('status','==','APPROVED'))),'الزائر يقرا المقبول');
await no(getDoc(doc(anon(),'jobs','pend1')),'الزائر مايقراش المستني');
await no(getDoc(doc(as('u1'),'jobs','pend1')),'حد تاني مايقراش المستني');
await ok(getDoc(doc(as('u2'),'jobs','pend1')),'صاحبه يقرا إعلانه المستني');
await ok(getDoc(doc(as('adm'),'jobs','pend1')),'الأدمن يقرا');
await ok(getDocs(query(collection(as('u2'),'jobs'),where('ownerUid','==','u2'))),'صاحبه يجيب إعلاناته');
// إنشاء
await ok(setDoc(doc(as('u1'),'jobs','n1'),J()),'إنشاء سليم');
await no(setDoc(doc(anon(),'jobs','n2'),J()),'من غير تسجيل');
await no(setDoc(doc(as('u1'),'jobs','n3'),J({ownerUid:'u2'})),'ownerUid مش بتاعه');
await no(setDoc(doc(as('u1'),'jobs','n4'),J({status:'APPROVED'})),'ينشر نفسه مقبول');
await no(setDoc(doc(as('u1'),'jobs','n5'),J({type:'X'})),'نوع غلط');
await no(setDoc(doc(as('u1'),'jobs','n6'),J({title:'ا'})),'عنوان قصير');
await no(setDoc(doc(as('u1'),'jobs','n7'),J({description:'x'.repeat(301)})),'وصف طويل');
await no(setDoc(doc(as('u1'),'jobs','n8'),J({phone:'01000000000'})),'حقل زيادة (تليفون)');
await no(setDoc(doc(as('u1'),'jobs','n9'),J({createdAt:5})),'وقت من العميل');
await no(setDoc(doc(as('u1'),'jobs','n10'),J({approvedAt:ts()})),'approvedAt من العميل');
// تعديل صاحب الإعلان
await ok(updateDoc(doc(as('u2'),'jobs','pend1'),{title:'محاسب أول',status:'PENDING'}),'يعدل إعلانه المستني');
await no(updateDoc(doc(as('u2'),'jobs','pend1'),{status:'APPROVED'}),'يقبل نفسه');
await no(updateDoc(doc(as('u1'),'jobs','pend1'),{title:'سرقة'}),'حد تاني يعدل');
await no(updateDoc(doc(as('u2'),'jobs','pend1'),{ownerUid:'u1'}),'يحوّل الملكية');
await no(updateDoc(doc(as('u2'),'jobs','pend1'),{reviewedAt:ts()}),'reviewedAt من صاحبه');
// تعديل الأدمن
await ok(updateDoc(doc(as('adm'),'jobs','pend1'),{status:'APPROVED',approvedAt:ts(),reviewedAt:ts()}),'الأدمن يقبل');
await ok(updateDoc(doc(as('adm'),'jobs','pend1'),{status:'HIDDEN',reviewedAt:ts()}),'الأدمن يخفي');
await no(updateDoc(doc(as('adm'),'jobs','pend1'),{status:'APPROVED',reviewedAt:ts(),title:'تغيير نص'}),'الأدمن يغير نص');
await no(updateDoc(doc(as('adm'),'jobs','pend1'),{status:'WEIRD',reviewedAt:ts()}),'حالة غريبة');
// مسح
await no(deleteDoc(doc(as('u3'),'jobs','ok1')),'حد غريب يمسح');
await ok(deleteDoc(doc(as('u1'),'jobs','n1')),'صاحبه يمسح');
await ok(deleteDoc(doc(as('adm'),'jobs','ok1')),'الأدمن يمسح');
await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),'jobs','ok1'),{type:'HIRING',title:'كاشير',area:'زايد',description:'دوام كامل',ownerUid:'u1',status:'APPROVED',createdAt:1,approvedAt:1});});
// تقدّم
const A=(u,o={})=>({jobId:'ok1',jobOwnerUid:'u1',applicantUid:u,createdAt:ts(),...o});
await ok(setDoc(doc(as('u2'),'jobApplications','ok1_u2'),A('u2')),'تقدّم سليم');
await no(setDoc(doc(as('u3'),'jobApplications','ok1_u2'),A('u3')),'id مش بتاع حسابه');
await no(setDoc(doc(as('u3'),'jobApplications','ok1_u3'),A('u2')),'applicantUid مش هو');
await no(setDoc(doc(as('u1'),'jobApplications','ok1_u1'),A('u1')),'يتقدّم على إعلانه');
await no(setDoc(doc(as('u3'),'jobApplications','ok1_u3'),A('u3',{jobOwnerUid:'u2'})),'jobOwnerUid مزيف');
await no(setDoc(doc(as('u3'),'jobApplications','pend1_u3'),A('u3',{jobId:'pend1',jobOwnerUid:'u2'})),'تقدّم على إعلان مش مقبول');
await no(setDoc(doc(as('u3'),'jobApplications','nope_u3'),A('u3',{jobId:'nope'})),'إعلان مش موجود');
await no(setDoc(doc(as('u3'),'jobApplications','ok1_u3'),A('u3',{message:'01000000000'})),'حقل زيادة');
await no(updateDoc(doc(as('u2'),'jobApplications','ok1_u2'),{createdAt:ts()}),'تعديل تقدّم');
await ok(getDocs(query(collection(as('u2'),'jobApplications'),where('applicantUid','==','u2'))),'المتقدم يشوف تقدّماته');
await ok(getDocs(query(collection(as('u1'),'jobApplications'),where('jobOwnerUid','==','u1'))),'صاحب الإعلان يجيب تقدّمات إعلاناته');
await no(getDoc(doc(as('u3'),'jobApplications','ok1_u2')),'حد غريب يقرا التقدّم');
await ok(getDoc(doc(as('adm'),'jobApplications','ok1_u2')),'الأدمن يقرا التقدّم');
await no(deleteDoc(doc(as('u3'),'jobApplications','ok1_u2')),'حد غريب يمسح تقدّم');
await ok(deleteDoc(doc(as('u2'),'jobApplications','ok1_u2')),'المتقدم يسحب تقدّمه');
// بلاغات
const R=(u,o={})=>({jobId:'ok1',reporterUid:u,createdAt:ts(),...o});
await ok(setDoc(doc(as('u3'),'jobReports','ok1_u3'),R('u3')),'بلاغ سليم');
await no(setDoc(doc(as('u2'),'jobReports','ok1_u3'),R('u2')),'id غلط');
await no(setDoc(doc(as('u2'),'jobReports','nope_u2'),R('u2',{jobId:'nope'})),'بلاغ على إعلان مش موجود');
await no(getDoc(doc(as('u3'),'jobReports','ok1_u3')),'المبلّغ مايقراش البلاغات');
await ok(getDoc(doc(as('adm'),'jobReports','ok1_u3')),'الأدمن يقرا البلاغ');
await no(deleteDoc(doc(as('u3'),'jobReports','ok1_u3')),'حد يمسح بلاغ');
await ok(deleteDoc(doc(as('adm'),'jobReports','ok1_u3')),'الأدمن يمسح بلاغ');
console.log('v51 checks passed:',n);
await env.cleanup();
