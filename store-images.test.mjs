// صور المنتجات المحفوظة كملفات: كل مسار في الخريطة لازم يكون ملف حقيقي خفيف،
// والقرار في productImageUrl يفضل زي ما هو (https، data قصير، ملف، ولا حاجة).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, statSync} from 'node:fs';
import {PRODUCT_IMAGE_FILES, productImageUrl, MAX_INLINE_IMAGE_CHARS} from './store-images.js';

test('الخريطة فيها 26 صورة لمنتجات ايما ستور', ()=>{
  assert.equal(Object.keys(PRODUCT_IMAGE_FILES).length, 26);
});

test('كل مسار ملف موجود على القرص وخفيف', ()=>{
  for (const [id, path] of Object.entries(PRODUCT_IMAGE_FILES)) {
    assert.match(path, /^\/img\/stores\/iema\/[A-Za-z0-9_-]+\.jpg$/, id);
    const file = '.' + path;
    assert.ok(existsSync(file), 'ملف ناقص: ' + path);
    assert.ok(statSync(file).size < 20000, 'الصورة تقيلة: ' + path);
  }
});

test('رابط https بيتساب زي ما هو', ()=>{
  assert.equal(productImageUrl('https://example.com/a.jpg', 'x'), 'https://example.com/a.jpg');
});

test('data URL قصير بيتساب زي ما هو', ()=>{
  const short = 'data:image/jpeg;base64,' + 'A'.repeat(500);
  assert.equal(productImageUrl(short, 'prod_wuilt_01'), short);
});

test('data URL طويل بيتبدل بملف مضغوط', ()=>{
  const long = 'data:image/jpeg;base64,' + 'A'.repeat(MAX_INLINE_IMAGE_CHARS + 10);
  assert.equal(productImageUrl(long, 'prod_wuilt_01'), '/img/stores/iema/prod_wuilt_01.jpg');
});

test('data URL طويل لمنتج مش في الخريطة بيرجع فاضي', ()=>{
  const long = 'data:image/jpeg;base64,' + 'A'.repeat(MAX_INLINE_IMAGE_CHARS + 10);
  assert.equal(productImageUrl(long, 'prod_unknown'), '');
});

test('مفيش صورة خالص بيرجع فاضي', ()=>{
  assert.equal(productImageUrl('', 'prod_wuilt_01'), '');
  assert.equal(productImageUrl(null, 'prod_wuilt_01'), '');
});
