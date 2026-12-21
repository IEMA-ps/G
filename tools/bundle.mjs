// دمج موديولات app.js الثابتة في ملف واحد وقت البناء — بيقلل عدد الطلبات من غير أي تغيير في الكود.
// الاستخدام: node tools/bundle.mjs <مجلد النشر>
import {build} from 'esbuild';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const out = process.argv[2];
if (!out) { console.error('لازم مجلد النشر'); process.exit(1); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// '/x.js?v=3' → ملف في جذر الريبو. أي رابط خارجي (https) بيفضل external زي ما هو.
const rootPaths = {
  name: 'root-paths',
  setup(b) {
    b.onResolve({filter: /^\//}, args => {
      const clean = args.path.split('?')[0].split('#')[0];
      if (clean.startsWith(root)) return {path: clean};      // مسار مطلق بالفعل (نقطة الدخول)
      return {path: join(root, clean.slice(1))};
    });
  },
};

const entry = join(root, 'app.js');
await build({
  entryPoints: [entry],
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  outfile: join(out, 'app.js'),
  plugins: [rootPaths],
  external: ['https://*'],
  legalComments: 'none',
  charset: 'utf8',
  logLevel: 'warning',
});
const before = readFileSync(entry).length;
const after = readFileSync(join(out, 'app.js')).length;
console.log(`bundle: app.js ${Math.round(before/1024)}K → ${Math.round(after/1024)}K (موديولات مدموجة)`);
