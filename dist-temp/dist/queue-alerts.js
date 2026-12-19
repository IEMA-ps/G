// تنبيهات الطابور: منطق صافي، بيقارن حالة الطابور اللي فاتت بالجديدة ويطلع اللي يستاهل تنبيه.
// مفيش شبكة ولا شاشات هنا. التنبيه بيتنادى مرة واحدة لما الحالة تتغير (مش كل snapshot).
export const CALLED='called';   // الدور بقى «دورك جه»
export const MOVED='moved';     // الزبون اتنقل لكرسي تاني
export const JOINED='joined';   // زبون جديد دخل الطابور
export const NEXT='next';       // فاضل واحد بس قدامك
const ACTIVE=['waiting','ready','in_service'];
// قدامك كام واحد نشط (نفس الكرسي واليوم، رقمه أقل)
export const aheadCount=(list,t)=>(list||[]).filter(x=>x&&ACTIVE.includes(x.status)&&x.chairId===t.chairId&&x.date===t.date&&x.number<t.number).length;
// الزبون اللي بقى فاضل واحد قدامه بعد ما تذكرة تغيّرت حالتها (الحلاق نادى أو خلّص أو لغى). بنرجّع التذاكر بس من غير تكرار.
export function becameNext(list,changedId,newStatus){
  const after=(list||[]).map(t=>t&&t.id===changedId?{...t,status:newStatus}:t);
  return after.filter(t=>t&&t.status==='waiting'&&aheadCount(after,t)===1&&aheadCount(list,t)>1);
}
export function alerts(before, after){
  const prev=new Map((before||[]).filter(t=>t&&t.id).map(t=>[t.id,t]));
  const out=[];
  for(const t of (after||[])){
    if(!t||!t.id||!ACTIVE.includes(t.status)) continue;
    const p=prev.get(t.id);
    if(!p) out.push({type:t.movedFrom?MOVED:JOINED,ticket:t});
    else if(p.chairId!==t.chairId) out.push({type:MOVED,ticket:t,from:p.chairId});
    else if(p.status==='waiting'&&t.status==='ready') out.push({type:CALLED,ticket:t});
    else if(t.status==='waiting'&&aheadCount(after,t)===1&&aheadCount(before,p)>1) out.push({type:NEXT,ticket:t});
  }
  return out;
}
export function text(a,shopName){
  const name=String(shopName||'').trim()||'الحلاق', n=a&&a.ticket?a.ticket.number:'';
  if(!a) return '';
  if(a.type===CALLED) return `دورك جه عند ${name} — رقم ${n}`;
  if(a.type===MOVED) return `دورك اتنقل لكرسي تاني عند ${name} — رقمك الجديد ${n}`;
  if(a.type===NEXT) return `فاضل واحد بس قدامك عند ${name} — رقمك ${n}، جهّز نفسك`;
  if(a.type===JOINED) return `زبون جديد في الطابور — رقم ${n}`;
  return '';
}
// التنبيه ده للزبون صاحب الدور ولا للحلاق؟
export const forCustomer=a=>!!a&&(a.type===CALLED||a.type===MOVED||a.type===NEXT);
export const forBarber=a=>!!a&&a.type===JOINED;
