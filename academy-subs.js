// اشتراكات الأكاديمية: تاريخ مدفوع لحد + تليفون ولي الأمر، وتذكير واتساب بضغطة.
// النص فيه التاريخ بس — مفيش أسعار ولا طلب دفع. المحتوى في مجموعة academySubs (محتاجة قواعد v26).
export const SOON_DAYS=7;
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;

// تاريخ اليوم بتوقيت القاهرة YYYY-MM-DD
export function todayCairo(now,tz='Africa/Cairo'){ return new Date(now).toLocaleDateString('en-CA',{timeZone:tz}); }
// عدد الأيام من النهاردة للتاريخ (سالب = فات)
export function daysUntil(dateStr,now,tz='Africa/Cairo'){
  if(!DATE_RE.test(String(dateStr||''))) return null;
  const a=Date.parse(todayCairo(now,tz)+'T00:00:00Z'), b=Date.parse(dateStr+'T00:00:00Z');
  if(isNaN(a)||isNaN(b)) return null;
  return Math.round((b-a)/86400000);
}
// حالة الاشتراك: NONE مفيش تاريخ، EXPIRED فات، SOON قرب يخلص، OK لسه
export function subState(paidUntil,now,soonDays=SOON_DAYS,tz='Africa/Cairo'){
  const d=daysUntil(paidUntil,now,tz);
  if(d===null) return 'NONE';
  if(d<0) return 'EXPIRED';
  if(d<=soonDays) return 'SOON';
  return 'OK';
}
export const SUB_STATE_LABEL={NONE:'مفيش تاريخ',EXPIRED:'خلص',SOON:'قرب يخلص',OK:'شغال'};
// الصفوف اللي محتاجة متابعة: خلص أو قرب يخلص أو مفيش تاريخ — الأقرب أولاً
export function dueSoon(rows,now,soonDays=SOON_DAYS,tz='Africa/Cairo'){
  const rank={EXPIRED:0,SOON:1,NONE:2,OK:3};
  return (rows||[]).filter(r=>r&&rank[subState(r.paidUntil,now,soonDays,tz)]<3)
    .sort((a,b)=>(rank[subState(a.paidUntil,now,soonDays,tz)]-rank[subState(b.paidUntil,now,soonDays,tz)])
      || String(a.paidUntil||'9999').localeCompare(String(b.paidUntil||'9999'))
      || String(a.name||'').localeCompare(String(b.name||''),'ar'));
}
// تليفون مصري للواتساب: 01xxxxxxxxx أو +201xxxxxxxxx -> 201xxxxxxxxx (أرقام بس)
export function waNumber(phone){
  let d=String(phone||'').replace(/[^\d+]/g,'').replace(/^\+/,'');
  if(/^01\d{9}$/.test(d)) return '20'+d.slice(1);
  if(/^1\d{9}$/.test(d)) return '20'+d;
  if(/^201\d{9}$/.test(d)) return d;
  if(/^00201\d{9}$/.test(d)) return d.slice(2);
  return '';
}
export const phoneOk=phone=>waNumber(phone)!=='';
// نص التذكير: اسم اللاعب + اسم الأكاديمية + التاريخ بس
export function reminderText({playerName,academyName,paidUntil}){
  const name=String(playerName||'').trim(), acad=String(academyName||'').trim();
  if(!DATE_RE.test(String(paidUntil||''))) return '';
  const [y,m,d]=paidUntil.split('-');
  return `أهلاً، اشتراك ${name||'اللاعب'} في ${acad||'الأكاديمية'} مدفوع لحد ${d}/${m}/${y}. للتجديد كلمنا.`;
}
export function waLink(phone,text){
  const n=waNumber(phone); if(!n||!text) return '';
  return 'https://wa.me/'+n+'?text='+encodeURIComponent(text);
}
// مستند الاشتراك (id = كود اللاعب) — من غير updatedAt، بيتحط من الخادم
export function buildSubDoc({academyId,playerId,teamId,paidUntil,parentPhone},uid){
  if(!academyId||!playerId) return {ok:false,error:'لاعب غير معروف'};
  const date=String(paidUntil||'').trim(), ph=String(parentPhone||'').trim();
  if(date&&!DATE_RE.test(date)) return {ok:false,error:'التاريخ مش صحيح'};
  if(ph&&!phoneOk(ph)) return {ok:false,error:'رقم الواتساب مش صحيح'};
  return {ok:true,data:{academyId,playerId,teamId:String(teamId||''),paidUntil:date,parentPhone:ph,updatedBy:String(uid||'')}};
}
