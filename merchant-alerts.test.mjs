// تنبيهات الطلبات للتاجر: البطاقة (حالة تليجرام والبوش) + إن النداء بيطلع فعلاً على الطلب الجديد.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as A from './merchant-alerts.js';
const esc=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// حالة القنوات
assert.equal(A.statusText(true),'شغال');
assert.equal(A.statusText(false),'مقفول');
assert.equal(A.statusText(null),'بيتحمّل…');
assert.equal(A.needsSetup({tg:false,push:false}),true);
assert.equal(A.needsSetup({tg:true,push:false}),false);
assert.equal(A.needsSetup({tg:null,push:null}),false,'مايلومش التاجر وهو لسه بيتحمّل');
// البطاقة
const off=A.cardHTML({tg:false,push:false},esc);
assert.ok(off.includes('مفيش أي تنبيه شغال'),'تحذير لما مفيش قناة');
assert.ok(off.includes("openTelegramLink('merchant')"),'زرار واحد يفتح الربط');
assert.ok(off.includes('تليجرام')&&off.includes('إشعارات المتصفح'),'القناتين مذكورين');
assert.ok(!A.cardHTML({tg:true,push:true},esc).includes('مفيش أي تنبيه'),'مفيش تحذير لما الاتنين شغالين');
assert.ok(A.cardHTML({tg:true,push:true},esc).includes('تعديل'),'زرار تعديل لما شغال');
// التوصيل في الصفحة والWorker
const h=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8')+fs.readFileSync('./merchant-panel.js','utf8'), tn=fs.readFileSync('./telegram-notify.js','utf8'), sw=fs.readFileSync('./sw.js','utf8');
assert.ok(h.includes("import * as MAlerts from '/merchant-alerts.js"),'الموديول متحمّل');
assert.ok(h.includes('${alertsCardHTML()}'),'البطاقة في لوحة المتجر');
assert.ok(h.includes('S.role!==\'merchant\'||!S.myMerchant'),'للتاجر بس');
assert.ok(h.includes("TelegramNotify.linkStatus(tk)")&&h.includes("e.state==='on'"),'بتقرا حالة تليجرام والبوش');
assert.ok(h.includes("TelegramNotify.send([TelegramNotify.merchantKey(merchantId)], 'لديك طلب جديد"),'الطلب الجديد بيوصل للتاجر على الWorker');
assert.ok(h.includes("pushNotification('MERCHANT', merchantId, 'لديك طلب جديد"),'وفي نفس الوقت إشعار داخل التطبيق');
assert.ok(tn.includes('keepalive: true'),'النداء بيكمل لو الصفحة اتقفلت');
assert.ok(tn.includes('once().catch(() => once())'),'محاولة تانية لو الشبكة قطعت');
assert.ok(sw.includes("'/merchant-alerts.js'"),'الملف في كاش الservice worker');
console.log('merchant-alerts: ok');
