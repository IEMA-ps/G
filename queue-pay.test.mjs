import assert from 'node:assert/strict';
import * as P from './queue-pay.js';
const dayOf=ms=>new Date(ms).toISOString().slice(0,10);
// تنظيف المبلغ
assert.equal(P.cleanAmount('50'),50);assert.equal(P.cleanAmount(' 60.555 '),60.56);assert.equal(P.cleanAmount(''),null);
assert.equal(P.cleanAmount('abc'),null);assert.equal(P.cleanAmount(-1),null);assert.equal(P.cleanAmount(200000),null);assert.equal(P.cleanAmount(0),0);
// اقتراح المبلغ: المتسجل أولًا، وبعده سعر الخدمة، وبعده فاضي
assert.equal(P.suggestAmount({existing:70,price:50}),70);
assert.equal(P.suggestAmount({existing:null,price:50}),50);
assert.equal(P.suggestAmount({existing:undefined,price:0}),'');
assert.equal(P.suggestAmount({}),'');assert.equal(P.suggestAmount(),'');
// المبلغ المتسجل لتذكرة
const pays={'c1_2026-12-08_1':{amount:50,at:1000},'c1_2026-12-08_2':{amount:'30',at:2000},'c1_2026-12-08_3':{amount:0,at:3000}};
assert.equal(P.paidOf(pays,'c1_2026-12-08_1'),50);assert.equal(P.paidOf(pays,'c1_2026-12-08_2'),30);
assert.equal(P.paidOf(pays,'c1_2026-12-08_3'),0);assert.equal(P.paidOf(pays,'nope'),0);assert.equal(P.paidOf(null,'x'),0);
// إجمالي اليوم: بيتجاهل مبلغ صفر، واليوم التاني، والصف من غير وقت
const day=ms=>dayOf(ms);
const d1=new Date('2026-12-08T12:00:00Z').getTime(), d2=new Date('2026-12-09T12:00:00Z').getTime();
const all={a:{amount:50,at:d1},b:{amount:'25.5',at:d1},c:{amount:0,at:d1},e:{amount:100,at:d2},f:{amount:40}};
assert.equal(P.dayTotal(all,day(d1),day),75.5);
assert.equal(P.dayTotal(all,day(d2),day),100);
assert.equal(P.dayTotal({},day(d1),day),0);assert.equal(P.dayTotal(null,day(d1),day),0);
assert.equal(P.dayCount(all,day(d1),day),2);assert.equal(P.dayCount(all,day(d2),day),1);
console.log('queue-pay ok');
// تحصيل سريع
const wid=P.walkId(1700000000000,()=>0.1234);
assert.ok(P.isWalk(wid));assert.ok(!P.isWalk('c1_2026-12-08_1'));
assert.match(wid,/^walk-1700000000000-/);
const mixed={[wid]:{amount:40,at:3000,chairId:'c1'},'c1_2026-12-08_1':{amount:50,at:1000,chairId:'c1'},'walk-2-zz':{amount:0,at:4000,chairId:'c2'},'walk-3-ab':{amount:'60',at:2000,chairId:'c2'}};
assert.deepEqual(P.walkPayments(mixed).map(x=>x.id),[wid,'walk-3-ab']);
assert.equal(P.walkPayments(null).length,0);
console.log('queue-pay walk ok');
