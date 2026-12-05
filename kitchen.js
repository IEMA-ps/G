// شاشة المطبخ: نفس حالات الطلب الحالية مقسومة ٣ أعمدة. منطق صافي (مفيش شبكة).
const COLS=[['NEW','جديد'],['COOKING','بيتجهز'],['READY','جاهز']];
export const columns = () => COLS.map(([k,l])=>({key:k,label:l}));
export function bucket(s){
  const st=String((s&&s.status)||'');
  if(st==='SENT_TO_MERCHANT') return 'NEW';
  if(st==='ACCEPTED'||st==='PREPARING') return 'COOKING';
  if(st==='OUT_FOR_DELIVERY') return 'READY';
  return '';
}
export function group(subs){
  const out={NEW:[],COOKING:[],READY:[]};
  (subs||[]).forEach(s=>{ const b=bucket(s); if(b) out[b].push(s); });
  Object.keys(out).forEach(k=>out[k].sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)));
  return out;
}
export function nextAction(s){
  const b=bucket(s);
  if(b==='NEW') return {label:'قبول',status:'ACCEPTED',cls:'btn-primary'};
  if(b==='COOKING') return {label:'جاهز',status:'OUT_FOR_DELIVERY',cls:'btn-primary'};
  return null;
}
export function orderAge(s, now){
  const t=Number((s&&s.createdAt)||0); if(!t) return null;
  return Math.max(0, Math.floor((now-t)/60000));
}
export function ageLabel(mins){
  if(mins===null||mins===undefined) return '';
  if(mins<1) return 'دلوقتي';
  if(mins<60) return mins+' دقيقة';
  const h=Math.floor(mins/60), r=mins%60;
  return h+' ساعة'+(r?' و'+r+' دقيقة':'');
}
