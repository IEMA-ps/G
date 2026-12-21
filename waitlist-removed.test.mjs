// قائمة الانتظار اتشالت من التسجيل: أي حساب جديد بيتفعّل على طول، والكود بقى مصدر بس.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src = fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw = fs.readFileSync('./sw.js', 'utf8');
const fb = fs.readFileSync('./fast-boot.js', 'utf8');
const tg = fs.readFileSync('./telegram-notify.js', 'utf8');

// ١) مفيش أي كتابة انتظار في مسار التسجيل
assert.ok(!src.includes('waitlisted:true'), 'مفيش علامة انتظار بتتكتب');
assert.ok(!src.includes('waitlistPending'), 'مفيش تسجيل انتظار عند الـ Worker');
const reg = src.slice(src.indexOf('async register(ev)'), src.indexOf('friendlyError(err)'));
assert.ok(!/waitlist/i.test(reg), 'مسار التسجيل بالإيميل خالي من الانتظار');
const boot = src.slice(src.indexOf('async function bootAuthUser'), src.indexOf("bootStage='profile-open'"));
const google = boot.slice(boot.indexOf('profile-needs-admin-repair'), boot.indexOf("bootStage='profile-read-back'"));
assert.ok(!/gWaitlisted|waitlistPending/.test(google), 'مسار جوجل خالي من الانتظار');

// ٢) شاشة الانتظار ودوالها اتشالوا
for (const dead of ['id="pendingScreen"', 'showPendingScreen', 'renderPendingInvite', 'pendingInviteWa', 'pendingInviteCopy', 'recheckPending', 'activateWithCode', 'WAITLIST_MS', 'waitlistDue', 'waitlistLeftMin', '_wlTimer', 'id="pendingCode"']) {
  assert.ok(!src.includes(dead), 'لسه موجود: ' + dead);
}

// ٣) الحسابات القديمة اللي عليها العلامة بتدخل عادي، والعلامة بتتشال بهدوء
const legacy = src.slice(src.indexOf('if(S.profile.waitlisted===true){'), src.indexOf("bootStage='app-open';"));
assert.ok(legacy.includes('{waitlisted:false}'), 'بيحاول يشيل العلامة القديمة');
assert.ok(!legacy.includes('showPendingScreen'), 'ومش بيروح لشاشة انتظار');

// ٤) الأدمن: قايمة تنظيف للحسابات القديمة بس
assert.ok(src.includes('window.showWaitlist = ()=>'), 'قايمة الحسابات القديمة');
assert.ok(src.includes('علامة الانتظار القديمة'), 'اسمها بيقول إنها قديمة');
assert.ok(src.includes("onclick=\"activateWaitlisted('${esc(u._id)}')\""), 'زرار شيل العلامة');
assert.ok(src.includes("onclick=\"rejectWaitlisted('${esc(u._id)}')\""), 'زرار الحظر');
assert.ok(!src.includes('هيتفعّل لوحده بعد'), 'مفيش عدّاد تفعيل تلقائي');

// ٥) إعدادات الأدمن: التوگل بقى لأكواد الدعوة بس
assert.ok(src.includes('أكواد الدعوة للعملاء'), 'اسم التوگل اتغيّر');
assert.ok(!src.includes('التسجيل بالدعوة فقط'), 'مفيش نص بيقول التسجيل بالدعوة');

// ٦) الفتح السريع والتليجرام
assert.ok(!fb.includes('waitlisted'), 'الفتح السريع مش بيتأثر بعلامة قديمة');
assert.ok(!tg.includes('waitlistPending'), 'مفيش نداء انتظار في التليجرام');
assert.ok(tg.includes('waitlistDrop'), 'إشعار التفعيل اليدوي لسه موجود');

// ٧) نسخة الكاش
assert.ok(cacheVersion(sw)>=392, 'نسخة الكاش اتزودت');
