// لينكات /s/: القصيرة القديمة بتحوّل 301 زي الأول، والمتجر المنشور 200، والاسم الغلط 404 حقيقي.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {storeNotFoundPage, notFoundPage, esc} from './area-public.js';
import {STORE_SHORT_LINKS, shortLinkTarget} from './store-shortlinks.js';
import {tokenToId, idToToken} from './store-manifest.js';

test('صفحة المتجر المش موجود: عنوان عربي و404 من غير فهرسة', () => {
  const html = storeNotFoundPage();
  assert.match(html, /المتجر مش موجود/);
  assert.match(html, /<meta name="robots" content="noindex,follow">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/3alababk\.com\/">/);
  assert.doesNotMatch(html, /content="index,follow"/);
});

test('صفحة الحي المش موجودة noindex (404 حقيقي مش صفحة تتفهرس)', () => {
  const html = notFoundPage();
  assert.match(html, /<meta name="robots" content="noindex,follow">/);
  assert.doesNotMatch(html, /content="index,follow"/);
  assert.match(html, /href="\/area"/, 'فيها طريق رجوع للمناطق بدل ما تتوه');
});

test('اللينكات القصيرة في الكود مطابقة لـ_redirects بالحرف', () => {
  const txt = readFileSync('_redirects', 'utf8');
  const fromRedirects = {};
  for (const line of txt.split('\n')) {
    const m = line.trim().match(/^(\/s\/\S+)\s+(\/s\/\S+)\s+301$/);
    if (m) fromRedirects[m[1]] = m[2];
  }
  assert.deepEqual(STORE_SHORT_LINKS, fromRedirects, 'اتنين مختلفين — ضيف اللينك في _redirects وفي store-shortlinks.js');
  assert.ok(Object.keys(fromRedirects).length >= 2);
});

test('اللينك القصير بيرجّع اللينك الكامل والتوكن بتاعه صالح', () => {
  for (const [short, full] of Object.entries(STORE_SHORT_LINKS)) {
    assert.equal(shortLinkTarget(short), full);
    const token = full.split('~').pop();
    assert.ok(tokenToId(token), 'التوكن في ' + full + ' مش صالح');
  }
  assert.equal(shortLinkTarget('/s/basma/'), STORE_SHORT_LINKS['/s/basma']);
  assert.equal(shortLinkTarget('/s/unknown'), null);
});

test('اسم متجر عادي مش توكن صالح', () => {
  assert.equal(tokenToId('basma'), null);
  assert.equal(tokenToId('no-such-store'), null);
  assert.equal(tokenToId(''), null);
});

test('التوكن الصالح بيتفك لمعرّف ويرجع زي ما هو', () => {
  const id = 'merch_aaaa1111-1111-1111-1111-111111111111';
  assert.equal(tokenToId(idToToken(id)), id);
});

test('دالة /s/: تحويل للينك القصير، 404 للاسم الغلط، والمتجر غير المنشور بيفضل يفتح', () => {
  const src = readFileSync('functions/s/[[path]].js', 'utf8');
  assert.match(src, /const target = shortLinkTarget\(url\.pathname\)/);
  assert.match(src, /status: 301/);
  assert.match(src, /if \(!profile\) return notFound\(\)/);
  assert.match(src, /status: 404/);
  assert.match(src, /'x-robots-tag': 'noindex'/);
  // المتجر الموجود بس مش منشور لسه بيفضل يفتح زي الأول (مش 404)
  assert.match(src, /!== 'ACTIVE'\) return asset/);
});

test('الهروب من HTML شغال في نص الصفحة', () => {
  assert.equal(esc('<b>&'), '&lt;b&gt;&amp;');
});
