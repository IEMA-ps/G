// اختبار خيارات المنتج (options.js) — منطق صافي من غير شبكة.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as O from './options.js';

test('تحويل مدخلات الخيارات', () => {
  const r = O.normalizeOptions([
    {label: 'تستر', price: 50, stock: 50},
    {label: '30 مل', price: '300', stock: '50'},
    {label: '', price: 999},
  ]);
  assert.equal(r.ok, true);
  assert.deepEqual(r.options.map(o => o.label), ['تستر', '30 مل']);
  assert.equal(r.options[1].price, 300);
  assert.equal(r.options[0].key, 'تستر');
});

test('خيارات غلط بتترفض', () => {
  assert.equal(O.normalizeOptions([]).ok, false, 'مفيش خيارات');
  assert.equal(O.normalizeOptions([{label: 'تستر', price: 0}]).ok, false, 'سعر صفر');
  assert.equal(O.normalizeOptions([{label: 'تستر', price: -5}]).ok, false, 'سعر سالب');
  assert.equal(O.normalizeOptions([{label: 'تستر', price: 50, stock: -1}]).ok, false, 'مخزون سالب');
  assert.equal(O.normalizeOptions([{label: 'أ', price: 50}, {label: 'أ', price: 60}]).ok, false, 'اسم مكرر');
  assert.equal(O.normalizeOptions(new Array(O.MAX_OPTIONS + 1).fill(0).map((_, i) => ({label: 'خ' + i, price: 10}))).ok, false, 'عدد كبير');
});

test('قراءة الخيارات من منتج', () => {
  const p = {price: 300, options: [
    {key: 'tester', label: 'تستر', price: 50, stock: 50},
    {key: '50', label: '50 مل', price: 500, stock: 4},
    {label: 'ناقص سعر', price: 0, stock: 9},
  ]};
  assert.equal(O.hasOptions(p), true);
  assert.equal(O.optionsOf(p).length, 2, 'الخيار الناقص بيتشال');
  assert.equal(O.optionPrice(p, '50'), 500);
  assert.equal(O.optionLabel(p, 'tester'), 'تستر');
  assert.equal(O.optionByKey(p, 'مش موجود'), null);
  assert.equal(O.minOptionPrice(p), 50);
  assert.equal(O.displayPrice(p), 50, 'القايمة بتعرض أرخص خيار');
  assert.equal(O.optionsStock(p), 54);
});

test('منتج من غير خيارات بيفضل بسعره العادي', () => {
  const p = {price: 275};
  assert.equal(O.hasOptions(p), false);
  assert.equal(O.displayPrice(p), 275);
  assert.equal(O.minOptionPrice(p), 0);
});
