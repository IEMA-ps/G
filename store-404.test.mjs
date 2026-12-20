// لينك متجر مش موجود: 404 حقيقي بصفحة عربية واضحة، بدل صفحة المتجر اللي بتقول «تعذّر تحميل الصفحة».
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {storeNotFoundPage, notFoundPage, esc} from './area-public.js';
import {tokenToId, idToToken} from './store-manifest.js';

test('صفحة المتجر المش موجود: عنوان عربي و404 من غير فهرسة', () => {
  const html = storeNotFoundPage();
  assert.match(html, /المتجر مش موجود/);
  assert.match(html, /<meta name="robots" content="noindex,follow">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/3alababk\.com\/">/);
  assert.doesNotMatch(html, /content="index,follow"/);
});

test('صفحة الحي المش موجودة لسه بتتفهرس (مفيش تغيير في سلوكها)', () => {
  assert.match(notFoundPage(), /<meta name="robots" content="index,follow">/);
});

test('اسم متجر عادي مش توكن صالح', () => {
  assert.equal(tokenToId('basma'), null);
  assert.equal(tokenToId('no-such-store'), null);
  assert.equal(tokenToId(''), null);
});

test('التوكن الصالح بيتفك لمعرّف ويرجع زي ما هو', () => {
  const id = 'merch_aaaa1111-1111-1111-1111-111111111111';
  const token = idToToken(id);
  assert.equal(tokenToId(token), id);
});

test('دالة /s/ بترجّع 404 لما التوكن مش معروف أو المتجر مالوش بروفايل', () => {
  const src = readFileSync('functions/s/[[path]].js', 'utf8');
  assert.match(src, /if \(!id\) return notFound\(\)/);
  assert.match(src, /if \(!profile\) return notFound\(\)/);
  assert.match(src, /status: 404/);
  assert.match(src, /'x-robots-tag': 'noindex'/);
  // المتجر الموجود بس مش منشور لسه بيفضل يفتح زي الأول (مش 404)
  assert.match(src, /!== 'ACTIVE'\) return asset/);
});

test('الهروب من HTML شغال في نص الصفحة', () => {
  assert.equal(esc('<b>&'), '&lt;b&gt;&amp;');
});
