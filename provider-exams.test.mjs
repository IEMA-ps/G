// «امتحانات المدرس»: فحص المنطق (بناء الامتحان، نسخة الطالب، التصحيح، الرسالة) من غير شبكة.
import assert from 'node:assert/strict';
import * as Ex from './provider-exams.js';
import * as Stu from './provider-students.js';

const Q=[{t:'2+2 كام؟',o:['3','4','5'],a:1},{t:'عاصمة مصر',o:['القاهرة','الجيزة'],a:0}];

// 0) رقم الواتساب: نفس تحويل «طلابي» بالظبط (الموديول مستقل، بس التحويل لازم يتطابق)
for(const p of ['01012345678','+201012345678','201012345678','00201012345678','1012345678','','abc','123']){
  assert.equal(Ex.waNumber(p),Stu.waNumber(p),'اختلاف في تحويل الرقم: '+p);
}

// 1) بناء الامتحان
const d=Ex.buildExamDoc({ownerId:'m1',title:'  امتحان   شهر ',subject:'رياضة',date:'2026-12-05',questions:Q},'u1');
assert.equal(d.ok,true);
assert.equal(d.data.title,'امتحان شهر');
assert.equal(d.data.questions.length,2);
assert.deepEqual(d.data.questions[0],{t:'2+2 كام؟',o:['3','4','5'],a:1});
assert.equal(d.data.createdBy,'u1');
assert.equal(d.data.code,'');
// أخطاء واضحة بالعربي
const errs=[
  [{title:'x'},'اكتب اسم الامتحان'],
  [{title:'امتحان',date:'05-12-2026'},'التاريخ مش صحيح'],
  [{title:'امتحان',questions:[]},'ضيف سؤال واحد على الأقل'],
  [{title:'امتحان',questions:[{t:'س',o:['1','2'],a:0}]},'السؤال 1: اكتب نص السؤال'],
  [{title:'امتحان',questions:[{t:'سؤال',o:['1'],a:0}]},'السؤال 1: محتاج اختيارين على الأقل'],
  [{title:'امتحان',questions:[{t:'سؤال',o:['1','2','3','4','5'],a:0}]},'السؤال 1: أقصى 4 اختيارات'],
  [{title:'امتحان',questions:[{t:'سؤال',o:['1','2'],a:5}]},'السؤال 1: حدد الإجابة الصح'],
];
for(const [patch,msg] of errs){
  const r=Ex.buildExamDoc({ownerId:'m1',title:'امتحان',subject:'',date:'2026-12-05',questions:Q,...patch},'u1');
  assert.equal(r.ok,false,JSON.stringify(patch));
  assert.equal(r.error,msg,JSON.stringify(patch));
}
assert.equal(Ex.buildExamDoc({ownerId:'',title:'امتحان',date:'2026-12-05',questions:Q},'u1').ok,false,'من غير نشاط مرفوض');

// 2) نسخة الطالب: مفيش إجابات صح خالص
const pub=Ex.publicExam(d.data,'e1','ABC234');
assert.equal(pub.maxScore,2);
assert.equal(pub.code,undefined);assert.deepEqual(Object.keys(pub).sort(),['active','date','examId','maxScore','ownerId','questions','subject','title']);
assert.equal(pub.active,true);
for(const q of pub.questions){ assert.deepEqual(Object.keys(q).sort(),['o','t'],'نسخة الطالب فيها حقل زيادة'); }
assert.ok(!JSON.stringify(pub).includes('"a"'),'الإجابة الصح اتسرّبت لنسخة الطالب');

// 3) التصحيح
assert.deepEqual(Ex.grade(d.data,[1,0]),{correct:2,total:2,percent:100,wrong:0});
assert.deepEqual(Ex.grade(d.data,[0,null]),{correct:1,total:2,percent:50,wrong:1});
assert.deepEqual(Ex.grade(d.data,[]),{correct:0,total:2,percent:0,wrong:2},'من غير إجابات = صفر');
assert.equal(Ex.grade({questions:[]},[]).percent,0,'امتحان فاضي ميكسرش');

// 4) ملخص الامتحان
const subs=[{studentName:'منة',answers:[1,0]},{studentName:'كريم',answers:[1,1]},{studentName:'سلمى',answers:[0,0]}];
const st=Ex.examStats(d.data,subs);
assert.equal(st.count,3); assert.equal(st.best,2); assert.equal(st.avg,1.3); assert.equal(st.top,'منة');
assert.deepEqual(Ex.examStats(d.data,[]),{count:0,avg:0,best:0,top:''});

// 5) الكود واللينك
const code=Ex.makeCode(()=>0);
assert.equal(code.length,Ex.CODE_LEN);
assert.ok(/^[A-HJ-NP-Z2-9]+$/.test(code),'الكود من غير حروف متشابهة: '+code);
assert.equal(Ex.shareLink(''),'');
assert.equal(Ex.shareLink('ABC234'),'https://3alababk.com/?exam=ABC234');
const txt=Ex.shareText(d.data,'ABC234','أ. محمد');
assert.ok(txt.includes('https://3alababk.com/?exam=ABC234')&&txt.includes('ABC234')&&txt.includes('رياضة'));

// 6) رسالة النتيجة لولي الأمر: درجة وتاريخ بس، من غير أي مبلغ
const w=Ex.examWaText({exam:d.data,studentName:'منة الله',score:2,total:2,providerName:'أ. محمد'});
assert.equal(w,'نتيجة امتحان امتحان شهر (رياضة) - 05/12/2026: منة الله جاب 2 من 2 - أ. محمد.');
assert.ok(!/(جنيه|EGP|ج\.م)/.test(w),'مفيش مبالغ في رسالة النتيجة');
assert.equal(Ex.examWaText({exam:d.data,studentName:'منة',score:''}),'','من غير درجة مفيش رسالة');
const link=Ex.examWaLink('01011112222',{exam:d.data,studentName:'منة',score:2,total:2,providerName:'أ. محمد'});
assert.ok(link.startsWith('https://wa.me/201011112222?text='),link);
assert.equal(Ex.examWaLink('',{exam:d.data,studentName:'منة',score:2,total:2}),'','من غير رقم مفيش لينك');

// 7) الترتيب
const sorted=Ex.sortExams([{id:'a',date:'2026-11-01'},{id:'b',date:'2026-12-01'},{id:'c',date:'2026-11-01'}]);
assert.deepEqual(sorted.map(x=>x.id),['b','c','a']);
console.log('provider-exams: ok');

// اختيار فاضي في النص: الإجابة الصح لازم تفضل على نفس الاختيار بعد حذف الفاضي
{
  const base={ownerId:'m1',title:'امتحان',subject:'',date:'2026-12-05'};
  const r1=Ex.buildExamDoc({...base,questions:[{t:'سؤال؟',o:['','ب','ج'],a:2}]},'u1');
  assert.equal(r1.ok,true); assert.deepEqual(r1.data.questions[0].o,['ب','ج']); assert.equal(r1.data.questions[0].a,1);
  const r2=Ex.buildExamDoc({...base,questions:[{t:'سؤال؟',o:['أ','','ج'],a:1}]},'u1');
  assert.equal(r2.ok,false); assert.match(r2.error,/فاضي/);
  const r3=Ex.buildExamDoc({...base,questions:[{t:'سؤال؟',o:['أ','ب','ج'],a:2}]},'u1');
  assert.equal(r3.data.questions[0].a,2);
  console.log('provider-exams: empty-option index ok');
}
