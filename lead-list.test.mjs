import assert from 'node:assert/strict';
import * as L from './lead-list.js';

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
assert.match(html, /تم الإرسال/);

// فلتر بيقلّل الصفوف
const onlyMarketers = L.leadsPageHTML({rows, filters: {kind: 'marketer'}, status: 'ready', esc});
assert.ok(onlyMarketers.includes('Y'));
assert.ok(!onlyMarketers.includes('عمر'), 'فلتر النوع شغال');

console.log('lead-list tests passed');
