import {test} from 'node:test';
import assert from 'node:assert/strict';
import {liveJobs, search, govOf, countryOf, SA_CITIES, jobPage, listPage, notFoundPage, ageText, esc, summaryLine, safeApplyUrl} from './jobs-public.js';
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
test('external job: الزائر بيشوف «اطلب لينك التقديم» بس — اللينك نفسه مش موجود في الصفحة', () => {
  const ext = jobPage(j('e', {applyUrl: 'https://careers.example.com/jobs/123'}), now);
  assert.ok(ext.includes('اطلب لينك التقديم'));
  // اللينك الخارجي مش موجود في صفحة الزائر خالص
  assert.ok(!ext.includes('careers.example.com'));
  assert.ok(!ext.includes('https://careers'));
  // الزرار بيروح على الدخول ويرجّع لنفس الوظيفة
  assert.ok(ext.includes('href="/?job=e"'));
  assert.ok(ext.includes('لينك التقديم على موقع الشركة مش بيبان هنا'));
  // وظيفة صاحب محل: مفيش زرار شركة
  assert.ok(!jobPage(j('m'), now).includes('اطلب لينك التقديم'));
  assert.ok(!jobPage(j('x', {applyUrl: 'javascript:alert(1)'}), now).includes('اطلب لينك التقديم'));
});
test('لينك المصدر المكتوب جوّه نص الإعلان بيتشال من نص الصفحة العامة', () => {
  const withLink = j('u', {title: 'مطلوب كاشير', description: 'التقديم على https://careers.example.com/x أو www.example.com/jobs وباقي التفاصيل في الفرع', applyUrl: 'https://careers.example.com/jobs/9'});
  const html = jobPage(withLink, now);
  assert.ok(!html.includes('careers.example.com'));
  assert.ok(!html.includes('www.example.com'));
  assert.ok(html.includes('باقي التفاصيل في الفرع'));
  assert.ok(!listPage([withLink], {}, now).includes('careers.example.com'));
});
test('جوه التطبيق: لينك الشركة مش بيبان غير لما المسجّل يطلبه', () => {
  // listHTML بيحسب الصلاحية بالساعة الحقيقية، فالإعلان بيتعمل بتاريخ قريب من دلوقتي (مش تاريخ ثابت).
  const job = j('e', {applyUrl: 'https://careers.example.com/jobs/123', createdAt: Date.now() - 86400000});
  const st = {type: 'HIRING', q: '', list: [job], mine: [], applied: {}, linkShown: {}, focusId: ''};
  const guest = listHTML(st, null, esc);
  assert.ok(guest.includes('اطلب لينك التقديم'));
  assert.ok(!guest.includes('careers.example.com'));
  assert.ok(guest.includes("Jobs.requestLink('e')"));
  // المسجّل: نفس الزرار، واللينك لسه مش في الصفحة
  const signed = listHTML(st, 'uid-1', esc);
  assert.ok(signed.includes('اطلب لينك التقديم'));
  assert.ok(signed.includes("Jobs.requestLink('e')"));
  assert.ok(!signed.includes('careers.example.com'));
  assert.ok(!signed.includes('href="https://careers'));
  // بعد ما يطلب اللينك بيظهر
  const shown = listHTML({...st, linkShown: {e: true}}, 'uid-1', esc);
  assert.ok(shown.includes('href="https://careers.example.com/jobs/123"'));
  assert.ok(shown.includes('target="_blank"'));
  assert.ok(shown.includes('افتح لينك التقديم'));
});
test('جوه التطبيق: لينك مصدر مكتوب في الوصف بيتشال من الكارت', () => {
  const job = j('u', {description: 'دوام كامل، التقديم https://careers.example.com/x دلوقتي', createdAt: Date.now() - 86400000});
  const html = listHTML({type: 'HIRING', q: '', list: [job], mine: [], applied: {}, linkShown: {}}, 'uid-1', esc);
  assert.ok(!html.includes('careers.example.com'));
  assert.ok(html.includes('دوام كامل'));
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

// ===== المحافظة الصريحة + زرار فيسبوك في الأدمن + رجوع الزائر لنفس الوظيفة =====
import {GOVS as APP_GOVS, cleanJob, adminHTML, formHTML, listHTML} from './jobs.js';
import {GOVS as PUB_GOVS} from './jobs-public.js';
test('قايمة المحافظات متطابقة بين التطبيق والصفحة العامة', () => {
  assert.deepEqual(APP_GOVS, PUB_GOVS);
});
test('المحافظة الصريحة بتغلب الاستنتاج من النص', () => {
  assert.equal(govOf({gov: 'أسوان', area: 'الجيزة', description: 'شغل'}), 'أسوان');
  assert.equal(govOf({gov: '', area: 'الجيزة', description: ''}), 'الجيزة');
  assert.equal(search([j('a', {gov: 'أسوان', area: 'الجيزة'})], {gov: 'أسوان'}).length, 1);
  assert.equal(listPage([j('a', {gov: 'أسوان', area: 'الجيزة'})], {}, now).includes('أسوان'), true);
});
test('cleanJob بيحفظ المحافظة ويرفض محافظة مش في القايمة', () => {
  const base = {type: 'HIRING', title: 'كاشير', area: 'الهرم', description: 'دوام كامل'};
  assert.equal(cleanJob({...base, gov: 'الجيزة'}).data.gov, 'الجيزة');
  assert.equal('gov' in cleanJob(base).data, false);
  assert.equal(cleanJob({...base, gov: 'مرسى مطروح'}).ok, false);
});
test('فورم الأدمن فيه خانة المحافظة وخانة لينك التقديم', () => {
  const html = formHTML({form: {type: 'HIRING', admin: true, gov: 'الجيزة'}}, esc, true);
  assert.ok(html.includes('id="jbGov"'));
  assert.ok(html.includes('اختار المحافظة'));
  assert.ok(html.includes('id="jbApply"'));
  assert.ok(html.includes('انشر على طول'));
  // فورم التاجر العادي: من غير خانة اللينك (وظايف المحلات بتقديم جوه التطبيق)
  const mer = formHTML({form: {type: 'HIRING'}}, esc, false);
  assert.ok(!mer.includes('id="jbApply"'));
  assert.ok(mer.includes('ابعت للمراجعة'));
});
test('زرار «انشر على فيسبوك» في الأدمن: مشاركة بلينك الوظيفة والكابشن', () => {
  const html = adminHTML({list: [j('a', {gov: 'الجيزة', area: 'الهرم'})], pending: [], hidden: [], reportCounts: {}, adminApps: {}, adminAppList: []}, esc, []);
  assert.ok(html.includes('انشر على فيسبوك'));
  const m = html.match(/href="(https:\/\/www\.facebook\.com\/sharer\/sharer\.php\?[^"]+)"/);
  assert.ok(m, 'لينك المشاركة موجود');
  const link = m[1].replace(/&amp;/g, '&');
  assert.ok(link.includes(encodeURIComponent('https://3alababk.com/jobs/a')));
  assert.ok(decodeURIComponent(link).includes('الهرم'));
  // الإعلانات المستنية للمراجعة مش بتاخد زرار مشاركة (صفحتها لسه مش منشورة)
  const pend = adminHTML({list: [], pending: [j('p', {status: 'PENDING'})], hidden: [], reportCounts: {}, adminApps: {}, adminAppList: []}, esc, []);
  assert.ok(!pend.includes('انشر على فيسبوك'));
});
test('صفحة الزائر بتقول إنه هيرجع لنفس الوظيفة بعد الدخول', () => {
  const html = jobPage(j('a'), now);
  assert.ok(html.includes('هنرجّعك لنفس الوظيفة'));
  assert.ok(html.includes('/?job=a'));
});
test('نص النشر بيقول إن الإدارة بتراجع وتنشر على فيسبوك (زي ما إسلام قال لصاحب العمل)', () => {
  const html = listPage([j('a')], {}, now);
  assert.ok(html.includes('الإدارة بتراجعها وتنشرها'));
  assert.ok(html.includes('فيسبوك'));
  assert.ok(html.includes('href="/?newjob=1"'));
});

// ——— قسم «وظائف السعودية»: منفصل تمامًا عن وظايف مصر ———
test('SA list page: Saudi jobs only, Saudi city filter, link from /jobs', () => {
  const list = [j('a'), j('b', {gov: 'الرياض', area: 'حي العليا', company: 'نعناع'}), j('c', {gov: 'جدة', area: 'حي الروضة'})];
  const eg = listPage(list, {}, now);
  assert.ok(eg.includes('وظايف متاحة دلوقتي (1)'));
  assert.ok(!eg.includes('/jobs/b') && !eg.includes('/jobs/c'));
  assert.ok(eg.includes('href="/jobs/sa"'), 'زائر /jobs يوصل لقسم السعودية');
  const sa = listPage(list, {}, now, 'SA');
  assert.ok(sa.includes('وظايف السعودية المتاحة دلوقتي (2)'));
  assert.ok(sa.includes('/jobs/b') && sa.includes('/jobs/c') && !sa.includes('/jobs/a'));
  assert.ok(sa.includes('<option value="الرياض"') && sa.includes('<option value="جدة"'));
  assert.ok(sa.includes('كل المدن'));
  assert.ok(sa.includes('action="/jobs/sa"'));
  assert.ok(sa.includes('og:url" content="https://3alababk.com/jobs/sa"'));
});
test('SA list page: city filter narrows, empty state is not an error', () => {
  const list = [j('b', {gov: 'الرياض'}), j('c', {gov: 'جدة'})];
  assert.equal(search(list, {gov: 'جدة', country: 'SA'}).length, 1);
  assert.equal(search(list, {gov: 'جدة', country: 'EG'}).length, 0);
  assert.ok(listPage([], {}, now, 'SA').includes('مفيش وظايف مطابقة'));
});
test('SA job page: country label, apply link still hidden, back to the Saudi list', () => {
  const html = jobPage(j('s', {gov: 'الرياض', area: 'حي العليا', applyUrl: 'https://careers.example.com/job/1'}), now);
  assert.ok(html.includes('السعودية'));
  assert.ok(!html.includes('careers.example.com'), 'لينك التقديم مش بيظهر في الصفحة العامة');
  assert.ok(html.includes('اطلب لينك التقديم'));
  assert.ok(html.includes('href="/jobs/sa"'));
  assert.ok(html.includes('/?job=s'));
});
test('countryOf: Egyptian governorates stay Egyptian, Saudi cities are Saudi', () => {
  assert.equal(countryOf({gov: 'القاهرة'}), 'EG');
  assert.equal(countryOf({gov: 'الجيزة'}), 'EG');
  assert.equal(countryOf({}), 'EG');
  assert.equal(countryOf({gov: 'الرياض'}), 'SA');
  assert.equal(countryOf({gov: 'جدة'}), 'SA');
  assert.equal(govOf({gov: 'جدة', area: 'حي الروضة'}), 'جدة');
});
