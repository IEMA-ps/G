// إشعار «طلبك جاهز» للاستلام/في المكان و«في الطريق» للتوصيل
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(src.includes("const readyTitle = ful==='DELIVERY' ? 'طلبك في الطريق 🛵' : 'طلبك جاهز ✅';"),'عنوان الإشعار حسب نوع الاستلام');
assert.ok(src.includes('جاهز للاستلام'),'نص الاستلام');
assert.ok(src.includes("status==='OUT_FOR_DELIVERY'?readyTitle:'تحديث حالة طلبك'"),'العنوان بيتغيّر عند الجاهزية بس');
assert.ok(src.includes('ترابيزة '),'رقم الترابيزة في الرسالة');
assert.ok(cacheVersion(fs.readFileSync('./sw.js','utf8'))>=392,'رفع الكاش');
console.log('ready notify ok');
