import {test} from 'node:test';
import assert from 'node:assert/strict';
import {liveJobs, search, govOf, jobPage, listPage, notFoundPage, ageText, esc, supportHref} from './jobs-public.js';
const now = Date.parse('2026-12-05T12:00:00Z');
const j = (id, o = {}) => ({id, status: 'APPROVED', type: 'HIRING', title: 'مطلوب ' + id, area: 'الجيزة', description: 'شغل', createdAt: now - 86400000, ...o});
test('liveJobs: approved within 30 days only', () => {
  const list = [j('a'), j('b', {status: 'PENDING'}), j('c', {createdAt: now - 40 * 86400000}), j('d', {createdAt: now - 3 * 86400000, approvedAt: now - 2 * 86400000})];
  assert.deepEqual(liveJobs(list, now).map(x => x.id), ['a', 'd']);
});
test('search: q, gov and type', () => {
  const list = [j('a'), j('b', {area: 'الإسكندرية', type: 'SEEKING'}), j('c', {description: 'نجار'})];
  assert.equal(search(list, {gov: 'الإسكندرية'}).length, 1);
  assert.equal(search(list, {q: 'نجار'})[0].id, 'c');
  assert.equal(search(list, {type: 'SEEKING'})[0].id, 'b');
  assert.equal(search(list, {q: 'مفيش'}).length, 0);
});
test('govOf matches governorate inside free-text area', () => {
  assert.equal(govOf({area: 'الجيزة - الهرم', description: ''}), 'الجيزة');
  assert.equal(govOf({area: 'شارع 9', description: 'شغل في المعادي القاهرة'}), 'القاهرة');
  assert.equal(govOf({area: 'ميامي', description: ''}), '');
});
test('ageText arabic buckets', () => {
  assert.equal(ageText({createdAt: now}, now), 'النهارده');
  assert.equal(ageText({createdAt: now - 86400000}, now), 'امبارح');
  assert.equal(ageText({createdAt: now - 5 * 86400000}, now), 'من 5 يوم');
});
test('listPage: renders jobs, filter chips and links', () => {
  const html = listPage([j('a'), j('b', {area: 'الإسكندرية'})], {}, now);
  assert.ok(html.includes('وظايف متاحة دلوقتي (2)'));
  assert.ok(html.includes('/jobs/a'));
  assert.ok(html.includes('<option value="الإسكندرية"'));
  assert.ok(html.includes('dir="rtl"'));
});
test('listPage: empty state is not an error', () => {
  assert.ok(listPage([], {}, now).includes('مفيش وظايف مطابقة'));
});
test('jobPage: og meta with job title and per-job url', () => {
  const html = jobPage(j('a', {title: 'مطلوب كاشير', description: 'فرع المهندسين'}), now);
  assert.ok(html.includes('<meta property="og:title" content="مطلوب كاشير | وظايف على بابك">'));
  assert.ok(html.includes('og:url" content="https://3alababk.com/jobs/a"'));
  assert.ok(html.includes('قدّم على الوظيفة'));
  assert.ok(html.includes('نبّهني لما تنزل وظيفة'));
});
test('jobPage: pending job is a 404-style page, notFoundPage has no job data', () => {
  assert.ok(jobPage(j('a', {status: 'PENDING'}), now).includes('الوظيفة مش متاحة'));
  assert.ok(!notFoundPage().includes('مطلوب a'));
});
test('support button uses the site support number as a wa.me link', () => {
  const href = supportHref('01067666047');
  assert.equal(href, 'https://wa.me/201067666047?text=' + encodeURIComponent('مرحبًا، محتاج مساعدة بخصوص وظيفة'));
  const job = jobPage(j('a'), now, '01067666047');
  assert.ok(job.includes('href="https://wa.me/201067666047'));
  assert.ok(job.includes('الدعم'));
  assert.ok(listPage([j('a')], {}, now, '01067666047').includes('https://wa.me/201067666047'));
});
test('no support number means no support button', () => {
  assert.equal(supportHref(''), '');
  assert.ok(!jobPage(j('a'), now, '').includes('wa.me'));
});
test('esc blocks html injection', () => {
  assert.equal(esc('<img src=x onerror=1>'), '&lt;img src=x onerror=1&gt;');
  assert.ok(!jobPage(j('a', {title: '<script>alert(1)</script>'}), now).includes('<script>alert(1)'));
});
