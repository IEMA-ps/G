// ملخص يوم الحلاق وسجل أدوار الزبون: منطق صافي (مفيش شبكة).
// الملخص: كام زبون خلّص، مجموع دقايق الخدمات اللي خلصت، كام «لم يحضر» وكام ملغي، وكام لسه شغال.
export function daySummary(tickets,chairId,date){
  const out={done:0,minutes:0,noShow:0,cancelled:0,active:0,total:0};
  for(const t of (tickets||[])){
    if(!t||t.chairId!==chairId||t.date!==date) continue;
    out.total++;
    if(t.status==='done'){ out.done++; out.minutes+=Math.max(0,Math.round(Number(t.minutes))||0); }
    else if(t.status==='no_show') out.noShow++;
    else if(t.status==='cancelled') out.cancelled++;
    else out.active++;
  }
  return out;
}
export const minutesLabel=m=>{ m=Math.max(0,Math.round(Number(m))||0); const h=Math.floor(m/60), r=m%60; return h?(r?`${h} س و${r} د`:`${h} س`):`${m} د`; };
// أحدث الأدوار الأول، بحد أقصى. التاريخ بعدين الرقم.
export function historyRows(tickets,limit=15){
  return (tickets||[]).filter(t=>t&&typeof t.date==='string'&&t.chairId).slice().sort((a,b)=>a.date===b.date?(b.number||0)-(a.number||0):(a.date<b.date?1:-1)).slice(0,Math.max(1,limit));
}
