// بانر المسوقين في الرئيسية + مفتاح إخفاء من إعدادات الدعم
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(src.includes('function marketerBannerHTML()'),'الدالة موجودة');
const home=src.slice(src.indexOf('function renderHome'),src.indexOf('function merchantCard'));
assert.ok(home.includes('const mk=marketerBannerHTML(), co=courierBannerHTML();'),'البانر في الرئيسية تحت شغل');
assert.ok(home.includes('<div class="home-invite-row">${mk}${co}</div>'),'صف واحد صغير جنب بانر المندوبين');
assert.ok(src.includes("if(S.settings && S.settings.marketerBannerOff) return '';"),'مفتاح الإخفاء');
assert.ok(src.includes("waLink('201067666047', msg)"),'رقم واتساب الصح');
assert.ok(src.includes('كن مسوق لعلى بابك')&&src.includes('اطلب كود المسوق'),'النصوص');
assert.ok(src.includes('window.saveMarketerBanner')&&src.includes("saveSettingsDiff({marketerBannerOff})"),'حفظ المفتاح');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(cacheVersion(sw)>=392,'رفع الكاش');
console.log('marketer banner ok');
