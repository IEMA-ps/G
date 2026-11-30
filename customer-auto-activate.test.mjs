// تفعيل العميل التلقائي بعد ٦٠ دقيقة: الكود + شاشة الانتظار + زرار الرفض عند الأدمن.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync('./index.html', 'utf8');
const sw = fs.readFileSync('./sw.js', 'utf8');

// دوال الوقت
assert.ok(src.includes('const WAITLIST_MS=60*60000;'), 'مدة الساعة');
assert.ok(src.includes('const waitlistDue=p=>'), 'دالة الاستحقاق');
assert.ok(src.includes('const waitlistLeftMin=p=>'), 'دالة باقي الوقت');

// عند الدخول: بيتفعّل لوحده لو مستحق ومش محظور، وبيرجع لشاشة الانتظار لو القواعد رفضت
const boot = src.slice(src.indexOf("if(S.profile.waitlisted===true){"), src.indexOf("bootStage='app-open';"));
assert.ok(boot.includes('waitlistDue(S.profile)&&S.profile.banned!==true'), 'الشرط: مستحق ومش محظور');
assert.ok(boot.includes("{waitlisted:false}"), 'بيشيل العلامة');
assert.ok(boot.indexOf('showPendingScreen') > boot.indexOf('waitlistDue'), 'ولو ماقدرش يكمل على شاشة الانتظار');

// شاشة الانتظار: عدّاد + تحديث كل دقيقة
assert.ok(src.includes('حسابك هيتفعّل لوحده بعد ${left} دقيقة'), 'نص العدّاد للعميل');
assert.ok(src.includes('window._wlTimer=setInterval'), 'تحديث تلقائي كل دقيقة');

// recheckPending بيجرّب يفعّل نفسه لو مستحق
const re = src.slice(src.indexOf('window.recheckPending = async'), src.indexOf('window.activateWithCode'));
assert.ok(re.includes('waitlistDue(d)&&d.banned!==true'), 'بيجرّب التفعيل عند التحديث');
assert.ok(re.includes('باقي ${left} دقيقة'), 'وبيقول باقي كام');

// الأدمن: عدّاد + رفض
assert.ok(src.includes('هيتفعّل لوحده بعد ${wl} دقيقة'), 'عدّاد في قائمة الأدمن');
assert.ok(src.includes("onclick=\"rejectWaitlisted('${esc(u._id)}')\""), 'زرار رفض في قائمة الانتظار');
const rj = src.slice(src.indexOf('window.rejectWaitlisted = async'), src.indexOf('window.showPendingScreen = ()=>'));
assert.ok(rj.includes('banPatch('), 'الرفض = حظر');
assert.ok(rj.includes('waitlisted:false'), 'وبيشيل علامة الانتظار');
assert.ok(rj.includes('canBan(true,u,S.user.uid)'), 'نفس صلاحية الحظر');
assert.ok(rj.includes('logAudit'), 'بيتسجل في السجل');

// نسخة الكاش
assert.ok(/CACHE='alababak-services-v1([5-9][0-9])'/.test(sw), 'نسخة الكاش اتزودت');
