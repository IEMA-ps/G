// 250 EGP locked credit for a new marketer. Pure helpers, no network.
// The money stays out of every balance until the admin presses release.
export const LOCKED_AMOUNT=250,LOCKED_TARGET=10,LOCKED_DAYS=30,DAY_MS=86400000;
const num=n=>Number(n)||0;
export const toMs=v=>v==null?null:typeof v==='number'?v:typeof v.toMillis==='function'?v.toMillis():null;
// Distinct stores or service providers with an approved paid subscription linked to this marketer.
export function paidStoreIds(subs,uid){
  const ids=new Set();
  for(const x of subs||[]){if(x&&x.status==='APPROVED'&&x.marketerId===uid&&x.merchantId)ids.add(x.merchantId);}
  return [...ids].sort();
}
export function deadlineMs(record){const c=toMs(record?.createdAt);return c==null?null:c+LOCKED_DAYS*DAY_MS;}
// state: NONE | LOCKED | READY | OVERDUE | RELEASED | CANCELLED
export function lockedState(record,subs,uid,now=Date.now()){
  if(!record||record.marketerId!==uid)return {state:'NONE',count:0,target:LOCKED_TARGET,amount:0,ids:[],deadline:null,daysLeft:null};
  const ids=paidStoreIds(subs,uid),count=ids.length,target=num(record.target)||LOCKED_TARGET,deadline=deadlineMs(record);
  const daysLeft=deadline==null?null:Math.max(0,Math.ceil((deadline-now)/DAY_MS));
  let state=record.status==='RELEASED'?'RELEASED':record.status==='CANCELLED'?'CANCELLED':count>=target?'READY':(deadline!=null&&now>deadline?'OVERDUE':'LOCKED');
  return {state,count,target,amount:num(record.amount),ids,deadline,daysLeft};
}
// Only RELEASED records add money. LOCKED, CANCELLED and anything else add nothing.
export function releasedTotal(records,uid){
  return Math.round((records||[]).filter(r=>r&&r.marketerId===uid&&r.status==='RELEASED').reduce((n,r)=>n+num(r.amount),0)*100)/100;
}
export function lockedTotal(records,uid){
  return Math.round((records||[]).filter(r=>r&&r.marketerId===uid&&r.status==='LOCKED').reduce((n,r)=>n+num(r.amount),0)*100)/100;
}
// Release is allowed once, only when the target is met. Returns an error text or ''.
export function releaseError(record,subs,uid,now=Date.now()){
  const s=lockedState(record,subs,uid,now);
  if(s.state==='NONE')return 'لا يوجد رصيد مقفول لهذا المسوق';
  if(s.state==='RELEASED')return 'تم الإفراج عنه من قبل';
  if(s.state==='CANCELLED')return 'تم إلغاؤه';
  if(s.count<s.target)return `الهدف لم يتحقق (${s.count} من ${s.target})`;
  return '';
}
export function cancelError(record){
  if(!record)return 'لا يوجد رصيد مقفول لهذا المسوق';
  if(record.status!=='LOCKED')return 'لا يمكن إلغاء إلا الرصيد المقفول';
  return '';
}
const fmt=n=>String(Math.round(num(n)*100)/100);
export function marketerCardHtml(s,esc=x=>x){
  if(!s||s.state==='NONE'||s.state==='CANCELLED')return '';
  const pct=Math.max(0,Math.min(100,s.count/s.target*100));
  if(s.state==='RELEASED')return `<div class="card" style="margin-top:14px"><b>${fmt(s.amount)} جنيه تم تفعيلها</b><div style="font-size:12px;color:var(--ink-soft);margin-top:4px">تحققت ${s.target} متاجر وأضيفت لرصيدك.</div></div>`;
  const note=s.state==='READY'?'تحقق الهدف. بانتظار تفعيل الإدارة.':s.state==='OVERDUE'?'انتهت المهلة. الإدارة هتراجع.':`باقي ${s.daysLeft} يوم`;
  return `<div class="card" style="margin-top:14px"><div class="row-between"><b>${fmt(s.amount)} جنيه غير مفعّلة</b><span style="font-size:12px">${s.count}/${s.target}</span></div><div style="font-size:12px;color:var(--ink-soft);margin:4px 0 8px">حتى ${s.target} متاجر أو مقدمي خدمة دفعوا اشتراكهم. ${esc(note)}</div><div style="height:8px;background:var(--line);border-radius:6px;overflow:hidden"><div style="height:8px;width:${pct}%;background:var(--success)"></div></div><div style="font-size:11.5px;color:var(--ink-soft);margin-top:6px">المبلغ ده مش داخل في رصيدك المتاح للسحب.</div></div>`;
}
export function adminRowHtml(s,uid,esc=x=>x){
  if(!s||s.state==='NONE')return '';
  if(s.state==='RELEASED')return `<div class="summary-row" style="font-size:12.5px">رصيد ${fmt(s.amount)} ج: <b>تم الإفراج عنه</b></div>`;
  if(s.state==='CANCELLED')return `<div class="summary-row" style="font-size:12.5px">رصيد ${fmt(s.amount)} ج: <b>ملغي</b></div>`;
  const dl=s.deadline?new Date(s.deadline).toLocaleDateString('ar-EG'):'';
  const late=s.state==='OVERDUE'?' <b style="color:var(--danger)">الموعد انتهى</b>':'';
  return `<div style="border:1px dashed var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:12.5px"><div>رصيد ${fmt(s.amount)} ج غير مفعّل: <b>${s.count} من ${s.target}</b> · الموعد ${esc(dl)}${late}</div><div style="display:flex;gap:8px;margin-top:6px"><button class="btn btn-primary btn-sm" style="width:auto;flex:1" ${s.count>=s.target?'':'disabled'} onclick="Program.releaseLocked('${esc(uid)}')">إفراج ${fmt(s.amount)} ج</button><button class="btn btn-ghost btn-sm" style="width:auto" onclick="Program.cancelLocked('${esc(uid)}')">إلغاء</button></div></div>`;
}
