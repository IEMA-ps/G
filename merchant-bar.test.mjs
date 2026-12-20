// زرار «لوحة التاجر» في الرئيسية: للتجار بس + التوصيل في الصفحة والكاش.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as B from './merchant-bar.js';
const esc=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// مين يشوفه
assert.equal(B.show({realRole:'merchant',shopping:true}),true);
assert.equal(B.show({realRole:'merchant',shopping:false}),false,'مش وهو جوه اللوحة');
assert.equal(B.show({realRole:'customer',shopping:true}),false);
assert.equal(B.show({realRole:'delivery',shopping:true}),false,'مندوب مايشوفهوش');
assert.equal(B.show({realRole:'marketer',shopping:true}),false);
assert.equal(B.show({}),false);
assert.equal(B.barHTML({realRole:'customer',shopping:true},esc),'');
// المحتوى
const h=B.barHTML({realRole:'merchant',shopping:true,name:'صالون النور'},esc);
assert.ok(h.includes('لوحة التاجر')&&h.includes('صالون النور'),'الاسم والنص');
assert.ok(h.includes("switchRoleMode(false)"),'بيفتح اللوحة');
assert.ok(!h.includes('طلب جديد'),'مفيش شارة من غير طلبات');
assert.ok(B.barHTML({realRole:'merchant',shopping:true,newOrders:3},esc).includes('3 طلب جديد'),'شارة الطلبات');
assert.ok(B.barHTML({realRole:'merchant',shopping:true,provider:true},esc).includes('لوحة مقدم الخدمة'),'مقدم خدمة');
assert.ok(B.barHTML({realRole:'merchant',shopping:true,name:'<b>x</b>'},esc).includes('&lt;b&gt;'),'تهريب الاسم');
// التوصيل
const html=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8'), sw=fs.readFileSync('./sw.js','utf8');
assert.ok(html.includes("import * as MBar from '/merchant-bar.js"),'الموديول متحمّل');
assert.ok(html.includes('${homeMerchantBar()}'),'البار في الرئيسية');
const home=html.slice(html.indexOf('function renderHome(){'));
assert.ok(home.indexOf('${homeMerchantBar()}')<home.indexOf('${homeModeTiles()}'),'فوق التايلز');
assert.ok(html.includes("MBar.show({realRole:S.realRole,shopping:S.shopping})"),'شرط التجار بس');
assert.ok(sw.includes("'/merchant-bar.js'"),'الملف في كاش الservice worker');
console.log('merchant-bar: ok');
