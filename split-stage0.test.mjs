// Split stage 0 guard (no behavior change). Needs acorn outside the repo (set ACORN_DIR); skips with a message if missing.
import { spawnSync } from 'child_process'; import fs from 'fs'; import assert from 'assert';
const run=(f,args=[])=>spawnSync('node',[f,...args],{encoding:'utf8',env:process.env});
const fv=run('tools/free-vars.mjs');
if(/^SKIP/.test(fv.stdout)){ console.log(fv.stdout.trim()); process.exit(0); }
assert.strictEqual(fv.status,0,'undeclared names in index.html main module: '+fv.stdout);
const before=fs.existsSync('docs/split-core-list.md')?fs.readFileSync('docs/split-core-list.md','utf8'):'';
import os from 'os'; import path from 'path';
const tmp=path.join(os.tmpdir(),'split-core-list.'+process.pid+'.md');
const inv=run('tools/split-inventory.mjs',[tmp]); assert.strictEqual(inv.status,0,inv.stderr);
const after=fs.readFileSync(tmp,'utf8'); fs.unlinkSync(tmp);
assert.strictEqual(after,before,'docs/split-core-list.md is out of date: run node tools/split-inventory.mjs and commit it');
const sec=after.split('\n## ').find(x=>x.startsWith('معالجات HTML بتنادي اسم مش معرّف'));
const missing=sec.split('\n').slice(1).join('\n').trim();
assert.strictEqual(missing,'لا يوجد','HTML handlers call names not on window: '+missing);
console.log('split-stage0: ok');
