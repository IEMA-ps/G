// حالة الحلاق (وصلت المحل / استراحة / مشيت) والزرار الأساسي في طابوره. منطق صافي (مفيش شبكة).
// presence في queueChairs: 'away' = مش في المحل، 'here' أو من غير قيمة = في المحل (عشان الطوابير القديمة ماتتقفلش).
export const isAway=c=>!!c&&c.presence==='away';
export const isBreak=c=>!!c&&c.paused===true&&!isAway(c);
// حالة الكرسي: away (مش في المحل) تغلب الاستراحة. الاستراحة الحجز فيها شغال.
export const stateOf=c=>isAway(c)?'away':isBreak(c)?'break':'here';
export const STATE_LABEL={here:'في المحل',break:'في استراحة',away:'مش في المحل'};
export const canTakeTurn=c=>!isAway(c);
export const awayLabel='الحلاق مش في المحل دلوقتي، جرّب بعد شوية';
// الزرار الأساسي للحلاق: خلّص اللي شغال، وإلا ابدأ مع اللي دوره جه، وإلا نادي اللي بعده.
const ACTIVE=['waiting','ready','in_service'];
export function nextAction(tickets,chairId,date){
  const act=(tickets||[]).filter(t=>t&&t.chairId===chairId&&t.date===date&&ACTIVE.includes(t.status)).sort((a,b)=>a.number-b.number);
  const svc=act.find(t=>t.status==='in_service');
  if(svc) return {kind:'finish',ticket:svc};
  const ready=act.find(t=>t.status==='ready');
  if(ready) return {kind:'start',ticket:ready};
  const w=act.find(t=>t.status==='waiting');
  if(w) return {kind:'call',ticket:w};
  return {kind:'none',ticket:null};
}
export const ACTION_LABEL={finish:n=>`خلصت مع رقم ${n}`,start:n=>`ابدأ مع رقم ${n}`,call:n=>`نادي اللي بعده (رقم ${n})`,none:()=>'مفيش حد مستني'};
