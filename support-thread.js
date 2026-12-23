// محادثات الدعم: thread واحد لكل مستخدم.
// البيانات: supportThreads/{uid} فيه ملخص المحادثة، والرسائل في supportThreads/{uid}/msgs/{id}.
// المستخدم بيقرا ويكتب في thread بتاعه بس، والأدمن في الكل (قواعد v312).
// الشات بيستخدم الموديول ده؛ لو مفيش رسالة من الإدارة لسه، البوت بيرد عادي والرسالة بتتسجل برضه.
export const MAX_MSG = 2000;
export const MAX_NAME = 80;
export const ROLE_AR = {MARKETER: 'مسوق', MERCHANT: 'تاجر', CUSTOMER: 'عميل', DELIVERY: 'مندوب', ADMIN: 'أدمن', GUEST: 'زائر'};

export const roleLabel = r => ROLE_AR[String(r || '').toUpperCase()] || 'مستخدم';

// نص الرسالة: نشيل المحارف المتحكم فيها، ونقصّ على الحد، ونتأكد إن فيه حاجة مكتوبة.
export function cleanMsg(t) {
  return String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[ \t]{2,}/g, ' ').trim().slice(0, MAX_MSG);
}
export const msgOk = t => cleanMsg(t).length >= 1;

export const cleanName = n => String(n == null ? '' : n).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);

export const sortMsgs = list => (list || []).slice().sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0));
export function lastMsgOf(msgs) {
  const s = sortMsgs(msgs);
  return s.length ? s[s.length - 1] : null;
}
export const hasAdminMsg = msgs => (msgs || []).some(m => m && m.from === 'admin');

export function previewOf(text, n = 70) {
  const s = cleanMsg(text);
  return s.length > n ? s.slice(0, n) + '…' : s;
}

// ترتيب المحادثات في شاشة الأدمن: الأحدث فوق، وغير المقروء الأول عند التعادل.
export function sortThreads(list) {
  return (list || []).slice().sort((a, b) => {
    const d = (Number(b.lastAt) || 0) - (Number(a.lastAt) || 0);
    if (d) return d;
    return (Number(b.unreadAdmin) || 0) - (Number(a.unreadAdmin) || 0);
  });
}

export function filterThreads(list, q) {
  const s = String(q || '').trim().toLowerCase();
  if (!s) return sortThreads(list);
  return sortThreads((list || []).filter(t =>
    String(t.name || '').toLowerCase().includes(s) ||
    String(t.uid || '').toLowerCase().includes(s) ||
    roleLabel(t.role).includes(s)));
}

export function timeShort(ts, now = Date.now()) {
  const t = Number(ts) || 0;
  if (!t) return '';
  const d = new Date(t);
  const sameDay = new Date(now).toDateString() === d.toDateString();
  const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  return sameDay ? hm : d.toLocaleDateString('ar-EG', {day: 'numeric', month: 'short'}) + ' ' + hm;
}

export const esc1 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// فقاعات الرسائل — نفس الشكل في شات المستخدم وشاشة الأدمن.
export function msgsHTML(msgs, viewer) {
  const list = sortMsgs(msgs);
  if (!list.length) return '<p class="sc-note">لسه مفيش رسائل. اكتب أول رسالة.</p>';
  return list.map(m => {
    const mine = (m.from === 'admin') === (viewer === 'admin');
    return `<div class="sc-msg ${mine ? 'sc-user' : 'sc-bot'}">
      <div class="sc-bubble">${esc1(m.text).replace(/\n/g, '<br>')}</div>
      <div style="font-size:10.5px;color:var(--ink-soft);margin-top:2px;${mine ? 'text-align:start' : 'text-align:end'}">${esc1(m.from === 'admin' ? 'الإدارة · ' : '')}${esc1(timeShort(m.at))}</div>
    </div>`;
  }).join('');
}

export function threadPanelHTML({ msgs = [], busy = false, canSend = true }) {
  return `<div id="scThread" style="max-height:46vh;overflow:auto">${msgsHTML(msgs, 'user')}</div>
    ${canSend ? `<div class="sc-input"><input id="scInput" maxlength="${MAX_MSG}" placeholder="اكتب رسالتك للإدارة…" autocomplete="off">
    <button class="btn btn-primary" ${busy ? 'disabled' : ''} onclick="supportSend()">إرسال</button></div>` : ''}`;
}

// صف محادثة في قايمة الأدمن.
export function threadRowHTML(t) {
  const unread = Number(t.unreadAdmin) || 0;
  return `<button type="button" class="card" style="width:100%;text-align:start;margin-bottom:8px" onclick="openSupportThread('${esc1(t.uid)}')">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
      <b style="font-size:14px">${esc1(t.name || 'مستخدم')} <span class="badge-chip" style="font-size:11px">${esc1(roleLabel(t.role))}</span></b>
      <span style="font-size:11.5px;color:var(--ink-soft)">${esc1(timeShort(t.lastAt))}</span>
    </div>
    <div style="font-size:12.5px;color:var(--ink-soft);margin-top:4px;text-align:start">${esc1(t.lastFrom === 'admin' ? 'أنت: ' : '')}${esc1(previewOf(t.lastMsg))}</div>
    ${unread > 0 ? `<span class="badge-chip" style="background:var(--danger);color:#fff;margin-top:6px">${unread} جديد</span>` : ''}
  </button>`;
}

export function adminListHTML({ threads = [], q = '' }) {
  const list = filterThreads(threads, q);
  return `<div class="card" style="margin-bottom:12px">
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <input id="scAdminQ" value="${esc1(q)}" placeholder="دوّر باسم المستخدم أو دوره" oninput="supportAdminSearch(this.value)" style="flex:1;min-width:160px">
      <button class="btn btn-primary" style="width:auto" onclick="openSupportPicker()"><i class="fa-solid fa-plus"></i> ابدأ محادثة</button>
    </div>
  </div>
  ${list.length ? list.map(threadRowHTML).join('') : '<div class="hint-box">مفيش محادثات لسه. لما أي مستخدم يكتب في شات الدعم هتظهر هنا، أو ابدأ إنت محادثة.</div>'}`;
}

export function pickerHTML({ users = [], q = '' }) {
  const s = String(q || '').trim().toLowerCase();
  const list = (users || []).filter(u => {
    const nm = ((u.firstName || '') + ' ' + (u.lastName || '')).trim() || u.email || '';
    return !s || nm.toLowerCase().includes(s) || String(u.phone || '').includes(s) || roleLabel(u.role).includes(s);
  }).slice(0, 40);
  return `<div class="field"><input id="scPickQ" value="${esc1(q)}" placeholder="اسم المستخدم أو رقمه أو دوره" oninput="supportPickSearch(this.value)"></div>
    ${list.length ? list.map(u => {
      const nm = ((u.firstName || '') + ' ' + (u.lastName || '')).trim() || u.email || 'مستخدم';
      return `<button type="button" class="card" style="width:100%;text-align:start;margin-bottom:6px" onclick="startSupportThread('${esc1(u.id || u.uid || '')}')">
        <b style="font-size:13.5px">${esc1(nm)}</b> <span class="badge-chip" style="font-size:11px">${esc1(roleLabel(u.role))}</span>
        <div style="font-size:12px;color:var(--ink-soft)">${esc1(u.phone || u.email || '')}</div></button>`;
    }).join('') : '<div class="hint-box">مفيش نتايج.</div>'}`;
}
