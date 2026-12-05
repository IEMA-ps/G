// بانر المندوبين في الرئيسية + مفتاح إخفاء مستقل (courierBannerOff)
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8');
assert.ok(src.includes('function courierBannerHTML()'),'الدالة موجودة');
assert.ok(/\$\{marketerBannerHTML\(\)\}\s*\n\s*\$\{courierBannerHTML\(\)\}\s*\n\s*\$\{apkBannerHTML\(\)\}/.test(src),'البانر جنب بانر المسوقين');
assert.ok(src.includes("if(S.settings && S.settings.courierBannerOff) return '';"),'مفتاح الإخفاء المستقل');
assert.ok(src.includes('كن مندوب توصيل في على بابك'),'العنوان');
assert.ok(src.includes('وصّل طلبات في منطقتك، وكل توصيل بيضاف لرصيدك.'),'السطر');
assert.ok(src.includes("window.openJoinRequest('delivery')"),'الزرار بيروح لمسار الانضمام كمندوب');
assert.ok(src.includes("waLink('201067666047','مرحبًا، عايز أبقى مندوب توصيل في على بابك.')"),'واتساب الإدارة للزوار');
assert.ok(src.includes('window.saveCourierBanner')&&src.includes('saveSettingsDiff({courierBannerOff})'),'حفظ المفتاح');
assert.ok(src.includes('setCrBanOff'),'خانة الإخفاء في إعدادات الدعم');
// مفتاح المسوقين ما اتغيّرش
assert.ok(src.includes('function marketerBannerHTML()')&&src.includes("if(S.settings && S.settings.marketerBannerOff) return '';"),'بانر المسوقين زي ما هو');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(/CACHE='alababak-services-v22[2-9]'/.test(sw),'رفع الكاش');
console.log('courier banner ok');
