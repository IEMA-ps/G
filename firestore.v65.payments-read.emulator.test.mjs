// قواعد v65: صاحب المحل يقرا دفعات كراسي محله (chairId) — القراءة المزدوجة في queuePaySub. بيتشغّل على المحاكي على 127.0.0.1:8092.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDocs,query,where,collection} from 'firebase/firestore';
const rules=readFileSync(new URL('./firestore.v65.full.rules',import.meta.url),'utf8');
const SHOP='m1',CHAIR='b1',OTHER='b9';
const env=await initializeTestEnvironment({projectId:'demo-pay-dr2',firestore:{host:'127.0.0.1',port:8092,rules}});
await env.clearFirestore();
await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore(),S=(p,id,d)=>setDoc(doc(db,p,id),d);
  await S('users','own',{role:'MERCHANT',merchantId:SHOP});
  await S('users','bar',{role:'MERCHANT',merchantId:CHAIR});
  await S('users','stranger',{role:'MERCHANT',merchantId:'b7'});
  await S('merchants',SHOP,{id:SHOP,ownerId:'own',status:'ACTIVE',businessName:'shop'});
  await S('merchants',CHAIR,{id:CHAIR,ownerId:'bar',status:'ACTIVE',businessName:'chair'});
  await S('shopChairs',CHAIR,{barberId:'bar',shopId:SHOP,status:'ACTIVE'});
  await S('queuePayments','t1',{shopId:SHOP,chairId:CHAIR,ticketId:'t1',amount:50,by:'',at:1,updatedAt:1});
  await S('queuePayments','t2',{shopId:CHAIR,chairId:CHAIR,ticketId:'t2',amount:70,by:'',at:2,updatedAt:2});
});
const own=env.authenticatedContext('own').firestore();
const stranger=env.authenticatedContext('stranger').firestore();
const t=async(name,p)=>{try{const s=await assertSucceeds(p);console.log('OK    ',name,'| docs='+s.size);}catch(e){console.log('DENIED',name,'|',String(e.message).slice(0,90));}};
await t('A owner shopId==shop', getDocs(query(collection(own,'queuePayments'),where('shopId','==',SHOP))));
await t('E owner chairId==chair', getDocs(query(collection(own,'queuePayments'),where('chairId','==',CHAIR))));
await t('B owner chairId in [chair]', getDocs(query(collection(own,'queuePayments'),where('chairId','in',[CHAIR]))));
await t('F stranger chairId==chair (لازم تترفض)', getDocs(query(collection(stranger,'queuePayments'),where('chairId','==',CHAIR))));
await env.cleanup();
