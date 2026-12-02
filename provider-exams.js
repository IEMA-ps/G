// «امتحانات» المدرّس: المدرس بيكتب الأسئلة والإجابات الصح، والطالب بيحلها من لينك/كود، والتصحيح تلقائي في تطبيق المدرس.
// الإجابات الصح بتفضل في providerExams (المدرس والإدارة بس)، والطالب بيقرا examPublic: نفس الأسئلة من غير الإجابات.
// التسليم في examSubmissions: مستند واحد لكل طالب+امتحان (create بس => محاولة واحدة). المحتوى محتاج قواعد v30.

export const MAX_TITLE=60, MAX_SUBJECT=30, MAX_Q=50, MAX_Q_TEXT=300, MAX_OPT=4, MIN_OPT=2, MAX_OPT_TEXT=120, CODE_LEN=6;
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
const CODE_CHARS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // من غير 0/O و1/I عشان الكود يتقرا بالتليفون

// رقم واتساب مصري (نفس تحويل «طلابي» بالظبط، بس الموديول ده مستقل بنفسه)
export function waNumber(phone){
  let d=String(phone||'').replace(/[^\d+]/g,'').replace(/^\+/,'');
  if(/^01\d{9}$/.test(d)) return '20'+d.slice(1);
  if(/^1\d{9}$/.test(d)) return '20'+d;
  if(/^201\d{9}$/.test(d)) return d;
  if(/^00201\d{9}$/.test(d)) return d.slice(2);
  return '';
}

// سؤال فاضي (اختيار من متعدد: ٢ اختيارات على الأقل، والإجابة الصح رقمها في a)
export const newQuestion=()=>({t:'',o:['',''],a:0});
export const isAnswerIndex=(q,i)=>Number.isInteger(i)&&i>=0&&i<(q&&q.o?q.o.length:0);

// مستند الامتحان (فيه الإجابات الصح). التحقق كله هنا وكمان في القواعد.
export function buildExamDoc({ownerId,title,subject,date,questions},uid){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  const t=String(title||'').trim().replace(/\s+/g,' ');
  if(t.length<2) return {ok:false,error:'اكتب اسم الامتحان'};
  if(t.length>MAX_TITLE) return {ok:false,error:'اسم الامتحان طويل'};
  const sb=String(subject||'').trim().replace(/\s+/g,' ');
  if(sb.length>MAX_SUBJECT) return {ok:false,error:'اسم المادة طويل'};
  const d=String(date||'').trim();
  if(!DATE_RE.test(d)) return {ok:false,error:'التاريخ مش صحيح'};
  const qs=Array.isArray(questions)?questions:[];
  if(!qs.length) return {ok:false,error:'ضيف سؤال واحد على الأقل'};
  if(qs.length>MAX_Q) return {ok:false,error:'عدد الأسئلة كبير'};
  const out=[];
  for(let i=0;i<qs.length;i++){
    const q=qs[i]||{}, qt=String(q.t||'').trim().replace(/\s+/g,' ');
    if(qt.length<2) return {ok:false,error:'السؤال '+(i+1)+': اكتب نص السؤال'};
    if(qt.length>MAX_Q_TEXT) return {ok:false,error:'السؤال '+(i+1)+': النص طويل'};
    const rawOpts=(Array.isArray(q.o)?q.o:[]).map(o=>String(o||'').trim().replace(/\s+/g,' '));
    const opts=rawOpts.filter(o=>o!=='');
    if(opts.length<MIN_OPT) return {ok:false,error:'السؤال '+(i+1)+': محتاج اختيارين على الأقل'};
    if(opts.length>MAX_OPT) return {ok:false,error:'السؤال '+(i+1)+': أقصى '+MAX_OPT+' اختيارات'};
    if(opts.some(o=>o.length>MAX_OPT_TEXT)) return {ok:false,error:'السؤال '+(i+1)+': اختيار طويل'};
    const a0=Number(q.a);
    if(!Number.isInteger(a0)||a0<0||a0>=rawOpts.length) return {ok:false,error:'السؤال '+(i+1)+': حدد الإجابة الصح'};
    if(rawOpts[a0]==='') return {ok:false,error:'السؤال '+(i+1)+': الإجابة الصح اختيارها فاضي'};
    const a=rawOpts.slice(0,a0).filter(o=>o!=='').length;
    out.push({t:qt,o:opts,a});
  }
  return {ok:true,data:{ownerId:String(ownerId),title:t,subject:sb,date:d,questions:out,code:'',createdBy:String(uid||'')}};
}

// النسخة اللي بتوصل للطالب: نفس الأسئلة من غير الإجابات الصح
export function publicExam(exam,examId,code){
  const qs=((exam&&exam.questions)||[]).map(q=>({t:String(q.t||''),o:(q.o||[]).map(o=>String(o))}));
  // مفيش حقل code هنا: رقم المستند هو الكود، وقاعدة examPublic.create (v30+) بتسمح بحقول محددة من غير code
  return {examId:String(examId||''),ownerId:String((exam&&exam.ownerId)||''),
    title:String((exam&&exam.title)||''),subject:String((exam&&exam.subject)||''),date:String((exam&&exam.date)||''),
    maxScore:qs.length,questions:qs,active:true};
}

// كود المشاركة: ٦ حروف/أرقام من غير المتشابهات
export function makeCode(rand){
  const r=typeof rand==='function'?rand:Math.random;
  let s='';
  for(let i=0;i<CODE_LEN;i++) s+=CODE_CHARS[Math.floor(r()*CODE_CHARS.length)%CODE_CHARS.length];
  return s;
}
export const shareLink=(code,base='https://3alababk.com')=>code?base+'/?exam='+encodeURIComponent(code):'';
export function shareText(exam,code,providerName){
  const e=exam||{};
  if(!code||!e.title) return '';
  const lines=[`امتحان ${String(e.title).trim()}${e.subject?' ('+String(e.subject).trim()+')':''}${e.date?' - '+fmtDate(e.date):''}`,
    `الحل من اللينك: ${shareLink(code)}`, 'الكود: '+code];
  if(providerName) lines.push(String(providerName).trim());
  return lines.join('\n');
}
export const shareWaLink=(phone,exam,code,providerName)=>{
  const n=waNumber(phone), txt=shareText(exam,code,providerName);
  return n&&txt?'https://wa.me/'+n+'?text='+encodeURIComponent(txt):'';
};

// تصحيح: answers مصفوفة أرقام (أو null/فاضي لسؤال من غير إجابة)
export function grade(exam,answers){
  const qs=(exam&&exam.questions)||[], given=Array.isArray(answers)?answers:[];
  let correct=0;
  qs.forEach((q,i)=>{ if(Number(given[i])===Number(q.a)) correct++; });
  const total=qs.length;
  return {correct,total,percent:total?Math.round((correct/total)*100):0,wrong:total-correct};
}

// ملخص الامتحان: عدد اللي سلّموا، المتوسط، الأعلى، والأول
export function examStats(exam,subs){
  const rows=(subs||[]).map(s=>grade(exam,s&&s.answers)).filter(Boolean);
  if(!rows.length) return {count:0,avg:0,best:0,top:''};
  const best=Math.max(...rows.map(r=>r.correct));
  const topRow=(subs||[])[rows.findIndex(r=>r.correct===best)];
  return {count:rows.length,avg:Math.round((rows.reduce((a,r)=>a+r.correct,0)/rows.length)*10)/10,best,top:String((topRow&&topRow.studentName)||'')};
}

export const examLabel=e=>{ const t=String((e&&e.title)||'').trim(), sb=String((e&&e.subject)||'').trim(); return sb?t+' · '+sb:t; };
export const fmtDate=d=>String(d||'').split('-').reverse().join('/');
export const sortExams=list=>(list||[]).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.id||'').localeCompare(String(a.id||'')));
export const sortSubs=list=>(list||[]).slice().sort((a,b)=>String(a.studentName||'').localeCompare(String(b.studentName||''),'ar'));

// رسالة النتيجة لولي الأمر: الامتحان والتاريخ والدرجة بس، من غير أي بيانات تانية
export function examWaText({exam,studentName,score,total,providerName}={}){
  const e=exam||{};
  if(!e.title||score===null||score===undefined||score==='') return '';
  const head=`نتيجة امتحان ${String(e.title).trim()}${e.subject?' ('+String(e.subject).trim()+')':''}${e.date?' - '+fmtDate(e.date):''}`;
  return `${head}: ${String(studentName||'').trim()} جاب ${Number(score)} من ${Number(total)||((e.questions||[]).length)}${providerName?' - '+String(providerName).trim():''}.`;
}
export function examWaLink(phone,opts){
  const n=waNumber(phone), txt=examWaText(opts);
  return n&&txt?'https://wa.me/'+n+'?text='+encodeURIComponent(txt):'';
}
