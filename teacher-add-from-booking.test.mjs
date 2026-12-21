// زرار «ضيف للطلاب» في كارت الحجز عند المدرّس: فحص المكوّن والربط (من غير شبكة).
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
import * as Services from './services.js';

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// التاريخ لازم يكون النهاردة أو بعده (الجدول بيعرض الحجوزات الجاية بس) — بنحسبه بالقاهرة
const todayCairo=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
const booking={id:'bk1',status:'ACCEPTED',customerName:'كريم فؤاد',customerPhone:'01011112222',merchantName:'أ. محمد',serviceName:'حصة',date:todayCairo,time:'17:00'};

// 1) من غير opts: مفيش زرار (شاشة العميل وشاشة المدرّس العادي زي ما هي)
const plain=Services.bookingCardHTML(booking,esc,'provider');
assert.ok(!plain.includes('stuAddFromBooking'),'المفروض الزرار ميظهرش من غير opts');
// 2) العميل عمره ما يشوف الزرار
const asCust=Services.bookingCardHTML(booking,esc,'customer',{addStudent:true});
assert.ok(!asCust.includes('stuAddFromBooking'),'الزرار للمدرّس بس');
// 3) المدرّس مع addStudent: الزرار ظاهر وبيبعث id الحجز
const teacher=Services.bookingCardHTML(booking,esc,'provider',{addStudent:true});
assert.ok(teacher.includes('stuAddFromBooking'),'الزرار لازم يظهر للمدرّس');
assert.ok(teacher.includes("stuAddFromBooking('bk1')"),'الزرار بيبعت id الحجز');
assert.ok(teacher.includes('ضيف للطلاب'));
// باقي الكارت ما اتغيرش: القبول/الرفض والواتساب لسه موجودين
assert.ok(teacher.includes("setBookingStatus('bk1','DONE')"),'زرار «تم» لسه موجود');
assert.ok(teacher.includes('wa.me/201011112222'));
// 4) جدول المدرّس بيوصّل opts للكروت
const sched=Services.providerScheduleViewHTML([booking],esc,Date.now(),{addStudent:true});
assert.ok(sched.includes("stuAddFromBooking('bk1')"),'الجدول لازم يوصّل addStudent');
const schedNo=Services.providerScheduleViewHTML([booking],esc,Date.now());
assert.ok(!schedNo.includes('stuAddFromBooking'),'من غير opts مفيش زرار');

// 5) الربط في index.html
const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8');
assert.ok(/window\.stuAddFromBooking=async id=>/.test(html),'لازم يكون فيه window.stuAddFromBooking');
assert.ok(html.includes("Stu.studentFromBooking(b,S.students||[],mid,S.user.uid)"),'بيستخدم منطق الطالب من الحجز');
assert.ok(html.includes("collection(db,'providerStudents')"),'بيضيف في نفس المجموعة');
assert.ok(html.includes('stuIsTeacher(S.myMerchant)'),'بيتفعّل للمدرّس بس');
assert.ok(html.includes('{addStudent:teacher}'),'بيمرر الخيار للجدول');
assert.ok(html.includes("permMsg(e,'تعذّر الإضافة، حاول تاني.',28)"),'رسالة واضحة لو القواعد لسه متحدثتش');
// نسخ الملفات متزامنة (مفيش نسخة قديمة عالقة)
assert.ok(/import \* as Services from '\/services\.js\?v=svc-\d+';/.test(html),'نسخة services.js لازم تكون متزامنة (svc-N)');
assert.ok(html.includes("import * as Stu from '/provider-students.js?v=stu-3;'") || html.includes("lazyNS('/provider-students.js?v=stu-3')"));
assert.ok(!html.includes('svc-8'));
assert.ok(!html.includes('stu-2'));
// 6) كاش الـ service worker اتزق
const sw=fs.readFileSync('sw.js','utf8');
assert.ok(cacheVersion(sw)>=392,'لازم رفع نسخة الكاش');
console.log('teacher-add-from-booking: ok');
