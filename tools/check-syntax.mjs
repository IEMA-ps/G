// فحص صياغة كل ملفات الجافاسكريبت في جذر المشروع، من غير أي تبعيات.
// الملفات هنا ES modules، و«node --check» بيقبل الصياغة دي على امتداد .mjs، فبنعمل نسخة مؤقتة بامتداد .mjs.
import { readdirSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const skip = new Set(['node_modules', 'dist', 'img', '.git']);
const files = readdirSync('.', { withFileTypes: true })
  .filter(d => d.isFile() && /\.(js|mjs)$/.test(d.name) && !d.name.endsWith('.test.mjs'))
  .map(d => d.name);

const dir = mkdtempSync(join(tmpdir(), 'syntax-'));
let bad = 0;
for (const f of files) {
  const tmp = join(dir, f.replace(/\.js$/, '.mjs'));
  copyFileSync(f, tmp);
  const r = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
  if (r.status !== 0) {
    bad++;
    console.error(`✖ ${f}\n${(r.stderr || '').split('\n').slice(0, 4).join('\n')}`);
  }
}
rmSync(dir, { recursive: true, force: true });
console.log(`${files.length - bad}/${files.length} ملف صياغته سليمة`);
process.exit(bad ? 1 : 0);
