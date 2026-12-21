// صفحة مزوّد الخدمة/الأكاديمية: غلاف محايد بدل تكبير الشعار كصورة كبيرة.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
const fn=(name)=>{const i=src.indexOf('function '+name+'(');let d=0,st=false;for(let j=i;j<src.length;j++){if(src[j]==='{'){d++;st=true}else if(src[j]==='}'){d--;if(st&&d===0)return src.slice(i,j+1)}}throw new Error('missing '+name)};
const cover=fn('storeNeutralCoverHTML');
assert.ok(/linear-gradient/.test(cover),'الغلاف بخلفية بهوية الموقع');
assert.ok(/<svg /.test(cover)&&!/https?:\/\//.test(cover),'الزخرفة SVG مدمج، مفيش ملف خارجي');
assert.ok(/esc\(m\.logoUrl\)/.test(cover),'الشعار بيدخل في الدايرة وهو مهرّب');
assert.ok(/fa-dumbbell/.test(cover),'بديل لما مفيش شعار');
assert.ok(/width:76px;height:76px;border-radius:50%/.test(cover),'الشعار دايرة صغيرة مش صورة كبيرة');
const page=fn('renderMerchantPage');
assert.ok(/\$\{isSvc\?storeNeutralCoverHTML\(m\):/.test(page),'مزوّد الخدمة/الأكاديمية بياخد الغلاف المحايد');
assert.ok(/m\.logoUrl\?`<div class="store-banner"/.test(page),'متجر المنتجات زي ما هو');
assert.ok(/\$\{\(m\.logoUrl\|\|isSvc\)\?'':`<div class="merchant-card"/.test(page),'مفيش شعار مكرر تحت الغلاف');
assert.ok(cacheVersion(sw)>=392,'لازم رفع نسخة الكاش بعد v156');
