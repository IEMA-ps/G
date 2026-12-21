// /store-image: صورة المنتج كملف مستقل. الاختبار بيمنع أي رجوع لـ base64 جوه /store-data،
// وبيتأكد إن الكاش سنة كاملة وإن الحالات الغلط بترجع 404 من غير كاش.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {onRequest} from './functions/store-image/[[path]].js';

const JPEG = Buffer.from([0xff,0xd8,0xff,0xe0,1,2,3,4,0xff,0xd9]);
const DATA_JPEG = 'data:image/jpeg;base64,' + JPEG.toString('base64');

async function call(path, imageUrl, ok = true) {
  const orig = globalThis.fetch;
  globalThis.fetch = async () => ok
    ? {ok: true, json: async () => ({fields: imageUrl === null ? {} : {imageUrl: {stringValue: imageUrl}}})}
    : {ok: false};
  try {
    return await onRequest({request: new Request('https://3alababk.com' + path)});
  } finally {
    globalThis.fetch = orig;
  }
}

test('صورة data URL بترجع كملف jpeg بكاش سنة', async () => {
  const res = await call('/store-image/prod_wuilt_01?v=abc', DATA_JPEG);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/jpeg');
  assert.equal(res.headers.get('cache-control'), 'public, max-age=31536000, immutable');
  const body = Buffer.from(await res.arrayBuffer());
  assert.deepEqual([...body], [...JPEG]);
});

test('رابط https بيتحوّل 302', async () => {
  const res = await call('/store-image/prod_x', 'https://cdn.example.com/a.jpg');
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), 'https://cdn.example.com/a.jpg');
});

test('منتج من غير صورة بيرجع 404 من غير كاش', async () => {
  const res = await call('/store-image/prod_x', null);
  assert.equal(res.status, 404);
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('مسار فاضي بيرجع 404', async () => {
  const res = await call('/store-image/', DATA_JPEG);
  assert.equal(res.status, 404);
});

test('data URL مش صورة بيرجع 404', async () => {
  const res = await call('/store-image/prod_x', 'data:text/plain;base64,' + JPEG.toString('base64'));
  assert.equal(res.status, 404);
});

test('فشل قراية فايرستور بيرجع 404', async () => {
  const res = await call('/store-image/prod_x', DATA_JPEG, false);
  assert.equal(res.status, 404);
});

test('توكن متجر مكان معرّف المنتج بيرجع 404 (مفيش منتج بالاسم ده)', async () => {
  const res = await call('/store-image/u6Y99guP2Sk-MogQADvxuhA', null);
  assert.equal(res.status, 404);
});
