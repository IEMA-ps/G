// بانر المندوبين في الرئيسية + مفتاح إخفاء مستقل (courierBannerOff)
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(src.includes('function courierBannerHTML()'),'الدالة موجودة');
const home=src.slice(src.indexOf('function renderHome'),src.indexOf('function merchantCard'));
assert.ok(home.includes('const mk=marketerBannerHTML(), co=courierBannerHTML();'),'البانرين مع بعض');
assert.ok(home.includes('<div class="home-invite-row">${mk}${co}</div>'),'البانرين في صف واحد صغير');
assert.ok(home.indexOf('${apkBannerHTML()}')>home.indexOf('renderCustomerStores()'),'تحميل التطبيق تحت المتاجر مش فوقها');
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
assert.ok(cacheVersion(sw)>=392,'رفع الكاش');
console.log('courier banner ok');
