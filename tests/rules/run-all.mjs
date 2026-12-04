// يشغّل كل اختبارات قواعد Firestore على المحاكي (بورت 8092) واحد ورا التاني، ويطبع ملخص.
// الاستخدام: cd tests/rules && npm install && npm test   (محتاج Java 11+)
// مفيش اتصال بـ Firebase الحقيقي: المحاكي محلي ومشاريع demo-* بس.
import {readdirSync, mkdtempSync, copyFileSync, symlinkSync, statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
// points-emulator.test.mjs بيحتاج إعداد تاني (قواعد مفتوحة ومسار لينك مطلق)، بيتشغّل لوحده بـ npm في ملفه.
const SKIP = new Set(['points-emulator.test.mjs']);
const tmp = mkdtempSync(join(tmpdir(), 'rules-all-'));
// الاختبارات بتقرا ملفات القواعد والمساعدات من جنبها: ننسخ كل ملفات الجذر المطلوبة لمجلد مؤقت.
for (const f of readdirSync(root)) {
  if (!/\.(mjs|js|rules|txt)$/.test(f) && !/\.rules$/.test(f)) continue;
  if (statSync(join(root, f)).isFile()) copyFileSync(join(root, f), join(tmp, f));
}
symlinkSync(join(here, 'node_modules'), join(tmp, 'node_modules'));
const tests = readdirSync(root).filter(f => /(^|\.)emulator\.test\.mjs$/.test(f) || /-emulator\.test\.mjs$/.test(f) || /rules\.emulator\.test\.mjs$/.test(f)).filter(f => !SKIP.has(f)).sort();
let failed = 0;
for (const t of tests) {
  const r = spawnSync('node', [t], {cwd: tmp, encoding: 'utf8', timeout: 180000});
  const ok = r.status === 0;
  if (!ok) failed++;
  const last = ((r.stdout || '').trim().split('\n').pop() || '').slice(0, 140);
  console.log((ok ? 'PASS ' : 'FAIL ') + t + (last ? '  ' + last : ''));
  if (!ok) console.log(((r.stderr || '') + (r.stdout || '')).split('\n').slice(0, 12).join('\n'));
}
console.log(`\n${tests.length - failed} من ${tests.length} ملف عدّى`);
process.exit(failed ? 1 : 0);
