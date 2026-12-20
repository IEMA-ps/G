// تنبيهات الطابور: منطق المقارنة + توصيله في index.html و sw.js
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as A from './queue-alerts.js';
const t=o=>({id:'c1_2026-12-04_1',chairId:'c1',number:1,status:'waiting',customerId:'u1',...o});
// زبون جديد دخل الطابور
let r=A.alerts([],[t({})]);
assert.deepEqual(r.map(a=>a.type),[A.JOINED]);
// زبون اتنقل: تذكرة جديدة عليها movedFrom
r=A.alerts([],[t({movedFrom:'c0'})]);
assert.deepEqual(r.map(a=>a.type),[A.MOVED]);
// الحلاق نادى الزبون
r=A.alerts([t({})],[t({status:'ready'})]);
assert.deepEqual(r.map(a=>a.type),[A.CALLED]);
// بدأ يخدمه: مفيش تنبيه جديد
assert.deepEqual(A.alerts([t({status:'ready'})],[t({status:'in_service'})]),[]);
// نفس الزبون اتغيّر كرسيه
r=A.alerts([t({})],[t({chairId:'c2'})]);
assert.deepEqual(r.map(a=>a.type),[A.MOVED]);
// دور ملغي أو خلص: مفيش تنبيه
assert.deepEqual(A.alerts([],[t({status:'cancelled'})]),[]);
assert.deepEqual(A.alerts([t({status:'in_service'})],[t({status:'done'})]),[]);
// مفيش تغيير: مفيش تنبيه
assert.deepEqual(A.alerts([t({})],[t({})]),[]);
// النصوص ومين يستاهل
const called=A.alerts([t({})],[t({status:'ready'})])[0];
assert.equal(A.text(called,'حلاق النور'),'دورك جه عند حلاق النور — رقم 1');
assert.ok(A.forCustomer(called)&&!A.forBarber(called));
const joined=A.alerts([],[t({number:4})])[0];
assert.ok(A.forBarber(joined)&&!A.forCustomer(joined));
assert.equal(A.text(joined,''),'زبون جديد في الطابور — رقم 4');
assert.equal(A.text(A.alerts([],[t({movedFrom:'c0',number:7})])[0],'حلاق'),'دورك اتنقل لكرسي تاني عند حلاق — رقمك الجديد 7');
// التوصيل في الصفحة
const h=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8'), sw=fs.readFileSync('./sw.js','utf8');
assert.ok(h.includes("import * as QAlert from '/queue-alerts.js"),'الموديول متحمّل');
assert.ok(h.includes('if(prev) queueAlertsFire(kind,prev,list)'),'بينادي التنبيهات على التغيير بس');
assert.ok(h.includes("pushNotification('CUSTOMER',t.customerId,'دورك جه'"),'تنبيه للزبون في notifications لما يتنادى');
assert.ok(h.includes("onclick=\"queueQr()\"")&&h.includes('window.queueQr=')&&h.includes('window.queueQrPrint='),'QR الطابور');
assert.ok(h.includes('qrSvg as storeQrSvg'),'نفس مولّد QR بتاع المتجر');
assert.ok(h.includes("storeQrSvg(url).replace('<svg '")&&h.includes('storeQrSvg(url); box.style'),'الكود مرسوم في المودال والطباعة');
const banner=(h.match(/queueAlertHTML\(\)/g)||[]).length;
assert.ok(banner>=4,'شريط التنبيه في شاشة الزبون والحلاق وصاحب المحل وحجوزاتي');
assert.ok(sw.includes("'/queue-alerts.js'"),'الملف في كاش الـservice worker');
console.log('queue-alerts: ok');
// فاضل واحد قدامك
{
  const T=(id,n,status,extra={})=>({id,chairId:'c1',date:'2026-12-04',number:n,status,customerId:'u'+n,...extra});
  const before=[T('a',1,'in_service'),T('b',2,'waiting'),T('c',3,'waiting')];
  // الأول خلّص: التالت بقى فاضل واحد قدامه (التاني)
  const after=[T('a',1,'done'),T('b',2,'waiting'),T('c',3,'waiting')];
  const r=A.alerts(before,after).filter(x=>x.type===A.NEXT);
  assert.deepEqual(r.map(x=>x.ticket.id),['c']);
  assert.ok(A.forCustomer(r[0])&&!A.forBarber(r[0]));
  assert.ok(A.text(r[0],'محل س').includes('فاضل واحد'));
  // مفيش تنبيه مرتين لو اللقطة اتكررت
  assert.equal(A.alerts(after,after).length,0);
  // الحلاق: becameNext
  assert.deepEqual(A.becameNext(before,'a','done').map(t=>t.id),['c']);
  assert.deepEqual(A.becameNext(before,'b','cancelled').map(t=>t.id),['c']);
  assert.deepEqual(A.becameNext([T('a',1,'waiting'),T('b',2,'waiting'),T('c',3,'waiting'),T('d',4,'waiting')],'a','ready').map(t=>t.id),[]);
  assert.deepEqual(A.becameNext([T('a',1,'waiting'),T('b',2,'waiting'),T('c',3,'waiting')],'a','cancelled').map(t=>t.id),['c']);
  console.log('one-ahead ok');
}
