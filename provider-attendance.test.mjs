// فحص «الحضور» للمدرّس: مستند اليوم، الحالات، الإحصائيات، وربط الشاشة.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as A from './provider-attendance.js';

// 1) مستند اليوم
const ok=A.buildAttendanceDoc({ownerId:'m1',date:'2026-11-30',records:{s1:'PRESENT',s2:'ABSENT',s3:'LATE',s4:'WRONG'},uid:'u1',now:1234});
assert.equal(ok.ok,true);
assert.deepEqual(ok.data.records,{s1:'PRESENT',s2:'ABSENT',s3:'LATE'},'الحالات الغلط بتتشال');
assert.equal(ok.data.ownerId,'m1'); assert.equal(ok.data.updatedAt,1234); assert.equal(ok.data.updatedBy,'u1');
assert.equal(A.buildAttendanceDoc({ownerId:'',date:'2026-11-30'}).ok,false,'لازم صاحب نشاط');
assert.equal(A.buildAttendanceDoc({ownerId:'m1',date:'30/11/2026'}).ok,false,'التاريخ لازم YYYY-MM-DD');
assert.equal(A.buildAttendanceDoc({ownerId:'m1',date:'2026-11-30',records:null}).ok,true,'مفيش حالات = مستند فاضي عادي');
const big={}; for(let i=0;i<A.MAX_RECORDS+1;i++) big['s'+i]='PRESENT';
assert.equal(A.buildAttendanceDoc({ownerId:'m1',date:'2026-11-30',records:big}).ok,false,'حد أقصى للطلاب');
assert.equal(A.dayId('m1','2026-11-30'),'m1_2026-11-30');

// 2) تغيير الحالة (والضغط تاني بيشيلها)
let rec=A.setStatus({},'s1','PRESENT'); assert.deepEqual(rec,{s1:'PRESENT'});
rec=A.setStatus(rec,'s2','ABSENT'); assert.deepEqual(rec,{s1:'PRESENT',s2:'ABSENT'});
rec=A.setStatus(rec,'s1',''); assert.deepEqual(rec,{s2:'ABSENT'},'الضغط تاني بيشيل الحالة');
assert.deepEqual(A.setStatus({s1:'PRESENT'},'s1','XXX'),{},'حالة غير معروفة بتشال');

// 3) إحصائيات اليوم والنسبة
const st=A.statsOf({s1:'PRESENT',s2:'PRESENT',s3:'LATE',s4:'ABSENT'});
assert.deepEqual(st,{PRESENT:2,ABSENT:1,LATE:1,total:4});
assert.equal(A.rateOf({s1:'PRESENT',s2:'ABSENT'}),50);
assert.equal(A.rateOf({s1:'LATE',s2:'PRESENT'}),100,'المتأخر محسوب حاضر');
assert.equal(A.rateOf({}),0,'مفيش تسجيل = 0 من غير قسمة على صفر');

// 4) ملخص الطالب على الأيام
const days=[{date:'2026-11-29',records:{s1:'PRESENT'}},{date:'2026-11-30',records:{s1:'ABSENT',s2:'PRESENT'}},{date:'2026-11-28',records:{}}];
assert.deepEqual(A.studentStats(days,'s1'),{PRESENT:1,ABSENT:1,LATE:0,total:2,rate:50});
assert.deepEqual(A.studentStats(days,'s2'),{PRESENT:1,ABSENT:0,LATE:0,total:1,rate:100});
assert.deepEqual(A.studentStats(days,'nobody'),{PRESENT:0,ABSENT:0,LATE:0,total:0,rate:0});

// 5) آخر الأيام: الأحدث الأول وبحد أقصى
const many=Array.from({length:20},(_,i)=>({date:'2026-11-'+String(i+1).padStart(2,'0'),records:{}}));
const recent=A.recentDays(many,5);
assert.equal(recent.length,5); assert.equal(recent[0].date,'2026-11-20');
assert.equal(A.recentDays([{date:'bad'},{date:'2026-11-30'}]).length,1,'التواريخ الغلط بتتشال');

// 6) اسم اليوم والرسالة
assert.equal(A.dayLabel('2026-11-30'),'الاثنين 30/11');
assert.equal(A.dayLabel('2026-11-27'),'الجمعة 27/11');
const msg=A.absentText({studentName:'محمد',providerName:'مدرس برمجه',date:'2026-11-30'});
assert.ok(msg.includes('محمد')&&msg.includes('الاثنين 30/11')&&msg.includes('مدرس برمجه'));
assert.ok(!/\d{3,}/.test(msg.replace(/30\/11/,'')),'الرسالة مفيهاش أي مبلغ أو رقم');
assert.ok(A.absentWaLink('01012345678',{studentName:'محمد'}).startsWith('https://wa.me/201012345678?text='));
assert.equal(A.absentWaLink('',{studentName:'محمد'}),'','رقم غلط = مفيش لينك');

// 7) الربط في الشاشة
const html=fs.readFileSync('index.html','utf8');
assert.ok(html.includes("import * as Att from '/provider-attendance.js?v=att-1';"),'الموديول مش متحمّل');
assert.ok(html.includes('function attSectionHTML(){'),'شاشة الحضور مش موجودة');
assert.ok(html.includes("onclick=\"stuTabSet('att')\""),'تاب الحضور مش في شاشة طلابي');
assert.ok(html.includes("collection(db,'providerAttendance'),where('ownerId','==',mid)"),'الاشتراك مش على مجموعة الحضور');
assert.ok(html.includes("setDoc(doc(db,'providerAttendance',Att.dayId(mid,date)),r.data,{merge:true})"),'الحفظ مش بيدمج اليوم');
assert.ok(html.includes('محتاج قواعد v34'),'رسالة القواعد الناقصة مش موجودة');
// للمدرس بس: الشاشة جوه تاب «طلابي» اللي أصلاً متقفل على مدرسين
assert.ok(html.includes("if(stuIsTeacher(S.myMerchant)) navItems.splice(1,0,['m_students','fa-users','طلابي'])"));
const sw=fs.readFileSync('sw.js','utf8');
assert.ok(sw.includes("'/provider-attendance.js'"),'الملف مش في كاش الـSHELL');
assert.ok(/const CACHE='alababak-services-v1\d\d'/.test(sw),'نسخة الكاش لازم تتغير');
const frag=fs.readFileSync('firestore.v34.provider-attendance.fragment.rules','utf8');
assert.ok(frag.includes('match /providerAttendance/{aid}')&&frag.includes('ownsMerchant(resource.data.ownerId)'),'بلوك القواعد ناقص');
assert.ok(!/allow read: if signedIn\(\);\n/.test(frag),'ممنوع قراءة مفتوحة');
console.log('provider-attendance: ok');
