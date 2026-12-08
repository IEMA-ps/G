// اختبارات حضور وانصراف الطاقم (منطق صافي).
import assert from 'node:assert/strict';
import test from 'node:test';
import * as A from './staff-attendance.js';

const at = (h, m) => new Date(2026, 11, 8, h, m, 0, 0).getTime();

test('مفتاح السجل = كرسي_تاريخ', () => {
  assert.equal(A.keyOf('c1', '2026-12-08'), 'c1_2026-12-08');
  assert.equal(A.chairOfKey('c1_2026-12-08'), 'c1');
  assert.equal(A.dateOfKey('c1_2026-12-08'), '2026-12-08');
  assert.equal(A.chairOfKey(''), '');
});

test('دقايق بين وقتين', () => {
  assert.equal(A.minutesBetween(at(10, 0), at(13, 30)), 210);
  assert.equal(A.minutesBetween(at(13, 0), at(10, 0)), 0);
  assert.equal(A.minutesBetween(at(10, 0), at(10, 0)), 0);
  assert.equal(A.minutesBetween('x', at(10, 0)), 0);
  assert.equal(A.minutesBetween(at(0, 0), at(23, 59)), 1439);
});

test('حالة السجل', () => {
  assert.equal(A.stateOf(null), A.NONE);
  assert.equal(A.stateOf({}), A.NONE);
  assert.equal(A.stateOf({inAt: at(10, 0), outAt: null}), A.IN);
  assert.equal(A.stateOf({inAt: at(10, 0), outAt: at(12, 0)}), A.OUT);
});

test('الساعة بالعربي ١٢ ساعة', () => {
  assert.equal(A.clockLabel(at(10, 15)), '10:15 ص');
  assert.equal(A.clockLabel(at(13, 45)), '1:45 م');
  assert.equal(A.clockLabel(at(12, 5)), '12:05 م');
  assert.equal(A.clockLabel(at(0, 7)), '12:07 ص');
  assert.equal(A.clockLabel(0), '');
});

test('الساعات بالعربي', () => {
  assert.equal(A.hoursLabel(0), '0 د');
  assert.equal(A.hoursLabel(45), '45 د');
  assert.equal(A.hoursLabel(60), '1 س');
  assert.equal(A.hoursLabel(210), '3 س 30 د');
});

test('تسجيل حضور وانصراف', () => {
  const in1 = A.checkIn(null, at(10, 0), 'm1');
  assert.equal(A.stateOf(in1), A.IN);
  assert.equal(in1.minutes, 0);
  const out1 = A.checkOut(in1, at(13, 30), 'm1');
  assert.equal(A.stateOf(out1), A.OUT);
  assert.equal(out1.minutes, 210);
  // رجع تاني نفس اليوم: وردية جديدة ومجموع اليوم محفوظ
  const in2 = A.checkIn(out1, at(15, 0), 'm1');
  assert.equal(A.stateOf(in2), A.IN);
  assert.equal(in2.minutes, 210);
  assert.equal(A.checkOut(in2, at(16, 0), 'm1').minutes, 270);
});

test('الزرار الواحد بيبدّل', () => {
  const first = A.togglePatch(null, at(9, 0), 'm1');
  assert.equal(A.stateOf(first), A.IN);
  const second = A.togglePatch({inAt: first.inAt, outAt: null, minutes: 0}, at(11, 0), 'm1');
  assert.equal(A.stateOf(second), A.OUT);
  assert.equal(second.minutes, 120);
});

test('دقايق الوردية المفتوحة بتزيد بالوقت', () => {
  const rec = {inAt: at(10, 0), outAt: null, minutes: 0};
  assert.equal(A.liveMinutes(rec, at(10, 45)), 45);
  assert.equal(A.liveMinutes({...rec, minutes: 30}, at(11, 0)), 90);
  assert.equal(A.liveMinutes({inAt: at(10, 0), outAt: at(11, 0), minutes: 60}, at(15, 0)), 60);
});

test('إجمالي الشهر لكل كرسي', () => {
  const recs = [
    {chairId: 'c1', date: '2026-12-01', inAt: at(10, 0), outAt: at(14, 0), minutes: 240},
    {chairId: 'c1', date: '2026-12-02', inAt: at(10, 0), outAt: at(12, 0), minutes: 120},
    {chairId: 'c2', date: '2026-12-02', inAt: at(9, 0), outAt: at(17, 0), minutes: 480},
    {chairId: 'c1', date: '2026-11-30', inAt: at(9, 0), outAt: at(18, 0), minutes: 540},
  ];
  const t = A.totals(recs, '2026-12');
  assert.equal(t.minutes, 840);
  assert.equal(t.days, 3);
  assert.equal(t.byChair.c1.minutes, 360);
  assert.equal(t.byChair.c1.days, 2);
  assert.equal(t.byChair.c2.minutes, 480);
  assert.equal(t.byChair.c1.chairId, 'c1');
  assert.equal(A.totals(recs).minutes, 1380);
  assert.equal(A.totals([], '2026-12').minutes, 0);
});

test('مين حاضر النهاردة', () => {
  const recs = [
    {chairId: 'c1', date: '2026-12-08', inAt: at(10, 0), outAt: null, minutes: 0},
    {chairId: 'c2', date: '2026-12-08', inAt: at(9, 0), outAt: at(12, 0), minutes: 180},
    {chairId: 'c3', date: '2026-12-08', inAt: 0, outAt: null, minutes: 0},
    {chairId: 'c4', date: '2026-12-07', inAt: at(9, 0), outAt: null, minutes: 0},
  ];
  assert.deepEqual(A.presentOn(recs, '2026-12-08'), ['c1', 'c2']);
  assert.deepEqual(A.presentOn([], '2026-12-08'), []);
});

test('نطاق الشهر', () => {
  assert.deepEqual(A.monthRange('2026-12'), {from: '2026-12-01', to: '2026-12-31'});
  assert.equal(A.monthOf(at(10, 0)), '2026-12');
  assert.equal(A.monthLabel('2026-12'), '12/2026');
});
