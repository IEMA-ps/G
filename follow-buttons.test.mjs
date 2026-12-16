import assert from 'node:assert/strict';
import fs from 'node:fs';
const h=fs.readFileSync('./index.html','utf8');

// مكان واحد للينك صفحة فيسبوك (نفس اللي البانر بيستخدمه) وواحد لبوت تليجرام
assert.ok(h.includes("const FB_PAGE_URL='https://www.facebook.com/61596739178009';"),'لينك صفحة فيسبوك');
assert.ok(h.includes("const TG_BOT_URL='https://t.me/alababk_orders_bot';"),'لينك بوت تليجرام في مكان واحد');

// الزرارين في شاشة التسجيل/الدخول: مكانهم في كارت التسجيل تحت زرار جوجل وقبل لينكات الشروط
const auth=h.slice(h.indexOf('<div id="authScreen"'),h.indexOf('<div id="guestScreen"'));
assert.ok(auth.includes('<div id="followRow"></div>'),'مكان زرين المتابعة في شاشة التسجيل');
const afterGoogle=auth.indexOf('id="googleLoginBtn"'), follow=auth.indexOf('<div id="followRow"></div>');
assert.ok(afterGoogle>0 && follow>afterGoogle,'الزرين تحت زرار جوجل');
assert.ok(!auth.slice(auth.indexOf('<form id="registerForm"'),auth.indexOf('</form>',auth.indexOf('<form id="registerForm"'))).includes('followRow'),'الزرين مش جوه خطوات التسجيل نفسها');

const fn=h.slice(h.indexOf('function followRowHTML'),h.indexOf('{const followBox'));
assert.ok(fn.includes('href="${FB_PAGE_URL}"'),'زرار فيسبوك بياخد لينك الصفحة');
assert.ok(fn.includes('href="${TG_BOT_URL}"'),'زرار تليجرام بياخد لينك البوت');
assert.ok((fn.match(/target="_blank"/g)||[]).length===2,'الزرارين بيفتحوا في تاب جديد');
assert.ok(fn.includes('rel="noopener noreferrer"'),'rel آمن');
assert.ok(fn.includes('تابعنا على فيسبوك')&&fn.includes('بوت تليجرام'),'نصوص الزرارين');
assert.ok(fn.includes('class="follow-row"')&&fn.includes('@media (max-width:360px)'),'صف مرن بيلف على الشاشات الضيقة');
assert.ok(fn.includes('@media (prefers-reduced-motion:reduce)'),'احترام تقليل الحركة');
// مفيش أسعار ولا وعود في الزرارين
assert.ok(!/\d+\s*(جنيه|ج\b)|خصم|مجان/.test(fn),'مفيش أسعار ولا وعود');

// التعبئة بتحصل مرة عند تحميل الموديول
assert.ok(h.includes("{const followBox=document.getElementById('followRow');if(followBox)followBox.innerHTML=followRowHTML();}"),'التعبئة');
console.log('follow-buttons: ok');
