// المحل والكراسي: كود فريق ST-XXXXXX لصاحب المحل، والحلاق يبعت طلب انضمام، وصاحب المحل يوافق. خدمات بالاسم والمدة، والسعر اختياري (فاضي = من غير سعر).
export const CODE_RE=/^ST-[A-Z0-9]{6}$/;
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const isCode=c=>CODE_RE.test(String(c||'').trim().toUpperCase());
export const normCode=c=>String(c||'').trim().toUpperCase();
export function newCode(rand=Math.random){let s='';for(let i=0;i<6;i++)s+=ALPHA[Math.floor(rand()*ALPHA.length)%ALPHA.length];return 'ST-'+s;}
export const enabled=s=>!!(s&&s.shopsEnabled===true);
export const linkFor=(code,origin='https://3alababk.com')=>origin+'/?shop='+normCode(code);
export function codeFromSearch(search){try{const c=normCode(new URLSearchParams(search||'').get('shop'));return isCode(c)?c:'';}catch(e){return '';}}
export const MAX_ITEMS=12,MIN_MINUTES=5,MAX_MINUTES=240;
// سعر الخدمة اختياري: رقم موجب لحد MAX_PRICE. فاضي أو صفر أو نص غلط = من غير سعر.
export const MAX_PRICE=100000;
export function cleanPrice(v){
  if(v===null||v===undefined)return null;
  const raw=String(v).trim();
  if(!raw||/^-/.test(raw))return null;
  const digits=raw.replace(/[^0-9.]/g,'');
  if(!/[0-9]/.test(digits))return null;
  const n=Math.round(Number(digits)*100)/100;
  return Number.isFinite(n)&&n>0&&n<=MAX_PRICE?n:null;
}
// بيرجّع الاسم والمدة، والسعر كمان لو متحدد. أي حقل تاني بيتشال.
export function cleanServices(list){
  const out=[],seen=new Set();
  for(const x of Array.isArray(list)?list:[]){
    const name=String((x&&x.name)==null?'':x.name).trim().slice(0,40);
    const minutes=Math.round(Number(x&&x.minutes));
    if(!name||!Number.isFinite(minutes)||minutes<MIN_MINUTES||minutes>MAX_MINUTES||seen.has(name))continue;
    const price=cleanPrice(x&&x.price);
    seen.add(name);out.push(price?{name,minutes,price}:{name,minutes});if(out.length>=MAX_ITEMS)break;
  }
  return out;
}
// سعر خدمة بالاسم من قايمة خدمات الكرسي أو المحل. مفيش سعر = null.
export function servicePrice(items,name){
  const n=String(name||'').trim();
  const hit=(Array.isArray(items)?items:[]).find(x=>x&&String(x.name||'').trim()===n);
  return hit?cleanPrice(hit.price):null;
}
export function durationLabel(min){
  const m=Math.round(Number(min));if(!(m>0))return '';
  if(m<60)return m+' دقيقة';
  const h=Math.floor(m/60),r=m%60;
  const hs=h===1?'ساعة':h===2?'ساعتين':h+' ساعات';
  return r?hs+' و'+r+' دقيقة':hs;
}
// انضمام فوري بكود الفريق: الحلاق بيتضاف كرسي شغال على طول من غير موافقة صاحب المحل
export const chairJoin=(barberId,shopId,code,name,now)=>({barberId,shopId,code:normCode(code),name:String(name||'').slice(0,80),status:'ACTIVE',requestedAt:now});
// الحلاقين اللي صاحب المحل شالهم (قاعدين مستنيين موافقته)
export const removedChairs=(chairs,shopId)=>(chairs||[]).filter(c=>c.shopId===shopId&&c.status==='REMOVED');
// علامة الشيل: بنسجّل الكود اللي دخل بيه عشان يتقفل عليه بنفس الكود
export const chairRemoval=(code,now)=>({status:'REMOVED',removedCode:normCode(code),removedAt:Number(now)||0});
// قرار الانضمام: create / rejoin (الكود اتغير بعد الشيل) / block
export function joinDecision(existing,code){
  const c=normCode(code);
  if(!existing) return {action:'create',reason:''};
  if(existing.status==='ACTIVE') return {action:'block',reason:'already'};
  if(existing.status==='PENDING') return {action:'block',reason:'pending'};
  if(existing.status==='REMOVED') return normCode(existing.removedCode||'')===c?{action:'block',reason:'removed'}:{action:'rejoin',reason:''};
  return {action:'create',reason:''};
}
export const chairRequest=(barberId,shopId,code,name,now)=>({barberId,shopId,code:normCode(code),name:String(name||'').slice(0,80),status:'PENDING',requestedAt:now});
export const activeChairs=(chairs,shopId)=>(chairs||[]).filter(c=>c.shopId===shopId&&c.status==='ACTIVE');
export const pendingChairs=(chairs,shopId)=>(chairs||[]).filter(c=>c.shopId===shopId&&c.status==='PENDING');
