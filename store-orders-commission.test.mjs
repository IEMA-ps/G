import assert from 'node:assert/strict';
import * as C from './store-orders-commission.js';
let n = 0;
const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const ok = (v, m) => { assert.ok(v, m); n++; };

// ===== الأكواد =====
eq(C.cleanCode('ab12cd'), 'AB12CD');
eq(C.cleanCode(' mk-ABC123 '), 'MK-ABC123');
eq(C.cleanCode('ab'), '');
eq(C.cleanCode(''), '');
eq(C.cleanCode(null), '');
eq(C.cleanCode('كود'), '');
eq(C.cleanCode('A'.repeat(65)), '');

// ===== النسبة =====
eq(C.rateOf({}), 10);
eq(C.rateOf({ storeOrderMarketerPercent: 0 }), 0);
eq(C.rateOf({ storeOrderMarketerPercent: 12.5 }), 12.5);
eq(C.rateOf({ storeOrderMarketerPercent: 150 }), 100);
eq(C.rateOf({ storeOrderMarketerPercent: -5 }), 10);
eq(C.rateOf({ storeOrderMarketerPercent: 'abc' }), 10);
eq(C.rateOf({ storeOrderMarketerPercent: '' }), 10);
eq(C.rateOf(null), 10);

// ===== العمولة =====
eq(C.commissionOf(250, 10), 25);
eq(C.commissionOf(99.99, 10), 10);
eq(C.commissionOf(0, 10), 0);
eq(C.commissionOf(-5, 10), 0);
eq(C.commissionOf('300', 15), 45);
eq(C.commissionOf(123.45, 10), 12.35);

// ===== متاجر الموقع =====
eq(C.isSiteStore({ platformStore: true }), true);
eq(C.isSiteStore({ platformStore: 'true' }), false);
eq(C.isSiteStore({}), false);
eq(C.isSiteStore(null), false);

// ===== لينك التتبع =====
eq(C.linkFor('https://3alababk.com/s/fekra~tok123', 'AB12CD'), 'https://3alababk.com/s/fekra~tok123?ref=AB12CD');
eq(C.linkFor('https://3alababk.com/s/fekra~tok123?x=1', 'AB12CD'), 'https://3alababk.com/s/fekra~tok123?x=1&ref=AB12CD');
eq(C.linkFor('https://3alababk.com/s/fekra~tok123#top', 'AB12CD'), 'https://3alababk.com/s/fekra~tok123?ref=AB12CD#top');
eq(C.linkFor('https://3alababk.com/s/fekra~tok123', ''), 'https://3alababk.com/s/fekra~tok123');
eq(C.linkFor('', 'AB12CD'), '');
eq(C.parseRef('?ref=ab12cd'), 'AB12CD');
eq(C.parseRef('?x=1&ref=MK-ABC'), 'MK-ABC');
eq(C.parseRef('?ref=!!'), '');
eq(C.parseRef(''), '');
eq(C.parseRef('?ref=' + 'A'.repeat(70)), '');

// ===== حفظ الكود على الجهاز =====
function fakeStorage(init){
  const m = new Map(Object.entries(init || {}));
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
}
const st = fakeStorage();
const t0 = 1_700_000_000_000;
eq(C.remember(st, 'ab12cd', t0), 'AB12CD');
eq(C.recall(st, t0 + 1000), 'AB12CD');
eq(C.recall(st, t0 + 31 * 86400000), '');
eq(C.remember(st, '!!', t0), '');
eq(C.recall(fakeStorage(), t0), '');
C.forget(st);
eq(C.recall(st, t0 + 1000), '');
eq(C.recall(fakeStorage({ 'alababk.storeRef': 'not json' }), t0), '');
eq(C.recall(fakeStorage({ 'alababk.storeRef': JSON.stringify({ code: 'AB12CD', at: t0 }) }), t0 + 29 * 86400000), 'AB12CD');

// ===== معرّف السجل = معرّف الطلب الفرعي =====
eq(C.recordId('SUB-ABC-1'), 'SUB-ABC-1');
eq(C.recordId('a b/c'), 'abc');
eq(C.recordId(''), '');

// ===== الحالة =====
eq(C.statusOf({}), 'NONE');
eq(C.statusOf({ status: 'DUE' }), 'DUE');
eq(C.statusOf({ status: 'credited' }), 'CREDITED');
eq(C.statusOf({ status: 'REVERSED' }), 'REVERSED');
eq(C.statusOf({ status: 'XX' }), 'NONE');
eq(C.statusOf(null), 'NONE');

// ===== سجل العمولة =====
const doc = C.docFor({ subId: 'SUB-1', orderId: 'ORD-1', merchantId: 'm1', storeName: 'فكرة', marketerId: 'u1', marketerName: 'محمد', code: 'ab12cd', orderValue: 250, rate: 10, at: 5, by: 'admin1' });
eq(doc.id, 'SUB-1');
eq(doc.amount, 25);
eq(doc.rate, 10);
eq(doc.status, 'CREDITED');
eq(doc.source, C.SOURCE);
eq(doc.code, 'AB12CD');
eq(doc.orderValue, 250);
eq(doc.subOrderId, 'SUB-1');
eq(C.docFor({ subId: 'S', orderValue: 100, rate: 10, status: 'DUE' }).status, 'DUE');
eq(C.docFor({ subId: 'S', orderValue: 100, rate: 10, status: 'xxx' }).status, 'CREDITED');
const rev = C.reversalPatch({ at: 9, by: 'admin1', reason: 'الطلب اتلغى' });
eq(rev.status, 'REVERSED');
eq(rev.reversedAt, 9);
eq(rev.reason, 'الطلب اتلغى');

// ===== الجمع والملخص =====
const recs = [
  { marketerId: 'u1', amount: 25, orderValue: 250, status: 'CREDITED' },
  { marketerId: 'u1', amount: 10, orderValue: 100, status: 'CREDITED' },
  { marketerId: 'u1', amount: 5, orderValue: 50, status: 'REVERSED' },
  { marketerId: 'u1', amount: 7, orderValue: 70, status: 'DUE' },
  { marketerId: 'u2', amount: 40, orderValue: 400, status: 'CREDITED' }
];
eq(C.earnedOf(recs, 'u1'), 35);
eq(C.reversedOf(recs, 'u1'), 5);
eq(C.earnedOf(recs, 'u9'), 0);
const sum = C.summarize(recs, 'u1', [
  { marketerId: 'u1', amount: 20, status: 'PAID' },
  { marketerId: 'u1', amount: 15, status: 'PENDING' },
  { marketerId: 'u2', amount: 40, status: 'PAID' }
]);
eq(sum.count, 2);
eq(sum.earned, 35);
eq(sum.paid, 20);
eq(sum.due, 15);
eq(sum.orders, 350);
eq(sum.reversed, 5);

// ===== صفوف تاب الأدمن =====
const merchants = [
  { id: 'm1', businessName: 'فكرة', platformStore: true },
  { id: 'm2', businessName: 'متجر عادي', platformStore: false }
];
const subs = [
  { id: 'S1', parentOrderId: 'O1', merchantId: 'm1', subtotal: 250, refCode: 'ab12cd', status: 'DELIVERED' },
  { id: 'S2', parentOrderId: 'O2', merchantId: 'm1', subtotal: 100, refCode: 'AB12CD', status: 'DELIVERED' },
  { id: 'S3', parentOrderId: 'O3', merchantId: 'm2', subtotal: 60, refCode: 'ZZ99YY', status: 'DELIVERED' },
  { id: 'S4', parentOrderId: 'O4', merchantId: 'm1', subtotal: 500, status: 'DELIVERED' },
  { id: 'S5', parentOrderId: 'O5', merchantId: 'm1', subtotal: 80, refCode: 'AB12CD', status: 'OUT_FOR_DELIVERY' }
];
const records = [
  { id: 'S1', subOrderId: 'S1', marketerId: 'u1', marketerName: 'محمد', amount: 25, rate: 10, orderValue: 250, status: 'CREDITED', createdAt: 30 },
  { id: 'S2', subOrderId: 'S2', marketerId: 'u1', amount: 10, rate: 10, orderValue: 100, status: 'DUE', createdAt: 20 },
  { id: 'S3', subOrderId: 'S3', marketerId: 'u3', amount: 6, rate: 10, orderValue: 60, status: 'REVERSED', createdAt: 10 }
];
const rows = C.adminRows(subs, records, merchants);
eq(rows.length, 4);
eq(rows[0].subId, 'S1');
eq(rows[0].siteStore, true);
eq(rows[0].storeName, 'فكرة');
eq(rows[0].statusLabel, 'اتحسبت في الرصيد');
eq(rows[1].status, 'DUE');
eq(rows[1].amount, 10);
eq(rows[2].status, 'REVERSED');
eq(rows[2].siteStore, false);
eq(rows[3].subId, 'S5');
eq(rows[3].status, 'NONE');
eq(rows[3].amount, 8);
eq(rows[3].statusLabel, 'لسه مااتسلّمتش');
eq(C.adminRows([], records, merchants), []);
const totals = C.adminTotals(rows);
eq(totals.count, 4);
eq(totals.credited, 25);
eq(totals.due, 10);
eq(totals.reversed, 6);
eq(totals.pending, 1);
eq(totals.missing, 0);
// طلب مسلّم من غير سجل عمولة (قواعد لسه مااتنشرتش) لازم يظهر محتاج احتساب
const missing = C.adminRows([{ id: 'S9', parentOrderId: 'O9', merchantId: 'm1', subtotal: 200, refCode: 'AB12CD', status: 'DELIVERED' }], [], merchants);
eq(missing[0].statusLabel, 'مسلّم من غير سجل عمولة');
eq(C.adminTotals(missing).missing, 1);

// ===== الكارت =====
const html = C.cardHTML({ records: recs, withdrawals: [{ marketerId: 'u1', amount: 20, status: 'PAID' }], stores: [{ name: 'فكرة', url: 'https://3alababk.com/s/fekra~tok' }], code: 'AB12CD', marketerId: 'u1', esc: x => String(x), money: x => x + ' ج.م' });
ok(html.includes('طلبات متاجر الموقع'));
ok(html.includes('https://3alababk.com/s/fekra~tok?ref=AB12CD'));
ok(html.includes('مستحقة ليك'));
ok(!html.includes('undefined'));
const htmlNoCode = C.cardHTML({ records: [], withdrawals: [], stores: [{ name: 'فكرة', url: 'https://x/s/f~t' }], code: '', marketerId: 'u1' });
ok(htmlNoCode.includes('مفيش كود'));

console.log('store-orders-commission: ' + n + ' assertions ok');
