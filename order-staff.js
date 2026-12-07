// كود «موظف الطلبات»: صاحب المحل يطلّع كود، الموظف يدخله بحسابه،
// وبتتفتح له شاشة طلبات المحل بس: يشوف الطلبات ويغيّر حالتها. من غير فلوس ولا تقارير ولا إعدادات.
// الموديول نقي (من غير Firebase) عشان يتفحص لوحده.

export const ROLE='ORDERS';
export const CODE_PREFIX='OS-';
export const CODE_RE=/^OS-[A-Z0-9]{5}$/;
export const MAX_NAME=80;
const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // من غير الحروف اللي بتتلخبط (I/O/0/1)

// كود جديد بالشكل OS-XXXXX
export function newCode(rnd=Math.random){
  let s='';
  for(let i=0;i<5;i++) s+=ALPHABET[Math.floor(rnd()*ALPHABET.length)%ALPHABET.length];
  return CODE_PREFIX+s;
}
// تنظيف اللي المستخدم بيكتبه: مسافات وحروف صغيرة و«os» من غير شرطة
export function normCode(v){
  let s=String(v==null?'':v).trim().toUpperCase().replace(/[\s-]/g,'');
  if(s.startsWith('OS')) s=s.slice(2);
  return CODE_PREFIX+s;
}
export const validCode=c=>CODE_RE.test(String(c||''));
export const sameCode=(a,b)=>normCode(a)===normCode(b);

// مستند كود المحل: كود واحد شغال لكل محل (نفس فكرة أكواد الفريق)
export function codeDoc({code,active=true,now,by=''}={}){
  if(!validCode(code)) return {ok:false,error:'الكود مش صح'};
  return {ok:true,data:{code,active:!!active,updatedAt:now||0,updatedBy:String(by||'')}};
}

// مستند الموظف: uid هو رقم المستند عشان كل حساب يبقى له محل واحد بس
export function staffDoc({ownerId,uid,name,code,storeName='',now}={}){
  const oid=String(ownerId||'').trim();
  if(!oid) return {ok:false,error:'المحل مش معروف'};
  if(!uid) return {ok:false,error:'الحساب مش معروف'};
  if(!validCode(code)) return {ok:false,error:'الكود مش صح'};
  const nm=String(name||'').trim().replace(/\s+/g,' ').slice(0,MAX_NAME);
  if(nm.length<2) return {ok:false,error:'اكتب اسمك'};
  return {ok:true,data:{ownerId:oid,uid:String(uid),name:nm,code,role:ROLE,active:true,
    storeName:String(storeName||'').slice(0,80),createdAt:now||0}};
}

// حالات الطلب زي ما هي في الموقع، بس بأسماء بسيطة للموظف
export const STAFF_FLOW=[
  {status:'SENT_TO_MERCHANT',label:'جديد'},
  {status:'ACCEPTED',label:'مقبول'},
  {status:'PREPARING',label:'بيتجهز'},
  {status:'OUT_FOR_DELIVERY',label:'خرج'},
  {status:'DELIVERED',label:'تم'}
];
const FLOW=STAFF_FLOW.map(x=>x.status);
export const staffLabel=st=>{ const f=STAFF_FLOW.find(x=>x.status===st); return f?f.label:(st==='REJECTED'?'مرفوض':(st==='CANCELLED'?'ملغي':(st==='PENDING_ADMIN'?'مستني الإدارة':''))); };
export const stepOf=st=>FLOW.indexOf(st);
// اللي بعده في السلسلة، أو '' لو خلص
export function nextOf(st){ const i=stepOf(st); return i>=0&&i<FLOW.length-1?FLOW[i+1]:''; }
// الموظف يقدّم الطلب خطوة واحدة لقدام بس (أو يرجّعه خطوة لو غلط)، ومش بيلمس الملغي/المرفوض
export function canSet(from,to){
  const a=stepOf(from), b=stepOf(to);
  if(a<0||b<0) return false;
  return Math.abs(b-a)<=1 && b!==a;
}
// اللي الموظف يقدر يطلبه: خطوتين قدام بس (قبول ثم تجهيز). «خرج» و«تم» للتاجر والمندوب.
export const STAFF_ACTIONS={SENT_TO_MERCHANT:'ACCEPTED',ACCEPTED:'PREPARING'};
export const staffNext=st=>STAFF_ACTIONS[st]||'';
export const canRequest=(from,to)=>STAFF_ACTIONS[from]===to;
// نسخة الطلب اللي صاحب المحل بيكتبها للموظف: من غير أي مبلغ ولا تليفون ولا عنوان
export function feedDoc(sub){
  const s=sub||{};
  const items=(Array.isArray(s.items)?s.items:[]).slice(0,60).map(it=>({
    name:String((it&&(it.productTitle||it.name||it.title))||'').slice(0,80),
    qty:Math.max(1,Number((it&&(it.quantity||it.qty))||1)||1)
  }));
  return {merchantId:String(s.merchantId||''),parentShort:String(s.parentOrderId||s._id||s.id||'').slice(-4).toUpperCase(),
    status:String(s.status||''),items,fulfillment:String(s.fulfillment||'DELIVERY'),tableNo:String(s.tableNo||'').slice(0,20),
    customerName:String(s.customerName||'').slice(0,60),note:String(s.notes||'').slice(0,120),createdAt:Number(s.createdAt||0)||0};
}
export const feedSig=f=>JSON.stringify([f.status,f.items,f.fulfillment,f.tableNo,f.customerName,f.note]);
export const canAdvance=sub=>!!nextOf(sub&&sub.status);

// عرض الطلب للموظف: من غير أي مبلغ أو عمولة أو بيانات دفع
export function staffOrderView(sub){
  const s=sub||{};
  const items=(Array.isArray(s.items)?s.items:[]).map(it=>({
    name:String((it&&(it.name||it.title))||'').slice(0,80),
    qty:Math.max(1,Number((it&&(it.qty||it.quantity))||1)||1),
    note:String((it&&it.note)||'').slice(0,80)
  }));
  const ful=s.fulfillment||'DELIVERY';
  return {
    id:String(s._id||s.id||''),
    shortId:String(s.parentShort||s.parentOrderId||s._id||s.id||'').slice(-4).toUpperCase(),
    status:String(s.status||''),
    statusLabel:staffLabel(s.status),
    next:staffNext(s.status),
    items,
    count:items.reduce((a,b)=>a+b.qty,0),
    fulfillment:ful,
    fulfillmentLabel:ful==='PICKUP'?'استلام من المتجر':(ful==='DINE_IN'?'في المكان':'توصيل'),
    tableNo:String(s.tableNo||''),
    customerName:String(s.customerName||'').slice(0,60),
    area:'',
    note:String(s.note||'').slice(0,120),
    createdAt:Number(s.createdAt||0)||0
  };
}
// اللي الموظف مايشوفهوش خالص (للفحص والتوثيق؛ الشاشة مش بتقرا الحقول دي)
export const HIDDEN_FIELDS=['total','subtotal','deliveryFee','commission','commissionAmount','merchantPayout','items[].price','items[].total','paymentMethod','codAmount'];
