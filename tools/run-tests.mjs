// مشغّل السويت: افتراضيًا كل التستات اللي مش محتاجة إيموليتور فايرستور.
// --rules: ملفات القواعد بس (لازم الإيموليتور شغال على 8092) — npm run test:rules.
// --all: الكل جوه إيموليتور واحد.
import {readdirSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

const args = process.argv.slice(2);
const rulesOnly = args.includes('--rules');
const all = args.includes('--all');
const files = readdirSync('.').filter(f => f.endsWith('.test.mjs')).sort();
const needsEmulator = f => readFileSync(f, 'utf8').includes('@firebase/rules-unit-testing');
const picked = all ? files : files.filter(f => needsEmulator(f) === rulesOnly);
if (!picked.length) { console.log('مفيش ملفات في النطاق ده'); process.exit(0); }
console.log(`تشغيل ${picked.length} ملف${rulesOnly ? ' قواعد (إيموليتور)' : ''}…`);
execFileSync(process.execPath, ['--test', '--import', './tools/test-bootstrap.mjs', ...picked], {stdio: 'inherit'});
