import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cacheVersion} from './tools/sw-cache.mjs';
import * as R from './shop-report.js';
const at = (d, h = 12) => Date.parse(d + 'T' + String(h).padStart(2, '0') + ':00:00+02:00');
const pays = {
  a: {chairId: 'c1', amount: 100, at: at('2026-11-03')}, b: {chairId: 'c1', amount: 50, at: at('2026-11-03', 15)},
  c: {chairId: 'c2', amount: 200, at: at('2026-11-20')}, d: {chairId: 'c2', amount: 70, at: at('2026-10-31')},
  e: {chairId: 'c1', amount: -5, at: at('2026-11-04')}, f: null
};
const r = R.report(pays, '2026-11', id => ({c1: 'أحمد', c2: 'محمد'}[id]));
assert.equal(r.total, 350); assert.equal(r.count, 3); assert.equal(r.avg, 116.67);
assert.equal(r.byChair[0].name, 'محمد'); assert.equal(r.byChair[0].total, 200);
assert.deepEqual(r.best, {date: '2026-11-20', total: 200});
assert.equal(R.report(pays, '2026-10').total, 70);
assert.equal(R.report({}, '2026-11').best, null);
assert.equal(R.shiftMonth('2026-01', -1), '2025-12'); assert.equal(R.shiftMonth('2026-12', 1), '2027-01');
assert.equal(R.monthLabel('2026-11'), 'نوفمبر 2026');
assert.equal(R.monthOf(Date.parse('2026-11-30T22:30:00Z')), '2026-12'); // 00:30 بتوقيت القاهرة
assert.equal(R.change(150, 100), 50); assert.equal(R.change(50, 0), null);
const h = fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(h.includes("import * as ShopReport from '/shop-report.js") && h.includes('window.shopReportOpen') && h.includes('shopReportOpen()'));
assert.ok(cacheVersion(fs.readFileSync('./sw.js', 'utf8'))>=222,'نسخة كاش الـsw مش أقل من v222');
console.log('shop report ok');
