// «ملاحظات التقدّم» للمدرّس: ملاحظة لكل طالب كل حصة (تاريخ + تقييم + كلام)، ورسالة جاهزة لولي الأمر.
// المحتوى في مجموعة providerNotes. البيانات بتشوفها صاحب النشاط والإدارة بس.
import {todayCairo} from '/academy-subs.js?v=acsubs-1';
import {waNumber} from '/provider-students.js?v=stu-3';

export const MAX_TEXT=400, MAX_NOTES=20;
export const RATINGS=[{v:1,label:'محتاج شغل كتير'},{v:2,label:'أقل من المتوقع'},{v:3,label:'متوسط'},{v:4,label:'كويس'},{v:5,label:'ممتاز'}];
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
export const isDate=d=>DATE_RE.test(String(d||''));
export const today=(now)=>todayCairo(now);
export const ratingLabel=v=>{ const r=RATINGS.find(x=>x.v===Number(v)); return r?r.label:''; };

// مستند الملاحظة: صاحب النشاط + الطالب + التاريخ + التقييم + الكلام
export function buildNoteDoc({ownerId,studentId,date,rating,text},uid){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  if(!studentId) return {ok:false,error:'اختار الطالب'};
  const d=String(date||'').trim();
  if(!isDate(d)) return {ok:false,error:'التاريخ مش صحيح'};
  const tx=String(text||'').trim().replace(/\s+/g,' ');
  if(tx.length<2) return {ok:false,error:'اكتب الملاحظة'};
  if(tx.length>MAX_TEXT) return {ok:false,error:'الملاحظة أطول من '+MAX_TEXT+' حرف'};
  const rt=Number(rating);
  if(!RATINGS.some(r=>r.v===rt)) return {ok:false,error:'التقييم لازم من ١ لـ٥'};
  return {ok:true,data:{ownerId:String(ownerId),studentId:String(studentId),date:d,rating:rt,text:tx,createdBy:String(uid||'')}};
}

// الأحدث الأول، ولو نفس اليوم نرتب بالتاريخ
export const sortNotes=rows=>(rows||[]).filter(Boolean).slice()
  .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));

export const notesOf=(rows,sid)=>(rows||[]).filter(r=>r&&r.studentId===String(sid||''));

// متوسط التقييمات + آخر تقييم
export function ratingSummary(rows){
  const list=(rows||[]).filter(r=>r&&Number(r.rating)>0);
  if(!list.length) return {avg:0,last:0,count:0};
  const sum=list.reduce((t,r)=>t+Number(r.rating),0);
  return {avg:Math.round(sum/list.length*10)/10,last:Number(list[0].rating),count:list.length};
}

// تقرير الطالب: عدد الملاحظات + المتوسط + آخر ٣ ملاحظات
export function studentReport(rows,sid){
  const list=sortNotes(notesOf(rows,sid));
  return {count:list.length,summary:ratingSummary(list),recent:list.slice(0,3)};
}

// رسالة واتساب لولي الأمر: آخر ملاحظة + التقييم + اسم المدرس، من غير أي مبلغ
export function noteText(note,{studentName,providerName}={}){
  const who=String(studentName||'').trim()||'الطالب';
  const from=String(providerName||'').trim();
  const d=note&&isDate(note.date)?note.date.split('-').reverse().join('/'):'';
  const rt=note?ratingLabel(note.rating):'';
  return `ملاحظة عن ${who}${d?' — '+d:''}\n${note&&note.text?note.text+'\n':''}${rt?'التقييم: '+rt+'\n':''}${from?from:''}`.trim();
}

export const noteWaLink=(phone,note,opts)=>{
  const n=waNumber(phone);
  return n?'https://wa.me/'+n+'?text='+encodeURIComponent(noteText(note,opts)):'';
};
