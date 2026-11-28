// Run with no argument for v17, or with 'v16' to show the old rules refuse the new fields.
// Rules v17 test (catalog displayCode/isDemo + category counter + existing offers after a base version bump). Needs the Firestore emulator on 127.0.0.1:8092.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,updateDoc,getDoc} from 'firebase/firestore';
const rules=readFileSync(new URL('./firestore.v17.proposed.rules',import.meta.url),'utf8');
const old=readFileSync(new URL('./firestore.v16.proposed.rules',import.meta.url),'utf8');
let n=0;const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){console.error('FAIL (should work):',m,e.message.slice(0,200));process.exitCode=1;}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){console.error('FAIL (should be denied):',m);process.exitCode=1;}};
const base=(o={})=>({sku:'G-000001',title:'أرز',description:'',categoryId:'c1',unit:'1 كجم',barcode:'',source:'مورد',rightsConfirmed:true,isActive:true,version:1,updatedAt:1,updatedBy:'sup',...o});
const seed=async env=>{await env.clearFirestore();await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore();const S=(p,id,d)=>setDoc(doc(db,p,id),d);
  await S('settings','app',{subsEnforced:false});await S('users','sup',{role:'ADMIN',adminRole:'SUPER'});await S('users','staff',{role:'ADMIN',adminRole:'STAFF'});await S('users','mer',{role:'MERCHANT',merchantId:'m1'});
  await S('merchants','m1',{id:'m1',ownerId:'mer',activityType:'سوبر ماركت',status:'ACTIVE'});
  await S('categories','c1',{id:'c1',name:'سوبر ماركت',isActive:true,skuPrefix:'S',skuNext:1});await S('categories','c2',{id:'c2',name:'قديم',isActive:false});
  await S('catalogProducts','old-rice',base({sku:'old-rice',version:1}));
  await S('products','catalog_m1_old-rice',{id:'catalog_m1_old-rice',catalogId:'old-rice',catalogVersion:1,merchantId:'m1',title:'أرز',description:'',categoryId:'c1',unit:'1 كجم',barcode:'',price:20,stock:5,imageUrl:'',isActive:true,isPopular:false,isNew:true,rating:0,oldPrice:null,discountPercent:0,flashPrice:null,flashEndsAt:null,groupDiscountPercent:0,groupMinParticipants:3});});};
const V16=process.argv[2]==='v16';
const env=await initializeTestEnvironment({projectId:V16?'demo-v16x':'demo-v17',firestore:{host:'127.0.0.1',port:8092,rules:V16?old:rules}});
await seed(env);
const U0=id=>env.authenticatedContext(id).firestore();
if(V16){await no(setDoc(doc(U0('sup'),'catalogProducts','G-000009'),base({sku:'G-000009',displayCode:'G-000009'})),'v16 refuses displayCode (v17 must be published first)');console.log('v16 check passed',n);await env.cleanup();process.exit(process.exitCode||0);}
const U=id=>env.authenticatedContext(id).firestore();
// create
await ok(setDoc(doc(U('sup'),'catalogProducts','G-000001'),base({displayCode:'G-000001'})),'super creates with displayCode');
await ok(setDoc(doc(U('sup'),'catalogProducts','EL-000002'),base({sku:'EL-000002',displayCode:'EL-000002',isDemo:true})),'2-letter prefix + isDemo');
await no(setDoc(doc(U('sup'),'catalogProducts','G-000003'),base({sku:'G-000003',displayCode:'g-3'})),'bad displayCode format');
await no(setDoc(doc(U('sup'),'catalogProducts','G-000004'),base({sku:'G-000004',displayCode:'GGG-000004'})),'3-letter prefix refused');
await no(setDoc(doc(U('sup'),'catalogProducts','G-000005'),base({sku:'G-000005',isDemo:'yes'})),'isDemo must be bool');
await no(setDoc(doc(U('sup'),'catalogProducts','G-000006'),base({sku:'G-000006',price:5})),'unknown field still refused');
await no(setDoc(doc(U('staff'),'catalogProducts','G-000007'),base({sku:'G-000007'})),'staff admin cannot create');
await no(setDoc(doc(U('mer'),'catalogProducts','G-000008'),base({sku:'G-000008'})),'merchant cannot create');
// backfill (update with version+1)
await ok(updateDoc(doc(U('sup'),'catalogProducts','old-rice'),{displayCode:'S-000001',version:2,updatedAt:2,updatedBy:'sup'}),'backfill old product');
await no(updateDoc(doc(U('sup'),'catalogProducts','old-rice'),{displayCode:'S-000002',updatedAt:3,updatedBy:'sup'}),'no version bump refused');
await ok(updateDoc(doc(U('sup'),'catalogProducts','EL-000002'),{isActive:false,version:2,updatedAt:3,updatedBy:'sup'}),'hide demo');
await no(deleteDocSafe(),'delete still refused');
function deleteDocSafe(){return import('firebase/firestore').then(m=>m.deleteDoc(doc(U('sup'),'catalogProducts','EL-000002')));}
// existing offer keeps working after the base version bump
await ok(updateDoc(doc(U('mer'),'products','catalog_m1_old-rice'),{price:22,stock:4,isActive:true}),'offer price/stock update after base v2');
await ok(getDoc(doc(U('mer'),'catalogProducts','old-rice')),'merchant reads active base');
// category counter
await ok(updateDoc(doc(U('sup'),'categories','c1'),{skuNext:5}),'super bumps counter');
await ok(updateDoc(doc(U('sup'),'categories','c1'),{skuPrefix:'SM'}),'super sets prefix');
await no(updateDoc(doc(U('mer'),'categories','c1'),{skuNext:9}),'merchant cannot touch counter');
console.log('passed',n);
await env.cleanup();
