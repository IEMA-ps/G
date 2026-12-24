// An account can hold two roles: merchant, courier or service provider AND marketer.
// The primary role stays in users.role; users.marketer = true adds the marketer role
// without replacing it. Legacy marketer accounts keep role = 'MARKETER'.
// Pure helpers only: no network, no DOM.
export const PRIMARY_LABEL = {CUSTOMER:'عميل',MERCHANT:'تاجر',DELIVERY:'مندوب',MARKETER:'مسوق',ADMIN:'إدارة'};
export const primaryRole = u => String((u && u.role) || 'CUSTOMER').toUpperCase();
// كود الإدارة اللي بيعدّي في أي تسجيل من غير ما يتحسب لأي مسوّق (ومفيش عليه عمولة).
export const ADMIN_MARKETER_CODE = 'AD12';
export const isAdminMarketerCode = code => String(code || '').trim().toUpperCase() === ADMIN_MARKETER_CODE;
export const isMarketerAccount = u => !!u && (primaryRole(u) === 'MARKETER' || u.marketer === true);
// A dual account: the marketer role sits beside a merchant/courier role instead of replacing it.
export const hasDualRole = u => primaryRole(u) !== 'MARKETER' && u.marketer === true;
export const canBeMarketer = u => !!u && primaryRole(u) !== 'ADMIN' && primaryRole(u) !== 'MARKETER' && u.marketer !== true;
// Roles that keep their own dashboard and can also shop as a customer.
export const panelRoles = u => {
  const p = primaryRole(u), out = [];
  if (p === 'MERCHANT' || p === 'DELIVERY') out.push(p.toLowerCase());
  if (isMarketerAccount(u)) out.push('marketer');
  return out;
};
// What the admin writes to give the marketer role. Customer keeps the old single-role promotion;
// merchant/courier keeps its role and gets the flag. Null when the account cannot be appointed.
export const appointmentPatch = (u, now, by) => {
  const p = primaryRole(u);
  if (!u || p === 'ADMIN' || p === 'MARKETER' || u.marketer === true) return null;
  if (p === 'CUSTOMER') return {role:'MARKETER', marketer:true, marketerSince:now, marketerApprovedBy:by};
  return {marketer:true, marketerSince:now, marketerApprovedBy:by};
};
// Removing the marketer role never touches the primary role of a dual account.
export const removalPatch = u => primaryRole(u) === 'MARKETER'
  ? {role:'CUSTOMER', marketer:false}
  : {marketer:false};
export const roleLabel = u => {
  const p = primaryRole(u);
  if (p === 'ADMIN') return 'إدارة';
  const base = PRIMARY_LABEL[p] || 'عميل';
  return hasDualRole(u) ? base + ' · مسوق' : base;
};
