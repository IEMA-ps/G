// بوابة التنظيف قبل النشر: أربع فحوصات grep-based على الملفات اللي هتتنشر بالظبط.
//
// حدود البوابة (مهم): دي heuristic نصّي ضيّق، مش إثبات.
// - «دالة ميتة» بتتحسب بالاسم: أي ذكر للاسم في أي ملف (اختبار أو تعليق) بيتحسب استخدام،
//   فدالة مستخدمة في تعليق بس بتعدّي، ودالة مستخدمة في الاختبارات بس مش هتتلقط.
// - TODO/console/بيانات تجربة pattern match: تنويعات تانية (console.info، بريد وهمي بشكل تاني) مش مغطاة.
// - «صفر مخالفات» معناها بس إن الأربع أنماط دي مش موجودة في الملفات اللي هتتنشر.
//   مش معناها إن مفيش كود ميت، ولا إن التشغيل آمن. مراجعة العين لسه مطلوبة.  [قرار 11 ديسمبر]
// 1) تعليقات TODO/FIXME قديمة  2) دوال/تعريفات مفيش حاجة بتنادي عليها
// 3) console.log سايبة في كود الموقع  4) بيانات تجربة/وهمية متسيبة في الكود
// التشغيل: node tools/cleanup-gate.mjs [--ref origin/main] [--cwd .] [--json]
// بترجع بكود خروج 1 لو فيه أي حاجة، فبتوقف النشر قبل ما dist يتكتب.
import {execFileSync} from 'node:child_process';

export const RULES = {
  'todo-comment': 'تعليق TODO/FIXME سايب',
  'dead-function': 'دالة/تعريف مفيش حاجة بتنادي عليها',
  'console-log': 'console.log سايب في كود الموقع',
  'test-data': 'بيانات تجربة/وهمية في الكود',
};

// استثناءات مقصودة: بنطابق بالملف + جزء من السطر (مش برقم السطر عشان مايبوظش مع أي تعديل).
export const ALLOW = [
  {rule: 'test-data', file: 'index.html', contains: "phone:'01000000000'",
   why: 'سيد البيانات اللي بيتحط لمحل جديد كعيّنة يتفرج عليها، بيتشال لما يكتب بياناته'},
  // نفس السيد، بس بعد ما كود التطبيق اتقسم من index.html لملف app.js (v382).
  {rule: 'test-data', file: 'app.js', contains: "phone:'01000000000'",
   why: 'نفس سبب index.html: سيد بيانات محل جديد كعيّنة، بيتشال لما يكتب بياناته'},
  // لوج تشخيصي في الوركر (مش كود موقع): بيطبع نتيجة /work/notify — كام شات وكام رسالة اتبعتت.
  {rule: 'console-log', file: 'worker/worker.js', contains: "console.log('work/notify'",
   why: 'لوج تشخيصي في الوركر بس، عشان نعرف التنبيه وصل لكام شات من غير ما نفتح KV'},
];

const isAllowed = (rule, file, line) => ALLOW.some(a => a.rule === rule && a.file === file && line.includes(a.contains));

// ملفات الموقع اللي بتتنشر: كل اللي make-dist بيعتبره عام.
const SKIP_DIR = /^(node_modules|dist|\.git|secrets|img|fonts|designs|docs)\//;
const isShipped = f => !SKIP_DIR.test(f) && /\.(js|html)$/.test(f) && !/\.test\.mjs$/.test(f) && !/-(review|preview)\.html$/.test(f) && !/\.tmp\.mjs$/.test(f);
const isCorpus = f => !SKIP_DIR.test(f) && /\.(js|mjs|html)$/.test(f);

const DEF = [
  [/^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/, 'function'],
  [/^\s*window\.([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function|\()/, 'window'],
  [/^\s*(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\(?[\w,\s{}[\]]*\)?\s*=>/, 'const-arrow'],
  [/^\s*(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?function/, 'const-fn'],
];

const TEST_DATA = /(@example\.(?:com|org|net)\b|\b01000000000\b|\bdummy[-_ ]?(?:value|data|user)\b|\blorem ipsum\b)/i;
// أي TODO/FIXME في أي مكان، حتى جوه تعليق طويل على أكتر من سطر
const TODO = /\b(TODO|FIXME)\b/;
const CONSOLE = /console\.(?:log|debug)\s*\(/;

// entries: [{path, text}] للملفات اللي هتتنشر. corpus: نص كل ملفات المشروع (للتعريفات والاستخدام).
export function findIssues(entries, corpus) {
  const issues = [];
  const defs = new Map(); // name -> [{path,line,kind}]
  for (const {path, text} of entries) {
    text.split('\n').forEach((line, i) => {
      for (const [re, kind] of DEF) {
        const m = re.exec(line);
        if (m && m[1] && m[1].length >= 3) {
          if (!defs.has(m[1])) defs.set(m[1], []);
          defs.get(m[1]).push({path, line: i + 1, kind});
        }
      }
    });
  }
  for (const [name, where] of defs) {
    const re = new RegExp('(?<![\\w$])' + name.replace(/\$/g, '\\$') + '(?![\\w$])', 'g');
    const uses = (corpus.match(re) || []).length;
    if (uses - where.length > 0) continue;
    for (const w of where) {
      issues.push({rule: 'dead-function', file: w.path, line: w.line, match: name, detail: 'مفيش أي كود بينادي عليها'});
    }
  }
  for (const {path, text} of entries) {
    text.split('\n').forEach((line, i) => {
      const checks = [
        ['todo-comment', TODO.exec(line)],
        ['console-log', CONSOLE.exec(line)],
        ['test-data', TEST_DATA.exec(line)],
      ];
      for (const [rule, m] of checks) {
        if (!m) continue;
        if (isAllowed(rule, path, line)) continue;
        issues.push({rule, file: path, line: i + 1, match: m[1] || m[0], detail: line.trim().slice(0, 160)});
      }
    });
  }
  return issues.sort((a, b) => (a.rule + a.file + a.line).localeCompare(b.rule + b.file + b.line));
}

export function formatIssues(issues) {
  if (!issues.length) return 'بوابة التنظيف: مفيش مخالفات في الأربع أنماط (TODO، دوال بالاسم، console.log، بيانات تجربة).\nده فحص نصّي ضيّق — مش إثبات إن مفيش كود ميت ولا إن التشغيل آمن.';
  const byRule = {};
  for (const i of issues) (byRule[i.rule] = byRule[i.rule] || []).push(i);
  const out = [`بوابة التنظيف: ${issues.length} حاجة لازم تتشال قبل النشر`];
  for (const [rule, list] of Object.entries(byRule)) {
    out.push(`\n${RULES[rule] || rule} (${list.length}):`);
    for (const i of list) out.push(`  ${i.file}:${i.line}  ${i.match}  ${i.detail}`);
  }
  out.push('\nلو واحدة منهم مقصودة، ضيفها في ALLOW جوه tools/cleanup-gate.mjs مع السبب.');
  return out.join('\n');
}

// بيقرا من git ref (نفس اللي النشر بيتبني منه) عشان الفحص يبقى على اللي هيتنشر بالظبط.
export function scanRef(ref = 'HEAD', cwd = process.cwd()) {
  const git = (...a) => execFileSync('git', a, {cwd, encoding: 'utf8', maxBuffer: 1 << 28});
  const files = git('ls-tree', '-r', '--name-only', ref).split('\n').filter(Boolean);
  const read = f => { try { return git('show', `${ref}:${f}`); } catch { return ''; } };
  const entries = files.filter(isShipped).map(path => ({path, text: read(path)}));
  const corpus = files.filter(isCorpus).map(read).join('\n');
  return findIssues(entries, corpus);
}

const isMain = () => process.argv[1] && /cleanup-gate\.mjs$/.test(process.argv[1]);
if (isMain()) {
  const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : d; };
  const issues = scanRef(arg('ref', 'HEAD'), arg('cwd', process.cwd()));
  if (process.argv.includes('--json')) console.log(JSON.stringify({count: issues.length, issues}, null, 2));
  else console.log(formatIssues(issues));
  process.exit(issues.length ? 1 : 0);
}
