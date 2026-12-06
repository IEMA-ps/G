// «الحضور» للمدرّس: تسجيل حضور الطلاب يوم بيوم (حضر / غاب / متأخر) + نسبة الحضور لكل طالب.
// المحتوى في مجموعة providerAttendance، مستند لكل يوم: {ownerId, date, records:{studentId:STATUS}}.
// البيانات بتشوفها صاحب النشاط والإدارة بس — مفيش طالب أو مقدم خدمة تاني بيشوفها.
import {todayCairo} from './academy-subs.js?v=acsubs-1';
import {waNumber} from './provider-students.js?v=stu-3';

export const STATUS={PRESENT:'حضر',ABSENT:'غاب',LATE:'متأخر'};
export const STATUS_KEYS=['PRESENT','ABSENT','LATE'];
export const MAX_RECORDS=300;
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;

export const isDate=d=>DATE_RE.test(String(d||''));
export const today=(now)=>todayCairo(now);
export const dayId=(mid,date)=>String(mid||'')+'_'+String(date||'');
export const statusLabel=s=>STATUS[s]||'';

// مستند اليوم. نفس التحقق اللي في القواعد: صاحب النشاط، تاريخ صح، وحد أقصى للطلاب.
export function buildAttendanceDoc({ownerId,date,records,uid,now}){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  const d=String(date||'').trim();
  if(!isDate(d)) return {ok:false,error:'التاريخ مش صحيح'};
  const clean={};
  const src=records&&typeof records==='object'?records:{};
  for(const [sid,st] of Object.entries(src)){
    if(!sid||!STATUS_KEYS.includes(st)) continue;
    clean[String(sid)]=st;
  }
  if(Object.keys(clean).length>MAX_RECORDS) return {ok:false,error:'عدد الطلاب أكبر من الحد'};
  return {ok:true,data:{ownerId:String(ownerId),date:d,records:clean,updatedAt:Number(now)||Date.now(),updatedBy:String(uid||'')}};
}

// تغيير حالة طالب في اليوم (بترجع نسخة جديدة، من غير تعديل الأصل)
export function setStatus(records,sid,status){
  const out={...(records||{})};
  if(!sid) return out;
  if(!STATUS_KEYS.includes(status)) delete out[sid];
  else out[sid]=status;
  return out;
}

// إحصائيات اليوم: كام حضر / غاب / متأخر من إجمالي الطلاب اللي عليهم حالة
export function statsOf(records){
  const s={PRESENT:0,ABSENT:0,LATE:0,total:0};
  for(const st of Object.values(records||{})){
    if(!STATUS_KEYS.includes(st)) continue;
    s[st]++; s.total++;
  }
  return s;
}

// نسبة الحضور: اللي حضر أو اتأخر محسوبين حاضرين، والغياب لوحده بيقلل النسبة
export const rateOf=records=>{
  const s=statsOf(records);
  return s.total?Math.round((s.PRESENT+s.LATE)*100/s.total):0;
};

// ملخص طالب واحد على كل الأيام المحمّلة
export function studentStats(days,sid){
  const out={PRESENT:0,ABSENT:0,LATE:0,total:0,rate:0};
  for(const day of (days||[])){
    const st=day&&day.records?day.records[sid]:'';
    if(!STATUS_KEYS.includes(st)) continue;
    out[st]++; out.total++;
  }
  out.rate=out.total?Math.round((out.PRESENT+out.LATE)*100/out.total):0;
  return out;
}

// آخر N يوم فيها تسجيل (الأحدث الأول)
export const recentDays=(days,n=30)=>(days||[])
  .filter(d=>d&&isDate(d.date))
  .sort((a,b)=>String(b.date).localeCompare(String(a.date)))
  .slice(0,n);

// اسم اليوم بالعربي من تاريخ YYYY-MM-DD
export function dayLabel(date){
  const d=String(date||'');
  if(!isDate(d)) return d;
  const [y,m,dd]=d.split('-').map(Number);
  const names=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const dt=new Date(Date.UTC(y,m-1,dd));
  return names[dt.getUTCDay()]+' '+dd+'/'+m;
}

// ===== دورة الحصص: كل 8 حصص = دورة، والدورة الجديدة بتبدأ لوحدها =====
export const CYCLE_SIZE=8;
// كل حصص الطالب المسجّلة (حضر/غاب/متأخر) من الأقدم للأحدث. الحصة بتتحسب لما تتسجل بأي حالة.
export function studentSessions(days,sid){
  return (days||[])
    .filter(d=>d&&isDate(d.date))
    .sort((a,b)=>String(a.date).localeCompare(String(b.date)))
    .map(d=>({date:String(d.date),status:((d.records||{})[sid]||'')}))
    .filter(x=>STATUS_KEYS.includes(x.status));
}
// تقدّم الطالب في الدورة الحالية: كام حصة اتسجلت، رقم الدورة، ومربعات الحصص
export function cycleOf(days,sid,size=CYCLE_SIZE){
  const all=studentSessions(days,sid);
  const n=Math.max(1,Number(size)||CYCLE_SIZE);
  const done=all.length%n;
  const cycle=Math.floor(all.length/n)+1;
  const current=done?all.slice(all.length-done):[];
  return {total:all.length,cycle,done,size:n,complete:all.length>0&&done===0,
    squares:Array.from({length:n},(_,i)=>current[i]?current[i].status:''),
    present:current.filter(x=>x.status!=='ABSENT').length,
    absent:current.filter(x=>x.status==='ABSENT').length};
}
export const cycleText=c=>`أتم ${c.done} من ${c.size}`;
// اللي بيتعرض على الشاشة: رقم الدورة الأول وبعده التقدم، عشان مفيش تناقض
export const cycleLabel=c=>`دورة ${c.cycle} · أتم ${c.done} من ${c.size}`;

// رسالة غياب لولي الأمر: اسم الطالب والتاريخ بس، من غير أي مبالغ
export function absentText({studentName,providerName,date}={}){
  const who=String(studentName||'').trim()||'الطالب';
  const from=String(providerName||'').trim();
  const when=isDate(date)?dayLabel(date):'';
  return `غياب ${who}${when?' — '+when:''}\n${from?from+'\n':''}لو فيه عذر، ابعتلي هنا.`;
}

export function absentWaLink(phone,opts){
  const n=waNumber(phone);
  return n?'https://wa.me/'+n+'?text='+encodeURIComponent(absentText(opts)):'';
}
