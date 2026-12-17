import assert from 'node:assert/strict';
import fs from 'node:fs';
const h=fs.readFileSync('./index.html','utf8');

// مكان واحد للينك صفحة فيسبوك (نفس اللي البانر بيستخدمه) وواحد لبوت تليجرام
assert.ok(h.includes("const FB_PAGE_URL='https://www.facebook.com/61596739178009';"),'لينك صفحة فيسبوك');
assert.ok(h.includes("const TG_BOT_URL='https://t.me/alababk_orders_bot';"),'لينك بوت تليجرام في مكان واحد');

// الزرارين اتشالوا من شاشة الدخول/التسجيل نهائيًا
const auth=h.slice(h.indexOf('<div id="authScreen"'),h.indexOf('<div id="guestScreen"'));
assert.ok(!auth.includes('followRow'),'مفيش صف متابعة في شاشة الدخول');
assert.ok(!auth.includes('تابعنا على فيسبوك'),'مفيش زرار فيسبوك في شاشة الدخول');
assert.ok(!auth.includes('بوت تليجرام'),'مفيش زرار تليجرام في شاشة الدخول');

// الزرارين في كارت المتابعة بعد التسجيل
const fn=h.slice(h.indexOf('function followRowHTML'),h.indexOf('function fbBannerHTML'));
assert.ok(fn.includes('href="${FB_PAGE_URL}"'),'زرار فيسبوك بياخد لينك الصفحة');
assert.ok(fn.includes('href="${TG_BOT_URL}"'),'زرار تليجرام بياخد لينك البوت');
assert.ok((fn.match(/target="_blank"/g)||[]).length===2,'الزرارين بيفتحوا في تاب جديد');
assert.ok(fn.includes('rel="noopener noreferrer"'),'rel آمن');
assert.ok(fn.includes('تابعنا على فيسبوك')&&fn.includes('بوت تليجرام'),'نصوص الزرارين');
assert.ok(fn.includes('class="follow-row"')&&fn.includes('@media (max-width:360px)'),'صف مرن بيلف على الشاشات الضيقة');
assert.ok(fn.includes('@media (prefers-reduced-motion:reduce)'),'احترام تقليل الحركة');
assert.ok(!/\d+\s*(جنيه|ج\b)|خصم|مجان/.test(fn),'مفيش أسعار ولا وعود');

// الكارت بيظهر مرة واحدة بس بعد التسجيل
const step=h.slice(h.indexOf('function maybeShowFollowStep()'),h.indexOf('function fbBannerHTML'));
assert.ok(step.includes("sessionStorage.getItem('followStepPending')"),'العلامة بتتقرأ');
const removeAt=step.indexOf("sessionStorage.removeItem('followStepPending')"), openAt=step.indexOf('UI.openModal(');
assert.ok(removeAt>0&&openAt>removeAt,'العلامة بتتشال قبل فتح الكارت (مرة واحدة)');
assert.ok(step.includes('${followRowHTML()}'),'الكارت فيه الزرارين');
assert.ok(step.includes('تمام، كمّل'),'فيه زرار إغلاق هادي');
assert.ok(h.includes("sessionStorage.setItem('followStepPending','1')"),'العلامة بتتحط لحظة التسجيل');
assert.equal((h.match(/sessionStorage\.setItem\('followStepPending','1'\)/g)||[]).length,2,'التسجيل بالإيميل وبجوجل الاتنين');
assert.ok(!h.includes("document.getElementById('followRow')"),'مفيش تعبئة قديمة لصف المتابعة');

// الكوبي: مفيش وعد إن البوت أو الصفحة بيوصلوا عروض أو وظايف — الكارت بيقول إنهم موجودين وبس
const card=step.slice(step.indexOf('UI.openModal('),step.indexOf('`),0);'));
assert.ok(!/عرض|عروض|وظيف|توصلك|هيوصلك|تلاقيها/.test(card),'مفيش وعد بعروض أو وظايف في كارت المتابعة');
assert.ok(card.includes('تقدر تتابعنا على فيسبوك وعلى بوت تليجرام'),'الكوبي الحالي: متابعة بس');

// الترتيب: خطوة الدعوة الأول، وكارت المتابعة بعدها — مش الاتنين مع بعض
assert.ok(h.includes('if(!maybeShowInviteStep()) maybeShowFollowStep();'),'الشل: الدعوة الأول وبعدها المتابعة');
const inv=h.slice(h.indexOf('function maybeShowInviteStep()'),h.indexOf('// لينك الدعوة (?ref=CODE)'));
assert.ok(inv.includes('return false;')&&inv.includes('return true;'),'خطوة الدعوة بتقول إذا ظهرت ولا لأ');
assert.ok(/skipInviteStep[\s\S]{0,200}afterInviteStep\(\)/.test(h),'إغلاق الدعوة بيفتح كارت المتابعة بعدها');
assert.ok(/shareInviteStep[\s\S]{0,200}afterInviteStep\(\)/.test(h),'مشاركة الدعوة بيفتح كارت المتابعة بعدها');

// مفيش شاشة انتظار خلاص على main (اتشالت في #492) — الكارت مش مربوط بيها
assert.ok(!h.includes("showPendingScreen"),'مفيش نداء لشاشة الانتظار');

// نسخة الكاش لازم تكون أعلى من اللي على main (v331)
const sw=fs.readFileSync('./sw.js','utf8');
const m=sw.match(/const CACHE='alababak-services-v(\d+)';/);
assert.ok(m&&Number(m[1])>=332,'نسخة الكاش v332 أو أعلى');
assert.ok(h.includes("import * as SignupCodes from '/signup-codes.js?v=sc-2';"),'import موديول كود التسجيل سايب زي ما هو (sc-2)');
console.log('follow-buttons: ok');
