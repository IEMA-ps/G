// شاشات مالك الأكاديمية (مرحلة 2): فرق + أكواد تعيين الكباتن. مخفية ورا academiesEnabled.
// الحقول هنا بتطابق قواعد Firestore (firestore.academy.fragment.rules) بالظبط. createdAt بيتحط من الخادم في index.html.
import { ACADEMY_SPORTS, ACADEMY_AGES } from '/services.js?v=svc-10';
export const DAYS=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
export const MAX_SLOTS=14,STAFF_DAYS=7;
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const CODE_RE=/^[A-Z2-9]{6}$/;
export function newCode(rand=Math.random){let s='';for(let i=0;i<6;i++)s+=ALPHA[Math.floor(rand()*ALPHA.length)%ALPHA.length];return s;}
export const normCode=c=>String(c||'').trim().toUpperCase();
// لينك قيد اللاعبين: بيفتح التطبيق والكود متعبّي جاهز (?ac=CODE)
export const ENROLL_BASE='https://3alababk.com/';
export const AC_CODE_KEY='alababk.acCode';
export function enrollLink(code){
  const c=normCode(code);
  return CODE_RE.test(c)?ENROLL_BASE+'?ac='+c:ENROLL_BASE;
}
// الكود الجاي من اللينك (?ac=) — بيرجّع '' لو مش صالح
export function codeFromSearch(search){
  try{ const c=normCode(new URLSearchParams(String(search||'')).get('ac')); return CODE_RE.test(c)?c:''; }catch(e){ return ''; }
}
// رسالة واتساب لولي الأمر: اسم الأكاديمية والفريق واللينك (من غير أي مبالغ)
export function enrollShareText({code,academyName,teamName}={}){
  const c=normCode(code);
  if(!CODE_RE.test(c)) return '';
  const acad=String(academyName||'').trim(), team=String(teamName||'').trim();
  let where='';
  if(team&&acad) where=` في فريق ${team} — ${acad}`;
  else if(team) where=` في فريق ${team}`;
  else if(acad) where=` — ${acad}`;
  return `أهلاً، لتقييد اللاعب${where}: افتح اللينك ده وكمّل البيانات (كود القيد ${c}). ${enrollLink(c)}`;
}
const TIME_RE=/^([01]\d|2[0-3]):[0-5]\d$/;
// بيرجّع مواعيد صالحة بس: يوم من القايمة + من/إلى بصيغة HH:MM والنهاية بعد البداية، من غير تكرار
export function cleanSchedule(list){
  const out=[],seen=new Set();
  for(const x of Array.isArray(list)?list:[]){
    const day=String(x&&x.day||''),from=String(x&&x.from||''),to=String(x&&x.to||'');
    if(!DAYS.includes(day)||!TIME_RE.test(from)||!TIME_RE.test(to)||to<=from)continue;
    const k=day+from+to; if(seen.has(k))continue; seen.add(k);
    out.push({day,from,to}); if(out.length>=MAX_SLOTS)break;
  }
  return out;
}
export function scheduleLabel(s){return (s||[]).map(x=>`${x.day} من ${x.from} إلى ${x.to}`).join('، ');}
// بيرجّع {ok,error} أو {ok:true,data} جاهز للكتابة (من غير createdAt)
export function buildTeam(f,academyId,active=true){
  const name=String(f&&f.name||'').trim(),sport=String(f&&f.sport||'').trim(),ageGroup=String(f&&f.ageGroup||'').trim();
  const capacity=Number(f&&f.capacity);
  if(!name||name.length>40)return {ok:false,error:'اكتب اسم الفريق (لحد ٤٠ حرف)'};
  if(!ACADEMY_SPORTS.includes(sport))return {ok:false,error:'اختار الرياضة'};
  if(!ACADEMY_AGES.includes(ageGroup))return {ok:false,error:'اختار فئة السن'};
  if(!Number.isInteger(capacity)||capacity<1||capacity>200)return {ok:false,error:'السعة من ١ لـ ٢٠٠'};
  const raw=Array.isArray(f&&f.schedule)?f.schedule:[];
  const schedule=cleanSchedule(raw);
  if(schedule.length!==raw.filter(x=>x&&(x.day||x.from||x.to)).length)return {ok:false,error:'في ميعاد ناقص أو النهاية قبل البداية'};
  return {ok:true,data:{academyId,name,sport,ageGroup,capacity,active:!!active,schedule}};
}
// كود تعيين كابتن: استخدام واحد، ٧ أيام. الخادم بيرفض لو الانتهاء بعد ٧ أيام من وقته، فبنطرح هامش ١٠ دقايق لفرق الساعة.
export function buildStaffInvite(academyId,uid,now){
  return {academyId,createdBy:uid,expiresAt:Math.floor(now)+STAFF_DAYS*86400000-600000,usedBy:null,usedAt:null,revoked:false};
}
// أدوار الطاقم: coach (كابتن) و admin (إداري). الكود بدون role بيتعامل ككابتن (توافق مع قواعد v22).
export const STAFF_ROLES=['coach','admin'];
export const STAFF_ROLE_LABEL={coach:'كابتن',admin:'إداري'};
export const normInviteRole=r=>r==='admin'?'admin':'coach';
// كود تعيين إداري: نفس شروط كود الكابتن + خانة role='admin' (محتاج قواعد v23)
export function buildAdminInvite(academyId,uid,now){
  return {...buildStaffInvite(academyId,uid,now),role:'admin'};
}
export function inviteState(inv,now){
  if(!inv)return 'ACTIVE';
  if(inv.usedBy)return 'USED';
  if(inv.revoked)return 'REVOKED';
  if(Number(inv.expiresAt)<=now)return 'EXPIRED';
  return 'ACTIVE';
}
export const INVITE_LABEL={ACTIVE:'شغال',USED:'اتستخدم',REVOKED:'ملغي',EXPIRED:'منتهي'};
export const daysLeft=(inv,now)=>Math.max(0,Math.ceil((Number(inv.expiresAt)-now)/86400000));

// كود قيد اللاعبين: كود واحد لكل فريق، maxUses = الأماكن المتاحة (المالك بيحددها)، لحد ٣٠ يوم (هامش ١٠ دقايق لفرق الساعة).
export const TEAM_CODE_DAYS=30,MAX_USES=200;
export function buildTeamInvite(team,academyId,uid,now,maxUses,days=TEAM_CODE_DAYS){
  const m=Number(maxUses),d=Math.min(TEAM_CODE_DAYS,Math.max(1,Math.floor(Number(days)||TEAM_CODE_DAYS)));
  if(!team||!team.id)return {ok:false,error:'اختار فريق'};
  if(!Number.isInteger(m)||m<1||m>MAX_USES)return {ok:false,error:'عدد الأماكن من ١ لـ ٢٠٠'};
  return {ok:true,data:{teamId:team.id,academyId,createdBy:uid,expiresAt:Math.floor(now)+d*86400000-600000,maxUses:m,usedCount:0,revoked:false}};
}
// كود القيد الشغال للفريق (لو في أكتر من واحد بنختار الأحدث انتهاءً)
export function activeTeamInvite(invites,teamId,now){
  return (invites||[]).filter(i=>i.teamId===teamId&&!i.revoked&&Number(i.expiresAt)>now).sort((a,b)=>b.expiresAt-a.expiresAt)[0]||null;
}
export const placesLeft=inv=>inv?Math.max(0,Number(inv.maxUses)-Number(inv.usedCount||0)):0;
// عدد المقيدين الشغالين في فريق (الأطفال بالاسم الأول بس، مفيش بيانات تانية هنا)
export const enrolledCount=(players,teamId)=>(players||[]).filter(x=>x.teamId===teamId&&x.status==='ACTIVE').length;
// الأماكن المقترحة = السعة - المقيدين (مش أقل من ١)
export const suggestedPlaces=(team,players)=>Math.max(1,Math.min(MAX_USES,Number(team.capacity||1)-enrolledCount(players,team.id)));

// ===== الكابتن: استخدام كود التعيين =====
// بيرجّع {ok:true} أو {ok:false,error}. inv = مستند staffInvites أو null لو الكود مش موجود.
export function checkRedeem(code,inv,now){
  if(!CODE_RE.test(normCode(code)))return {ok:false,error:'الكود مش صحيح'};
  if(!inv)return {ok:false,error:'الكود مش موجود'};
  const st=inviteState(inv,now);
  if(st==='USED')return {ok:false,error:'الكود ده اتستخدم قبل كده'};
  if(st==='REVOKED')return {ok:false,error:'الكود اتلغى. اطلب كود جديد من الأكاديمية'};
  if(st==='EXPIRED')return {ok:false,error:'الكود انتهى. اطلب كود جديد من الأكاديمية'};
  return {ok:true};
}
export const staffDocId=(uid,academyId)=>uid+'_'+academyId;
// مستند الطاقم: الدور من الكود (coach أو admin)، والاسم من الحساب (١-٦٠ حرف). addedAt بيتحط من الخادم.
export function buildStaffDoc(uid,academyId,name,code,role){
  const n=String(name||'').trim().slice(0,60);
  if(!n)return {ok:false,error:'اكتب اسمك في حسابك الأول'};
  return {ok:true,data:{academyId,uid,role:normInviteRole(role),name:n,active:true,code:normCode(code)}};
}
// قايمة اللاعبين للكابتن: اسم أول + فئة سن بس، مرتبة بالاسم
export const captainRoster=(players,teamId)=>(players||[]).filter(x=>x.teamId===teamId&&x.status==='ACTIVE').map(x=>({id:x.id,firstName:x.firstName,ageGroup:x.ageGroup})).sort((a,b)=>String(a.firstName).localeCompare(String(b.firstName),'ar'));

// ===== ولي الأمر: قيد لاعب بكود الفريق (بيانات الطفل: اسم أول + فئة سن + ولي الأمر + موافقة بس) =====
export const FIRST_NAME_MAX=30;
export function checkEnrollCode(code,inv,now){
  if(!CODE_RE.test(normCode(code)))return {ok:false,error:'الكود مش صحيح'};
  if(!inv)return {ok:false,error:'الكود مش موجود'};
  if(inv.revoked)return {ok:false,error:'الكود اتلغى. كلم الأكاديمية'};
  if(Number(inv.expiresAt)<=now)return {ok:false,error:'الكود انتهى. كلم الأكاديمية'};
  if(Number(inv.usedCount||0)>=Number(inv.maxUses))return {ok:false,error:'الفريق مكتمل، كلم الأكاديمية'};
  return {ok:true};
}
// بيرجّع {ok,id,data} للّاعب. id = كود_عدد-الاستخدامات-قبل-القيد (القواعد بتفرضه). createdAt من الخادم.
export function buildPlayer(code,inv,form,uid){
  const c=normCode(code),firstName=String(form&&form.firstName||'').trim(),ageGroup=String(form&&form.ageGroup||'');
  if(!firstName)return {ok:false,error:'اكتب الاسم الأول للاعب'};
  if(firstName.length>FIRST_NAME_MAX)return {ok:false,error:'الاسم طويل (الاسم الأول بس)'};
  if(!ACADEMY_AGES.includes(ageGroup))return {ok:false,error:'اختار فئة السن'};
  if(!(form&&form.consent===true))return {ok:false,error:'لازم توافق إنك ولي أمر اللاعب'};
  return {ok:true,id:c+'_'+Number(inv.usedCount||0),data:{academyId:inv.academyId,teamId:inv.teamId,firstName,ageGroup,parentUid:uid,status:'ACTIVE',code:c,consent:true}};
}
export const parentLinkId=(teamId,uid)=>teamId+'_'+uid;
export const parentLinkData=(inv,code,uid)=>({teamId:inv.teamId,academyId:inv.academyId,parentUid:uid,code:normCode(code)});

// ===== الحضور والأعداد =====
export const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
// تاريخ اليوم بتوقيت القاهرة بصيغة YYYY-MM-DD (القواعد بتقبل ±٧ أيام من وقت الخادم)
export function todayStr(now,tz='Africa/Cairo'){return new Date(now).toLocaleDateString('en-CA',{timeZone:tz});}
export const sessionId=(teamId,date)=>teamId+'_'+date;
// آخر n يوم (الأحدث الأول) بتاريخ القاهرة
export function lastDays(now,n){const out=[];for(let i=0;i<n;i++)out.push(todayStr(now-i*86400000));return out;}
export function buildSession(team,academyId,uid,date){
  if(!team||!team.id)return {ok:false,error:'اختار فريق'};
  if(!DATE_RE.test(String(date||'')))return {ok:false,error:'التاريخ مش صحيح'};
  return {ok:true,id:sessionId(team.id,date),data:{teamId:team.id,academyId,date,createdBy:uid,present:0,absent:0}};
}
// فتح حصة: ننشئ مستند الحصة. لو الإنشاء اترفض (غالبًا لأنها موجودة بالفعل) نتأكد بقراية سجلاتها. مفيش قراية للمستند الناقص.
export async function ensureSession({create,probe}){
  try{ await create(); return {ok:true,created:true}; }
  catch(e){ try{ await probe(); return {ok:true,created:false}; }catch(e2){ return {ok:false,error:e2}; } }
}
// سجل حاضر/غايب للاعب. markedAt بيتحط من الخادم.
export const buildRecord=(playerId,present,uid)=>({playerId,present:present===true,markedBy:uid});
// records = {playerId:true|false}. اللي مش معلّم مش بيتحسب لا حاضر ولا غايب.
export function countRecords(records,rosterIds){
  let present=0,absent=0; const ids=rosterIds||Object.keys(records||{});
  for(const id of ids){ if(records&&records[id]===true)present++; else if(records&&records[id]===false)absent++; }
  return {present,absent};
}
// ملخص فريق من مستندات الحصص: عدد الحصص، إجمالي الحاضرين، آخر حصة
export function summarizeSessions(sessions,teamId){
  const mine=(sessions||[]).filter(x=>x.teamId===teamId).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  return {sessions:mine.length,totalPresent:mine.reduce((n,x)=>n+Number(x.present||0),0),last:mine[0]?{date:mine[0].date,present:Number(mine[0].present||0),absent:Number(mine[0].absent||0)}:null};
}
// سجل حضور ابن واحد: rows=[{date,present|null}] (null = مفيش تسجيل) -> الأيام المسجلة بس، الأحدث الأول
export const childHistory=rows=>(rows||[]).filter(r=>r&&typeof r.present==='boolean').sort((a,b)=>String(b.date).localeCompare(String(a.date)));

// ===== حضور المدربين (قواعد v23): المدرب يسجّل لنفسه، الإداري يأكد، المالك يعدّل في أي وقت =====
// النافذة: تفتح قبل بداية الحصة بـ١٠ دقايق وتقفل بعد نهايتها بـ٣٠ دقيقة، بتوقيت القاهرة.
export const COACH_OPEN_BEFORE_MS=10*60000,COACH_CLOSE_AFTER_MS=30*60000;
export const DAY_IDX={'الأحد':0,'الاثنين':1,'الثلاثاء':2,'الأربعاء':3,'الخميس':4,'الجمعة':5,'السبت':6};
const WD_EN={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
// تاريخ اليوم ورقم يوم الأسبوع بتوقيت القاهرة (الأحد=0 .. السبت=6)
export function cairoParts(now,tz='Africa/Cairo'){
  const d=new Date(now);
  const date=d.toLocaleDateString('en-CA',{timeZone:tz});
  const wd=new Intl.DateTimeFormat('en-US',{timeZone:tz,weekday:'short'}).format(d);
  return {date,dayIdx:WD_EN[wd]};
}
// تحويل وقت حائطي بتوقيت القاهرة (YYYY-MM-DD + HH:MM) لـ epoch مللي ثانية، بدون مكتبات
export function cairoEpoch(dateStr,hm,tz='Africa/Cairo'){
  const [y,m,dd]=String(dateStr||'').split('-').map(Number);
  const [hh,mm]=String(hm||'').split(':').map(Number);
  if(!y||!m||!dd||isNaN(hh)||isNaN(mm))return NaN;
  const guess=Date.UTC(y,m-1,dd,hh,mm);
  const fmt=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
  const p={}; for(const x of fmt.formatToParts(new Date(guess))) p[x.type]=x.value;
  const shown=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);
  return guess-(shown-guess);
}
// ميعاد الفريق النهاردة (بتوقيت القاهرة) أو null لو مفيش
export function todaySlot(team,now,tz='Africa/Cairo'){
  const {dayIdx}=cairoParts(now,tz);
  const name=Object.keys(DAY_IDX).find(k=>DAY_IDX[k]===dayIdx);
  return (team&&Array.isArray(team.schedule)?team.schedule:[]).find(x=>x&&x.day===name)||null;
}
// أيام تدريب الفريق كنص للعرض (من غير تكرار)
export const teamDaysLabel=team=>[...new Set(((team&&team.schedule)||[]).map(x=>x&&x.day).filter(Boolean))].join('، ');
// هل النهاردة فيه حصة للفريق؟ {ok,slot,days} — «حصة النهاردة» بتظهر في أيام التدريب بس
export function sessionToday(team,now,tz='Africa/Cairo'){
  const slot=todaySlot(team,now,tz);
  return {ok:!!slot,slot,days:teamDaysLabel(team)};
}
// نافذة تسجيل/تأكيد حضور المدرب لفريق النهاردة: {ok,openAt,closeAt,slot,date} أو {ok:false,error}
export function coachWindow(team,now,tz='Africa/Cairo'){
  const {date}=cairoParts(now,tz);
  const slot=todaySlot(team,now,tz);
  if(!slot)return {ok:false,error:'مفيش حصة للفريق النهاردة'};
  const openAt=cairoEpoch(date,slot.from,tz)-COACH_OPEN_BEFORE_MS;
  const closeAt=cairoEpoch(date,slot.to,tz)+COACH_CLOSE_AFTER_MS;
  if(!(now>=openAt))return {ok:false,error:'التسجيل يفتح قبل الحصة بـ١٠ دقايق ('+slot.from+')',openAt,closeAt,slot,date};
  if(now>closeAt)return {ok:false,error:'وقت التسجيل والتأكيد خلص. صاحب الأكاديمية بس اللي يقدر يعدّل',openAt,closeAt,slot,date};
  return {ok:true,openAt,closeAt,slot,date};
}
export const coachAttId=(sid,uid)=>sid+'_'+uid;
// مستند حضور مدرب في حصة: self = تسجيل المدرب نفسه (أو null)، confirmed = تأكيد الإداري/المالك (أو null).
// selfAt/confirmedAt بيتحطوا من الخادم عند الكتابة. windowOpen/windowClose بالمللي ثانية (القواعد بتتحقق إن الوقت الحالي جواهم).
export function buildCoachAtt(aid,team,date,coachUid,w,opts){
  opts=opts||{};
  if(!team||!team.id)return {ok:false,error:'اختار فريق'};
  if(!DATE_RE.test(String(date||'')))return {ok:false,error:'التاريخ مش صحيح'};
  if(!w||!(Number(w.closeAt)>Number(w.openAt)))return {ok:false,error:'النافذة مش صحيحة'};
  const self=opts.self===true||opts.self===false?opts.self:null;
  const confirmed=opts.confirmed===true||opts.confirmed===false?opts.confirmed:null;
  return {ok:true,id:coachAttId(sessionId(team.id,date),coachUid),data:{academyId:aid,teamId:team.id,date,coachUid,self,confirmed,confirmedBy:confirmed===null?null:String(opts.by||'')||null,confirmedAt:null,ownerEdited:opts.ownerEdited===true,windowOpen:Math.floor(Number(w.openAt)),windowClose:Math.floor(Number(w.closeAt))}};
}
// سجل اتكتب لوحده من غير ما حد يسجّل أو يأكد (مفيش selfAt ومفيش confirmedBy)
// الحصص اللي اتفتحت قبل التحديث كانت بتتكتب كده «مؤكد: غايب» من غير ما حد يلمسها
export function coachAttAutoGenerated(d){
  if(!d)return false;
  // «غايب» مكتوب من غير ما حد يلمسه: مفيش تأكيد من حد، مفيش تسجيل من الكابتن، ومش تعديل مالك
  return d.confirmed===false&&!d.selfAt&&!d.confirmedBy&&d.ownerEdited!==true;
}
// وصف حالة حضور المدرب للعرض
export function coachAttLabel(d){
  if(!d)return 'لم يسجّل';
  if(coachAttAutoGenerated(d))return 'لم يسجّل';
  if(d.confirmed===true||d.confirmed===false){
    const c=d.confirmed===true?'حاضر':'غايب';
    return (d.ownerEdited===true?'مؤكد (تعديل المالك): ':'مؤكد: ')+c;
  }
  if(d.self===true)return 'سجّل: حاضر — مستني التأكيد';
  if(d.self===false)return 'سجّل: غايب — مستني التأكيد';
  return 'لم يسجّل';
}
// هل تظهر للمدرب أزرار حاضر/غايب؟ بتظهر جوه النافذة بس، وبتختفي أول ما الإداري أو المالك يأكد.
export function coachCanSelfMark(rec,w){
  if(!w||w.ok!==true)return false;
  if(rec&&(rec.confirmed===true||rec.confirmed===false))return false;
  return true;
}
