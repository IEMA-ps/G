// استيراد طلاب من ملف إكسل/CSV: قراءة الجدول، مطابقة الأعمدة، وخطة مراجعة قبل أي حفظ.
// مفيش أي كتابة على قاعدة البيانات هنا — الدوال دي بترجع خطة بس، والحفظ بيحصل بعد تأكيد صاحب النشاط.
// نفس قواعد provider-students.js بالظبط (اسم ٦٠ حرف، ملاحظة ٢٠٠، رقم واتساب مصري).
// مكتوبة هنا عشان الموديول ده يفضل مستقل من غير سلسلة استيراد.
export const MAX_NAME=60, MAX_NOTE=200;
export function normPhone(phone){ return String(phone||'').replace(/[^\d+]/g,''); }
export function waNumber(phone){
  let d=String(phone||'').replace(/[^\d+]/g,'').replace(/^\+/,'');
  if(/^01\d{9}$/.test(d)) return '20'+d.slice(1);
  if(/^1\d{9}$/.test(d)) return '20'+d;
  if(/^201\d{9}$/.test(d)) return d;
  if(/^00201\d{9}$/.test(d)) return d.slice(2);
  return '';
}
export const phoneOk=phone=>waNumber(phone)!=='';
export const studentKey=r=>{ const p=waNumber(r&&r.phone); return p?'p:'+p:'n:'+String((r&&r.name)||'').trim(); };

export const MAX_ROWS=500;
export const MAX_FILE=300000; // حروف الملف
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;

// أسماء الأعمدة المقبولة (عربي وإنجليزي)
export const LABELS={
  name:['الاسم','اسم الطالب','اسم','الطالب','name','student','student name','full name'],
  phone:['الموبايل','الهاتف','التليفون','الرقم','رقم الموبايل','رقم الهاتف','phone','mobile','whatsapp','tel'],
  grade:['الصف','السنة','السنة الدراسية','المستوى','grade','class','level'],
  group:['المجموعة','الفصل','الحلقة','group','team'],
  paidUntil:['مدفوع','مدفوع لحد','الاشتراك','تاريخ الاشتراك','paid','paid until','subscription'],
  note:['ملاحظة','ملاحظات','note','notes','comment']
};
export const COLUMN_LABEL={name:'الاسم',phone:'الموبايل',grade:'السنة الدراسية',group:'المجموعة',paidUntil:'مدفوع لحد',note:'ملاحظة'};
const KEY_ORDER=['name','phone','grade','group','paidUntil','note'];
export const norm=s=>String(s||'').normalize('NFKC').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim().toLowerCase();

// تقسيم سطر واحد مع دعم علامات التنصيص
function splitLine(line,delimiter){
  const out=[]; let cur='', quoted=false;
  for(let i=0;i<line.length;i++){
    const ch=line[i];
    if(quoted){
      if(ch==='"'){ if(line[i+1]==='"'){ cur+='"'; i++; } else quoted=false; }
      else cur+=ch;
    }else if(ch==='"'){ quoted=true; }
    else if(ch===delimiter){ out.push(cur); cur=''; }
    else cur+=ch;
  }
  out.push(cur);
  return out.map(c=>c.trim());
}

// قراءة الجدول: بيكتشف الفاصل لوحده (فاصلة، فاصلة منقوطة، أو تاب)
export function parseTable(text){
  const raw=String(text||'').replace(/\r\n?/g,'\n');
  if(!raw.trim()) return {ok:false,error:'الصق صفوف الملف أو ارفع الملف الأول.'};
  if(raw.length>MAX_FILE) return {ok:false,error:'الملف كبير أوي. قسّمه على ملفين.'};
  const lines=raw.split('\n').filter(l=>l.trim()!=='');
  if(lines.length<2) return {ok:false,error:'لازم صف عناوين وصف طالب واحد على الأقل.'};
  if(lines.length>MAX_ROWS+5) return {ok:false,error:'الملف أكبر من '+MAX_ROWS+' صف. قسّمه على أكتر من ملف.'};
  const first=lines[0];
  const score=d=>(first.split(d).length-1);
  const delimiter=[',',';','\t'].sort((a,b)=>score(b)-score(a))[0];
  return {ok:true,rows:lines.map(l=>splitLine(l,delimiter)),delimiter};
}

// صف العناوين: أول ٥ صفوف فيها عمودين معروفين على الأقل
export function findHeader(rows){
  const list=Array.isArray(rows)?rows:[];
  for(let i=0;i<Math.min(5,list.length);i++){
    const known=list[i].filter(cell=>KEY_ORDER.some(k=>LABELS[k].some(l=>norm(l)===norm(cell)))).length;
    if(known>=2) return i;
  }
  return -1;
}

// مطابقة الأعمدة: بترجع {name:idx, phone:idx, ...}
export function mapColumns(headerRow){
  const map={};
  (headerRow||[]).forEach((cell,idx)=>{
    const c=norm(cell);
    for(const key of KEY_ORDER){
      if(map[key]!==undefined) continue;
      if(LABELS[key].some(l=>norm(l)===c)){ map[key]=idx; break; }
    }
  });
  return map;
}

const cellOf=(row,idx)=>idx===undefined||idx<0?'':String(row[idx]==null?'':row[idx]).trim();

// خطة الاستيراد: مين جديد، مين موجود، إيه المجموعات الجديدة، وأنهي صف فيه مشكلة
export function buildPlan({rows,existing=[],groups=[],maxRows=MAX_ROWS}={}){
  const list=Array.isArray(rows)?rows:[];
  const headerAt=findHeader(list);
  if(headerAt<0) return {ok:false,error:'مش لاقي صف عناوين. لازم يكون فيه عمود «الاسم» و«الموبايل» على الأقل.'};
  const map=mapColumns(list[headerAt]);
  if(map.name===undefined) return {ok:false,error:'مفيش عمود «الاسم» في العناوين.'};
  const dataRows=list.slice(headerAt+1);
  if(!dataRows.length) return {ok:false,error:'مفيش صفوف بيانات تحت العناوين.'};
  if(dataRows.length>maxRows) return {ok:false,error:'عدد الصفوف أكبر من '+maxRows+'.'};
  const existingKeys=new Set((existing||[]).filter(Boolean).map(r=>studentKey(r)));
  const existingGroupNames=new Set((groups||[]).filter(Boolean).map(g=>norm(g.name)));
  const seen=new Set();
  const students=[],duplicates=[],errors=[];
  const groupNames=[];
  dataRows.forEach((row,i)=>{
    const line=headerAt+2+i;
    const name=cellOf(row,map.name).replace(/\s+/g,' ');
    const rawPhone=cellOf(row,map.phone);
    const grade=cellOf(row,map.grade).slice(0,30);
    const group=cellOf(row,map.group).replace(/\s+/g,' ').slice(0,60);
    const paidUntil=cellOf(row,map.paidUntil);
    const note=cellOf(row,map.note).slice(0,MAX_NOTE);
    if(!name&&!rawPhone&&!group) return; // صف فاضي
    if(name.length<2){ errors.push({line,reason:'الاسم ناقص أو قصير'}); return; }
    if(name.length>MAX_NAME){ errors.push({line,reason:'الاسم أطول من '+MAX_NAME+' حرف'}); return; }
    const phone=normPhone(rawPhone);
    if(phone&&!phoneOk(phone)){ errors.push({line,reason:'رقم الموبايل مش صحيح: '+rawPhone}); return; }
    if(paidUntil&&!DATE_RE.test(paidUntil)){ errors.push({line,reason:'تاريخ «مدفوع لحد» مش مفهوم: '+paidUntil+' — اكتبه بالشكل 2026-12-31 (سنة-شهر-يوم)'}); return; }
    const key=studentKey({name,phone});
    if(seen.has(key)){ duplicates.push({line,name,reason:'مكرر في نفس الملف'}); return; }
    seen.add(key);
    if(existingKeys.has(key)){ duplicates.push({line,name,reason:'موجود عندك بالفعل'}); return; }
    if(group&&!groupNames.includes(group)) groupNames.push(group);
    students.push({line,name,phone,grade,group,paidUntil,note});
  });
  const newGroups=groupNames.filter(g=>!existingGroupNames.has(norm(g)));
  return {ok:true,map,headerAt,students,duplicates,errors,
    groups:{all:groupNames,new:newGroups,existing:groupNames.filter(g=>existingGroupNames.has(norm(g)))},
    counts:{newStudents:students.length,duplicates:duplicates.length,errors:errors.length,newGroups:newGroups.length,total:dataRows.length}};
}

// «1 طالب» / «2 طالبين» / «3 طلاب» / «11 طالب»
export const studentsWord=n=>{ const k=Math.abs(Number(n)||0)%100; if(k===1) return 'طالب'; if(k===2) return 'طالبين'; return (k>=3&&k<=10)?'طلاب':'طالب'; };

// صف عناوين جاهز للنسخ (عشان صاحب النشاط يبدأ منه)
export const templateCSV=()=>'الاسم,الموبايل,السنة الدراسية,المجموعة,مدفوع لحد,ملاحظة\nحسن محمد,01012345678,الصف الثالث,مجموعة أ,2026-12-31,\n';
