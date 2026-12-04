// فحص Lighthouse على صفحات الموقع العامة (من غير تسجيل دخول) وطباعة النتيجة. بيفشل لو نتيجة نزلت تحت الحد.
// الاستخدام: cd tests/lighthouse && npm install && npm test   (محتاج Google Chrome)
// اختياري: BASE=http://localhost:8080 npm test  |  CHROME_PATH=/usr/bin/google-chrome
import {spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const BASE = (process.env.BASE || 'https://3alababk.com').replace(/\/$/, '');
const PAGES = ['/', '/privacy.html'];
// الحدود (من أول قياس: الرئيسية أداء ٧١، إمكانية الوصول ٩٣). ارفعها كل ما الأرقام تتحسن.
const MIN = {performance: 60, accessibility: 90, 'best-practices': 90, seo: 90};
const dir = mkdtempSync(join(tmpdir(), 'lh-'));
let failed = 0;
PAGES.forEach((p, i) => {
  const out = join(dir, i + '.json');
  const r = spawnSync('npx', ['lighthouse', BASE + p, '--chrome-flags=--headless=new --no-sandbox', '--only-categories=' + Object.keys(MIN).join(','), '--output=json', '--output-path=' + out, '--quiet'], {encoding: 'utf8', timeout: 180000});
  if (r.status !== 0) { console.log('FAIL ' + p + ' (Lighthouse ما اشتغلش)\n' + (r.stderr || '').slice(0, 400)); failed++; return; }
  const j = JSON.parse(readFileSync(out, 'utf8'));
  const sc = Object.fromEntries(Object.keys(MIN).map(k => [k, Math.round(j.categories[k].score * 100)]));
  const bad = Object.keys(MIN).filter(k => sc[k] < MIN[k]);
  if (bad.length) failed++;
  const a = k => j.audits[k].displayValue;
  console.log((bad.length ? 'FAIL ' : 'PASS ') + p + ' أداء ' + sc.performance + ' · وصول ' + sc.accessibility + ' · ممارسات ' + sc['best-practices'] + ' · SEO ' + sc.seo
    + ' | LCP ' + a('largest-contentful-paint') + ' · TBT ' + a('total-blocking-time') + ' · CLS ' + a('cumulative-layout-shift') + (bad.length ? '  تحت الحد: ' + bad.join(',') : ''));
});
process.exit(failed ? 1 : 0);
