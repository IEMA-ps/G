import assert from 'node:assert/strict';
import * as P from './publish-assistant.js';

const esc = x => String(x ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const mk = (id, name, code) => ({id, name, code, phone: '01000000000', total: 0});

const marketers = [mk('u1', 'محمود عوض', 'MK-1'), mk('u2', 'سالم', 'MK-2')];
const sheets = {
  u1: {rows: [
    {name: 'محل الأمانة', type: 'بقالة', area: 'الجيزة', phone: '01011111111', message: '', sent: true, sentAt: Date.now(), skipped: false},
    {name: 'كافيه النور', type: 'كافيه', area: 'الدقي', phone: '01022222222', message: 'أهلاً {الاسم}', sent: false, sentAt: 0, skipped: false}
  ]},
  u2: {rows: [
    {name: 'صيدلية الشفا', type: 'صيدلية', area: 'فيصل', phone: '01033333333', message: '', sent: false, sentAt: 0, skipped: true}
  ]}
};

// كل الليدز
const all = P.leadsSectionHTML({marketers, sheets, esc});
assert.match(all, /محل الأمانة/);
assert.match(all, /صيدلية الشفا/);
assert.match(all, /3<\/b>/, 'عدّاد كل الليدز = 3');
assert.match(all, /اتبعت/, 'حالة «اتبعت» ظاهرة');
assert.match(all, /متخطي/, 'حالة «متخطي» ظاهرة');
assert.match(all, /wa\.me\/201011111111/, 'لينك واتساب للليد');

// فلتر مسوق واحد
const one = P.leadsSectionHTML({marketers, sheets, filter: 'u1', esc});
assert.match(one, /محل الأمانة/);
assert.ok(!one.includes('صيدلية الشفا'), 'ليد مسوق تاني مش بيظهر');
assert.match(one, /selected/, 'الفلتر متعَلّم');

// ليد من غير رقم: مفيش زرار واتساب
const noPhone = P.leadsSectionHTML({marketers: [mk('u3', 'بدون', 'MK-3')], sheets: {u3: {rows: [{name: 'بدون رقم', phone: '', sent: false, skipped: false}]}}, esc});
assert.match(noPhone, /رقم غير صالح/);
assert.ok(!noPhone.includes('wa.me'), 'مفيش لينك لرقم غير صالح');

// مفيش شيتات
assert.match(P.leadsSectionHTML({marketers, sheets: {}, esc}), /مفيش ليدز/);
assert.match(P.leadsSectionHTML({marketers, sheets: {}, status: 'loading', esc}), /جاري تحميل/);

// فلتر محفوظ على الجهاز
const store = (() => { const m = new Map(); return {getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v))}; })();
assert.equal(P.leadFilter(store), 'all');
P.setLeadFilter(store, 'u2');
assert.equal(P.leadFilter(store), 'u2');

// صفحة مساعد النشر نفسها مفيهاش قسم الليدز (بقى تاب لوحده)
const page = P.pageHTML({state: P.emptyDay(), marketers, sheets, esc});
assert.ok(!page.includes('ليدز المسوقين'), 'القسم اتشال من صفحة مساعد النشر');
assert.match(page, /المسوقين/);

console.log('publish-assistant tests passed');
