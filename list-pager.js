// ترقيم الصفحات للقوائم الإدارية: حجم صفحة ثابت وترتيب واضح (الأحدث أولاً).
export const MEMBERS_PAGE_SIZE=10;
// الأحدث أولاً حسب createdAt (مللي ثانية). اللي مالوش تاريخ ينزل آخر القايمة، وعند التساوي بالاسم.
export function newestFirst(list){
  const t=u=>Number(u&&u.createdAt)||0;
  const nm=u=>[u&&u.firstName,u&&u.lastName].filter(Boolean).join(' ');
  return [...(list||[])].sort((a,b)=>t(b)-t(a)||nm(a).localeCompare(nm(b),'ar'));
}
export function pageCount(total,size=MEMBERS_PAGE_SIZE){return Math.max(1,Math.ceil((Number(total)||0)/size));}
export function clampPage(page,total,size=MEMBERS_PAGE_SIZE){const n=Math.floor(Number(page))||1;return Math.min(Math.max(1,n),pageCount(total,size));}
export function pageSlice(list,page,size=MEMBERS_PAGE_SIZE){const p=clampPage(page,(list||[]).length,size);return (list||[]).slice((p-1)*size,p*size);}
// أرقام الصفحات اللي تتعرض: الأولى والأخيرة والقريبين من الحالية، و'…' بينهم
export function pageNumbers(page,pages){
  const out=[];const keep=n=>n===1||n===pages||Math.abs(n-page)<=1;
  for(let n=1;n<=pages;n++){if(keep(n))out.push(n);else if(out[out.length-1]!=='…')out.push('…');}
  return out;
}
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
// fnName: اسم دالة window اللي بتاخد رقم الصفحة
export function pagerHTML({page,total,size=MEMBERS_PAGE_SIZE,fn}){
  const pages=pageCount(total,size);if(pages<=1)return '';
  const p=clampPage(page,total,size);
  const b=(label,n,{on=false,off=false,aria=''}={})=>`<button type="button" class="btn ${on?'btn-primary':'btn-ghost'} btn-sm" style="width:auto;min-width:38px;padding:8px 10px"${on?' aria-current="page"':''}${off?' disabled':''}${aria?` aria-label="${aria}"`:''} onclick="${fn}(${n})">${label}</button>`;
  const nums=pageNumbers(p,pages).map(n=>n==='…'?'<span style="padding:0 4px;color:var(--ink-soft)">…</span>':b(AR(n),n,{on:n===p,aria:'صفحة '+AR(n)})).join('');
  return `<nav class="pager" aria-label="صفحات القائمة" style="margin-top:14px"><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center">${b('السابق',p-1,{off:p<=1})}${nums}${b('التالي',p+1,{off:p>=pages})}</div><div style="text-align:center;font-size:12px;color:var(--ink-soft);margin-top:8px">صفحة ${AR(p)} من ${AR(pages)} · ${AR(total)} عضو</div></nav>`;
}
