// نشر Cloudflare Pages بطريقة آمنة: لازم يتم من جوه فولدر الـdist عشان wrangler يلمّ functions/،
// وبعد النشر بنتحقق إن الدوال شغالة فعلاً (مش بترجع صفحة التطبيق). لو التحقق فشل، النشر يعتبر فاشل.
// الاستخدام: node tools/deploy-pages.mjs <dist-dir> <branch> [--project=3alababk]
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';

const [dist, branch] = process.argv.slice(2);
const projectArg = process.argv.find(a => a.startsWith('--project='));
const project = projectArg ? projectArg.split('=')[1] : '3alababk';
if (!dist || !branch) { console.error('لازم: <dist-dir> <branch>'); process.exit(1); }
if (!existsSync(join(dist, 'functions'))) { console.error('✘ فولدر functions مش موجود في '+dist+' — النشر هيفقد كل المسارات من السيرفر.'); process.exit(1); }
if (!existsSync(join(dist, '_routes.json'))) { console.error('✘ _routes.json مش موجود في '+dist); process.exit(1); }

const wrangler = '/workspace/repo/server/node_modules/wrangler/bin/wrangler.js';
const env = {...process.env};
const out = execFileSync(process.execPath, [wrangler, 'pages', 'deploy', '.', `--project-name=${project}`, `--branch=${branch}`, '--commit-dirty=true'],
  {cwd: dist, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
process.stdout.write(out);
if (!/Functions bundle/.test(out)) { console.error('✘ wrangler مرفعش الـFunctions — النشر فاشل.'); process.exit(1); }

// تحقق من اللايف: /jobs و/sitemap.xml لازم ييجوا من السيرفر مش من التطبيق.
const base = branch === 'main' ? 'https://3alababk.com' : (out.match(/https:\/\/[a-z0-9]+\.3alababk\.pages\.dev/) || [])[0];
if (!base) { console.error('✘ مش لاقي رابط النشر في مخرجات wrangler.'); process.exit(1); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function check(path, want, notWant, label) {
  for (let i = 0; i < 6; i++) {
    const r = await fetch(base + path + '?cb=' + Date.now());
    const body = await r.text();
    if (r.ok && body.includes(want) && !body.includes(notWant)) { console.log('✔ ' + label); return; }
    await sleep(2000);
  }
  console.error('✘ ' + label + ' — المسار مش راجع من السيرفر (' + path + ')');
  process.exit(1);
}
await check('/jobs', 'وظايف', 'اطلب اللي محتاجه', '/jobs بترجع صفحة وظايف من السيرفر');
await check('/sitemap.xml', '<urlset', 'اطلب اللي محتاجه', '/sitemap.xml بترجع XML');
console.log('✔ النشر سليم والدوال شغالة — ' + base);
