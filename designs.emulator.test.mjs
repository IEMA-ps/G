// قواعد v297: تصميمات المصممين — الرفع من المصمم، الاعتماد والسعر من الأدمن بس.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,updateDoc,serverTimestamp,collection,query,where,getDocs} from 'firebase/firestore';

const rules=readFileSync(new URL('./firestore.v300.full.rules',import.meta.url),'utf8');
let n=0,failed=0;
const ok=async(p,m)=>{try{await assertSucceeds(p);n++;console.log('PASS |',m);}catch(e){failed++;console.log('FAIL (should work) |',m,String(e.message).slice(0,120));}};
const no=async(p,m)=>{try{await assertFails(p);n++;console.log('PASS |',m);}catch(e){failed++;console.log('FAIL (should be denied) |',m);}};

const env=await initializeTestEnvironment({projectId:'demo-designs',firestore:{host:'127.0.0.1',port:8092,rules}});
await env.clearFirestore();
const DB={}; const as=u=>DB[u]||(DB[u]=env.authenticatedContext(u).firestore());
const ADMIN='admUid', DESIGNER='dzUid', OTHER='otherUid';
await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore();
  await setDoc(doc(db,'users',ADMIN),{role:'ADMIN',adminRole:'SUPER'});
  await setDoc(doc(db,'users',DESIGNER),{role:'CUSTOMER',firstName:'سارة'});
  await setDoc(doc(db,'users',OTHER),{role:'CUSTOMER',firstName:'حد تاني'});
});
const IMG='data:image/jpeg;base64,AAAA';
const base={title:'قطة على السطوح',designerName:'سارة',imageUrl:IMG,productType:'tshirt',designerUid:DESIGNER,status:'PENDING',price:null,shareNote:'',createdAt:serverTimestamp()};
const ref=()=>doc(as(DESIGNER),'designs','d1');

await ok(setDoc(ref(),base),'المصمم يرفع تصميم بسعر فاضي (PENDING)');
await no(setDoc(doc(as(DESIGNER),'designs','d2'),{...base,price:450}),'المصمم مايقدرش يحط سعر بنفسه');
await no(setDoc(doc(as(DESIGNER),'designs','d3'),{...base,status:'APPROVED'}),'المصمم مايقدرش يعتمد تصميمه');
await no(setDoc(doc(as(DESIGNER),'designs','d4'),{...base,designerUid:OTHER}),'مايقدرش يرفع باسم حد تاني');
await no(setDoc(doc(as(DESIGNER),'designs','d5'),{...base,imageUrl:'https://example.com/x.jpg'}),'صورة لازم تكون data:image');
await no(setDoc(doc(as(DESIGNER),'designs','d6'),{...base,title:'ا'}),'اسم تصميم قصير أوي يترفض');
await ok(getDoc(doc(as(DESIGNER),'designs','d1')),'المصمم يشوف تصميمه');
await no(getDoc(doc(as(OTHER),'designs','d1')),'مستخدم تاني مايشوفش التصميم');
await no(getDocs(query(collection(env.unauthenticatedContext().firestore(),'designs'))),'الزائر مايشوفش التصميمات قبل الاعتماد');
await ok(getDoc(doc(as(ADMIN),'designs','d1')),'الأدمن يشوف التصميم');
await no(updateDoc(doc(as(DESIGNER),'designs','d1'),{status:'APPROVED',price:450}),'المصمم مايعتمدش');
await no(updateDoc(doc(as(ADMIN),'designs','d1'),{status:'APPROVED'}),'اعتماد من غير سعر يترفض');
await ok(updateDoc(doc(as(ADMIN),'designs','d1'),{status:'APPROVED',price:450,deposit:225,shareNote:'اتفقنا على مبلغ ثابت'}),'الأدمن يعتمد ويحدد السعر والعربون');
const after=await getDoc(doc(as(ADMIN),'designs','d1'));
console.log((after.data().status==='APPROVED'&&Number(after.data().price)===450?'PASS':'FAIL')+' | الحالة والسعر اتسجلوا صح');
if(!(after.data().status==='APPROVED'&&Number(after.data().price)===450)) failed++; else n++;
await no(updateDoc(doc(as(ADMIN),'designs','d1'),{title:'اسم تاني'}),'الأدمن مايغيّرش اسم التصميم');
await no(updateDoc(doc(as(ADMIN),'designs','d1'),{price:-5}),'سعر سالب يترفض');
await env.cleanup();
console.log(`\ndesigns (v297): ${n} checks, ${failed} failed`);
process.exit(failed?1:0);
