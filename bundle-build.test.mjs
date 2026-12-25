// خطوة البناء --bundle: لازم تفضل موجودة ومتصلة بـmake-dist، وإلا عدد الطلبات بيرجع زي ما كان.
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
assert.ok(existsSync(new URL('./tools/bundle.mjs', import.meta.url)), 'سكربت الدمج موجود');
const md = readFileSync(new URL('./make-dist.mjs', import.meta.url), 'utf8');
assert.ok(md.includes("process.argv.includes('--bundle')"), 'make-dist بيفهم --bundle');
assert.ok(md.includes("tools/bundle.mjs"), 'make-dist بينده سكربت الدمج');
const bn = readFileSync(new URL('./tools/bundle.mjs', import.meta.url), 'utf8');
assert.ok(bn.includes("format: 'esm'"), 'الدمج بيفضل ESM');
assert.ok(bn.includes("external: ['https://*']"), 'روابط firebase الخارجية بتفضل external');
assert.ok(bn.includes('minify: true'), 'البندل لازم يتصغّر (minify) — شيله بيرجّع ~٢٤% حجم زيادة');
console.log('bundle-build ok');
