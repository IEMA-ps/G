import assert from 'node:assert/strict';
import * as P from './queue-payout.js';
const dayOf=ms=>new Date(ms).toISOString().slice(0,10);
const monthOf=ms=>dayOf(ms).slice(0,7);
const d1=new Date('2026-12-08T12:00:00Z').getTime(), d2=new Date('2026-12-20T12:00:00Z').getTime(), d3=new Date('2026-11-05T12:00:00Z').getTime();
const pays={
  a:{amount:50,at:d1,chairId:'c1'},
  b:{amount:'30',at:d2,chairId:'c1'},
  c:{amount:100,at:d1,chairId:'c2'},
  e:{amount:70,at:d3,chairId:'c1'},      // شهر تاني
  f:{amount:0,at:d1,chairId:'c2'},       // مبلغ صفر
  g:{amount:25,at:d1,chairId:'c3'}       // كرسي مش في القايمة
};
assert.equal(P.commissionRate(20),20);assert.equal(P.commissionRate(0),0);assert.equal(P.commissionRate(-5),0);
assert.equal(P.commissionRate(150),100);assert.equal(P.commissionRate('x'),0);assert.equal(P.commissionRate(12.345),12.35);
const s=P.statement(pays,'c1','2026-12',{monthOf});
assert.deepEqual(s,{chairId:'c1',name:'',ym:'2026-12',count:2,total:80});
const chairs=[{id:'c1',name:'حسن'},{id:'c2',name:'كريم'},{id:'c4',name:'فاضي'}];
const rows=P.statements(pays,chairs,'2026-12',{monthOf,rate:20,nameOf:id=>(chairs.find(c=>c.id===id)||{}).name});
assert.deepEqual(rows.map(r=>[r.chairId,r.count,r.total,r.commission,r.net]),[['c2',1,100,20,80],['c1',2,80,16,64]]);
assert.equal(rows[1].name,'حسن');
assert.deepEqual(P.totals(rows),{total:180,commission:36,net:144,count:3});
assert.equal(P.statements(pays,chairs,'2026-12',{monthOf,rate:0})[0].net,100);
assert.deepEqual(P.totals([]),{total:0,commission:0,net:0,count:0});
assert.equal(P.payoutId('s1','c1','2026-12'),'s1_c1_2026-12');
assert.deepEqual(P.deliveredState({},'s1','c1','2026-12'),{delivered:false,at:0,by:''});
assert.deepEqual(P.deliveredState({'s1_c1_2026-12':{delivered:true,at:99,by:'m1'}},'s1','c1','2026-12'),{delivered:true,at:99,by:'m1'});
console.log('queue-payout ok');
