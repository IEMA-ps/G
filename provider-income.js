// «تقرير الدخل» للمدرّس: كل دفعة بتتسجل (طالب + تاريخ + مبلغ + طريقة)، والتقرير بيجمع بالشهر وبالطالب.
// المحتوى في مجموعة providerPayments. البيانات بتشوفها صاحب النشاط والإدارة بس.
import {todayCairo, subState} from '/academy-subs.js?v=acsubs-1';
import {waNumber} from '/provider-students.js?v=stu-3';

export const METHODS=['كاش','فودافون كاش','انستاباي','تحويل بنكي','أخرى'];
export const MAX_AMOUNT=100000, MAX_NOTE=200;
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
export const isDate=d=>DATE_RE.test(String(d||''));
export const today=(now)=>todayCairo(now);
export const monthKey=d=>String(d||'').slice(0,7);
export const monthLabel=k=>{ const [y,m]=String(k||'').split('-'); return m?m+'/'+y:''; };

export function buildPaymentDoc({ownerId,studentId,date,amount,method,note},uid){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  if(!studentId) return {ok:false,error:'اختار الطالب'};
  const d=String(date||'').trim();
  if(!isDate(d)) return {ok:false,error:'التاريخ مش صحيح'};
  const amt=Math.round(Number(amount));
  if(!Number.isFinite(amt)||amt<=0) return {ok:false,error:'اكتب المبلغ'};
  if(amt>MAX_AMOUNT) return {ok:false,error:'المبلغ أكبر من الحد'};
  const nt=String(note||'').trim();
  if(nt.length>MAX_NOTE) return {ok:false,error:'الملاحظة أطول من '+MAX_NOTE+' حرف'};
  const mt=METHODS.includes(method)?method:'كاش';
  return {ok:true,data:{ownerId:String(ownerId),studentId:String(studentId),date:d,amount:amt,method:mt,note:nt,createdBy:String(uid||'')}};
}

// الأحدث الأول
export const sortPayments=rows=>(rows||[]).filter(Boolean).slice()
  .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));

export const totalOf=rows=>(rows||[]).reduce((t,r)=>t+(Number(r&&r.amount)||0),0);

// إجمالي شهر معيّن (افتراضيًا الشهر الحالي)
export const monthTotal=(rows,key)=>totalOf((rows||[]).filter(r=>r&&monthKey(r.date)===key));

// آخر N شهر بالترتيب من القديم للجديد (للرسمة)
export function monthlyTotals(rows,now,count=6){
  const base=String(today(now)||'').slice(0,7);
  const [y0,m0]=base.split('-').map(Number);
  const out=[];
  for(let i=count-1;i>=0;i--){
    const dt=new Date(Date.UTC(y0,m0-1-i,1));
    const key=dt.getUTCFullYear()+'-'+String(dt.getUTCMonth()+1).padStart(2,'0');
    out.push({key,label:monthLabel(key),total:monthTotal(rows,key)});
  }
  return out;
}

// إجمالي كل طالب
export function studentTotals(rows){
  const map={};
  for(const r of (rows||[])){ if(!r||!r.studentId) continue; map[r.studentId]=(map[r.studentId]||0)+(Number(r.amount)||0); }
  return map;
}

// الشهر اللي فات
export function prevMonthKey(now){
  const base=String(today(now)||'').slice(0,7);
  const [y,m]=base.split('-').map(Number);
  const dt=new Date(Date.UTC(y,m-2,1));
  return dt.getUTCFullYear()+'-'+String(dt.getUTCMonth()+1).padStart(2,'0');
}

// الطلاب اللي اشتراكهم خلص أو قرب يخلص (نفس منطق اشتراكات الطلاب)
export const unpaidStudents=(students,now)=>(students||[]).filter(s=>s&&subState(s.paidUntil,now)!=='OK');

// إيصال لولي الأمر: المبلغ والتاريخ وطريقة الدفع، من غير أي بيانات تانية
export function receiptText(payment,{studentName,providerName}={}){
  if(!payment) return '';
  const who=String(studentName||'').trim()||'الطالب';
  const d=isDate(payment.date)?payment.date.split('-').reverse().join('/'):'';
  const from=String(providerName||'').trim();
  return `إيصال دفع\n${who}${d?' — '+d:''}\nالمبلغ: ${payment.amount} ج.م${payment.method?' ('+payment.method+')':''}${from?'\n'+from:''}`.trim();
}
export const receiptWaLink=(phone,payment,opts)=>{
  const n=waNumber(phone);
  return n?'https://wa.me/'+n+'?text='+encodeURIComponent(receiptText(payment,opts)):'';
};
