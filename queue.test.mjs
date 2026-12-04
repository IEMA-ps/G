import assert from 'node:assert/strict';
import * as Q from './queue.js';
const T=(n,status,extra={})=>({chairId:'c1',date:'2026-12-04',number:n,minutes:30,status,customerId:'u'+n,...extra});
const now=1_000_000_000_000;
// أدوار
assert.equal(Q.ticketId('c1','2026-12-04',3),'c1_2026-12-04_3');
assert.equal(Q.dayId('c1','2026-12-04'),'c1_2026-12-04');
// الخدمة والمدة من قايمة الحلاق بس
const items=[{name:'قص شعر',minutes:25},{name:'دقن',minutes:10}];
assert.deepEqual(Q.pickService(items,'دقن'),{name:'دقن',minutes:10});
assert.equal(Q.pickService(items,'حلاقة فاخرة'),null);
assert.equal(Q.pickService(null,'x'),null);
// قدامك كام واحد (النشط بس، ونفس الكرسي واليوم)
const tk=[T(1,'in_service',{startedAt:now-10*60000}),T(2,'waiting'),T(3,'done'),T(4,'waiting'),T(5,'cancelled'),T(6,'waiting'),{...T(7,'waiting'),chairId:'c2'},{...T(8,'waiting'),date:'2026-12-03'}];
assert.equal(Q.aheadOf(tk,T(6,'waiting')).length,3);
assert.equal(Q.aheadOf(tk,T(1,'in_service')).length,0);
assert.equal(Q.turnLabel(tk,T(6,'waiting')),'قدامك 3');
assert.equal(Q.turnLabel(tk,T(2,'waiting')),'قدامك واحد');
assert.equal(Q.turnLabel(tk,T(1,'in_service')),'مفيش حد قدامك');
// الوقت المتوقع: باقي اللي بيتخدم (30-10=20) + 30 (الدور ٢) + 30 (الدور ٤) = 80
assert.equal(Q.etaMinutes(tk,T(6,'waiting'),{},now),80);
// فترة التجهيز بعد كل واحد قدامك (3 × 5)
assert.equal(Q.etaMinutes(tk,T(6,'waiting'),{gap:5},now),95);
// استراحة: مفيش وقت
assert.equal(Q.etaMinutes(tk,T(6,'waiting'),{paused:true},now),null);
// تجهيز شغال دلوقتي ومفيش حد بيتخدم: بيتضاف
const q2=[T(2,'waiting'),T(3,'waiting')];
assert.equal(Q.etaMinutes(q2,T(3,'waiting'),{prepUntil:now+4*60000},now),4+30);
// لو فيه حد بيتخدم التجهيز الجاري مايتحسبش مرتين
assert.equal(Q.etaMinutes([T(1,'in_service',{startedAt:now}),T(2,'waiting')],T(2,'waiting'),{prepUntil:now+4*60000},now),30);
// اللي بيتخدم وعدّى مدته: صفر مش سالب
assert.equal(Q.remainingMin(T(1,'in_service',{startedAt:now-50*60000}),now),0);
assert.equal(Q.etaMinutes([T(1,'in_service',{startedAt:now-50*60000})],T(2,'waiting'),{},now),0);
// الصياغة
assert.equal(Q.etaLabel(0),'دورك الجاي دلوقتي');
assert.equal(Q.etaLabel(12),'تقريبًا بعد 15 دقيقة');
assert.equal(Q.etaLabel(60),'تقريبًا بعد ساعة');
assert.equal(Q.etaLabel(80),'تقريبًا بعد ساعة و20 دقيقة');
assert.match(Q.etaLabel(null),/استراحة/);
// التحولات
assert.ok(Q.canMove('waiting','in_service','barber'));
assert.ok(Q.canMove('in_service','done','barber'));
assert.ok(!Q.canMove('done','waiting','barber'));
assert.ok(!Q.canMove('in_service','cancelled','barber'));
assert.ok(Q.canMove('waiting','cancelled','customer'));
assert.ok(!Q.canMove('in_service','cancelled','customer'));
assert.ok(!Q.canMove('waiting','done','customer'));
// التجهيز
assert.equal(Q.prepMinutes('10'),10);assert.equal(Q.prepMinutes(-5),0);assert.equal(Q.prepMinutes(500),60);assert.equal(Q.prepMinutes('x'),0);
// الدور الجاي
assert.equal(Q.nextUp(tk,'c1','2026-12-04').number,2);
assert.equal(Q.nextUp([T(1,'in_service')],'c1','2026-12-04'),null);
// تذكرة جديدة
const t=Q.newTicket({chairId:'c1',shopId:'s1',customerId:'u',serviceName:'قص شعر',minutes:'25',number:1,date:'2026-12-04',now});
assert.equal(t.status,'waiting');assert.equal(t.minutes,25);assert.equal('customerName' in t,false);assert.equal(Q.newName({chairId:'c',shopId:'s',customerId:'u',name:'ا'.repeat(200)}).name.length,80);
// الميزة مقفولة افتراضيًا
assert.equal(Q.enabled({}),false);assert.equal(Q.enabled({queueEnabled:true}),true);assert.equal(Q.enabled(null),false);
// المفتاح ممكن يبقى true (كل المحلات) أو لستة محلات (التجربة على محل واحد)
assert.equal(Q.enabled({queueEnabled:true},'any'),true);
assert.equal(Q.enabled({queueEnabled:['m1']},'m1'),true);
assert.equal(Q.enabled({queueEnabled:['m1']},'m2'),false);
assert.equal(Q.enabled({queueEnabled:['m1']}),false,'من غير محل مفيش تشغيل');
assert.equal(Q.enabled({queueEnabled:[]},'m1'),false);
assert.equal(Q.enabled({queueEnabled:'m1'},'m1'),false,'نص مش لستة');
assert.equal(Q.enabledAny({queueEnabled:['m1']}),true);
assert.equal(Q.enabledAny({queueEnabled:[]}),false);
assert.equal(Q.enabledAny({}),false);
console.log('queue: ok');
