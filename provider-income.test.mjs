// فحص «تقرير الدخل»: بناء الدفعة، تجميع الشهور، إجمالي الطالب، والإيصال.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as I from './provider-income.js';

const ok=I.buildPaymentDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',amount:'250.4',method:'فودافون كاش',note:'شهر نوفمبر'},'u1');
assert.equal(ok.ok,true);
assert.equal(ok.data.amount,250,'المبلغ بيتقرب لعدد صحيح');
assert.equal(ok.data.method,'فودافون كاش'); assert.equal(ok.data.createdBy,'u1');
assert.equal(I.buildPaymentDoc({ownerId:'',studentId:'s1',date:'2026-11-30',amount:100}).ok,false,'لازم صاحب نشاط');
assert.equal(I.buildPaymentDoc({ownerId:'m1',studentId:'',date:'2026-11-30',amount:100}).ok,false,'لازم طالب');
assert.equal(I.buildPaymentDoc({ownerId:'m1',studentId:'s1',date:'30/11/2026',amount:100}).ok,false,'تاريخ غلط');
assert.equal(I.buildPaymentDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',amount:0}).ok,false,'مبلغ صفر');
assert.equal(I.buildPaymentDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',amount:-5}).ok,false,'مبلغ سالب');
assert.equal(I.buildPaymentDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',amount:'abc'}).ok,false,'مبلغ مش رقم');
assert.equal(I.buildPaymentDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',amount:100001}).ok,false,'مبلغ أكبر من الحد');
assert.equal(I.buildPaymentDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',amount:100,method:'بِتكوين'}).data.method,'كاش','طريقة غير معروفة = كاش');

// الشهور بتتحسب من النهارده عشان التست ما يبقاش مربوط بشهر معيّن
const nowMs=Date.now();
const shiftKey=off=>{ const base=I.monthKey(I.today(nowMs)); const [y,m]=base.split('-').map(Number); const d=new Date(Date.UTC(y, m-1+off, 5)); return d.toISOString().slice(0,7); };
const cm=shiftKey(0), pm1=shiftKey(-1), pm2=shiftKey(-2), pm3=shiftKey(-3);
const rows=[{id:'p1',studentId:'s1',date:pm1+'-05',amount:300},{id:'p2',studentId:'s2',date:pm1+'-20',amount:200},
            {id:'p3',studentId:'s1',date:pm2+'-05',amount:300},{id:'p4',studentId:'s1',date:pm3+'-05',amount:100}];
assert.deepEqual(I.sortPayments(rows).map(r=>r.id),['p2','p1','p3','p4'],'الأحدث الأول');
assert.equal(I.totalOf(rows),900);
assert.equal(I.monthTotal(rows,pm1),500);
assert.equal(I.monthTotal(rows,cm),0);
assert.equal(I.monthLabel(pm1),pm1.split('-').reverse().join('/'));
assert.deepEqual(I.studentTotals(rows),{s1:700,s2:200});
const months=I.monthlyTotals(rows,nowMs,6);
assert.equal(months.length,6);
assert.equal(months[months.length-1].key,cm,'آخر شهر = الشهر الحالي');
assert.equal(months[months.length-2].key,pm1,'اللي قبله = الشهر اللي فات');
assert.equal(months[months.length-2].total,500,'مدفوعات الشهر اللي فات');
assert.equal(I.prevMonthKey(nowMs),pm1);
assert.equal(I.prevMonthKey(new Date('2026-01-15').getTime()),'2025-12','يناير بيرجع لديسمبر اللي فات');

const students=[{id:'s1',name:'محمد',paidUntil:shiftKey(2)+'-01'},{id:'s2',name:'سارة',paidUntil:pm1+'-01'},{id:'s3',name:'يوسف',paidUntil:''}];
const unpaid=I.unpaidStudents(students,nowMs);
assert.deepEqual(unpaid.map(s=>s.id),['s2','s3'],'اللي فات واللي مفيهوش تاريخ');

const rec=I.receiptText({date:'2026-11-30',amount:250,method:'كاش'},{studentName:'محمد',providerName:'مدرس برمجه'});
assert.ok(rec.includes('محمد')&&rec.includes('30/11/2026')&&rec.includes('250 ج.م')&&rec.includes('كاش'));
assert.ok(I.receiptWaLink('01012345678',{date:'2026-11-30',amount:250}).startsWith('https://wa.me/201012345678?text='));
assert.equal(I.receiptWaLink('',{amount:1}),'');
assert.equal(I.receiptText(null),'');

const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8');
assert.ok(html.includes("import * as Inc from '/provider-income.js?v=inc-1;'") || html.includes("lazyNS('/provider-income.js?v=inc-1')"),'الموديول مش متحمّل');
assert.ok(html.includes('function incSectionHTML(){'),'شاشة الدخل مش موجودة');
assert.ok(html.includes("tabBtn('inc','الدخل')"),'تاب الدخل مش في طلابي');
assert.ok(html.includes("collection(db,'providerPayments'),where('ownerId','==',mid)"),'الاشتراك مش على مجموعة الدفعات');
assert.ok(html.includes('مش مسموحلك بالعملية دي دلوقتي'),'رسالة القواعد الناقصة مش موجودة');
const sw=fs.readFileSync('sw.js','utf8');
assert.ok(sw.includes("'/provider-income.js'"),'الملف مش في SHELL');
const frag=fs.readFileSync('firestore.v39.provider-income.fragment.rules','utf8');
assert.ok(frag.includes('match /providerPayments/{pid}')&&frag.includes('allow update: if false;'),'بلوك القواعد ناقص');
console.log('provider-income: ok');
