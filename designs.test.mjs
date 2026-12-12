// اختبار منطق المقاسات في designs.js (من غير شبكة ولا قواعد).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from './designs.js';

const base = {id: 'd1', title: 'قطة على السطوح', designerName: 'سارة', status: 'APPROVED', price: 450, deposit: 225};

test('التصميم ما ينزلش للبيع غير بسعر وعربون ومقاس', () => {
  assert.equal(D.canPublish(base), false, 'من غير مقاسات');
  assert.equal(D.canPublish({...base, sizes: {}}), false, 'مقاسات فاضية');
  assert.equal(D.canPublish({...base, sizes: {L: 0}}), false, 'سعر مقاس صفر');
  assert.equal(D.canPublish({...base, sizes: {L: 450}}), true, 'سعر وعربون ومقاس');
  assert.equal(D.canPublish({...base, price: null, sizes: {L: 450}}), false, 'من غير سعر');
  assert.equal(D.canPublish({...base, deposit: null, sizes: {L: 450}}), false, 'من غير عربون');
});

test('ترتيب المقاسات وسعر كل مقاس', () => {
  const d = {...base, sizes: {'2XL': 520, S: 450, L: 460}};
  assert.deepEqual(D.sizeList(d), ['S', 'L', '2XL']);
  assert.equal(D.sizePriceOf(d, 'L'), 460);
  assert.equal(D.sizePriceOf(d, 'M'), 0);
  assert.equal(D.sizesText(d), 'S · L · 2XL');
});

test('تحويل مدخلات الأدمن لخريطة مقاسات', () => {
  assert.deepEqual(D.normalizeSizes({S: true, M: '300'}, 450), {ok: true, sizes: {S: 450, M: 300}});
  assert.deepEqual(D.normalizeSizes({XL: '500'}, 450), {ok: true, sizes: {XL: 500}});
  assert.equal(D.normalizeSizes({}, 450).ok, false, 'مفيش مقاس');
  assert.equal(D.normalizeSizes({S: true}, 0).ok, false, 'مقاس من غير سعر');
  assert.equal(D.normalizeSizes({L: 200000}, 450).ok, false, 'سعر كبير');
});

test('المنتج اللي بيتولد من التصميم شايل المقاسات', () => {
  const p = D.productFromDesign({...base, sizes: {L: 450, XL: 500}}, {merchantId: 'm1'});
  assert.equal(p.id, 'design_d1');
  assert.deepEqual(p.sizes, {L: 450, XL: 500});
  assert.equal(p.price, 450);
  assert.equal(D.productFromDesign({...base, sizes: {}}, {merchantId: 'm1'}), null, 'من غير مقاسات مفيش منتج');
});
