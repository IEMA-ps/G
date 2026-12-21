// نوع الاستلام (توصيل / استلام / في المكان) + فلتر شاشة طلبات التاجر
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(src.includes("window.setFulfill=k=>{"),'دالة اختيار نوع الاستلام');
assert.ok(src.includes("['DELIVERY','PICKUP','DINE_IN']"),'التلاتة موجودين');
assert.ok(src.includes('طريقة الاستلام')&&src.includes('استلام من المتجر')&&src.includes('في المكان'),'النصوص');
assert.ok(src.includes("const fee = ful==='DELIVERY'?quote.net:0;"),'مفيش رسوم توصيل للاستلام/في المكان');
assert.ok(src.includes("if(ful==='DELIVERY' && quote.subDiscount>0){"),'خصم اشتراك التوصيل بيتخطى');
assert.ok(src.includes('fulfillment:ful, ...(tableNo?{tableNo}:{})'),'النوع بيتسجل على الطلب وطلب المتجر');
assert.ok(src.includes("const fFilter = S.mFulfillFilter || 'ALL';"),'فلتر نوع الاستلام');
assert.ok(src.includes('كل الطلبات')&&src.includes("S.mFulfillFilter='${k}'"),'أزرار الفلتر');
assert.ok(src.includes("s.fulfillment==='PICKUP'?'استلام من المتجر':'في المكان'"),'شارة النوع في كارت الطلب');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(cacheVersion(sw)>=392,'رفع الكاش');
console.log('order fulfillment ok');
