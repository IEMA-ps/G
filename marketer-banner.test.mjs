// بانر المسوقين في الرئيسية + مفتاح إخفاء من إعدادات الدعم
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8');
assert.ok(src.includes('function marketerBannerHTML()'),'الدالة موجودة');
assert.ok(/\$\{marketerBannerHTML\(\)\}\s*\n\s*(?:\$\{courierBannerHTML\(\)\}\s*\n\s*)?\$\{apkBannerHTML\(\)\}/.test(src),'البانر في الرئيسية تحت شغل');
assert.ok(src.includes("if(S.settings && S.settings.marketerBannerOff) return '';"),'مفتاح الإخفاء');
assert.ok(src.includes("waLink('201067666047', msg)"),'رقم واتساب الصح');
assert.ok(src.includes('كن مسوق لعلى بابك')&&src.includes('اطلب كود المسوق'),'النصوص');
assert.ok(src.includes('window.saveMarketerBanner')&&src.includes("saveSettingsDiff({marketerBannerOff})"),'حفظ المفتاح');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(/CACHE='alababak-services-v22[1-9]'/.test(sw),'رفع الكاش');
console.log('marketer banner ok');
