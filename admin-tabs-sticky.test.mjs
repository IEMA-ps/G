// شريط تابات الإدارة: التاب المختار يفضل مختار وظاهر في مكانه بعد أي إعادة رسم، والشريط مايرجعش لأوله.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const app=await readFile(new URL('./app.js',import.meta.url),'utf8');
const panel=await readFile(new URL('./admin-panel.js',import.meta.url),'utf8');
const css=await readFile(new URL('./admin-panel.css',import.meta.url),'utf8');
const brand=await readFile(new URL('./brand.css',import.meta.url),'utf8');
let n=0;const ok=(v,m)=>{assert.equal(v,true,m);n++;};
ok(/const savedSubtabsScroll = prevSubtabs \? prevSubtabs\.scrollLeft : null;/.test(app),'بنحفظ موضع الشريط قبل إعادة الرسم');
ok(/subtabs\.scrollLeft = savedSubtabsScroll/.test(app),'بنرجّع الموضع بعد الرسم');
ok(/const act = subtabs\.querySelector\('button\.active'\)/.test(app),'بندوّر على التاب المختار');
ok(/subtabs\.scrollBy\(\{left:delta,behavior:'instant'\}\)/.test(app),'بنقرّب التاب المختار لو بره الشاشة');
ok(/aria-selected="\$\{x\[0\]===tab\}"/.test(panel),'التاب المختار معلّم بـaria-selected');
ok(/class="\$\{x\[0\]===tab\?'active':''\}"/.test(panel),'التاب المختار واخد class active');
ok(/\.admin-subtabs button\{[^}]*min-height:44px/.test(css),'أزرار التابات ٤٤ بكسل');
ok(/\.admin-subtabs button\{[^}]*white-space:nowrap/.test(css),'نص التاب في سطر واحد');
ok(/\.icon-btn\{background:#F0E5D6[^}]*width:44px;height:44px\}/.test(brand),'أزرار الأيقونات ٤٤×٤٤');
console.log('PASS admin-tabs-sticky: '+n+' حالة');
