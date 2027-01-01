// جرد قواعد فايرستور: كل بلوك مجموعة وحجمه بالبايت، وكام مرة مجموعته مذكورة في الكود.
// الاستخدام:
//   node tools/rules-inventory.mjs firestore.v322.full.rules            → جدول الجرد
//   node tools/rules-inventory.mjs firestore.v322.full.rules --json     → JSON
//   node tools/rules-inventory.mjs firestore.v322.full.rules --drop a,b --out firestore.v323.full.rules
// --drop بيشيل بلوكات المجموعات المطلوبة بس (كل بلوك بنفس الاسم)، وبيفشل لو اسم مش موجود.
import {readFileSync, writeFileSync, readdirSync, statSync} from 'node:fs';
import {join, extname} from 'node:path';

const SKIP_DIRS = new Set(['node_modules','dist','.git','server','worker','tests','tools','docs','secrets','functions-marketing','designs','migrations']);
function codeFiles(dir = '.', out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) { if (!SKIP_DIRS.has(name)) codeFiles(p, out); continue; }
    if (!['.js','.html'].includes(extname(name)) || name.includes('.test.')) continue;
    out.push(p);
  }
  return out;
}

// بلوكات match في المستوى الأول: من «match /اسم/{...» لحد «}» في أول العمود.
export function parseBlocks(source) {
  const lines = source.split('\n');
  const blocks = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^match \/([A-Za-z_][A-Za-z0-9_]*)\/\{/.exec(lines[i]);
    if (!m) continue;
    let j = i + 1;
    while (j < lines.length && lines[j] !== '}') j++;
    blocks.push({name: m[1], from: i + 1, to: j + 1, bytes: Buffer.byteLength(lines.slice(i, j + 1).join('\n')), lines: lines.slice(i, j + 1)});
    i = j;
  }
  return blocks;
}

export function usageCounts(names, files) {
  const texts = files.map(f => { try { return readFileSync(f, 'utf8'); } catch { return ''; } });
  const counts = {};
  for (const n of names) {
    const pats = [`db,'${n}'`, `db,"${n}"`, `'${n}'`, `"${n}"`];
    counts[n] = texts.reduce((sum, t) => sum + pats.reduce((s, p) => s + t.split(p).length - 1, 0), 0);
  }
  return counts;
}

if (process.argv[1] && process.argv[1].endsWith('rules-inventory.mjs')) {
  const file = process.argv[2];
  if (!file) { console.error('Usage: node tools/rules-inventory.mjs <rules-file> [--json] [--drop a,b] [--out file]'); process.exit(2); }
  const source = readFileSync(file, 'utf8');
  const blocks = parseBlocks(source);
  const dropIdx = process.argv.indexOf('--drop');
  const drop = dropIdx > -1 ? String(process.argv[dropIdx + 1] || '').split(',').map(s => s.trim()).filter(Boolean) : [];
  const outIdx = process.argv.indexOf('--out');

  if (drop.length) {
    const present = new Set(blocks.map(b => b.name));
    const missing = drop.filter(n => !present.has(n));
    if (missing.length) { console.error('أسماء مش موجودة في الملف: ' + missing.join(', ')); process.exit(1); }
    const lines = source.split('\n');
    const dropRanges = blocks.filter(b => drop.includes(b.name)).map(b => [b.from - 1, b.to - 1]);
    const keep = lines.filter((_, i) => !dropRanges.some(([a, z]) => i >= a && i <= z));
    const next = keep.join('\n');
    if (outIdx > -1 && process.argv[outIdx + 1]) { writeFileSync(process.argv[outIdx + 1], next); console.error('اتكتب: ' + process.argv[outIdx + 1] + ' (' + Buffer.byteLength(next) + ' بايت)'); }
    else process.stdout.write(next);
  } else {
    const names = [...new Set(blocks.map(b => b.name))].sort();
    const counts = usageCounts(names, codeFiles());
    const rows = blocks.map(b => ({collection: b.name, from: b.from, to: b.to, bytes: b.bytes, codeRefs: counts[b.name]}));
    if (process.argv.includes('--json')) process.stdout.write(JSON.stringify({file, sourceBytes: Buffer.byteLength(source), blocks: rows}, null, 2) + '\n');
    else {
      console.log('ملف: ' + file + ' — ' + Buffer.byteLength(source) + ' بايت، ' + blocks.length + ' بلوك');
      console.log('مجموعة\tأسطر\tبايت\tذكر في الكود');
      for (const r of rows) console.log(`${r.collection}\t${r.from}-${r.to}\t${r.bytes}\t${r.codeRefs}`);
    }
  }
}
