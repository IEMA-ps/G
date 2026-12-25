// الأزرار مايتحركش مكانها وقت الضغط: مفيش إزاحة transform، وارتفاع ٤٤ بكسل على الأقل، وسطر واحد.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const ds=await readFile(new URL('./design-system.css',import.meta.url),'utf8');
const admin=await readFile(new URL('./admin-panel.css',import.meta.url),'utf8');
const brand=await readFile(new URL('./brand.css',import.meta.url),'utf8');
let n=0;const ok=(v,m)=>{assert.equal(v,true,m);n++;};
const btn=ds.slice(ds.indexOf('.btn{'), ds.indexOf('.btn{')+400);
ok(/min-height:48px/.test(btn),'ارتفاع الزر الأساسي ٤٨');
ok(/min-width:44px/.test(btn),'عرض أدنى ٤٤ للزر');
ok(/white-space:nowrap/.test(btn),'نص الزر في سطر واحد');
ok(/\.btn:active\{transform:none/.test(ds),'مفيش إزاحة للزر وقت الضغط');
ok(!/\.btn:active\{transform:translateY/.test(ds),'قاعدة الإزاحة القديمة اتشالت');
ok(/\.btn-sm\{min-height:44px/.test(ds),'الزر الصغير ٤٤ مش ٤٠');
ok(!/transition:[^;]*transform/.test(btn),'مفيش أنيميشن transform على الزر');
ok(/\.pl-add:active\{transform:none/.test(ds),'زرار الإضافة مش بيتزحزح');
ok(/\.member-role-actions \.btn\{[^}]*min-height:44px/.test(admin),'أزرار أدوار الأعضاء ٤٤');
ok(/\.btn\{[^}]*min-height:48px/.test(brand),'ارتفاع الأزرار في brand.css زي ما هو');
console.log('PASS buttons-stable: '+n+' حالة');
// حالة «جاري…»: بنحجز العرض قبل تغيير النص
const stable=await readFile(new URL('./button-stable.js',import.meta.url),'utf8');
const app2=await readFile(new URL('./app.js',import.meta.url),'utf8');
ok(/export function busyButton/.test(stable),'دالة busyButton موجودة');
ok(/btn\.style\.minWidth = width \+ 'px'/.test(stable),'بتحجز العرض الحالي قبل تغيير النص');
ok(/aria-busy/.test(stable),'بتعلّم الزر إنه شغال');
ok(/import \{busyButton\}/.test(app2),'app.js بيستوردها');
ok(!/btn\.textContent='جاري الحفظ…'/.test(app2),'مفيش تغيير نص من غير حجز مساحة');
console.log('PASS buttons-stable (busy): ok');
