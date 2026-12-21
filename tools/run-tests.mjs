// بيشغّل الاختبارات المعتمدة في .github/ci-tests.txt واحد ورا التاني.
// القايمة دي بتكبر كل ما اختبار قديم يتصلّح؛ اللي مش فيها مش داخل الـCI عن قصد.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const list = readFileSync('.github/ci-tests.txt', 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
let failed = 0;
for (const f of list) {
  const r = spawnSync(process.execPath, [f], { encoding: 'utf8', timeout: 120000 });
  if (r.status !== 0) {
    failed++;
    console.error(`✖ ${f}`);
    const out = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-8).join('\n');
    if (out) console.error(out);
  }
}
console.log(`${list.length - failed}/${list.length} اختبار ناجح`);
process.exit(failed ? 1 : 0);
