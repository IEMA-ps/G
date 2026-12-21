// حراسة ربط الموديولات: كل موديول بيستورده الموقع لازم يكون موجود، وموجود في كاش الـservice worker،
// وداخل بناء النشر. التست ده بيمسك اللي التقسيم بيكسره بصمت: ملف اتنقل، موديول جديد اتنسي في SHELL،
// أو ملف عام مش هيتنشر.
import assert from 'node:assert/strict';
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {publicFiles, isPrivate} from './make-dist.mjs';
import {sliceFn, sliceBetween, findIn, siteFiles} from './tools/src-slice.mjs';

const html = readFileSync('index.html', 'utf8');
const app = readFileSync('app.js', 'utf8');
const sw = readFileSync('sw.js', 'utf8');
const all = html + '\n' + app;

// 1) الموديولات اللي الموقع بيستوردها: import ... from '/x.js?v=...' أو lazyNS('/x.js?v=...')
const specs = new Set();
for (const m of all.matchAll(/from\s+'(\/[^']+)'/g)) specs.add(m[1]);
for (const m of all.matchAll(/lazyNS\(\s*'(\/[^']+)'/g)) specs.add(m[1]);
const modulePaths = [...specs].map(s => s.split('?')[0]).filter(p => p.endsWith('.js'));
assert.ok(modulePaths.length > 20, 'عدد الموديولات المستوردة قليل بشكل غير متوقع: ' + modulePaths.length);

// 2) كل موديول موجود فعلاً على القرص
const missing = modulePaths.filter(p => !existsSync('.' + p));
assert.deepEqual(missing, [], 'موديولات مستوردة ومش موجودة: ' + missing.join(', '));

// 3) كل موديول مستورد موجود في SHELL بتاع الـsw (وإلا هيتمسح بعد أول تحديث كاش)
const shellBlock = sliceBetween("const SHELL=[", "];", {files: ['sw.js']});
assert.ok(shellBlock, 'مفيش SHELL في sw.js');
const shell = new Set([...shellBlock.matchAll(/'([^']+)'/g)].map(m => m[1]));
// فجوات معروفة قبل التست (بأسبابها في tools/shell-gaps.allow.txt) — أي واحدة جديدة بتفشل
const allowedGaps = new Set(readFileSync('tools/shell-gaps.allow.txt', 'utf8')
  .split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))
  .map(l => l.split(/\s+/)[0]));
const notCached = modulePaths.filter(p => !shell.has(p) && !allowedGaps.has(p));
assert.deepEqual(notCached, [], 'موديولات مستوردة ومش في SHELL: ' + notCached.join(', '));
// والاستثناءات نفسها لازم تكون لسه فجوات فعلًا — لو حد ضافها للكاش، السطر لازم يتشال
const staleGaps = [...allowedGaps].filter(p => shell.has(p));
assert.deepEqual(staleGaps, [], 'استثناءات قديمة بقت متكاشة — شيلها من tools/shell-gaps.allow.txt: ' + staleGaps.join(', '));

// 4) كل حاجة في SHELL موجودة فعلاً (مفيش مسارات قديمة/غلط بعد نقل ملفات)
const shellFiles = [...shell].filter(p => p.startsWith('/') && /\.(js|css|html)$/.test(p) && p !== '/');
const shellMissing = shellFiles.filter(p => !existsSync('.' + p));
assert.deepEqual(shellMissing, [], 'SHELL فيه مسارات مش موجودة: ' + shellMissing.join(', '));

// 5) الملفات العامة: كل ملف .js في الجذر بيتنشر فعلاً (مش متستبعد بالغلط)
const rootJs = readdirSync('.').filter(f => f.endsWith('.js'));
const wronglyPrivate = rootJs.filter(f => isPrivate(f));
assert.deepEqual(wronglyPrivate, [], 'ملفات .js هتتستبعد من النشر: ' + wronglyWrong(wronglyPrivate));

// 6) البناء بيشمل كل موديول مستورد (يعني مش هيطلع deploy ناقص ملف)
const built = new Set(publicFiles('HEAD'));
const notBuilt = modulePaths.map(p => p.slice(1)).filter(p => !built.has(p));
assert.deepEqual(notBuilt, [], 'موديولات مستوردة ومش داخلة بناء النشر: ' + notBuilt.join(', '));

// 7) أدوات القطع (src-slice): بتلاقي دالة في app.js وفي موديول تاني، وبترجع فاضي لاسم مش موجود
const inApp = sliceFn('renderMerchantPage');
assert.ok(inApp.startsWith('function renderMerchantPage('), 'src-slice مش لاقي دالة في app.js');
assert.ok(inApp.trimEnd().endsWith('}'), 'src-slice مش بيرجّع الدالة كاملة بالأقواس');
const inModule = sliceFn('isDesignProduct', {files: siteFiles()});
assert.ok(inModule.includes('isDesignProduct'), 'src-slice مش بيدوّر في الموديولات التانية');
assert.equal(sliceFn('__مفيش_دالة_بالاسم_ده__'), '', 'src-slice بيرجع فاضي لاسم مش موجود');
assert.ok(findIn('lazyNS'), 'findIn مش لاقي نص موجود');
assert.equal(findIn('__مفيش_نص_بالاسم_ده__'), null, 'findIn بيرجع null لنص مش موجود');

function wronglyWrong(list) { return list.join(', ') || '(مفيش)'; }

console.log('PASS module wiring: imports exist, all cached in sw SHELL, SHELL paths exist, public files ship, src-slice works');
