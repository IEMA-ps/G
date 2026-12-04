// زرار سريع للوحة النشاط في الصفحة الرئيسية: للتجار بس، وبيظهر لما يكونوا داخلين كعميل.
// منطق صافي + HTML. التنفيذ (switchRoleMode) في index.html، ومصدر البيانات (S._rawMerchants) برضه هناك.
export function show({realRole, shopping} = {}){
  return realRole === 'merchant' && shopping === true;
}
export function barHTML({realRole, shopping, name, provider, newOrders} = {}, esc){
  if(!show({realRole, shopping})) return '';
  const e = esc || String;
  const n = Number(newOrders) || 0;
  const title = provider ? 'لوحة مقدم الخدمة' : 'لوحة التاجر';
  const nm = String(name || '').trim();
  return `<div class="card" style="margin-bottom:14px;display:flex;gap:10px;align-items:center;justify-content:space-between">`
    +`<span style="font-size:13px;line-height:1.6"><b>${e(title)}${nm ? ' — ' + e(nm) : ''}</b>`
    +`<span style="display:block;font-size:12px;color:var(--ink-soft)">انت بتتفرج كعميل. متجرك وطلباتك من هنا.</span></span>`
    +`<span style="display:flex;align-items:center;gap:8px;white-space:nowrap">`
    +(n ? `<span class="badge-chip">${n} طلب جديد</span>` : '')
    +`<button class="btn btn-primary btn-sm" style="width:auto" onclick="switchRoleMode(false)">افتح</button></span></div>`;
}
