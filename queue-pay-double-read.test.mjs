// القراءة المزدوجة: الدفعة تتحسب للمحل لو shopId = المحل أو shopId = الكرسي (الحالة القديمة)، والدمج مبيكررش.
import {belongsToShop,mergePays} from './queue-pay.js';
let n=0,fail=0;
const ok=(c,m)=>{c?n++:(fail++,console.error('FAIL:',m));};
const SHOP='m1',CHAIR='b1';
ok(belongsToShop({shopId:SHOP,chairId:CHAIR},SHOP)===true,'دفعة صح (shopId = المحل)');
ok(belongsToShop({shopId:CHAIR,chairId:CHAIR},SHOP)===true,'دفعة قديمة (shopId = الكرسي)');
ok(belongsToShop({shopId:'m9',chairId:CHAIR},SHOP)===false,'دفعة محل تاني');
ok(belongsToShop({shopId:CHAIR,chairId:'b2'},SHOP)===false,'shopId كرسي مختلف عن chairId');
ok(belongsToShop({shopId:SHOP},'')===false,'من غير محل');
const q1=[{id:'t1',shopId:SHOP,chairId:CHAIR,amount:50}];
const q2=[{id:'t1',shopId:SHOP,chairId:CHAIR,amount:50},{id:'t2',shopId:CHAIR,chairId:CHAIR,amount:70},{id:'t9',shopId:'m9',chairId:CHAIR,amount:30}];
const m=mergePays(mergePays({},q1,SHOP),q2,SHOP);
ok(Object.keys(m).length===2,'الدمج: دفعتين بس (t1 مرة واحدة + t2) — طلع '+Object.keys(m).length);
ok(m.t1&&m.t2&&!m.t9,'الدمج: t9 بتاعة محل تاني اتشالت');
ok(mergePays({t0:{id:'t0',shopId:SHOP}},q1,SHOP).t0,'الدمج مبيضيّعش اللي قبل كده');
console.log(fail?`FAILED ${fail}/${n+fail}`:`PASS ${n}/${n}`);
process.exit(fail?1:0);
