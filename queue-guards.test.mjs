import assert from 'node:assert/strict';
import * as Q from './queue.js';
const T=(id,date,status,cust='u1')=>({id,chairId:'c'+id,date,status,customerId:cust});
// حد الأدوار الشغالة للزبون
const mine=[T('1','2026-12-04','waiting'),T('2','2026-12-04','done'),T('3','2026-12-03','waiting'),T('4','2026-12-04','cancelled')];
assert.equal(Q.activeToday(mine,'u1','2026-12-04').length,1);
assert.equal(Q.canTakeMore(mine,'u1','2026-12-04'),true);
assert.equal(Q.canTakeMore([...mine,T('5','2026-12-04','ready')],'u1','2026-12-04'),false);
assert.equal(Q.canTakeMore([...mine,T('5','2026-12-04','ready','u2')],'u1','2026-12-04'),true);
// أدوار قديمة
assert.deepEqual(Q.staleActive([...mine,T('6','2026-12-02','in_service'),T('7','2026-12-02','done')],'2026-12-04').map(t=>t.id).sort(),['3','6']);
assert.deepEqual(Q.staleActive(null,'2026-12-04'),[]);
// مواعيد التشغيل (٢٠٢٦-١٢-٠٤ جمعة = يوم ٥)
const sch={closedDates:['2026-12-06'],days:{'5':{on:true,from:'10:00',to:'18:00'},'0':{on:false,from:'10:00',to:'18:00'},'1':{on:true,from:'10:00',to:'18:00'}}};
const at=(date,time)=>Q.openState(sch,{date,time});
assert.equal(at('2026-12-04','12:00').open,true);
assert.equal(at('2026-12-04','09:59').reason,'before');
assert.equal(at('2026-12-04','18:00').reason,'after');
assert.equal(at('2026-12-04','17:59').open,true);
assert.equal(at('2026-12-06','12:00').reason,'closedDate');
assert.equal(at('2026-12-06','12:00').open,false);
assert.equal(at('2026-12-06','12:00').open,false);
assert.equal(Q.openState({...sch,closedDates:[]},{date:'2026-12-06',time:'12:00'}).reason,'dayOff');
// من غير مواعيد أو بيانات مش مفهومة = مفتوح
assert.equal(Q.openState(null,{date:'2026-12-04',time:'12:00'}).open,true);
assert.equal(Q.openState({days:{'5':{on:true,from:'x',to:'y'}}},{date:'2026-12-04',time:'12:00'}).open,true);
assert.equal(Q.openState(sch,{date:'bad',time:'12:00'}).open,true);
assert.equal(Q.openState({days:{}},{date:'2026-12-04',time:'12:00'}).open,true);
assert.equal(Q.closedLabel(at('2026-12-04','09:00')),'لسه مافتحش، بيفتح الساعة 10:00');
assert.equal(Q.closedLabel(at('2026-12-04','19:00')),'قفل لليوم، مواعيده لحد 18:00');
assert.equal(Q.closedLabel({open:true}),'');
console.log('queue-guards ok');
