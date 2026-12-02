// «كود المساعد» للمدرّس: كود بيديه لمساعد (مدرّس مساعد / حد من العيلة) يشوف قايمة الطلاب والحضور.
// المحتوى في مجموعتين: providerHelperCodes (كود كل نشاط) و providerHelpers (طلبات المساعدين).
// المساعد بيشوف الطلاب قراءة بس — مفيش أرقام دفع ولا دفتر أهل ولا تعديل.
import {waNumber} from '/provider-students.js?v=stu-3';

export const CODE_LEN=6;
export const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // من غير 0/O و1/I عشان ميتلخبطوش
export const STATUS={PENDING:'مستني موافقة',ACTIVE:'شغال',REJECTED:'مرفوض'};
export const STATUS_KEYS=['PENDING','ACTIVE','REJECTED'];
export const isValidCode=c=>new RegExp('^[A-Z0-9]{'+CODE_LEN+'}$').test(String(c||'').trim().toUpperCase());
export const normCode=c=>String(c||'').trim().toUpperCase();

// كود عشوائي من حروف وأرقام واضحة
export function makeCode(rand=Math.random){
  let out='';
  for(let i=0;i<CODE_LEN;i++) out+=ALPHABET[Math.floor((rand()||0)*ALPHABET.length)%ALPHABET.length];
  return out;
}

export function buildCodeDoc({ownerId,code,active,uid}){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  const c=normCode(code);
  if(!isValidCode(c)) return {ok:false,error:'الكود لازم '+CODE_LEN+' حروف أو أرقام'};
  return {ok:true,data:{ownerId:String(ownerId),code:c,active:active!==false,createdBy:String(uid||'')}};
}

export function buildHelperDoc({ownerId,helperUid,helperName,code,status}){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  if(!helperUid) return {ok:false,error:'المستخدم مش معروف'};
  const c=normCode(code);
  if(!isValidCode(c)) return {ok:false,error:'الكود مش صحيح'};
  const nm=String(helperName||'').trim().slice(0,60);
  return {ok:true,data:{ownerId:String(ownerId),helperUid:String(helperUid),helperName:nm,code:c,status:STATUS_KEYS.includes(status)?status:'PENDING'}};
}

export const helperId=(ownerId,uid)=>String(ownerId||'')+'_'+String(uid||'');
export const statusLabel=s=>STATUS[s]||'';
export const isActive=rec=>!!rec&&rec.status==='ACTIVE';

// لينك المساعد: بيفتح التطبيق ويدخل الكود لوحده
export const helperLink=(code,base='https://3alababk.com')=>isValidCode(code)?base+'/?helper='+normCode(code):'';

// رسالة واتساب للمساعد فيها اللينك والكود
export function helperText({providerName,code,base}={}){
  const from=String(providerName||'').trim();
  const c=normCode(code);
  return `أهلاً 👋\n${from?from+'\n':''}كود المساعد بتاعك: ${c}\nافتح اللينك ده وانت مسجّل دخولك: ${helperLink(c,base)}`.trim();
}
export const helperWaLink=(phone,opts)=>{
  const n=waNumber(phone);
  return n?'https://wa.me/'+n+'?text='+encodeURIComponent(helperText(opts)):'';
};

// ترتيب: طلبات لسه مستنية الأول
const ORDER={PENDING:0,ACTIVE:1,REJECTED:2};
export const sortHelpers=rows=>(rows||[]).filter(Boolean).slice()
  .sort((a,b)=>(ORDER[a.status]??9)-(ORDER[b.status]??9)||String(a.helperName||'').localeCompare(String(b.helperName||''),'ar'));
export const pendingCount=rows=>(rows||[]).filter(r=>r&&r.status==='PENDING').length;
