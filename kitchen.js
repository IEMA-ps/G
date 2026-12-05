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
// شاشة «اليوم»: أرقام اليوم من نفس طلبات المتجر (مفيش تخزين جديد)
export function todayStats(subs, today, dayOf){
  const rows=(subs||[]).filter(s=>s && s.createdAt && dayOf(Number(s.createdAt))===today);
  const done=rows.filter(s=>s.status==='DELIVERED');
  const bad=rows.filter(s=>s.status==='REJECTED'||s.status==='CANCELLED');
  const open=rows.filter(s=>['SENT_TO_MERCHANT','ACCEPTED','PREPARING','OUT_FOR_DELIVERY'].includes(String(s.status||'')));
  const sales=Math.round(done.reduce((a,s)=>a+Number(s.subtotal||0),0)*100)/100;
  const avg=done.length?Math.round(sales/done.length*100)/100:0;
  const items={};
  rows.forEach(s=>(s.items||[]).forEach(it=>{ const k=String(it.productTitle||''); items[k]=(items[k]||0)+Number(it.quantity||0); }));
  const top=Object.entries(items).sort((a,b)=>b[1]-a[1])[0]||null;
  return {count:rows.length, done:done.length, bad:bad.length, open:open.length, sales, avg, top: top?{title:top[0], qty:top[1]}:null};
}
