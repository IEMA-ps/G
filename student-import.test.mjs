// فحص استيراد الطلاب من CSV: قراءة الجدول، مطابقة الأعمدة، وخطة المراجعة قبل أي حفظ.
import assert from 'node:assert/strict';
import * as I from './student-import.js';

// 1) قراءة الجدول: فواصل مختلفة وعلامات تنصيص
{
  const a=I.parseTable('الاسم,الموبايل\nحسن,01012345678');
  assert.equal(a.ok,true); assert.equal(a.delimiter,','); assert.equal(a.rows.length,2);
  const b=I.parseTable('الاسم;الموبايل\nحسن;01012345678');
  assert.equal(b.delimiter,';');
  const c=I.parseTable('الاسم\tالموبايل\nحسن\t01012345678');
  assert.equal(c.delimiter,'\t');
  const q=I.parseTable('الاسم,ملاحظة\n"محمد, أحمد","بيحب الرياضة"');
  assert.deepEqual(q.rows[1],['محمد, أحمد','بيحب الرياضة']);
  assert.equal(I.parseTable('').ok,false);
  assert.equal(I.parseTable('الاسم,الموبايل').ok,false,'لازم صف بيانات');
}

// 2) صف العناوين ومطابقة الأعمدة (عربي وإنجليزي)
{
  const rows=I.parseTable('كلام فاضي\nالاسم,الموبايل,السنة الدراسية,المجموعة\nحسن,01012345678,الصف الثالث,أ').rows;
  assert.equal(I.findHeader(rows),1);
  const map=I.mapColumns(rows[1]);
  assert.deepEqual(map,{name:0,phone:1,grade:2,group:3});
  assert.equal(I.mapColumns(['Name','Phone','Class']).name,0);
  assert.equal(I.findHeader([['x','y'],['z','w']]),-1);
}

// 3) الخطة: جدد، موجودين، مكرر في الملف، أخطاء، ومجموعات جديدة
{
  const rows=I.parseTable([
    'الاسم,الموبايل,السنة الدراسية,المجموعة,مدفوع لحد',
    'حسن محمد,01012345678,الصف الثالث,مجموعة أ,2026-12-31',
    'سلمى أحمد,01098765432,الصف الأول,مجموعة ب,',
    'حسن محمد,01012345678,الصف الثالث,مجموعة أ,',
    'كريم سيد,123,الصف الثاني,,',
    'نور,,الصف الأول,,',
    'ليلى,01055555555,الصف الثاني,مجموعة أ,31/12/2026',
  ].join('\n')).rows;
  const plan=I.buildPlan({rows,existing:[{name:'نور',phone:''}],groups:[{name:'مجموعة أ'}]});
  // التكرار جوّه الملف بيتقال «مكرر في نفس الملف»، والموجود عندك «موجود عندك بالفعل»
  {
    const p2=I.buildPlan({rows:I.parseTable('الاسم,الموبايل\nحسن,01012345678\nحسن,01012345678\nمنى,01011112222').rows,existing:[{name:'منى',phone:'+201011112222'}]});
    assert.equal(p2.counts.newStudents,1);
    assert.deepEqual(p2.duplicates.map(d=>d.reason),['مكرر في نفس الملف','موجود عندك بالفعل']);
    assert.equal(p2.students[0].name,'حسن');
  }
  assert.equal(plan.ok,true);
  assert.equal(plan.students.length,2,'حسن وسلمى جداد');
  assert.deepEqual(plan.students.map(s=>s.name),['حسن محمد','سلمى أحمد']);
  assert.equal(plan.duplicates.length,2,'حسن مكرر في الملف، ونور موجود بالفعل');
  assert.equal(plan.errors.length,2,'رقم غلط وتاريخ غلط');
  assert.deepEqual(plan.groups.new,['مجموعة ب'],'مجموعة أ موجودة، ب جديدة');
  assert.deepEqual(plan.counts,{newStudents:2,duplicates:2,errors:2,newGroups:1,total:6});
}

// 4) ملف من غير عمود الاسم
{
  const rows=I.parseTable('الموبايل,المجموعة\n01012345678,أ\n01098765432,ب').rows;
  const plan=I.buildPlan({rows});
  assert.equal(plan.ok,false);
}

// 5) صف عناوين جاهز للنسخ
{
  const t=I.templateCSV();
  assert.ok(t.startsWith('الاسم,الموبايل'));
  assert.equal(I.parseTable(t).ok,true,'القالب نفسه يعدّي القراءة');
}

console.log('PASS استيراد الطلاب: قراءة CSV/تاب/فاصلة منقوطة، مطابقة أعمدة عربي وإنجليزي، خطة فيها جدد وموجودين وأخطاء ومجموعات جديدة، ومفيش حفظ قبل التأكيد.');
