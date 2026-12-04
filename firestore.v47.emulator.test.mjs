// قواعد v47 على المحاكي: (1) مقدم الخدمة يلغي حجز مقبول + (2) طابور الكرسي كامل (عدّاد اليوم، التذاكر، الأسماء، النقل، حالة الكرسي، تنبيه الزبون).
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,collection,updateDoc,runTransaction} from 'firebase/firestore';
const rules=readFileSync(new URL('./firestore.v47.full.rules',import.meta.url),'utf8');
let n=0;const ok=async(p,m)=>{try{await assertSucceeds(p);n++;}catch(e){console.error('FAIL (should work):',m,e.message.slice(0,300));process.exitCode=1;}};
const no=async(p,m)=>{try{await assertFails(p);n++;}catch(e){console.error('FAIL (should be denied):',m);process.exitCode=1;}};
const env=await initializeTestEnvironment({projectId:'demo-v47',firestore:{host:'127.0.0.1',port:8092,rules}});
const D='2026-12-04';
await env.clearFirestore();
await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore(),S=(p,id,d)=>setDoc(doc(db,p,id),d);
  for(const [u,r,m] of [['own','MERCHANT','m1'],['bar1','MERCHANT','b1'],['bar2','MERCHANT','b2'],['cu','CUSTOMER',null],['cu2','CUSTOMER',null],['adm','ADMIN',null]])
    await S('users',u,{role:r,...(m?{merchantId:m}:{})});
  await S('settings','app',{servicesEnabled:true,shopsEnabled:true,queueEnabled:true,teamJoinEnabled:true});
  await S('merchants','m1',{ownerId:'own',businessName:'محل',status:'ACTIVE',activityType:'حلاقة رجالي'});
  await S('merchants','b1',{ownerId:'bar1',businessName:'حلاق١',status:'ACTIVE',activityType:'حلاقة رجالي'});
  await S('merchants','b2',{ownerId:'bar2',businessName:'حلاق٢',status:'ACTIVE',activityType:'حلاقة رجالي'});
  await S('shops','m1',{merchantId:'m1',code:'ST-ABC123',status:'ACTIVE'});
  await S('shopChairs','b2',{barberId:'bar2',shopId:'m1',code:'ST-ABC123',name:'سيد',status:'ACTIVE'});
  await S('serviceItems','b1',{merchantId:'b1',items:[{name:'قص شعر',minutes:30}],updatedAt:1});
  await S('bookings','b1_'+D+'_1000',{merchantId:'b1',merchantName:'حلاق١',customerId:'cu',customerName:'إسلام',customerPhone:'01000000000',date:D,time:'10:00',slotMinutes:30,note:'',status:'ACCEPTED',createdAt:1,updatedAt:1});
});
const _c={};const as=u=>_c[u]||(_c[u]=env.authenticatedContext(u).firestore());
const guest=env.unauthenticatedContext().firestore();
const T=(o)=>({chairId:'b1',shopId:'m1',customerId:'cu',serviceName:'قص شعر',minutes:30,number:1,date:D,status:'waiting',createdAt:1,updatedAt:1,...o});
const takeTurn=(u,ticket,name)=>runTransaction(as(u),async tx=>{const db=as(u),day=`${ticket.chairId}_${ticket.date}`,tid=`${day}_${ticket.number}`;
  const ref=doc(db,'queueDays',day),snap=await tx.get(ref);
  tx.set(ref,{chairId:ticket.chairId,shopId:ticket.shopId,date:ticket.date,next:ticket.number,updatedAt:1});
  tx.set(doc(db,'queueTickets',tid),ticket);
  if(name) tx.set(doc(db,'queueNames',tid),{chairId:ticket.chairId,shopId:ticket.shopId,customerId:ticket.customerId,name});
});
// ---- (1) الإلغاء من مقدم الخدمة
await ok(updateDoc(doc(as('bar1'),'bookings','b1_'+D+'_1000'),{status:'CANCELLED',updatedAt:2}),'provider cancels an accepted booking (v47)');
await no(updateDoc(doc(as('bar1'),'bookings','b1_'+D+'_1000'),{status:'CANCELLED',note:'x',updatedAt:3}),'cancel with extra key');
// ---- (2) الطابور: الزبون ياخد دوره
await ok(takeTurn('cu',T({number:1}),'إسلام'),'customer takes turn 1 (day counter + ticket + name)');
await ok(takeTurn('cu2',T({customerId:'cu2',number:2}),'محمود'),'second customer takes turn 2');
await no(takeTurn('cu2',T({customerId:'cu2',number:5}),''),'customer cannot jump the counter');
await no(setDoc(doc(as('cu2'),'queueDays','b1_'+D),{chairId:'b1',shopId:'m1',date:D,next:9,updatedAt:1}),'customer cannot bump the counter alone');
await no(setDoc(doc(as('bar1'),'queueDays','b1_'+D),{chairId:'b1',shopId:'m1',date:D,next:3,updatedAt:1}),'barber cannot write the counter');
await no(takeTurn('cu',T({number:3,status:'ready'}),''),'ticket must be created as waiting');
await no(takeTurn('cu',T({number:3,customerId:'cu2'}),''),'cannot take a turn for someone else');
await no(setDoc(doc(as('cu'),'queueTickets','b1_'+D+'_3'),T({number:3,extra:1})),'extra key on ticket');
// ---- القراءة
await ok(getDocs(collection(as('cu2'),'queueTickets')),'any signed-in reads tickets (no names)');
await no(getDoc(doc(guest,'queueTickets','b1_'+D+'_1')),'guest cannot read tickets');
await ok(getDoc(doc(as('cu'),'queueNames','b1_'+D+'_1')),'customer reads own name');
await no(getDoc(doc(as('cu2'),'queueNames','b1_'+D+'_1')),'other customer cannot read the name');
await no(getDocs(collection(as('cu2'),'queueNames')),'customer cannot list names');
await ok(getDoc(doc(as('bar1'),'queueNames','b1_'+D+'_1')),'chair barber reads the name');
await ok(getDoc(doc(as('own'),'queueNames','b1_'+D+'_1')),'shop owner reads the name');
// ---- تحريك الحالات
await ok(updateDoc(doc(as('bar1'),'queueTickets','b1_'+D+'_1'),{status:'ready',updatedAt:2}),'barber calls the customer');
await ok(updateDoc(doc(as('cu2'),'queueTickets','b1_'+D+'_2'),{status:'cancelled',updatedAt:2}),'customer cancels own turn');
await no(updateDoc(doc(as('cu'),'queueTickets','b1_'+D+'_1'),{status:'in_service',updatedAt:3}),'customer cannot start his own service');
await no(updateDoc(doc(as('cu2'),'queueTickets','b1_'+D+'_1'),{status:'cancelled',updatedAt:3}),'other customer cannot cancel');
await no(updateDoc(doc(as('bar1'),'queueTickets','b1_'+D+'_1'),{status:'ready',chairId:'b2',updatedAt:4}),'chair cannot change on update');
await no(updateDoc(doc(as('bar2'),'queueTickets','b1_'+D+'_1'),{status:'done',updatedAt:4}),'other chair barber cannot move it');
await ok(updateDoc(doc(as('bar1'),'queueTickets','b1_'+D+'_1'),{status:'in_service',updatedAt:5,startedAt:5}),'barber starts the service');
await ok(updateDoc(doc(as('bar1'),'queueTickets','b1_'+D+'_1'),{status:'done',updatedAt:6,doneAt:6,prepMinutes:5}),'barber finishes + prep');
// ---- النقل لكرسي تاني (صاحب المحل)
const move=(u,fromId,toChair)=>runTransaction(as(u),async tx=>{const db=as(u),day=`${toChair}_${D}`,nid=`${day}_1`;
  const dref=doc(db,'queueDays',day);
  tx.set(dref,{chairId:toChair,shopId:'m1',date:D,next:1,updatedAt:1});
  tx.set(doc(db,'queueTickets',nid),T({chairId:toChair,number:1,movedFrom:'b1',createdAt:9,updatedAt:9}));
  tx.set(doc(db,'queueNames',nid),{chairId:toChair,shopId:'m1',customerId:'cu',name:'إسلام'});
  tx.update(doc(db,'queueTickets',fromId),{status:'cancelled',updatedAt:9,movedTo:nid});
});
await ok(takeTurn('cu2',T({customerId:'cu2',number:3}),'محمود'),'third turn to move');
await no(move('cu2','b1_'+D+'_3','b2'),'customer cannot move himself to another chair');
await no(move('bar1','b1_'+D+'_3','b2'),'barber cannot move to another chair');
await ok(move('own','b1_'+D+'_3','b2'),'shop owner moves the customer to another chair');
await no(setDoc(doc(as('cu2'),'queueTickets','b2_'+D+'_2'),T({chairId:'b2',customerId:'cu2',number:2,movedFrom:'b1'})),'customer cannot fake a moved ticket');
// ---- حالة الكرسي
await ok(setDoc(doc(as('bar1'),'queueChairs','b1'),{shopId:'m1',paused:true,updatedAt:1},{merge:true}),'barber pauses own chair');
await ok(setDoc(doc(as('own'),'queueChairs','b2'),{shopId:'m1',gap:5,updatedAt:1},{merge:true}),'shop owner sets prep gap on a chair');
await no(setDoc(doc(as('cu'),'queueChairs','b1'),{shopId:'m1',paused:false,updatedAt:2},{merge:true}),'customer cannot touch the chair');
await no(setDoc(doc(as('bar2'),'queueChairs','b1'),{shopId:'m1',paused:false,updatedAt:2},{merge:true}),'other barber cannot touch a chair');
await ok(getDoc(doc(as('cu2'),'queueChairs','b1')),'customer reads chair state (for the ETA)');
await no(getDoc(doc(guest,'queueChairs','b1')),'guest cannot read chair state');
// ---- تنبيه «دورك جه» للزبون (نفس مجموعة notifications)
await ok(setDoc(doc(as('bar1'),'notifications','n1'),{targetType:'CUSTOMER',targetId:'cu',title:'دورك جه',message:'حلاق١ · رقم 1',relatedOrderId:null,isRead:false,createdAt:1}),'barber notifies the customer in-app');
await no(setDoc(doc(as('bar1'),'notifications','n2'),{targetType:'CUSTOMER',targetId:'cu',title:'x',message:'y',relatedOrderId:null,isRead:true,createdAt:1}),'notification must start unread');
await env.cleanup();
console.log('v47 emulator: '+n+' checks ok');
