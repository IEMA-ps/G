// صفحة المتجر العامة: متجر تابع للموقع (platformStore) بيتعامل كمتجر شغال حتى لو subEndsAt صفر،
// عشان مايتقالش عليه «صفحة تعريفية» وهو بيبيع.
import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert';

const src = readFileSync(new URL('./store.html', import.meta.url), 'utf8');

test('حساب planLive في صفحة المتجر بيعتبر platformStore', () => {
  const m = src.match(/const planLive=([^;]+);/);
  assert.ok(m, 'planLive موجود');
  assert.match(m[1], /platformStore===true/, 'لازم platformStore يخلي المتجر شغال');
  assert.match(m[1], /subEndsAt/, 'ولازم يفضل بيحسب الاشتراك العادي');
});

test('شارة «صفحة تعريفية» مرتبطة بـplanLive مش بـsubEndsAt لوحده', () => {
  assert.match(src, /!planLive\?'صفحة تعريفية'/, 'الشارة بتتحدد من planLive');
});
