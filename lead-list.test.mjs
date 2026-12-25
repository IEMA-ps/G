import assert from 'node:assert/strict';
import * as L from './lead-list.js';
import {TEACHER_LEADS} from './lead-seed-teachers.js';

const rows = [
  {id: 'a', kind: 'job', name: 'عمر', gov: 'القاهرة', field: 'مبيعات', phone: '01287879747', message: 'أهلاً عمر', sent: false, sentAt: 0, note: ''},
  {id: 'b', kind: 'job', name: 'سارة', gov: 'الجيزة', field: 'تعليم', phone: '01111882796', message: 'أهلاً سارة', sent: true, sentAt: 1797600000000, note: ''},
  {id: 'c', kind: 'marketer', name: 'Y', gov: 'غير محدد', field: '', phone: '', message: 'أهلاً', sent: false, sentAt: 0, note: 'محتاج رقم'}
];

// رقم صالح
assert.equal(L.leadPhone('01287879747'), '201287879747');
assert.equal(L.leadPhone(''), '');

// لينك واتساب
const wa = L.leadWaUrl(rows[0]);
assert.match(wa, /^https:\/\/wa\.me\/201287879747\?text=/);
assert.equal(L.leadWaUrl(rows[2]), '', 'صف من غير رقم مالوش لينك');

// محافظات
assert.deepEqual(L.govList(rows), ['الجيزة', 'القاهرة', 'غير محدد']);

// فلترة
assert.equal(L.filterLeads(rows, {}).length, 3);
assert.equal(L.filterLeads(rows, {kind: 'job'}).length, 2);
assert.equal(L.filterLeads(rows, {kind: 'marketer'}).length, 1);
assert.equal(L.filterLeads(rows, {gov: 'القاهرة'}).length, 1);
assert.equal(L.filterLeads(rows, {status: 'sent'}).length, 1);
assert.equal(L.filterLeads(rows, {status: 'left'}).length, 2);
assert.equal(L.filterLeads(rows, {kind: 'job', status: 'left'}).length, 1);

// أرقام
const st = L.leadStats(rows);
assert.equal(st.total, 3);
assert.equal(st.sent, 1);
assert.equal(st.left, 2);
assert.equal(st.noPhone, 1);
assert.deepEqual(st.byKind.job, {total: 2, sent: 1});
assert.deepEqual(st.byKind.marketer, {total: 1, sent: 0});

// الصفحة
const esc = x => String(x ?? '');
const html = L.leadsPageHTML({rows, filters: {}, status: 'ready', esc});
assert.match(html, /ليدز الإرسال/);
assert.match(html, /عمر/);
assert.match(html, /رقم غير صالح/);
assert.match(html, /AdminLeads\.markSent\('a',true\)/);
assert.match(html, /AdminLeads\.setFilter\('kind','job'\)/);
assert.match(html, /AdminLeads\.setStatus\('a',this\.value\)/, 'قائمة الحالة لكل صف');

// فلتر بيقلّل الصفوف
const onlyMarketers = L.leadsPageHTML({rows, filters: {kind: 'marketer'}, status: 'ready', esc});
assert.ok(onlyMarketers.includes('Y'));
assert.ok(!onlyMarketers.includes('عمر'), 'فلتر النوع شغال');


// ——— قسم المدرسين (٢٥ ديسمبر ٢٠٢٦) ———
assert.deepEqual(L.LEAD_KINDS.map(k => k[0]), ['job', 'marketer', 'teacher']);
assert.equal(L.LEAD_KINDS.find(k => k[0] === 'teacher')[1], 'مدرسين');

// الحالة: الحقل الجديد، والصفوف القديمة بـ sent
assert.equal(L.leadStatus({status: 'interested'}), 'interested');
assert.equal(L.leadStatus({sent: true}), 'sent');
assert.equal(L.leadStatus({sent: false}), 'new');
assert.equal(L.leadStatus({}), 'new');
assert.equal(L.leadStatus({status: 'كلام غريب', sent: true}), 'sent', 'حالة غير معروفة بترجع لـ sent');
assert.deepEqual(L.LEAD_STATUSES.map(x => x[1]), ['لسه', 'اتبعت', 'رد', 'مهتم', 'مكالمة', 'اتسجل', 'رفض']);

const teacherRows = [
  {id: 't1', kind: 'teacher', name: 'مستر محمود الشريف', subject: 'إنجليزي', stage: 'ثانوي', area: 'الشيخ زايد – الجيزة', gov: 'الجيزة', phone: '01122822090', message: 'مساء الخير يا مستر محمود', status: 'new'},
  {id: 't2', kind: 'teacher', name: 'مس مريم الويشي', subject: 'إنجليزي', stage: 'ابتدائي', area: '6 أكتوبر – الجيزة', gov: 'الجيزة', phone: '01123971439', message: 'مساء الخير يا مس مريم', status: 'reply'},
  {id: 't3', kind: 'teacher', name: 'مستر عادل فتحي', subject: 'إنجليزي SAT', stage: 'ثانوي', area: '6 أكتوبر – الجيزة', gov: 'الجيزة', phone: '01018703794', message: 'مساء الخير يا مستر عادل', status: 'interested'},
  {id: 't4', kind: 'teacher', name: 'مس غدير', subject: 'فونكس', stage: 'KG', area: '6 أكتوبر – الجيزة', gov: 'الجيزة', phone: '01110940854', message: 'مساء الخير يا مس غدير', status: 'registered'},
];
assert.equal(L.filterLeads(teacherRows, {kind: 'teacher'}).length, 4);
assert.equal(L.filterLeads(teacherRows, {kind: 'job'}).length, 0);
assert.equal(L.filterLeads(teacherRows, {status: 'new'}).length, 1);
assert.equal(L.filterLeads(teacherRows, {status: 'left'}).length, 1, 'left = لسه');
assert.equal(L.filterLeads(teacherRows, {status: 'interested'}).length, 1);
assert.equal(L.filterLeads(teacherRows, {status: 'registered'}).length, 1);
assert.equal(L.filterLeads(teacherRows, {gov: 'الجيزة'}).length, 4);

const tst = L.leadStats(teacherRows);
assert.equal(tst.total, 4);
assert.equal(tst.left, 1);
assert.equal(tst.sent, 0);
assert.equal(tst.byKind.teacher.total, 4);
assert.equal(tst.byStatus.reply, 1);
assert.equal(tst.byStatus.interested, 1);

const tHtml = L.leadsPageHTML({rows: teacherRows, filters: {kind: 'teacher'}, status: 'ready', esc, seedCount: 25});
assert.match(tHtml, /مدرسين \(4\)/, 'شيب نوع المدرسين');
assert.match(tHtml, /AdminLeads\.setFilter\('kind','teacher'\)/);
assert.match(tHtml, /AdminLeads\.openUpload\(\)/, 'زرار ارفع شيت');
assert.match(tHtml, /AdminLeads\.seedTeachers\(\)/, 'زرار تحميل الـ٢٥ مدرس');
assert.match(tHtml, /AdminLeads\.setStatus\('t1',this\.value\)/, 'تغيير حالة الصف');
assert.match(tHtml, /إنجليزي · ثانوي · الشيخ زايد – الجيزة/, 'المادة والمرحلة والمنطقة');
assert.match(tHtml, /الرسالة الجاهزة/);
assert.match(tHtml, /رد|مهتم|اتسجل/);
assert.ok(tHtml.includes('مساء الخير يا مستر محمود'), 'الرسالة الجاهزة ظاهرة');

// شاشة الرفع
const upHtml = L.leadUploadHTML({kind: 'teacher', esc});
assert.match(upHtml, /ارفع شيت ليدز/);
assert.match(upHtml, /AdminLeads\.saveUpload\(\)/);
assert.match(upHtml, /<option value="teacher" selected>مدرسين<\/option>/);
assert.match(upHtml, /AdminLeads\.setUploadKind\(this\.value\)/);

// قراءة شيت المدرسين المنسوخ من إكسل (نفس ترتيب أعمدة الشيت الأصلي)
const sheet = [
  'الاسم\tالمادة\tالمرحلة\tالمنطقة / المحافظة\tالرقم\tلينك مصدر الرقم\tتاريخ آخر بوست\tملاحظة\tالرسالة الجاهزة\tلينك واتساب\tاتبعت',
  'مستر محمود الشريف\tإنجليزي\tثانوي (ثانوية عامة)\tالشيخ زايد – الجيزة\t01122822090\tالمصدر\t31/08/2026\tبيعلن حجز الدروس\tمساء الخير يا مستر محمود\tافتح واتساب\t',
  'مس مريم الويشي\tإنجليزي\tابتدائي\t6 أكتوبر – الجيزة\t01123971439\tالمصدر\t25/10/2026\t\tمساء الخير يا مس مريم\tافتح واتساب\t',
  'صف من غير رقم\tكيمياء\tثانوي\t6 أكتوبر – الجيزة\t\t\t\t\tرسالة\t\t',
  'مس مريم الويشي\tإنجليزي\tابتدائي\t6 أكتوبر – الجيزة\t01123971439\t\t\t\tمكرر\t\t'
].join('\n');
const parsed = L.parseSheet(sheet, 'teacher');
assert.equal(parsed.length, 2, 'الصفوف من غير رقم والمكررة بتتخطى');
assert.equal(parsed[0].name, 'مستر محمود الشريف');
assert.equal(parsed[0].subject, 'إنجليزي');
assert.equal(parsed[0].stage, 'ثانوي (ثانوية عامة)');
assert.equal(parsed[0].gov, 'الجيزة');
assert.equal(parsed[0].phone, '01122822090');
assert.equal(parsed[0].message, 'مساء الخير يا مستر محمود');
assert.equal(parsed[0].kind, 'teacher');
assert.equal(parsed[0].status, 'new');
assert.equal(parsed[0].sent, false);

// قراءة شيت من غير عنوان (ترتيب: الاسم، المادة، المرحلة، المنطقة، الرقم، الرسالة)
const plain = L.parseSheet('مستر عادل فتحي\tإنجليزي\tثانوي\t6 أكتوبر – الجيزة\t01018703794\tمساء الخير', 'teacher');
assert.equal(plain.length, 1);
assert.equal(plain[0].name, 'مستر عادل فتحي');
assert.equal(plain[0].gov, 'الجيزة');
assert.equal(L.leadWaUrl(plain[0]), 'https://wa.me/201018703794?text=' + encodeURIComponent('مساء الخير'));

// شيت الباحثين/المسوقين زي ما هو (الاسم، النوع، المنطقة، الرقم، الرسالة)
const jobs = L.parseSheet('عمر\tمبيعات\tالقاهرة\t01287879747\tأهلاً عمر', 'job');
assert.equal(jobs.length, 1);
assert.equal(jobs[0].kind, 'job');
assert.equal(jobs[0].subject, 'مبيعات');

// البيانات الأولية: ٢٥ مدرس، كلهم أرقام صالحة ورسالة جاهزة ومحافظة
assert.equal(TEACHER_LEADS.length, 25, '٢٥ مدرس');
assert.equal(new Set(TEACHER_LEADS.map(r => r.phone)).size, 25, 'مفيش رقم مكرر');
for (const r of TEACHER_LEADS) {
  assert.equal(r.kind, 'teacher');
  assert.ok(L.leadPhone(r.phone), 'رقم صالح: ' + r.name);
  assert.ok(r.message && r.message.length > 40, 'رسالة جاهزة: ' + r.name);
  assert.ok(r.subject && r.area && r.gov, 'مادة ومنطقة ومحافظة: ' + r.name);
  assert.equal(L.leadStatus(r), 'new');
  assert.match(L.leadWaUrl(r), /^https:\/\/wa\.me\/20\d{10}\?text=/);
}
assert.deepEqual([...new Set(TEACHER_LEADS.map(r => r.gov))].sort(), ['الإسكندرية', 'الجيزة', 'القاهرة', 'الغربية'].sort());

console.log('lead-list tests passed');
