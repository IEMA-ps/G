// ألوان التصميم بقت لكل قطعة لوحدها: التيشيرت له قائمته والهودي له قائمته.
// المطبعة بتوفر للتيشيرت أبيض وأسود بس، والهودي ٧ ألوان — قائمة واحدة كانت بتخلط الاتنين.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const ui=await readFile(new URL('./admin-ui.js',import.meta.url),'utf8');
const app=await readFile(new URL('./app.js',import.meta.url),'utf8');
const designs=await readFile(new URL('./designs.js',import.meta.url),'utf8');
let n=0;const ok=(v,m)=>{assert.equal(v,true,m);n++;};
ok(/id="dzEColors_\$\{esc\(d\.id\)\}_tshirt"/.test(ui),'خانة ألوان التيشيرت في شاشة الأدمن');
ok(/id="dzEColors_\$\{esc\(d\.id\)\}_hoodie"/.test(ui),'خانة ألوان الهودي في شاشة الأدمن');
ok(!/id="dzEColors_\$\{esc\(d\.id\)\}"/.test(ui),'الخانة الواحدة القديمة اتشالت');
ok(/colorMap\[Designs\.designProductId\(d\.id,'tshirt'\)\]/.test(ui),'التيشيرت بيقرا ألوانه من منتجه');
ok(/colorMap\[Designs\.designProductId\(d\.id,'hoodie'\)\]/.test(ui),'الهودي بيقرا ألوانه من منتجه');
ok(!/colorMap\[d\.id\]/.test(ui) && !/colorMap\[d\.id\]/.test(app),'مفيش قراءة قديمة بمفتاح التصميم');
ok(/document\.getElementById\('dzEColors_'\+id\+'_'\+t\.key\)/.test(app),'الحفظ بيقرا خانة كل قطعة');
ok(/colors:perGarment\[t\.key\]/.test(app),'الحفظ بيكتب على منتج القطعة نفسها');
ok(/colorMap\[Designs\.designProductId\(d\.id,t\.key\)\]=ps\.data\(\)\.colors/.test(app),'خريطة الألوان بقت بمفتاح منتج القطعة');
ok(/label: 'تيشيرت'/.test(designs) && /label: 'هودي'/.test(designs),'أنواع القطع زي ما هي');
console.log('PASS design-colors-per-garment: '+n+' حالة');
