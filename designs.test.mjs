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

// الهودي أغلى من التيشيرت: سعر وعربون لوحدهم، ومقاسات بسعر الهودي لكل مقاس.
test('الهودي بياخد سعره وعربونه لوحدهم', () => {
  const d = {...base, price: 600, deposit: 300, sizes: {S: 600, L: 600}, hoodiePrice: 750, hoodieDeposit: 450};
  const tee = D.productFromDesign(d, {merchantId: 'm1'});
  const hood = D.productFromDesign(d, {merchantId: 'm1', garment: 'hoodie'});
  assert.equal(tee.price, 600);
  assert.equal(tee.deposit, 300);
  assert.equal(hood.price, 750);
  assert.equal(hood.deposit, 450);
  assert.deepEqual(hood.sizes, {S: 750, L: 750}, 'كل مقاسات الهودي بسعر الهودي');
  assert.deepEqual(tee.sizes, {S: 600, L: 600});
  assert.equal(hood.id, 'design_d1_hoodie');
});

test('تصميم مالوش سعر هودي بياخد الافتراضي 700/420 مش سعر التيشيرت', () => {
  const d = {...base, price: 600, deposit: 300, sizes: {L: 600}};
  const hood = D.productFromDesign(d, {merchantId: 'm1', garment: 'hoodie'});
  assert.equal(hood.price, 700);
  assert.equal(hood.deposit, 420);
  assert.deepEqual(hood.sizes, {L: 700});
});

test('عربون الهودي المقترح 60% من سعره', () => {
  assert.equal(D.suggestHoodieDeposit(700), 420);
  assert.equal(D.suggestHoodieDeposit(0), 0);
  assert.equal(D.HOODIE_DEFAULT_PRICE, 700);
  assert.equal(D.HOODIE_DEFAULT_DEPOSIT, 420);
  // الأرقام اللي إسلام طلبها: ٧٠٠ = ٦٠٠ أساسي (٥٧٠ تكلفة مطبعة + ٣٠ ربح) + ١٠٠ للمصمم
  assert.equal(D.costOf('hoodie'), 570);
  assert.equal(D.profitOf({hoodiePrice: 700}, 'hoodie', 100), 30);
  assert.equal(D.profitOf({price: 450}, 'tshirt', 100), 20);
  // حصة المصمم مش بتتكتب على منتج العميل
  const prod = D.productFromDesign({...base, sizes: {L: 450}, designerShare: 100, price: 450}, {merchantId: 'm1'});
  assert.equal(prod.designerShare, undefined);
  assert.equal(prod.cost, undefined);
});

test('المقاسات بتنتهي عند 2XL', () => {
  assert.deepEqual(D.SIZE_KEYS, ['S', 'M', 'L', 'XL', '2XL']);
  assert.equal(D.normalizeSizes({'3XL': 600}, 600).ok, false, '3XL مش مسموح');
});

test('ألوان التصميم بتيجي من الأدمن — مفيش ألوان افتراضية في الكود', () => {
  // من غير ما الأدمن يحدد ألوان، مفيش أي لون — واختيار اللون مايظهرش للعميل
  const bare = D.productFromDesign({...base, sizes: {L: 450}}, {merchantId: 'm1'});
  assert.deepEqual(bare.colors, [], 'مفيش ألوان افتراضية');
  assert.deepEqual(D.normalizeColors('').colors, [], 'الفاضي = مفيش ألوان');
  // الأدمن بيكتب أسماء، وكود اللون اختياري
  const nv = D.normalizeColors('أبيض، أسود #131313');
  assert.equal(nv.ok, true);
  assert.deepEqual(nv.colors, [{label: 'أبيض'}, {label: 'أسود', hex: '#131313'}]);
  assert.equal(D.colorsText(nv.colors), 'أبيض، أسود #131313');
  // نفس الشكل بيرجع للشاشة
  assert.deepEqual(D.colorsForDisplay([{label: 'أحمر'}, {label: 'أزرق', hex: '#1E3FE4'}, null]), [{label: 'أحمر'}, {label: 'أزرق', hex: '#1E3FE4'}]);
  // حدود: كود لون غلط، وأكتر من ٨ ألوان
  assert.equal(D.normalizeColors('أحمر #red').ok, false, 'كود اللون لازم #RRGGBB');
  assert.equal(D.normalizeColors(Array.from({length: 9}, (_, i) => 'لون' + i)).ok, false);
  // الألوان اللي الأدمن حددها بتنزل على المنتج زي ما هي
  const prod = D.productFromDesign({...base, sizes: {L: 450}}, {merchantId: 'm1', colors: nv.colors});
  assert.deepEqual(prod.colors, nv.colors);
});

test('صورة المنتج بتبقى الموك أب لو موجود، وإلا صورة التصميم', () => {
  const d = {...base, id: 'z6VbeX0KZxgUg9ncXcHl', price: 600, deposit: 300, sizes: {L: 600}};
  const hood = D.productFromDesign(d, {merchantId: 'm1', garment: 'hoodie'});
  const tee = D.productFromDesign(d, {merchantId: 'm1', garment: 'tshirt'});
  assert.equal(hood.imageUrl, '/img/mockups/nasr-hoodie.jpg');
  assert.equal(tee.imageUrl, '/img/mockups/nasr-tee.jpg');
  const flat = 'data:image/jpeg;base64,AAAA';
  const other = D.productFromDesign({...base, id: 'd9', imageUrl: flat, price: 500, deposit: 250, sizes: {L: 500}}, {merchantId: 'm1'});
  assert.equal(other.imageUrl, flat, 'تصميم من غير موك أب بياخد صورته المسطحة');
  assert.equal(D.mockupFor('d9', 'hoodie'), '');
});
