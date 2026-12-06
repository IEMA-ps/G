// أكاديمية: متابعة حضور اللاعبين — نسبة الحضور من حصص مسجّلة + متابعة غياب بواتساب.
// مفيش أي مبالغ ولا طلب دفع في النصوص. البيانات من academyAttendance (المستند + records) بس.
export const WINDOW_DAYS=30, MAX_SESSIONS=8, LOW_RATE=70;
// عدد الحصص اللي بنقراها لحساب دورة الطالب (٤٠ حصة = ٥ دورات)
export const CYCLE_WINDOW=40;
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;

// آخر حصص فريق واحد، الأحدث الأول، بحد أقصى max
export function sessionsFor(sessions,teamId,max=MAX_SESSIONS){
  return (sessions||[])
    .filter(s=>s&&s.teamId===teamId&&DATE_RE.test(String(s.date||'')))
    .sort((a,b)=>String(b.date).localeCompare(String(a.date)))
    .slice(0,Math.max(0,max));
}

// entries = [{date,records:{playerId:present}}] -> {playerId:[{date,present}]}
export function collect(entries){
  const out={};
  for(const e of entries||[]){
    const date=String((e&&e.date)||'');
    if(!DATE_RE.test(date)) continue;
    const rec=(e&&e.records)||{};
    for(const pid of Object.keys(rec)){
      const present=rec[pid]===true;
      (out[pid]=out[pid]||[]).push({date,present});
    }
  }
  for(const pid of Object.keys(out)) out[pid].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  return out;
}

export const rateOf=(present,total)=>total>0?Math.round((present/total)*100):0;

// ملخص لاعب من صفوفه: عدد الأيام، الحضور، الغياب، النسبة، آخر غياب
export function summaryFor(rows){
  const list=(rows||[]).filter(r=>r&&DATE_RE.test(String(r.date||'')));
  const days=list.length, present=list.filter(r=>r.present===true).length;
  const absent=days-present;
  const lastAbsent=list.filter(r=>r.present!==true).map(r=>r.date).sort().pop()||'';
  return {days,present,absent,rate:rateOf(present,days),lastAbsent};
}

// ===== دورة الحصص: كل 8 حصص = دورة، والدورة الجديدة بتبدأ لوحدها =====
export const CYCLE_SIZE=8;
// rows=[{date,present}] (أي ترتيب) -> تقدّم اللاعب في الدورة الحالية
export function cycleOf(rows,size=CYCLE_SIZE){
  const list=(rows||[]).filter(r=>r&&DATE_RE.test(String(r.date||''))).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  const n=Math.max(1,Number(size)||CYCLE_SIZE);
  const done=list.length%n, cycle=Math.floor(list.length/n)+1;
  const current=done?list.slice(list.length-done):[];
  return {total:list.length,cycle,done,size:n,complete:list.length>0&&done===0,
    squares:Array.from({length:n},(_,i)=>current[i]?(current[i].present===true?'PRESENT':'ABSENT'):''),
    present:current.filter(r=>r.present===true).length,
    absent:current.filter(r=>r.present!==true).length};
}
export const cycleText=c=>`أتم ${c.done} من ${c.size}`;
export const cycleLabel=c=>`دورة ${c.cycle} · أتم ${c.done} من ${c.size}`;

// GOOD منتظم، LOW محتاج متابعة، NONE لسه مفيش حصص
export function stateOf(sum,lowRate=LOW_RATE){
  if(!sum||!sum.days) return 'NONE';
  return sum.rate>=lowRate?'GOOD':'LOW';
}
export const STATE_LABEL={NONE:'لسه مفيش حصص',GOOD:'منتظم',LOW:'محتاج متابعة'};

// ترتيب: المحتاج متابعة الأول، بعدين الأقل نسبة، بعدين الاسم
export function sortPlayers(list,lowRate=LOW_RATE){
  const rank=s=>{const st=stateOf(s,lowRate); return st==='LOW'?0:st==='NONE'?2:1;};
  return (list||[]).filter(Boolean).slice().sort((a,b)=>
    rank(a.sum)-rank(b.sum)
    || ((a.sum&&a.sum.rate)||0)-((b.sum&&b.sum.rate)||0)
    || String(a.name||'').localeCompare(String(b.name||''),'ar'));
}

// بحث بالاسم (فاضي = الكل)
export function filterPlayers(list,q){
  const s=String(q||'').trim();
  if(!s) return (list||[]).filter(Boolean);
  return (list||[]).filter(p=>p&&String(p.name||'').includes(s));
}

// نص متابعة الغياب: اسم اللاعب + التاريخ + النسبة، من غير أي مبلغ
export function followupText({playerName,academyName,date,rate}={}){
  const name=String(playerName||'').trim(), acad=String(academyName||'').trim();
  const d=String(date||'');
  const parts=[];
  if(name) parts.push(`أهلاً، ${name}`);
  else parts.push('أهلاً');
  if(DATE_RE.test(d)){ const [y,m,dd]=d.split('-'); parts.push(`غاب عن حصة ${dd}/${m}/${y}`); }
  else parts.push('غاب عن حصة');
  if(acad) parts.push(`في ${acad}`);
  const pct=Number(rate);
  let text=parts.join(' ')+'.';
  if(Number.isFinite(pct)&&pct>=0) text+=` نسبة الحضور آخر الفترة ${pct}%.`;
  return text+' لو فيه عذر كلمنا.';
}

// تاريخ للعرض d/m/y
export function fmtDate(date){
  const d=String(date||'');
  if(!DATE_RE.test(d)) return '';
  const [y,m,dd]=d.split('-');
  return `${dd}/${m}/${y}`;
}
