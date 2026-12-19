// أكاديمية: ملاحظات اللاعبين — متابعة التقدم والسلوك لكل لاعب، عند المالك والطاقم بس.
// مفيش أي مبالغ. البيانات في مجموعة academyNotes (محتاجة قواعد v41).
export const KINDS=['PROGRESS','BEHAVIOR','ATTENDANCE','OTHER'];
export const KIND_LABEL={PROGRESS:'تقدم',BEHAVIOR:'سلوك',ATTENDANCE:'انتظام',OTHER:'ملاحظة'};
export const MAX_TEXT=280;

// مستند ملاحظة (id من السيرفر)
export function buildNote({academyId,teamId,playerId,kind,text},uid){
  const tx=String(text||'').trim(), k=KINDS.includes(kind)?kind:'PROGRESS';
  if(!academyId||!playerId) return {ok:false,error:'اختار اللاعب الأول'};
  if(tx.length<2) return {ok:false,error:'اكتب الملاحظة'};
  if(tx.length>MAX_TEXT) return {ok:false,error:'الملاحظة طويلة أوي'};
  return {ok:true,data:{academyId:String(academyId),teamId:String(teamId||''),playerId:String(playerId),kind:k,text:tx,createdBy:String(uid||'')}};
}

// الأحدث الأول
export function sortNotes(list){
  return (list||[]).filter(Boolean).slice().sort((a,b)=>
    Number(b.createdAt||0)-Number(a.createdAt||0)||String(b.id||'').localeCompare(String(a.id||'')));
}

// فلترة: لاعب معيّن أو الكل + بحث في النص
export function filterNotes(list,playerId,q){
  const s=String(q||'').trim();
  return (list||[]).filter(n=>n&&(!playerId||n.playerId===playerId)&&(!s||String(n.text||'').includes(s)));
}

// آخر ملاحظة لكل لاعب: {playerId: note}
export function latestByPlayer(list){
  const out={};
  for(const n of sortNotes(list)) if(n&&n.playerId&&!out[n.playerId]) out[n.playerId]=n;
  return out;
}

// نص مختصر للعرض
export function preview(text,max=60){
  const t=String(text||'').replace(/\s+/g,' ').trim();
  return t.length<=max?t:t.slice(0,max-1)+'…';
}

// عدّاد لكل لاعب
export function countByPlayer(list){
  const out={};
  for(const n of list||[]) if(n&&n.playerId) out[n.playerId]=(out[n.playerId]||0)+1;
  return out;
}
