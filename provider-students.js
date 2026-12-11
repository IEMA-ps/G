// «طلابي» للمدرّس: قائمة طلاب ثابتة عنده (اسم + واتساب + سنة دراسية + ملاحظة + مدفوع لحد إمتى).
// مش مرتبطة بحجز معيّن، وبتفضل زي ما هي بعد ما الحجز يخلص. المحتوى في مجموعة providerStudents (محتاجة قواعد v29).
// البيانات دي بتشوفها صاحب النشاط والإدارة بس — مفيش طالب أو متجر تاني بيشوفها.
import {GRADES, gradeOfBooking} from './services.js?v=svc-11';
import {todayCairo, daysUntil, subState, dueSoon, SUB_STATE_LABEL, SOON_DAYS} from './academy-subs.js?v=acsubs-1';
export const MAX_NAME=60, MAX_GRADE=30, MAX_NOTE=200;
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
// حالة الاشتراك بنفس منطق اشتراكات الأكاديمية: NONE مفيش تاريخ، EXPIRED فات، SOON قرب يخلص، OK شغال
export {subState, SUB_STATE_LABEL, todayCairo, daysUntil, SOON_DAYS};
export const dueStudents=(rows,now)=>dueSoon(rows,now);
export const isDue=(paidUntil,now)=>subState(paidUntil,now)!=='OK';
export const studentGrades=()=>GRADES;

// رقم واتساب مصري: 01xxxxxxxxx أو +201xxxxxxxxx أو 1xxxxxxxxx -> 201xxxxxxxxx (أرقام بس)
export function waNumber(phone){
  let d=String(phone||'').replace(/[^\d+]/g,'').replace(/^\+/,'');
  if(/^01\d{9}$/.test(d)) return '20'+d.slice(1);
  if(/^1\d{9}$/.test(d)) return '20'+d;
  if(/^201\d{9}$/.test(d)) return d;
  if(/^00201\d{9}$/.test(d)) return d.slice(2);
  return '';
}
export const phoneOk=phone=>waNumber(phone)!=='';
// أرقام بس، عشان اللي بيتخزن يطابق قاعدة القواعد (^\+?[0-9]{7,15}$)
export const normPhone=phone=>String(phone||'').replace(/[^\d+]/g,'');

// مستند الطالب. الـ id بيتولد من Firestore، والحقول بس اللي القواعد بتسمح بيها.
export function buildStudentDoc({ownerId,name,phone,grade,note,paidUntil,active},uid){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  const nm=String(name||'').trim().replace(/\s+/g,' ');
  if(nm.length<2) return {ok:false,error:'اكتب اسم الطالب'};
  if(nm.length>MAX_NAME) return {ok:false,error:'الاسم أطول من '+MAX_NAME+' حرف'};
  const ph=normPhone(phone);
  if(ph&&!phoneOk(ph)) return {ok:false,error:'رقم الواتساب مش صحيح'};
  const gr=String(grade||'').trim();
  if(gr.length>MAX_GRADE) return {ok:false,error:'السنة الدراسية أطول من اللازم'};
  const nt=String(note||'').trim();
  if(nt.length>MAX_NOTE) return {ok:false,error:'الملاحظة أطول من '+MAX_NOTE+' حرف'};
  const pd=String(paidUntil||'').trim();
  if(pd&&!DATE_RE.test(pd)) return {ok:false,error:'تاريخ الاشتراك مش صحيح'};
  return {ok:true,data:{ownerId:String(ownerId),name:nm,phone:ph,grade:gr,note:nt,paidUntil:pd,active:active!==false,createdBy:String(uid||'')}};
}

const keyOf=r=>{const p=waNumber(r&&r.phone);return p?'p:'+p:'n:'+String((r&&r.name)||'').trim();};
export const studentKey=keyOf;

// طالب واحد من حجز: نفس التحقق، وبيمنع إنه يتضاف مرتين (نفس الرقم، أو نفس الاسم لو مفيش رقم)
export function studentFromBooking(booking,existing,ownerId,uid){
  const b=booking||{}, name=String(b.customerName||'').trim().replace(/\s+/g,' ');
  if(name.length<2) return {ok:false,error:'الحجز مفيهوش اسم'};
  const row={name,phone:normPhone(b.customerPhone),grade:String(gradeOfBooking(b)||'').slice(0,MAX_GRADE)};
  if((existing||[]).some(r=>keyOf(r)===keyOf(row))) return {ok:false,error:'الطالب ده موجود في قائمتك بالفعل'};
  return buildStudentDoc({ownerId,name:row.name,phone:row.phone,grade:row.grade},uid);
}

// طلاب من حجوزات المدرّس اللي عنده بالفعل (الاسم والتليفون والسنة من الحجز)، من غير تكرار.
export function fromBookings(bookings,existing=[]){
  const seen=new Set((existing||[]).map(keyOf)), out=[];
  for(const b of (bookings||[])){
    const name=String((b&&b.customerName)||'').trim().replace(/\s+/g,' ');
    if(name.length<2||name.length>MAX_NAME) continue;
    const row={name,phone:normPhone(b&&b.customerPhone),grade:String(gradeOfBooking(b)||'').slice(0,MAX_GRADE),paidUntil:''};
    const k=keyOf(row);
    if(seen.has(k)) continue;
    seen.add(k); out.push(row);
  }
  return out;
}

// بحث بالاسم أو الرقم أو السنة (من غير حساسية لحالة الحروف)
export function searchStudents(rows,q){
  const t=String(q||'').trim().toLowerCase(), d=t.replace(/[^\d]/g,'');
  if(!t) return (rows||[]).slice();
  return (rows||[]).filter(r=>{
    if(!r) return false;
    const name=String(r.name||'').toLowerCase(), grade=String(r.grade||'').toLowerCase(), ph=String(r.phone||'');
    return name.includes(t)||grade.includes(t)||(d&&ph.includes(d));
  });
}

// الشغالين الأول وبعدهم الموقوفين، وكل واحد بالاسم
export function sortStudents(rows){
  return (rows||[]).filter(Boolean).slice().sort((a,b)=>{
    const aa=a.active===false?1:0, bb=b.active===false?1:0;
    return aa-bb || String(a.name||'').localeCompare(String(b.name||''),'ar');
  });
}

export const activeCount=rows=>(rows||[]).filter(r=>r&&r.active!==false).length;

// نص تذكير التجديد: اسم الطالب + اسم المدرّس + التاريخ بس. مفيش أي مبلغ ولا طلب دفع.
export function reminderText({studentName,providerName,paidUntil}){
  const nm=String(studentName||'').trim(), pv=String(providerName||'').trim();
  if(!DATE_RE.test(String(paidUntil||''))) return '';
  const [y,m,d]=paidUntil.split('-');
  return `أهلاً، اشتراك ${nm||'الطالب'} مع ${pv||'المدرّس'} مدفوع لحد ${d}/${m}/${y}. للتجديد كلمنا.`;
}
// لينك تذكير التجديد على واتساب (فاضي لو مفيش رقم صحيح أو مفيش تاريخ)
export function reminderWaLink(phone,{studentName,providerName,paidUntil}={}){
  const n=waNumber(phone); if(!n) return '';
  const text=reminderText({studentName,providerName,paidUntil});
  return text?'https://wa.me/'+n+'?text='+encodeURIComponent(text):'';
}
// لينك واتساب للطالب/ولي الأمر برسالة قصيرة فيها اسم المدرّس بس
export function studentWaLink(phone,{name,providerName}={}){
  const n=waNumber(phone); if(!n) return '';
  const nm=String(name||'').trim(), pv=String(providerName||'').trim();
  const text='أهلاً'+(nm?' '+nm:'')+'، معك'+(pv?' '+pv:'')+'.';
  return 'https://wa.me/'+n+'?text='+encodeURIComponent(text);
}
