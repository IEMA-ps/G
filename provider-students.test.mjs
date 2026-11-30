// «طلابي»: فحص منطق قائمة الطلاب (من غير شبكة ولا متصفح).
import assert from 'node:assert/strict';
import * as Stu from './provider-students.js';
import * as AcSubs from './academy-subs.js';

// نفس تحويل رقم الواتساب اللي مستخدم في اشتراكات الأكاديمية (مفيش نسختين مختلفتين)
for(const p of ['01012345678','+201012345678','201012345678','00201012345678','1012345678','0101 234 5678','','abc','12345','0223456789']){
  assert.equal(Stu.waNumber(p),AcSubs.waNumber(p),'اختلاف في تحويل الرقم: '+p);
}

// مستند الطالب: تنظيف وتحديد
let r=Stu.buildStudentDoc({ownerId:'m1',name:'  أحمد   علي ',phone:'0101 234 5678',grade:'ابتدائي - الصف الثالث',note:' متميز ',active:undefined},'u1');
assert.equal(r.ok,true);
assert.deepEqual(r.data,{ownerId:'m1',name:'أحمد علي',phone:'01012345678',grade:'ابتدائي - الصف الثالث',note:'متميز',paidUntil:'',active:true,createdBy:'u1'});
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أ',phone:''},'u1').ok,false,'اسم حرف واحد مرفوض');
assert.equal(Stu.buildStudentDoc({ownerId:'',name:'أحمد'},'u1').ok,false,'من غير نشاط مرفوض');
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أحمد',phone:'123'},'u1').ok,false,'رقم قصير مرفوض');
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أحمد',phone:'01012345678'},'u1').ok,true,'من غير سنة دراسية عادي');
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أ'.repeat(61)},'u1').ok,false,'اسم طويل مرفوض');
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أحمد',note:'ن'.repeat(201)},'u1').ok,false,'ملاحظة طويلة مرفوضة');
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أحمد',grade:'س'.repeat(31)},'u1').ok,false,'سنة طويلة مرفوضة');
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أحمد',active:false},'u1').data.active,false,'الإيقاف بيتحفظ');
// الحقول اللي بتتخزن كلها مسموحة في القواعد
const allowed=['ownerId','name','phone','grade','note','paidUntil','active','createdBy'];
assert.deepEqual(Object.keys(Stu.buildStudentDoc({ownerId:'m1',name:'أحمد'},'u1').data).sort(),allowed.slice().sort());

// من الحجوزات: من غير تكرار، والاسم والتليفون والسنة من الحجز
const note='السنة الدراسية: إعدادي - الصف الثاني\nالمادة: رياضة';
const bookings=[
  {customerName:'منة الله',customerPhone:'01011112222',note},
  {customerName:'منة الله',customerPhone:'+201011112222',note:'السنة الدراسية: ثانوي - الصف الأول'}, // نفس الرقم => تتجاهل
  {customerName:'يوسف',customerPhone:'',note:''},
  {customerName:'يوسف',customerPhone:'',note:''}, // نفس الاسم من غير رقم => تتجاهل
  {customerName:'  ',customerPhone:'01099998888'}, // اسم فاضي => تتجاهل
];
let rows=Stu.fromBookings(bookings,[]);
assert.equal(rows.length,2);
assert.deepEqual(rows[0],{name:'منة الله',phone:'01011112222',grade:'إعدادي - الصف الثاني',paidUntil:''});
assert.deepEqual(rows[1],{name:'يوسف',phone:'',grade:'',paidUntil:''});
// اللي موجود بالفعل مش بيتكرر
rows=Stu.fromBookings(bookings,[{name:'منة الله',phone:'201011112222'}]);
assert.deepEqual(rows.map(x=>x.name),['يوسف']);
// مفيش حجوزات
assert.deepEqual(Stu.fromBookings(null,[]),[]);

// البحث بالاسم أو الرقم أو السنة
const list=[{name:'منة الله',phone:'01011112222',grade:'إعدادي - الصف الثاني',active:true},{name:'يوسف حسن',phone:'',grade:'ثانوي - الصف الأول',active:false}];
assert.equal(Stu.searchStudents(list,'منة').length,1);
assert.equal(Stu.searchStudents(list,'يوسف').length,1);
assert.equal(Stu.searchStudents(list,'ثانوي').length,1);
assert.equal(Stu.searchStudents(list,'0101111').length,1);
assert.equal(Stu.searchStudents(list,'   ').length,2,'بحث فاضي بيرجع الكل');
assert.equal(Stu.searchStudents(list,'مش موجود').length,0);

// الترتيب: الشغالين الأول وبعدهم الموقوفين
assert.deepEqual(Stu.sortStudents(list).map(x=>x.name),['منة الله','يوسف حسن']);
assert.deepEqual(Stu.sortStudents([{name:'ب',active:false},{name:'أ',active:true}]).map(x=>x.name),['أ','ب']);
assert.equal(Stu.activeCount(list),1);

// لينك واتساب: رقم مصري صحيح + رسالة فيها الاسم واسم المدرّس
const link=Stu.studentWaLink('01011112222',{name:'منة الله',providerName:'أ. محمد'});
assert.ok(link.startsWith('https://wa.me/201011112222?text='),link);
const text=decodeURIComponent(link.split('text=')[1]);
assert.ok(text.includes('منة الله')&&text.includes('أ. محمد'),text);
assert.equal(Stu.studentWaLink('123',{name:'x'}),'','رقم غلط => مفيش لينك');

// مدفوع لحد: بيتحفظ لو تاريخ صحيح، وبيترفض لو غلط، وفاضي معناها «مفيش تاريخ»
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أحمد',paidUntil:'2026-12-05'},'u1').data.paidUntil,'2026-12-05');
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أحمد',paidUntil:'5/12/2026'},'u1').ok,false,'تاريخ بصيغة تانية مرفوض');
assert.equal(Stu.buildStudentDoc({ownerId:'m1',name:'أحمد',paidUntil:''},'u1').data.paidUntil,'');

// حالة الاشتراك بنفس منطق الأكاديمية
const now=Date.parse('2026-11-30T12:00:00+02:00');
assert.equal(Stu.subState('2026-12-20',now),'OK');
assert.equal(Stu.subState('2026-12-03',now),'SOON');
assert.equal(Stu.subState('2026-11-20',now),'EXPIRED');
assert.equal(Stu.subState('',now),'NONE');
assert.equal(Stu.isDue('2026-12-03',now),true);
assert.equal(Stu.isDue('2026-12-20',now),false);
const mixed=[{name:'أ',paidUntil:'2026-12-20'},{name:'ب',paidUntil:'2026-11-20'},{name:'ج',paidUntil:''},{name:'د',paidUntil:'2026-12-02'}];
assert.deepEqual(Stu.dueStudents(mixed,now).map(x=>x.name),['ب','د','ج'],'اللي خلص الأول وبعده قرب يخلص وبعده اللي ملوش تاريخ');

// نص التذكير: التاريخ بس من غير أي مبلغ
const txt=Stu.reminderText({studentName:'كريم فؤاد',providerName:'أ. محمد',paidUntil:'2026-12-05'});
assert.equal(txt,'أهلاً، اشتراك كريم فؤاد مع أ. محمد مدفوع لحد 05/12/2026. للتجديد كلمنا.');
assert.ok(!/(جنيه|EGP)/.test(txt),'مفيش مبالغ في نص التذكير');
assert.equal(Stu.reminderText({studentName:'x',paidUntil:''}),'','مفيش تاريخ => مفيش نص');
const rl=Stu.reminderWaLink('01011112222',{studentName:'كريم فؤاد',providerName:'أ. محمد',paidUntil:'2026-12-05'});
assert.ok(rl.startsWith('https://wa.me/201011112222?text='),rl);
assert.equal(Stu.reminderWaLink('',{studentName:'x',paidUntil:'2026-12-05'}),'','مفيش رقم => مفيش لينك');
assert.equal(Stu.reminderWaLink('01011112222',{studentName:'x',paidUntil:''}),'','مفيش تاريخ => مفيش لينك');
// السنين الدراسية هي نفسها اللي في شاشة الحجز
assert.ok(Stu.studentGrades().includes('ابتدائي - الصف الأول'));
assert.ok(Stu.studentGrades().length>=13);

// «ضيف للطلاب» من حجز: نفس التحقق، وبيمنع التكرار
const bk={id:'b1',customerName:'  كريم   فؤاد ',customerPhone:'0101 111 2222',note:'السنة الدراسية: ابتدائي - الصف الرابع'};
const b1=Stu.studentFromBooking(bk,[],'m1','u1');
assert.equal(b1.ok,true);
assert.equal(b1.data.name,'كريم فؤاد');
assert.equal(b1.data.phone,'01011112222');
assert.equal(b1.data.grade,'ابتدائي - الصف الرابع');
assert.equal(b1.data.ownerId,'m1');
assert.equal(b1.data.paidUntil,'','الطالب الجديد بيبدأ من غير تاريخ اشتراك');
assert.equal(b1.data.active,true);
assert.equal(Stu.studentFromBooking(bk,[{name:'اسم تاني',phone:'201011112222'}],'m1','u1').ok,false,'مكرر بنفس الرقم');
const noPhone={id:'b2',customerName:'سارة'};
assert.equal(Stu.studentFromBooking(noPhone,[],'m1','u1').ok,true,'من غير رقم عادي');
assert.equal(Stu.studentFromBooking(noPhone,[{name:'سارة'}],'m1','u1').ok,false,'من غير رقم التكرار بالاسم');
assert.equal(Stu.studentFromBooking({customerName:' '},[],'m1','u1').ok,false,'من غير اسم مرفوض');
assert.equal(Stu.studentFromBooking(null,[],'m1','u1').ok,false);
assert.equal(Stu.studentFromBooking({customerName:'أحمد',customerPhone:'123'},[],'m1','u1').ok,false,'رقم قصير مرفوض');
assert.equal(Stu.studentFromBooking(bk,[],'','u1').ok,false,'من غير نشاط مرفوض');
