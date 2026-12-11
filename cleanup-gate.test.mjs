// اختبار بوابة التنظيف: كل قاعدة بتلقط المخالفة، والحاجات السليمة بتعدي، والمستثنى مقصود.
// تشغيل: node cleanup-gate.test.mjs
import {findIssues, scanRef, formatIssues, ALLOW} from './tools/cleanup-gate.mjs';

let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name); } };
const run = (path, text, extra = '') => findIssues([{path, text}], text + '\n' + extra);
const rules = (path, text, extra) => run(path, text, extra).map(i => i.rule);

// 1) TODO/FIXME
check('TODO في تعليق سطر بيتلقط', rules('a.js', '// TODO: نظف ده').includes('todo-comment'));
check('TODO في تعليق طويل على سطر لوحده بيتلقط', rules('a.js', '/* ملاحظات\n   TODO(roadmap): الدفع الإلكتروني\n*/').includes('todo-comment'));
check('FIXME بيتلقط', rules('a.js', '// FIXME بعدين').includes('todo-comment'));
check('كلمة todo بحروف صغيرة مش بتتلقط', !rules('a.js', '// todo: مش مشكلة').includes('todo-comment'));

// 2) console.log
check('console.log بيتلقط', rules('a.js', 'console.log("x")').includes('console-log'));
check('console.error مش بيتلقط', !rules('a.js', 'console.error("x")').includes('console-log'));

// 3) بيانات تجربة
check('إيميل example بيتلقط', rules('a.js', "const e='test@example.com'").includes('test-data'));
check('رقم 01000000000 بيتلقط', rules('a.js', "phone:'01000000000'").includes('test-data'));
check('رقم 201000000000 مش بيتلقط (جزء من رقم أطول)', !rules('a.js', "d==='201000000000'").includes('test-data'));

// 4) دوال ميتة
const deadSrc = 'function nobodyCallsMe(){return 1}\nfunction usedOnce(){return 2}\nusedOnce();\n';
check('دالة مفيش حد بينادي عليها بتتلقط', rules('a.js', deadSrc).includes('dead-function'));
check('دالة مستخدمة مش بتتلقط', !run('a.js', deadSrc).some(i => i.match === 'usedOnce'));

// 5) الاستثناء المقصود (سيد بيانات المحل الجديد في index.html)
const seed = "phone:'01000000000', whatsappNumber:'01000000000', email:''";
check('سيد بيانات المحل الجديد مسموح في index.html', !rules('index.html', seed).includes('test-data'));
check('نفس السطر في ملف تاني مش مسموح', rules('other.js', seed).includes('test-data'));
check('الاستثناءات مكتوب معاها السبب', ALLOW.every(a => a.why && a.rule && a.file && a.contains));

// 6) المستودع نفسه نضيف على HEAD
const issues = scanRef('HEAD', process.cwd());
check('HEAD نضيف من الأربع حاجات (' + issues.length + ' مخالفة)', issues.length === 0);
// 7) البوابة بتقول صريح إنها heuristic مش إثبات (قرار 11 ديسمبر)
check('مخرجات البوابة بتحذر إنها فحص نصّي مش إثبات', /مش إثبات/.test(formatIssues([])));

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
