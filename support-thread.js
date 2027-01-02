// محادثات الدعم: thread واحد لكل مستخدم.
// البيانات: supportThreads/{uid} فيه ملخص المحادثة، والرسائل في supportThreads/{uid}/msgs/{id}.
// المستخدم بيقرا ويكتب في thread بتاعه بس، والأدمن في الكل (قواعد v312).
// الشات بيستخدم الموديول ده؛ لو مفيش رسالة من الإدارة لسه، البوت بيرد عادي والرسالة بتتسجل برضه.
export const MAX_MSG = 2000;
export const ROLE_AR = {MARKETER: 'مسوق', MERCHANT: 'تاجر', CUSTOMER: 'عميل', DELIVERY: 'مندوب', ADMIN: 'أدمن', GUEST: 'زائر'};

export const roleLabel = r => ROLE_AR[String(r || '').toUpperCase()] || 'مستخدم';

// نص الرسالة: نشيل المحارف المتحكم فيها، ونقصّ على الحد، ونتأكد إن فيه حاجة مكتوبة.
export function cleanMsg(t) {
  return String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[ \t]{2,}/g, ' ').trim().slice(0, MAX_MSG);
}
export const msgOk = t => cleanMsg(t).length >= 1;


export const sortMsgs = list => (list || []).slice().sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0));
export function lastMsgOf(msgs) {
  const s = sortMsgs(msgs);
  return s.length ? s[s.length - 1] : null;
}
export const hasAdminMsg = msgs => (msgs || []).some(m => m && m.from === 'admin');
// رسالة التأكيد التلقائية: مرة واحدة في كل جولة — أول رسالة بعد آخر رد إدارة (أو أول رسالة خالص).
export const ACK_TEXT = 'وصلتنا رسالتك ✅ هنرد عليك في أسرع وقت.';
export function needsAckFor(msgs) {
  const list = sortMsgs(msgs).filter(m => m && m.from === 'admin');
  const lastReal = list.filter(m => m.ack !== true).reduce((n, m) => Math.max(n, Number(m.at) || 0), 0);
  const lastAck = list.filter(m => m.ack === true).reduce((n, m) => Math.max(n, Number(m.at) || 0), 0);
  if (lastAck > lastReal) return false;
  if (!lastReal && lastAck) return false;
  return true;
}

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

// ستايل المحادثة بس (كلاسات st-) — شات البوت القديم مالوش ستايل ومابنلمسوش.
export const THREAD_CSS = `<style>
.st-wrap{display:flex;flex-direction:column;gap:8px;padding:4px 0}
.st-msg{display:flex;flex-direction:column;max-width:88%}
.st-msg.st-mine{align-self:flex-end}
.st-msg.st-theirs{align-self:flex-start}
.st-bubble{border-radius:14px;padding:9px 12px;font-size:13.5px;line-height:1.7;background:#F3ECE5;color:#1E1713;word-break:break-word}
.st-mine .st-bubble{background:#C9401D;color:#fff}
.st-time{font-size:10.5px;color:#6B5B52;margin-top:3px}
.st-list{display:flex;flex-direction:column;gap:8px}
.st-row{width:100%;text-align:start;background:#fff;border:1px solid #EADFD5;border-radius:14px;padding:11px 13px;cursor:pointer;font-family:inherit}
.st-row-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.st-name{font-size:14px;font-weight:700;color:#1E1713}
.st-role{font-size:11px;background:#FBEAE7;color:#8A2D1C;border-radius:8px;padding:2px 7px;font-weight:700}
.st-last{font-size:12.5px;color:#6B5B52;margin-top:4px}
.st-unread{display:inline-block;font-size:11px;background:#B42318;color:#fff;border-radius:999px;padding:1px 8px;margin-top:6px;font-weight:700}
.st-tg{font-size:10.5px;border-radius:999px;padding:1px 7px;background:#E8F5EE;color:#1B7A46;font-weight:700;white-space:nowrap}
.st-tg-off{background:#F1ECE7;color:#6B5B52}
.st-empty{font-size:13px;color:#6B5B52;background:#FFF8EE;border:1px dashed #EADFD5;border-radius:12px;padding:14px;text-align:center}
.st-err{background:#FDECEA;border-color:#F3C6C0;color:#8A2D1C}
</style>`;

export const esc1 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// فقاعات الرسائل — نفس الشكل في شات المستخدم وشاشة الأدمن.
// opts: {loading, error} — بنفرّق بين «لسه بنحمّل» و«مفيش رسائل فعلًا» عشان المحادثة ماتبانش فاضية بالغلط.
export function msgsHTML(msgs, viewer, opts = {}) {
  const { loading = false, error = false } = opts || {};
  const list = sortMsgs(msgs);
  if (!list.length && error) return '<div class="st-empty st-err" role="alert">مش قادرين نحمّل المحادثة دلوقتي. اقفل النافذة وافتحها تاني.</div>';
  if (!list.length && loading) return '<div class="st-empty st-loading" role="status">بنحمّل الرسائل…</div>';
  if (!list.length) return '<div class="st-empty">لسه مفيش رسائل. اكتب أول رسالة.</div>';
  return list.map(m => {
    const mine = (m.from === 'admin') === (viewer === 'admin');
    return `<div class="st-msg ${mine ? 'st-mine' : 'st-theirs'}">
      <div class="st-bubble">${esc1(m.text).replace(/\n/g, '<br>')}</div>
      <div class="st-time">${esc1(m.from === 'admin' ? 'الإدارة · ' : '')}${esc1(timeShort(m.at))}</div>
    </div>`;
  }).join('');
}

export function threadPanelHTML({ msgs = [], busy = false, canSend = true, loading = false, error = false }) {
  return `${THREAD_CSS}<div class="st-wrap" id="scThread" style="max-height:46vh;overflow:auto">${msgsHTML(msgs, 'user', {loading, error})}</div>
    ${canSend ? `<div class="sc-input"><input id="scInput" maxlength="${MAX_MSG}" placeholder="اكتب رسالتك للإدارة…" autocomplete="off">
    <button class="btn btn-primary" ${busy ? 'disabled' : ''} onclick="supportSendThread()">إرسال</button></div>` : ''}`;
}

// صف محادثة في قايمة الأدمن.
export const tgBadgeHTML = linked => linked
  ? '<span class="st-tg" title="مربوط بتليجرام">تليجرام ✓</span>'
  : '<span class="st-tg st-tg-off" title="مش مربوط بتليجرام">مش مربوط</span>';
export function threadRowHTML(t, tg) {
  const unread = Number(t.unreadAdmin) || 0;
  return `<button type="button" class="st-row" onclick="openSupportThread('${esc1(t.uid)}')">
    <div class="st-row-top"><span class="st-name">${esc1(t.name || 'مستخدم')} <span class="st-role">${esc1(roleLabel(t.role))}</span> ${tgBadgeHTML(tg === true)}</span>
      <span class="st-time">${esc1(timeShort(t.lastAt))}</span></div>
    <div class="st-last">${esc1(t.lastFrom === 'admin' ? 'أنت: ' : '')}${esc1(previewOf(t.lastMsg))}</div>
    ${unread > 0 ? `<span class="st-unread">${unread} جديد</span>` : ''}
  </button>`;
}

export function adminListHTML({ threads = [], q = '', tg = {} }) {
  const list = filterThreads(threads, q);
  return `${THREAD_CSS}<div class="card" style="margin-bottom:12px">
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <input id="scAdminQ" value="${esc1(q)}" placeholder="دوّر باسم المستخدم أو دوره" oninput="supportAdminSearch(this.value)" style="flex:1;min-width:160px">
      <button class="btn btn-primary" style="width:auto" onclick="openSupportPicker()"><i class="fa-solid fa-plus"></i> ابدأ محادثة</button>
    </div>
  </div>
  ${list.length ? `<div class="st-list">${list.map(t => threadRowHTML(t, !!(tg || {})[t.uid])).join('')}</div>` : '<div class="st-empty">مفيش محادثات لسه. لما أي مستخدم يكتب في شات الدعم هتظهر هنا، أو ابدأ إنت محادثة.</div>'}`;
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
