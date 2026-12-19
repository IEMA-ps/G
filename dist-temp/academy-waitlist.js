// أكاديمية: قائمة انتظار الفرق — اللي مستني مكان في فريق مليان، وكود القيد يتنبعتله بضغطة.
// مفيش أي مبالغ في النصوص. البيانات في مجموعة academyWaitlist (محتاجة قواعد v41).
export const STATUS=['WAITING','INVITED','JOINED','DROPPED'];
export const STATUS_LABEL={WAITING:'مستني',INVITED:'اتبعتله كود',JOINED:'بقى لاعب',DROPPED:'مش مهتم'};
export const MAX_NAME=30, MAX_NOTE=200;
const PHONE_RE=/^\+?[0-9]{7,15}$/;

// تليفون للأرقام بس (بنشيل المسافات والشرطات)
export function normPhone(p){ return String(p||'').replace(/[^\d+]/g,''); }
export const phoneOk=p=>PHONE_RE.test(normPhone(p));

// مستند الانتظار (id بيتولد من السيرفر)
export function buildEntry({academyId,teamId,name,phone,note,status},uid){
  const nm=String(name||'').trim(), ph=normPhone(phone), nt=String(note||'').trim();
  const st=STATUS.includes(status)?status:'WAITING';
  if(!academyId||!teamId) return {ok:false,error:'الفريق مش معروف'};
  if(nm.length<2) return {ok:false,error:'اكتب اسم اللاعب'};
  if(nm.length>MAX_NAME) return {ok:false,error:'الاسم طويل أوي'};
  if(!phoneOk(ph)) return {ok:false,error:'رقم الواتساب مش صحيح'};
  if(nt.length>MAX_NOTE) return {ok:false,error:'الملاحظة طويلة أوي'};
  return {ok:true,data:{academyId:String(academyId),teamId:String(teamId),name:nm,phone:ph,note:nt,status:st,createdBy:String(uid||'')}};
}

// ترتيب: المستني الأول، بعدين اللي اتبعتله كود، بعدين الباقي — والأقدم الأول
export function sortEntries(list){
  const rank={WAITING:0,INVITED:1,JOINED:2,DROPPED:3};
  return (list||[]).filter(Boolean).slice().sort((a,b)=>
    (rank[a.status]??4)-(rank[b.status]??4)
    || Number(a.createdAt||0)-Number(b.createdAt||0)
    || String(a.name||'').localeCompare(String(b.name||''),'ar'));
}

// بحث بالاسم أو الرقم
export function filterEntries(list,q){
  const s=String(q||'').trim();
  if(!s) return (list||[]).filter(Boolean);
  return (list||[]).filter(e=>e&&(String(e.name||'').includes(s)||String(e.phone||'').includes(s)));
}

// عدّاد لكل حالة + المستني اللي بعده
export function countByStatus(list){
  const out={WAITING:0,INVITED:0,JOINED:0,DROPPED:0};
  for(const e of list||[]) if(e&&out[e.status]!==undefined) out[e.status]++;
  return out;
}
export const waitingCount=list=>countByStatus(list).WAITING;
export const nextInLine=list=>sortEntries(list).find(e=>e&&e.status==='WAITING')||null;

// أماكن فاضية في الفريق
export function placesLeft(team,players){
  const cap=Number((team&&team.capacity)||0);
  const taken=(players||[]).filter(p=>p&&p.teamId===(team&&team.id)&&p.status==='ACTIVE').length;
  return Math.max(0,cap-taken);
}

// نص رسالة كود القيد لولي الأمر: الاسم + الفريق + الكود بس
export function inviteText({playerName,academyName,teamName,code}={}){
  const name=String(playerName||'').trim(), acad=String(academyName||'').trim(), team=String(teamName||'').trim();
  const c=String(code||'').trim().toUpperCase();
  const parts=['أهلاً'];
  if(name) parts[0]+=`، ${name}`;
  let text=parts[0]+'.';
  if(acad) text+=` فيه مكان في ${acad}`;
  if(team) text+=` — فريق ${team}`;
  text+='.';
  if(c) text+=` كود القيد: ${c}.`;
  text+=' افتح التطبيق وسجّل اللاعب بالكود، والكود شغال لعدد محدود.';
  return text;
}
