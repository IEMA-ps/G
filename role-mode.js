// A merchant, courier or marketer can shop from the same account in a session-only "customer mode".
// The real role stored on the account never changes. A merchant cannot order from their own store.
export const SHOPPING_ROLES=['merchant','delivery','marketer'];
export const canShop=role=>SHOPPING_ROLES.includes(role);
// رابط لوحة الدور الحقيقي (/merchant/... مثلًا) بيفتح اللوحة مباشرة بعد الريفريش، والباقي بيبدأ في وضع العميل.
export const startsInPanel=(realRole,pathname)=>{const p=String(pathname||'').replace(/\/+$/,'');return canShop(realRole)&&(p==='/'+realRole||p.startsWith('/'+realRole+'/'));};
export const ownStoreBlocked=(realRole,profile,merchantId)=>realRole==='merchant'&&!!merchantId&&profile?.merchantId===merchantId;
export const cartHasOwnStore=(realRole,profile,merchantIds)=>(merchantIds||[]).some(id=>ownStoreBlocked(realRole,profile,id));
export const backLabel=role=>role==='merchant'?'رجوع للوحة التاجر':role==='delivery'?'رجوع للوحة المندوب':'رجوع للوحة المسوّق';
export const ordersBadge=(realRole,orders)=>realRole==='merchant'?(orders||[]).filter(o=>o.status==='SENT_TO_MERCHANT').length:0;
