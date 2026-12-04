// قواعد v46 على المحاكي: دعوات الفريق + حد الموظفين.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,collection,updateDoc,writeBatch,serverTimestamp,increment} from 'firebase/firestore';
const rules=readFileSync(new URL('./firestore.v46.full.rules',import.meta.url),'utf8');
let n=0;const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){console.error('FAIL (should work):',m,e.message.slice(0,200));process.exitCode=1;}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){console.error('FAIL (should be denied):',m);process.exitCode=1;}};
const env=await initializeTestEnvironment({projectId:'demo-v46',firestore:{host:'127.0.0.1',port:8092,rules}});
const seed=async(flag,limit)=>{await env.clearFirestore();await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore();const S=(p,id,d)=>setDoc(doc(db,p,id),d);
  for(const [u,r,x] of [['own','MERCHANT','m1'],['bar1','MERCHANT','b1'],['bar2','MERCHANT','b2'],['bar3','MERCHANT','b3'],['cu','CUSTOMER',null],['adm','ADMIN',null],['emp','CUSTOMER',null]]) await S('users',u,{role:r,merchantId:x});
  await S('settings','app',{shopsEnabled:true,teamJoinEnabled:flag});
  const m1={ownerId:'own',businessName:'محل',status:'ACTIVE',activityType:'حلاقة رجالي'}; if(limit!=null)m1.staffLimit=limit;
  await S('merchants','m1',m1);
  for(const [i,u] of [['b1','bar1'],['b2','bar2'],['b3','bar3']]) {await S('merchants',i,{ownerId:u,businessName:'حلاق'+i,status:'ACTIVE',activityType:'حلاقة رجالي'});
    await S('shopChairs',i,{barberId:u,shopId:'m1',code:'ST-ABC123',name:'x'+i,status:'PENDING'});}
  await S('shops','m1',{merchantId:'m1',code:'ST-ABC123',status:'ACTIVE'});
  await S('providerHelperCodes','m1',{ownerId:'m1',code:'HLP123',active:true});
});};
const _c={};const as=u=>_c[u]||(_c[u]=env.authenticatedContext(u).firestore());
const guest=env.unauthenticatedContext().firestore();
const T=(d,at)=>({active:d,updatedAt:at||1});
// ---- teamInvites
await seed(true);
await ok(getDoc(doc(guest,'teamInvites','ST-ABC123')),'guest gets invite');
await no(getDocs(collection(guest,'teamInvites')),'guest cannot list invites');
await no(getDocs(collection(as('own'),'teamInvites')),'owner cannot list invites');
const inv={ownerId:'m1',kind:'shop',name:'محل',active:true,updatedAt:1};
await ok(setDoc(doc(as('own'),'teamInvites','ST-ABC123'),inv),'owner mirrors shop code');
await no(setDoc(doc(as('own'),'teamInvites','ST-ZZZZZZ'),inv),'fake code rejected');
await no(setDoc(doc(as('oth'===1?'cu':'cu'),'teamInvites','ST-ABC123'),inv),'customer cannot write');
await no(setDoc(doc(as('bar1'),'teamInvites','ST-ABC123'),inv),'other merchant cannot write');
await no(setDoc(doc(as('own'),'teamInvites','ST-ABC123'),{...inv,extra:1}),'extra key');
await ok(setDoc(doc(as('own'),'teamInvites','HLP123'),{...inv,kind:'helper'}),'owner mirrors helper code');
await no(setDoc(doc(as('own'),'teamInvites','HLP999'),{...inv,kind:'helper'}),'fake helper code');
await ok(setDoc(doc(as('adm'),'teamInvites','ST-ABC123'),inv),'admin seeds');
await no(setDoc(doc(as('own'),'teamInvites','ST-ABC123'),{...inv,ownerId:'b1'}),'cannot change owner');
// ---- teamJoins
const J=(u,d)=>setDoc(doc(as(u),'teamJoins','m1_'+u),d);
const jd=(u)=>({ownerId:'m1',uid:u,name:'موظف',code:'ST-ABC123',status:'PENDING',createdAt:serverTimestamp()});
await ok(J('emp',jd('emp')),'employee requests join');
await no(J('cu',{...jd('cu'),code:'ST-WRONG1'}),'wrong code');
await no(J('cu',{...jd('cu'),status:'ACTIVE'}),'cannot self-activate');
await no(setDoc(doc(as('cu'),'teamJoins','m1_emp'),jd('cu')),'wrong doc id');
await no(J('own',jd('own')),'owner cannot join own shop');
await no(getDoc(doc(as('cu'),'teamJoins','m1_emp')),'other cannot read join');
await ok(getDoc(doc(as('own'),'teamJoins','m1_emp')),'owner reads join');
await ok(getDoc(doc(as('emp'),'teamJoins','m1_emp')),'employee reads own join');
// approve with counter (limit default 2)
const approveJoin=(u,cnt)=>{const b=writeBatch(as(u));b.update(doc(as(u),'teamJoins','m1_emp'),{status:'ACTIVE',decidedAt:1});b.set(doc(as(u),'teamCounts','m1'),T(cnt));return b.commit();};
await no(updateDoc(doc(as('own'),'teamJoins','m1_emp'),{status:'ACTIVE',decidedAt:1}),'approve without counter denied');
await ok(approveJoin('own',1),'approve with counter 1');
await no(approveJoin('own',1),'cannot repeat counter at same value'); // already ACTIVE -> counter must be +1
// ---- chairs and limit
const approveChair=(id,u,cnt)=>{const b=writeBatch(as(u));b.update(doc(as(u),'shopChairs',id),{status:'ACTIVE',decidedAt:1});b.set(doc(as(u),'teamCounts','m1'),T(cnt));return b.commit();};
await ok(approveChair('b1','own',2),'second approval within limit 2');
await no(approveChair('b2','own',3),'third approval over limit blocked');
await no(updateDoc(doc(as('own'),'shopChairs','b2'),{status:'ACTIVE',decidedAt:1}),'chair approve with no counter blocked');
await no(approveChair('b2','own',5),'jump by 5 blocked');
await ok(setDoc(doc(as('own'),'teamCounts','m1'),T(1)),'owner decrements by 1 (removal)');
await no(setDoc(doc(as('own'),'teamCounts','m1'),T(-1)),'negative denied');
await no(setDoc(doc(as('own'),'teamCounts','m1'),T(5)),'owner cannot jump up');
await ok(approveChair('b2','own',2),'after removal, approval fits again');
await ok(setDoc(doc(as('adm'),'teamCounts','m1'),T(0)),'admin recompute any value');
await no(setDoc(doc(as('cu'),'teamCounts','m1'),T(1)),'customer cannot write counter');
await no(getDoc(doc(as('cu'),'teamCounts','m1')),'customer cannot read counter');
await ok(getDoc(doc(as('own'),'teamCounts','m1')),'owner reads counter');
await no(setDoc(doc(as('own'),'teamCounts','m2x'),T(1)),'owner cannot write other counter');
// admin limit raise lets a third in
await seed(true,3);
await ok(approveChair('b1','own',1),'1');
await ok(approveChair('b2','own',2),'2');
await ok(approveChair('b3','own',3),'3 with limit 3');
// ---- helpers
await seed(true);
await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),'providerHelpers','m1_emp'),{ownerId:'m1',helperUid:'emp',status:'PENDING',name:'م'});});
const ph=(cnt)=>{const b=writeBatch(as('own'));b.update(doc(as('own'),'providerHelpers','m1_emp'),{status:'ACTIVE'});b.set(doc(as('own'),'teamCounts','m1'),T(cnt));return b.commit();};
await no(updateDoc(doc(as('own'),'providerHelpers','m1_emp'),{status:'ACTIVE'}),'helper approve without counter');
await ok(ph(1),'helper approve with counter');
await ok(updateDoc(doc(as('own'),'providerHelpers','m1_emp'),{status:'REJECTED'}),'reject needs no counter');
// ---- flag off = legacy behavior
await seed(false);
await ok(updateDoc(doc(as('own'),'shopChairs','b1'),{status:'ACTIVE',decidedAt:1}),'flag off: legacy approve works');
await no(J('emp',jd('emp')),'flag off: teamJoins closed');
await no(setDoc(doc(as('own'),'teamCounts','m1'),T(1)),'flag off: owner cannot write counter');
// ---- كابتن أكاديمية بكود: العدّاد بـ increment
const seedAc=async(flag,pre)=>{await seed(flag);await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore();
  await setDoc(doc(db,'merchants','a1'),{ownerId:'own',businessName:'أكاديمية',status:'ACTIVE',activityType:'أكاديميات رياضية'});
  await setDoc(doc(db,'settings','app'),{shopsEnabled:true,academiesEnabled:true,teamJoinEnabled:flag});
  await setDoc(doc(db,'staffInvites','AB12CD'),{academyId:'a1',createdBy:'own',createdAt:1,expiresAt:Date.now()+86400000,usedBy:null,usedAt:null,revoked:false,role:'coach'});
  await setDoc(doc(db,'staffInvites','EF34GH'),{academyId:'a1',createdBy:'own',createdAt:1,expiresAt:Date.now()+86400000,usedBy:null,usedAt:null,revoked:false,role:'coach'});
  if(pre) await setDoc(doc(db,'teamCounts','a1'),{active:pre});
});};
const redeem=(u,code,inc=1)=>{const d=as(u),b=writeBatch(d);
  b.update(doc(d,'staffInvites',code),{usedBy:u,usedAt:serverTimestamp()});
  b.set(doc(d,'academyStaff',u+'_a1'),{academyId:'a1',uid:u,role:'coach',name:'كابتن',active:true,addedAt:serverTimestamp(),code});
  b.set(doc(d,'teamCounts','a1'),{active:increment(inc),updatedAt:1},{merge:true});return b.commit();};
await seedAc(true,0);
await ok(redeem('emp','AB12CD'),'captain redeems, counter +1');
await no(redeem('cu','EF34GH',2),'captain cannot bump counter by 2');
await ok(redeem('cu','EF34GH'),'second captain within limit 2');
await seedAc(true,2);
await no(redeem('emp','AB12CD'),'captain blocked over limit');
await seedAc(false,0);
await ok((async()=>{const d=as('emp'),b=writeBatch(d);b.update(doc(d,'staffInvites','AB12CD'),{usedBy:'emp',usedAt:serverTimestamp()});b.set(doc(d,'academyStaff','emp_a1'),{academyId:'a1',uid:'emp',role:'coach',name:'كابتن',active:true,addedAt:serverTimestamp(),code:'AB12CD'});return b.commit();})(),'flag off: legacy captain redeem');
// owner increments with merge
await seedAc(true,0);
await ok(setDoc(doc(as('own'),'teamCounts','m1'),{active:increment(1),updatedAt:1},{merge:true}),'owner increment');
await ok(setDoc(doc(as('own'),'teamCounts','m1'),{active:increment(-1),updatedAt:1},{merge:true}),'owner decrement');
await no(setDoc(doc(as('own'),'teamCounts','m1'),{active:increment(-1),updatedAt:1},{merge:true}),'cannot go negative');
console.log('v46 rules ok',n);
await env.cleanup();
