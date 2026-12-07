import {test} from 'node:test';
import assert from 'node:assert/strict';
import {liveJobs, search, govOf, jobPage, listPage, notFoundPage, ageText, esc, summaryLine, safeApplyUrl} from './jobs-public.js';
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
  assert.ok(html.includes('سجّل دخولك عشان تشوف التفاصيل وتقدّم'));
  assert.ok(html.includes('نبّهني لما تنزل وظيفة'));
});
test('jobPage: pending job is a 404-style page, notFoundPage has no job data', () => {
  assert.ok(jobPage(j('a', {status: 'PENDING'}), now).includes('الوظيفة مش متاحة'));
  assert.ok(!notFoundPage().includes('مطلوب a'));
});
test('job page and list page offer the site support button', () => {
  const job = jobPage(j('a'), now);
  assert.ok(job.includes('href="/?support=1"'));
  assert.ok(job.includes('الدعم'));
  assert.ok(listPage([j('a')], {}, now).includes('href="/?support=1"'));
});
test('esc blocks html injection', () => {
  assert.equal(esc('<img src=x onerror=1>'), '&lt;img src=x onerror=1&gt;');
  assert.ok(!jobPage(j('a', {title: '<script>alert(1)</script>'}), now).includes('<script>alert(1)'));
});

test('guest page hides the full description, keeps title/area/summary', () => {
  const long = 'مطلوب كاشير خبرة سنة على الأقل للعمل في فرع المهندسين دوام كامل من الساعة عشرة الصبح لسبعة بالليل الراتب يحدد في المقابلة مع تأمين صحي واجتماعي وبدل مواصلات';
  const html = jobPage(j('a', {title: 'مطلوب كاشير', description: long, area: 'الجيزة - المهندسين'}), now);
  assert.ok(html.includes('مطلوب كاشير'));
  assert.ok(html.includes('المهندسين'));
  assert.ok(!html.includes(long));
  assert.ok(html.includes(summaryLine(long)));
  assert.ok(!html.includes('<meta name="description" content="' + long));
});
test('external job shows the company apply button, merchant job does not', () => {
  const ext = jobPage(j('e', {applyUrl: 'https://careers.example.com/jobs/123'}), now);
  assert.ok(ext.includes('قدّم على موقع الشركة'));
  assert.ok(ext.includes('href="https://careers.example.com/jobs/123"'));
  assert.ok(!jobPage(j('m'), now).includes('قدّم على موقع الشركة'));
  assert.ok(!jobPage(j('x', {applyUrl: 'javascript:alert(1)'}), now).includes('قدّم على موقع الشركة'));
});
test('safeApplyUrl: https only, length capped', () => {
  assert.equal(safeApplyUrl('https://a.com/x'), 'https://a.com/x');
  assert.equal(safeApplyUrl('http://a.com/x'), '');
  assert.equal(safeApplyUrl(' javascript:alert(1)'), '');
  assert.equal(safeApplyUrl('https://a.com/' + 'x'.repeat(300)), '');
  assert.equal(safeApplyUrl(''), '');
});
test('summaryLine trims long text at a word boundary', () => {
  assert.equal(summaryLine('قصير'), 'قصير');
  const long = 'كلمة '.repeat(60).trim();
  const out = summaryLine(long, 50);
  assert.ok(out.endsWith('…'));
  assert.ok(out.length <= 51);
});
