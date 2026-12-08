// تحصيل مدفوعات الطابور: تنظيف المبلغ، اقتراح المبلغ من سعر الخدمة، وإجمالي اليوم. منطق صافي (مفيش شبكة ولا شاشات).
// المدفوعات بتيجي من queuePayments: {shopId,chairId,ticketId,amount,by,at}.
export const MAX_AMOUNT=100000;
// الدفعة دي بتاعة المحل ده؟ (الدفعات القديمة اتكتبت بالكرسي بدل المحل قبل إصلاح v276)
// بنقبل لو shopId = المحل، أو shopId = الكرسي بتاع نفس الدفعة. أي محل تاني = مش بتاعتنا.
export function belongsToShop(doc,shopId){
  const d=doc||{}, s=String(d.shopId||''), c=String(d.chairId||''), m=String(shopId||'');
  if(!m) return false;
  if(s===m) return true;
  return !!c && s===c;
}
// دمج نتايج القراءتين (shopId = المحل + chairId في الكراسي) في خريطة واحدة بالـid.
export function mergePays(prev,docs,shopId){
  const o={...(prev||{})};
  for(const d of (docs||[])){
    const id=d&&d.id; if(!id) continue;
    if(!belongsToShop(d,shopId)) continue;
    o[id]={...d};
  }
  return o;
}
// بيرجّع رقم (يقبل فاضي = صفر) أو null لو المبلغ مش صالح.
export function cleanAmount(v){
  if(v===null||v===undefined)return null;
  const raw=String(v).trim();
  if(!raw||/^-/.test(raw))return null;          // سالب أو فاضي = مش مبلغ
  const digits=raw.replace(/[^0-9.]/g,'');
  if(!/[0-9]/.test(digits))return null;          // مفيش رقم خالص
  const n=Math.round(Number(digits)*100)/100;
  if(!Number.isFinite(n)||n<0||n>MAX_AMOUNT)return null;
  return n;
}
// اللي يتحط في خانة التحصيل: المبلغ المتسجل قبل كده لو موجود، وإلا سعر الخدمة، وإلا فاضي.
export function suggestAmount({existing,price}={}){
  const e=cleanAmount(existing); if(e!==null) return e;
  const p=cleanAmount(price); if(p!==null&&p>0) return p;
  return '';
}
// المبلغ المتسجل لتذكرة (0 لو مفيش).
export const paidOf=(payments,id)=>{
  const p=(payments||{})[id], a=cleanAmount(p&&p.amount);
  return a||0;
};
// إجمالي اليوم: dayOf بترجّع YYYY-MM-DD بتوقيت القاهرة (بنمررها من بره عشان الملف يفضل صافي).
export function dayTotal(payments,ymd,dayOf){
  let sum=0;
  for(const k in (payments||{})){
    const p=payments[k], a=cleanAmount(p&&p.amount);
    if(!a||!p.at) continue;
    if(dayOf(p.at)!==ymd) continue;
    sum+=a;
  }
  return Math.round(sum*100)/100;
}
// عدد التحصيلات في اليوم.
export function dayCount(payments,ymd,dayOf){
  let n=0;
  for(const k in (payments||{})){
    const p=payments[k], a=cleanAmount(p&&p.amount);
    if(!a||!p.at) continue;
    if(dayOf(p.at)===ymd) n++;
  }
  return n;
}

// ===== تحصيل سريع لزبون مش من الطابور =====
// مفيش تذكرة، فالمعرّف نفسه بيبدأ بـ walk- والـ ticketId بيبقى نفس المعرّف (شرط القواعد).
export const WALK_PREFIX='walk-';
export const walkId=(now,rand=Math.random)=>WALK_PREFIX+Math.round(Number(now)||0)+'-'+String(rand()).slice(2,6);
export const isWalk=id=>String(id||'').indexOf(WALK_PREFIX)===0;
// تحصيلات سريعة بس، الأحدث الأول.
export function walkPayments(payments){
  const out=[];
  for(const k in (payments||{})){
    if(!isWalk(k)) continue;
    const p=payments[k]||{};
    if(!cleanAmount(p.amount)) continue;
    out.push({...p,id:k});
  }
  return out.sort((a,b)=>Number(b.at||0)-Number(a.at||0));
}
