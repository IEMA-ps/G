// رسايل صفحة المتجر للعميل محايدة: مفيش ذكر لاشتراك ولا نشر ولا إخفاء.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const store=fs.readFileSync('./store.html','utf8');
const app=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(!/اشتراكه يكون انتهى|بيانات الصفحة لسه ما اتنشرتش/.test(store),'الرسالة القديمة اتشالت');
assert.ok(/تعذّر تحميل الصفحة دلوقتي\. جرّب تفتحها تاني بعد شوية\./.test(store),'رسالة محايدة في صفحة المتجر');
assert.ok(/رابط المتجر مش صحيح/.test(store)&&/المتجر ده مش متاح دلوقتي/.test(store),'رسالة لكل حالة محددة');
assert.ok(!/اشتراك/.test(store.split('function unavailable')[1].split('function clampDescription')[0]),'الرسايل مابتذكرش الاشتراك');
assert.ok(/function unavailable\(msg\)\{[^}]*\$\('back'\)\.classList\.remove\('hidden'\)/.test(store),'زرار الرجوع ظاهر مع الرسالة');
assert.ok(!/المتجر غير متاح حاليًا/.test(app),'مفيش «غير متاح حاليًا» للعميل');
assert.ok(!/emptyState\('fa-triangle-exclamation','المتجر غير متاح'/.test(app),'مفيش «المتجر غير متاح»');
assert.equal((app.match(/الصفحة دي مش متاحة دلوقتي/g)||[]).length,2,'الرسالتين في التطبيق محايدين');
assert.ok(cacheVersion(sw)>=392,'نسخة الكاش');
