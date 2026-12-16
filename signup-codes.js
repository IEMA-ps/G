// أكواد التسجيل من لينك: https://3alababk.com/?code=XXXX
// الكود بيتخزن على جهاز الزائر، ويفضل معاه لحد ما يسجّل، والحساب بيتعمل مفعّل على طول من غير قائمة انتظار،
// والمصدر بيتسجل على مستند المستخدم (signupCode + signupSource) عشان الإدارة تعرف مين جه منين.
// الأكواد بتتظبط من لوحة الأدمن (settings/app.signupCodes) — مفيش كود محفور في أي مقارنة هنا.
// DEFAULT_CODES بيشتغل بس لو الأدمن ماحفظش أي كود من اللوحة؛ أول ما يحفظ، إعداداته هي اللي بتمشي لوحدها.
export const STORE = 'alababk.code';
export const CODE_RE = /^[A-Z0-9-]{4,16}$/;
export const DEFAULT_CODES = Object.freeze({
  TM101: Object.freeze({label: 'صفحة توظيف مصر', active: true})
});
export const clean = c => String(c == null ? '' : c).trim().toUpperCase();
export const valid = c => CODE_RE.test(clean(c));
const ms = t => (t && typeof t.toMillis === 'function') ? t.toMillis() : Number(t) || 0;
// أكواد الأدمن زي ما هي في الإعدادات: {CODE: {label, active}} — أي مدخل غلط بيتشال.
export function configured(settings) {
  const m = settings && settings.signupCodes;
  if (!m || typeof m !== 'object' || Array.isArray(m)) return {};
  const out = {};
  for (const k of Object.keys(m)) {
    const c = clean(k), v = m[k];
    if (!valid(c) || !v || typeof v !== 'object') continue;
    out[c] = {label: String(v.label == null ? '' : v.label).replace(/\s+/g, ' ').trim().slice(0, 60) || c, active: v.active !== false};
  }
  return out;
}
// الأكواد الشغالة دلوقتي: إعدادات الأدمن، ولو مفيش، الافتراضي.
export function all(settings) {
  const cfg = configured(settings);
  return Object.keys(cfg).length ? cfg : {...DEFAULT_CODES};
}
// كود صالح؟ بيرجّع الكود واسم المصدر، أو null.
export function lookup(settings, raw) {
  const c = clean(raw);
  if (!valid(c)) return null;
  const v = all(settings)[c];
  if (!v || v.active === false) return null;
  return {code: c, label: v.label};
}
// نتيجة خانة «كود» في شاشة التسجيل: معروف / مش معروف / مقفول / صيغة غلط / فاضية.
// الكود المعروف بس هو اللي بيفعّل الحساب على طول؛ الباقي بيتسجل عشان الإدارة تشوفه.
export function resolve(settings, raw) {
  const c = clean(raw);
  if (!c) return {status: 'empty', code: '', label: ''};
  if (!valid(c)) return {status: 'invalid', code: c, label: ''};
  const v = all(settings)[c];
  if (!v) return {status: 'unknown', code: c, label: ''};
  if (v.active === false) return {status: 'off', code: c, label: v.label};
  return {status: 'known', code: c, label: v.label};
}
export const activates = r => !!r && r.status === 'known';
export const recordable = r => !!r && (r.status === 'known' || r.status === 'unknown' || r.status === 'off');
export const linkFor = code => 'https://3alababk.com/?code=' + encodeURIComponent(clean(code));
export function remember(storage, raw) {
  const c = clean(raw);
  if (!valid(c)) return false;
  try { storage.setItem(STORE, c); return true; } catch (e) { return false; }
}
export function remembered(storage) {
  try { return clean(storage.getItem(STORE) || ''); } catch (e) { return ''; }
}
export function forget(storage) {
  try { storage.removeItem(STORE); } catch (e) {}
}
// الحسابات اللي جت بالكود ده، الأحدث الأول.
export function usersOf(users, code) {
  const c = clean(code);
  return (users || []).filter(u => u && clean(u.signupCode) === c).sort((a, b) => ms(b.createdAt) - ms(a.createdAt));
}
export const countOf = (users, code) => usersOf(users, code).length;
// أكواد كتبها ناس في التسجيل ومش موجودة في إعدادات الأدمن — الأكتر استخدامًا الأول.
export function unknownUsed(settings, users) {
  const known = all(settings), m = new Map();
  for (const u of (users || [])) {
    const c = clean(u && u.signupCode);
    if (!c || known[c]) continue;
    m.set(c, (m.get(c) || 0) + 1);
  }
  return Array.from(m.entries())
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .map(([code, count]) => ({code, count}));
}
const day = t => { const v = ms(t); return v ? new Date(v).toLocaleDateString('ar-EG', {day: 'numeric', month: 'short', year: 'numeric'}) : ''; };

// كارت الأدمن: كل كود بلينكه وعدّاد اللي سجلوا بيه + إضافة/تعديل.
export function cardHTML(settings, users, esc) {
  const codes = all(settings);
  const rows = Object.keys(codes).map(c => {
    const v = codes[c], n = countOf(users, c);
    return `<div class="card" style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
      <b dir="ltr">${esc(c)}</b><span style="font-size:13px">${esc(v.label)}</span></div>
      <div dir="ltr" style="font-size:12px;color:var(--ink-soft);margin:4px 0;text-align:right;word-break:break-all">${esc(linkFor(c))}</div>
      <div style="font-size:13px;margin:6px 0">سجّلوا بالكود: <b>${n}</b></div>
      <span style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" style="width:auto" onclick="copySignupCodeLink('${esc(c)}')">انسخ اللينك</button>
        <button class="btn btn-ghost btn-sm" style="width:auto" onclick="showSignupCodeList('${esc(c)}')">الأسماء والتواريخ</button>
        <button class="btn ${v.active === false ? 'btn-primary' : 'btn-ghost'} btn-sm" style="width:auto" onclick="toggleSignupCode('${esc(c)}',${v.active === false})">${v.active === false ? 'فتح الكود' : 'قفل الكود'}</button>
      </span></div>`;
  }).join('');
  const unk = unknownUsed(settings, users);
  const unkHTML = unk.length ? `<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:10px">
    <b style="font-size:13px">أكواد اتكتبت في التسجيل ومش معرّفة هنا</b>
    <p style="font-size:12px;line-height:1.8;color:var(--ink-soft);margin:4px 0 8px">دي أكواد كتبها ناس في خانة «كود» ومش من الأكواد اللي فوق، فمش بتفعّل الحساب. لو واحد منها صح، ضيفه فوق بنفس الاسم.</p>
    ${unk.map(u => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:13px;margin:2px 0"><b dir="ltr">${esc(u.code)}</b><span>${u.count}</span></div>`).join('')}
  </div>` : '';
  return `<div class="card" style="margin-bottom:16px;border-color:var(--teal)"><b>أكواد التسجيل (لينك بكود)</b>
    <p class="hint-box">الكود بيتقرأ من اللينك (<span dir="ltr">?code=</span>) أو من خانة «كود» في شاشة التسجيل. الحساب بيتعمل مفعّل على طول من غير قائمة انتظار، ومصدره بيتسجل باسم الكود. غيّر الكود من هنا في أي وقت — اللينك القديم بيقف لوحده.</p>
    ${rows || '<p>مفيش أكواد.</p>'}
    ${unkHTML}
    <div class="field"><label>كود جديد أو تعديل كود موجود</label><input id="scCode" dir="ltr" maxlength="16" placeholder="مثلا: TM101"></div>
    <div class="field"><label>اسم المصدر اللي بيتسجل على الحساب</label><input id="scLabel" maxlength="60" placeholder="مثلا: صفحة توظيف مصر"></div>
    <button class="btn btn-primary" onclick="saveSignupCode()">حفظ الكود</button></div>`;
}
// مودال الأسماء والتواريخ لكود واحد.
export function listHTML(users, code, esc) {
  const c = clean(code), list = usersOf(users, c);
  const rows = list.map(u => {
    const name = ((u.firstName || '') + ' ' + (u.lastName || '')).trim() || u.email || u._id || '';
    return `<div class="card" style="margin-bottom:8px"><b>${esc(name)}</b>
      <div style="font-size:12px;color:var(--ink-soft)" dir="ltr">${esc(u.phone || '')} · ${esc(u.email || '')}</div>
      <div style="font-size:12px;color:var(--ink-soft)">${esc(day(u.createdAt))}${u.signupSource ? ' · ' + esc(u.signupSource) : ''}</div></div>`;
  }).join('');
  return `<div class="modal-head"><h3>اللي سجلوا بكود ${esc(c)} (${list.length})</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>${rows || '<p>مفيش حد سجل بالكود ده لسه.</p>'}`;
}
