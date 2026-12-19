// «قايمة الانتظار» للمدرّس: اللي عايزين ميعاد ومفيش مكان، مرتبين بالدور.
// المحتوى في مجموعة providerWaitlist. البيانات بتشوفها صاحب النشاط والإدارة بس.
import {DAY_NAMES} from '/services.js?v=svc-11';
import {waNumber, normPhone, phoneOk} from '/provider-students.js?v=stu-3';

export const STATUS={WAITING:'مستني',CONTACTED:'اتكلمنا',BOOKED:'حجز',DROPPED:'سحب'};
export const STATUS_KEYS=['WAITING','CONTACTED','BOOKED','DROPPED'];
export const MAX_NAME=60, MAX_NOTE=200;
const TIME_RE=/^([01][0-9]|2[0-3]):[0-5][0-9]$/;
export const isTime=t=>TIME_RE.test(String(t||''));
export const days=()=>DAY_NAMES;
export const statusLabel=s=>STATUS[s]||'';

export function buildWaitlistDoc({ownerId,name,phone,day,time,note,status},uid){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  const nm=String(name||'').trim().replace(/\s+/g,' ');
  if(nm.length<2) return {ok:false,error:'اكتب الاسم'};
  if(nm.length>MAX_NAME) return {ok:false,error:'الاسم أطول من '+MAX_NAME+' حرف'};
  const ph=normPhone(phone);
  if(!ph) return {ok:false,error:'اكتب رقم الموبايل'};
  if(!phoneOk(ph)) return {ok:false,error:'رقم الموبايل مش صحيح'};
  const dy=String(day||'').trim();
  if(dy&&!DAY_NAMES.includes(dy)) return {ok:false,error:'اليوم مش معروف'};
  const tm=String(time||'').trim();
  if(tm&&!isTime(tm)) return {ok:false,error:'الميعاد لازم يكون HH:MM'};
  const nt=String(note||'').trim();
  if(nt.length>MAX_NOTE) return {ok:false,error:'الملاحظة أطول من '+MAX_NOTE+' حرف'};
  const st=STATUS_KEYS.includes(status)?status:'WAITING';
  return {ok:true,data:{ownerId:String(ownerId),name:nm,phone:ph,day:dy,time:tm,note:nt,status:st,createdBy:String(uid||'')}};
}

// الترتيب: اللي مستني الأول، وبعدين اللي اتكلمنا معاهم، والباقي في الآخر
const ORDER={WAITING:0,CONTACTED:1,BOOKED:2,DROPPED:3};
export const sortWaitlist=rows=>(rows||[]).filter(Boolean).slice()
  .sort((a,b)=>(ORDER[a.status]??9)-(ORDER[b.status]??9)||String(a.name||'').localeCompare(String(b.name||''),'ar'));

export const waitingCount=rows=>(rows||[]).filter(r=>r&&r.status==='WAITING').length;

export function searchWaitlist(rows,q){
  const t=String(q||'').trim().toLowerCase(), digits=t.replace(/\D/g,'');
  const list=(rows||[]).filter(Boolean);
  if(!t) return list;
  return list.filter(r=>String(r.name||'').toLowerCase().includes(t)
    || (digits&&String(r.phone||'').includes(digits))
    || String(r.day||'').includes(t));
}

export const nextWaiting=rows=>sortWaitlist(rows).find(r=>r&&r.status==='WAITING')||null;

// رسالة واتساب: فيه ميعاد فاضي، تحب تحجزه؟
export function slotText({name,providerName,day,time}={}){
  const who=String(name||'').trim();
  const from=String(providerName||'').trim();
  const when=[String(day||'').trim(),String(time||'').trim()].filter(Boolean).join(' ');
  return `أهلاً${who?' '+who:''} 👋\n${from?from+'\n':''}فيه ميعاد فاضي${when?' يوم '+when:''} — تحب أحجزه لك؟`.trim();
}
export const slotWaLink=(phone,opts)=>{
  const n=waNumber(phone);
  return n?'https://wa.me/'+n+'?text='+encodeURIComponent(slotText(opts)):'';
};
