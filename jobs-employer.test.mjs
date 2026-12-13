// صاحب العمل بيضيف وظيفته بنفسه: المحل والمرتب والشروط + زرار النشر للأدمن.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as J from './jobs.js';
const base = {type: 'HIRING', title: 'كاشير', area: 'الشيخ زايد', description: 'دوام كامل خبرة سنة'};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

test('الحقول الجديدة بتتحفظ لوحدها', () => {
  const r = J.cleanJob({...base, company: 'سوبر ماركت النور', salary: '٦٠٠٠ جنيه', requirements: 'خبرة سنة، من ٢٠ لـ ٣٥'});
  assert.ok(r.ok);
  assert.equal(r.data.company, 'سوبر ماركت النور');
  assert.equal(r.data.salary, '٦٠٠٠ جنيه');
  assert.equal(r.data.requirements, 'خبرة سنة، من ٢٠ لـ ٣٥');
});
test('الحقول اختيارية ومابتتحفظش فاضية', () => {
  const r = J.cleanJob({...base, company: '  ', salary: ''});
  assert.ok(r.ok);
  assert.ok(!('company' in r.data) && !('salary' in r.data));
});
test('ممنوع رقم تليفون أو لينك في المرتب أو الشروط أو اسم المحل', () => {
  assert.equal(J.cleanJob({...base, salary: 'كلمني 01012345678'}).ok, false);
  assert.equal(J.cleanJob({...base, salary: '٠١٠١٢٣٤٥٦٧٨'}).ok, false);
  assert.equal(J.cleanJob({...base, requirements: 'ابعت على wa.me/201012345678'}).ok, false);
  assert.equal(J.cleanJob({...base, company: 'https://shop.example'}).ok, false);
  assert.equal(J.cleanJob({...base, company: 'محل @nour'}).ok, false);
});
test('أرقام قصيرة في المرتب مش بتتقفل، ومش بتتجمع مع أرقام حقل تاني', () => {
  assert.ok(J.cleanJob({...base, salary: '6000 جنيه'}).ok);
  assert.ok(J.cleanJob({...base, salary: '6000', description: 'شغل موسم 2026 دوام كامل'}).ok);
  assert.equal(J.cleanJob({...base, salary: '0101 234 5678'}).ok, false);
});
test('الحدود: المرتب ٤٠ والشروط ١٥٠ والمحل ٦٠', () => {
  const r = J.cleanJob({...base, company: 'x'.repeat(90), salary: 'y'.repeat(90), requirements: 'z'.repeat(400)});
  assert.equal(r.data.company.length, J.LIMITS.company);
  assert.equal(r.data.salary.length, J.LIMITS.salary);
  assert.equal(r.data.requirements.length, J.LIMITS.requirements);
});
test('foldExtras بيدمج المحل والمرتب والشروط في الوصف (قواعد v302)', () => {
  const r = J.cleanJob({...base, company: 'النور', salary: '6000', requirements: 'خبرة سنة'}, {legacy: true});
  assert.ok(r.ok);
  assert.ok(!('company' in r.data) && !('salary' in r.data) && !('requirements' in r.data));
  assert.ok(r.data.description.startsWith('المحل: النور · المرتب: 6000 · الشروط: خبرة سنة · '));
  assert.ok(r.data.description.includes('دوام كامل'));
  assert.ok(r.data.description.length <= 300);
});
test('foldExtras بيقص الوصف عند ٣٠٠ وبيسيب باقي الحقول', () => {
  const out = J.foldExtras({...base, description: 'ك'.repeat(290), company: 'النور', salary: '6000', gov: 'الجيزة'});
  assert.ok(out.description.length <= 300);
  assert.equal(out.gov, 'الجيزة');
  assert.ok(!('company' in out));
});
test('كابشن فيسبوك: وظيفة + محل + مرتب + لينك + هاشتاج', () => {
  const cap = J.fbCaption({id: 'abc', type: 'HIRING', title: 'كاشير', area: 'الشيخ زايد', gov: 'الجيزة', company: 'النور', salary: '6000'});
  assert.ok(cap.startsWith('كاشير — النور — المرتب: 6000'));
  assert.ok(cap.includes('https://3alababk.com/jobs/abc'));
  assert.ok(cap.includes('#وظايف'));
  assert.ok(cap.includes('تسجيل الدخول'));
  const url = J.fbShareURL({id: 'abc', type: 'HIRING', title: 'كاشير', area: 'زايد'});
  assert.ok(url.startsWith('https://www.facebook.com/sharer/sharer.php?u='));
  assert.ok(decodeURIComponent(url).includes('https://3alababk.com/jobs/abc'));
});
test('زرار «انشر على فيسبوك» بيظهر للأدمن بس', () => {
  const now = Date.now();
  const job = {id: 'a', type: 'HIRING', title: 'كاشير', area: 'زايد', description: 'دوام كامل', ownerUid: 'u1', status: 'APPROVED', approvedAt: now, createdAt: now};
  const adminHtml = J.listHTML({type: 'HIRING', list: [job], mine: [], applied: {}}, 'adm', esc, '', true);
  const userHtml = J.listHTML({type: 'HIRING', list: [job], mine: [], applied: {}}, 'u2', esc, '', false);
  assert.ok(adminHtml.includes('انشر على فيسبوك') && adminHtml.includes('facebook.com/sharer'));
  assert.ok(!userHtml.includes('انشر على فيسبوك'));
});
test('المحل والمرتب بيظهروا في الكارت', () => {
  const now = Date.now();
  const html = J.listHTML({type: 'HIRING', list: [{id: 'a', type: 'HIRING', title: 'كاشير', area: 'زايد', company: 'النور', salary: '6000', description: 'دوام كامل', ownerUid: 'u1', status: 'APPROVED', approvedAt: now, createdAt: now}], mine: [], applied: {}}, 'u2', esc);
  assert.ok(html.includes('النور'));
  assert.ok(html.includes('المرتب: 6000'));
});
test('الفورم فيه حقول المحل والمرتب والشروط', () => {
  const html = J.formHTML({form: {type: 'HIRING'}}, esc);
  for (const id of ['jbCompany', 'jbSalary', 'jbReq', 'jbTitle', 'jbArea', 'jbDesc']) assert.ok(html.includes('id="' + id + '"'), id);
  assert.ok(html.includes('اسم المحل أو الشركة'));
  assert.ok(html.includes('صفحة فيسبوك'));
});
test('مراجعة الشغل بتعرض المحل والمرتب والشروط', () => {
  const now = Date.now();
  const html = J.adminHTML({pending: [], list: [{id: 'a', type: 'HIRING', title: 'كاشير', area: 'زايد', company: 'النور', salary: '6000', requirements: 'خبرة سنة', description: 'دوام كامل', ownerUid: 'u1', status: 'APPROVED', approvedAt: now, createdAt: now}], hidden: [], reportCounts: {}, adminApps: {}}, esc, []);
  assert.ok(html.includes('النور'));
  assert.ok(html.includes('المرتب: 6000'));
  assert.ok(html.includes('الشروط: خبرة سنة'));
  assert.ok(html.includes('انشر على فيسبوك'));
});
