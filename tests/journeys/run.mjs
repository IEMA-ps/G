// رحلات مستخدم كاملة بـ Playwright على الموقع: زائر، عميل تجريبي، أدمن تجريبي. قراءة بس: مفيش طلب ولا حجز ولا تعديل بيانات.
// الاستخدام: cd tests/journeys && npm install && npm test        (محتاج Google Chrome: CHROME=/usr/bin/google-chrome)
// الحسابات التجريبية (QA) بتتحط في متغيرات بيئة، عمرها ما بتتكتب في الملف:
//   QA_CUSTOMER_USER / QA_CUSTOMER_PASS   QA_ADMIN_USER / QA_ADMIN_PASS
// لو متغيرات حساب مش موجودة، رحلة الحساب ده بتتخطى (SKIP). الرابط: BASE=https://3alababk.com
import {chromium} from 'playwright';

const BASE = (process.env.BASE || 'https://3alababk.com').replace(/\/$/, '');
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox']});
let failed = 0;

async function journey(name, needs, fn) {
  if (needs && !needs.every(k => process.env[k])) { console.log('SKIP ' + name + ' (مفيش ' + needs.join(' و ') + ')'); return; }
  const ctx = await browser.newContext({viewport: {width: 400, height: 900}, locale: 'ar-EG'});
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 140)));
  try {
    await fn(page);
    if (errors.length) throw new Error('أخطاء JS: ' + errors.join(' | '));
    console.log('PASS ' + name);
  } catch (e) {
    failed++;
    console.log('FAIL ' + name + ': ' + String(e.message).split('\n')[0].slice(0, 220));
  }
  await ctx.close();
}

async function login(page, user, pass) {
  await page.goto(BASE + '/', {waitUntil: 'load', timeout: 45000});
  await page.waitForSelector('#loginEmail', {state: 'visible', timeout: 20000});
  await page.fill('#loginEmail', user);
  await page.fill('#loginPassword', pass);
  await page.click('#loginBtn');
  await page.waitForFunction(() => document.body.dataset.role, null, {timeout: 30000});
  return page.evaluate(() => document.body.dataset.role);
}

await journey('زائر: الصفحة بتفتح وشاشة الدخول ظاهرة', null, async page => {
  await page.goto(BASE + '/', {waitUntil: 'load', timeout: 45000});
  await page.waitForSelector('#loginForm', {state: 'visible', timeout: 20000});
  const sw = await page.evaluate(async () => (await (await fetch('/sw.js', {cache: 'no-store'})).text()).match(/alababak-services-v\d+/)?.[0] || '');
  if (!sw) throw new Error('sw.js مش بيرد بنسخة كاش');
});

await journey('زائر: صفحة الخصوصية والشروط بتفتح', null, async page => {
  for (const p of ['/privacy.html', '/terms.html']) {
    const r = await page.goto(BASE + p, {waitUntil: 'load', timeout: 30000});
    if (!r || r.status() >= 400) throw new Error(p + ' رجعت ' + (r && r.status()));
  }
});

await journey('عميل تجريبي: دخول وتصفح الرئيسية وفتح الشغل', ['QA_CUSTOMER_USER', 'QA_CUSTOMER_PASS'], async page => {
  const role = await login(page, process.env.QA_CUSTOMER_USER, process.env.QA_CUSTOMER_PASS);
  if (role !== 'CUSTOMER' && role !== 'customer') throw new Error('الدور مش عميل: ' + role);
  await page.waitForSelector('.jb-entry', {timeout: 20000});
  await page.click('.jb-entry');
  await page.waitForFunction(() => document.body.dataset.tab === 'jobs', null, {timeout: 15000});
});

await journey('أدمن تجريبي: دخول وفتح شاشة الشغل وأقسامها', ['QA_ADMIN_USER', 'QA_ADMIN_PASS'], async page => {
  const role = await login(page, process.env.QA_ADMIN_USER, process.env.QA_ADMIN_PASS);
  if (!/admin/i.test(role)) throw new Error('الدور مش أدمن: ' + role);
  await page.evaluate(() => window.go('a_jobs'));
  await page.waitForFunction(() => document.body.innerText.includes('مراجعة الشغل'), null, {timeout: 25000});
  for (const t of ['الإعلانات الظاهرة', 'المخفية']) {
    if (!(await page.evaluate(x => document.body.innerText.includes(x), t))) throw new Error('مش لاقي قسم: ' + t);
  }
});

await browser.close();
process.exit(failed ? 1 : 0);
