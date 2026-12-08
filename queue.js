// طابور لكل كرسي (الحلاقة والصالون): الزبون ياخد رقم دور على كرسي حلاق معين، من غير مواعيد ثابتة.
// منطق صافي: مفيش شبكة ولا قاعدة بيانات. الكتابة والشاشات في index.html.
export const STATUS={WAITING:'waiting',READY:'ready',IN_SERVICE:'in_service',DONE:'done',CANCELLED:'cancelled',NO_SHOW:'no_show'};
export const LABEL={waiting:'مستني دوره',ready:'دورك جه',in_service:'بيتخدم دلوقتي',done:'خلص',cancelled:'ملغي',no_show:'لم يحضر'};
export const ACTIVE=['waiting','ready','in_service'];
export const MAX_PER_DAY=60;          // أقصى عدد أدوار في اليوم للكرسي الواحد
export const PREP_OPTIONS=[0,5,10,15,20];
export const MAX_PREP=60;
// المفتاح في settings/app: true = الطابور لكل المحلات، أو لستة أرقام محلات = للمحلات دي بس (عشان التجربة على محل واحد من غير ما يظهر لزباين حقيقيين).
export const enabled=(s,merchantId)=>{
  const v=s&&s.queueEnabled;
  if(v===true) return true;
  if(Array.isArray(v)) return !!merchantId&&v.map(String).includes(String(merchantId));
  return false;
};
// فيه أي تشغيل أصلاً (عشان نعرض للزبون أدواره اللي أخدها وقت ما كان المفتاح شغال)
export const enabledAny=s=>{const v=s&&s.queueEnabled; return v===true||(Array.isArray(v)&&v.length>0);};
export const dayId=(chairId,date)=>`${chairId}_${date}`;
export const ticketId=(chairId,date,n)=>`${chairId}_${date}_${n}`;
export const isActive=t=>!!t&&ACTIVE.includes(t.status);
// اختيار الخدمة: الاسم من قايمة الحلاق، والمدة بتتاخد منها (مش من الزبون).
export function pickService(items,name){
  const x=(Array.isArray(items)?items:[]).find(i=>i&&i.name===name);
  const minutes=Math.round(Number(x&&x.minutes));
  return x&&Number.isFinite(minutes)&&minutes>0?{name:x.name,minutes}:null;
}
// خدمات الحلاق في محل: خدماته لو حطّها بنفسه، وإلا خدمات المحل — يعني كل حلاقين المحل ليهم نفس الخدمات افتراضيًا.
export const chairServices=(own,shop)=>Array.isArray(own)&&own.length?own:(Array.isArray(shop)?shop:[]);
// التذكرة من غير اسم الزبون (عشان باقي الزباين يشوفوا الدور والمدة من غير ما يشوفوا أسماء). الاسم في مستند منفصل queueNames.
export function newTicket({chairId,shopId,customerId,serviceName,minutes,number,date,now}){
  return {chairId,shopId,customerId,serviceName:String(serviceName||'').slice(0,40),minutes:Math.round(Number(minutes)),number,date,status:STATUS.WAITING,createdAt:now,updatedAt:now};
}
// دور نشط للزبون في نفس المحل النهاردة (تذكرة واحدة بس لكل زبون في المحل في اليوم)
// ملاحظة خصوصية: التذكرة مالهاش أي بيانات شخصية (لا اسم ولا رقم) — دي في queueWalkIns المقفولة على المالك/المدير/الإدارة.
export const activeInShop=(tickets,shopId,date,{customerId}={})=>(tickets||[]).find(t=>t&&t.shopId===shopId&&t.date===date&&isActive(t)
  && customerId&&t.customerId===customerId)||null;
// الأدوار النشطة لكرسي في يوم، بالترتيب
export const activeOf=(tickets,chairId,date)=>(tickets||[]).filter(t=>t&&t.chairId===chairId&&t.date===date&&isActive(t)).sort((a,b)=>a.number-b.number);
export const myActive=(tickets,customerId)=>(tickets||[]).filter(t=>t&&t.customerId===customerId&&isActive(t)).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.number-b.number);
// قدامك كام واحد (الأدوار النشطة اللي رقمها أقل)
export const aheadOf=(tickets,t)=>activeOf(tickets,t.chairId,t.date).filter(x=>x.number<t.number);
const elapsedMin=(t,now)=>t.startedAt?Math.max(0,Math.ceil((now-t.startedAt)/60000)):0;
// الوقت المتبقي لتذكرة: اللي بيتخدم دلوقتي بيتخصم منه اللي عدّى، وأقل حاجة 0
export const remainingMin=(t,now)=>t.status===STATUS.IN_SERVICE?Math.max(0,t.minutes-elapsedMin(t,now)):t.minutes;
// حالة الكرسي: {paused, prepUntil (وقت انتهاء التجهيز بالملي ثانية), gap (دقايق التجهيز المعتادة بين زبونين)}
export const prepMinutes=v=>{const n=Math.round(Number(v));return Number.isFinite(n)&&n>0?Math.min(n,MAX_PREP):0;};
// الوقت المتوقع لحد ما دورك يبدأ، بالدقايق. null لو الحلاق في استراحة.
// = تجهيز شغال دلوقتي (لو مفيش حد بيتخدم) + باقي مدد اللي قدامك + فترة تجهيز بعد كل واحد قدامك.
export function etaMinutes(tickets,t,chair,now){
  const c=chair||{};
  if(c.paused) return null;
  const ahead=aheadOf(tickets,t), gap=prepMinutes(c.gap);
  const inService=ahead.some(x=>x.status===STATUS.IN_SERVICE);
  const prepRem=!inService&&c.prepUntil>now?Math.ceil((c.prepUntil-now)/60000):0;
  return prepRem+ahead.reduce((s,x)=>s+remainingMin(x,now),0)+gap*ahead.length;
}
export function etaLabel(min){
  if(min==null) return 'الحلاق في استراحة، الوقت هيتحدث لما يرجع';
  if(min<=0) return 'دورك الجاي دلوقتي';
  const r=Math.ceil(min/5)*5;
  return 'تقريبًا بعد '+(r<60?r+' دقيقة':(Math.floor(r/60)===1?'ساعة':Math.floor(r/60)+' ساعات')+(r%60?' و'+(r%60)+' دقيقة':''));
}
export function turnLabel(tickets,t){
  const n=aheadOf(tickets,t).length;
  return n===0?'مفيش حد قدامك':n===1?'قدامك واحد':n===2?'قدامك اتنين':'قدامك '+n;
}
// التحولات المسموحة: الحلاق/صاحب المحل بيمشوا الدور، والزبون يلغي بس وهو مستني
const NEXT={waiting:['ready','in_service','cancelled','no_show'],ready:['in_service','cancelled','no_show'],in_service:['done']};
export function canMove(from,to,by){
  if(by==='customer') return (from==='waiting'||from==='ready')&&to==='cancelled';
  return !!(NEXT[from]&&NEXT[from].includes(to));
}
// الدور الجاي اللي الحلاق يناديه: أول واحد مستني (من غير اللي بيتخدم)
export const nextUp=(tickets,chairId,date)=>activeOf(tickets,chairId,date).find(t=>t.status===STATUS.WAITING||t.status===STATUS.READY)||null;
export const newName=({chairId,shopId,customerId,name})=>({chairId,shopId,customerId,name:String(name||'').slice(0,80)});

// أقصى عدد أدوار شغالة للزبون الواحد في نفس اليوم (على كل الكراسي). بيمنع حجز كذا كرسي مرة واحدة.
export const MAX_ACTIVE_PER_CUSTOMER=2;
export const activeToday=(tickets,customerId,date)=>(tickets||[]).filter(t=>t&&t.customerId===customerId&&t.date===date&&isActive(t));
export const canTakeMore=(tickets,customerId,date)=>activeToday(tickets,customerId,date).length<MAX_ACTIVE_PER_CUSTOMER;
// أدوار نشطة من يوم فات (الحلاق نسي يقفلها). بتتقفل لوحدها لما الحلاق يفتح الطابور.
export const staleActive=(tickets,today)=>(tickets||[]).filter(t=>t&&isActive(t)&&typeof t.date==='string'&&t.date<today);
// الطابور مفتوح ولا لأ حسب مواعيد التشغيل المحفوظة. من غير مواعيد محفوظة أو بيانات مش مفهومة = مفتوح (مانقفلش حد بالغلط).
const HM=/^\d{2}:\d{2}$/;
export function openState(schedule,now){
  if(!schedule||typeof schedule!=='object'||!now||!/^\d{4}-\d{2}-\d{2}$/.test(now.date||'')||!HM.test(now.time||'')) return {open:true};
  if(Array.isArray(schedule.closedDates)&&schedule.closedDates.includes(now.date)) return {open:false,reason:'closedDate'};
  const day=schedule.days&&schedule.days[String(new Date(now.date+'T12:00:00Z').getUTCDay())];
  if(!day||!HM.test(day.from||'')||!HM.test(day.to||'')) return {open:true};
  if(day.on!==true) return {open:false,reason:'dayOff'};
  if(now.time<day.from) return {open:false,reason:'before',from:day.from,to:day.to};
  if(now.time>=day.to) return {open:false,reason:'after',from:day.from,to:day.to};
  return {open:true,from:day.from,to:day.to};
}
export function closedLabel(s){
  if(!s||s.open) return '';
  if(s.reason==='closedDate'||s.reason==='dayOff') return 'مقفول النهارده';
  if(s.reason==='before') return 'لسه مافتحش، بيفتح الساعة '+s.from;
  return 'قفل لليوم، مواعيده لحد '+s.to;
}
