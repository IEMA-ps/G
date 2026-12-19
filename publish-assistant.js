// مساعد النشر في لوحة الأدمن: محتوى اليوم (كابشن + صورة + ريل)، تعليم «تم النشر» لكل مكان،
// قايمة لينكات النشر، وقسم المسوقين اللي بيتبعتلهم المحتوى على واتساب.
// مفيش أي أتمتة ولا توكن: كل حاجة بتتحفظ على الجهاز (localStorage) وبضغطة من الأدمن.
import {normalizePhone} from './marketer-publisher.js';

export const SITE_URL = 'https://3alababk.com';
export const STORE_PREFIX = 'alababk.pub.';
export const PLACES = [
  ['page', 'صفحة فيسبوك'],
  ['groups', 'جروبات فيسبوك'],
  ['tiktok', 'تيك توك']
];
export const DEFAULT_LINKS = [
  {id: 'page', name: 'صفحة على بابك', url: 'https://www.facebook.com/'},
  {id: 'tiktok', name: 'تيك توك على بابك', url: 'https://www.tiktok.com/'}
];

const pad = n => String(n).padStart(2, '0');
// مفتاح اليوم بتوقيت الجهاز — عشان الحالة تتصفّر لوحدها كل يوم.
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function emptyDay(day = dayKey()) {
  const places = {};
  for (const [k] of PLACES) places[k] = {done: false, at: 0};
  return {day, caption: '', imageUrl: '', reelUrl: '', places, links: DEFAULT_LINKS.map(l => ({...l, done: false, at: 0, muted: false})), marketers: {}};
}

export function normalizeDay(raw, day = dayKey()) {
  const base = emptyDay(day);
  if (!raw || typeof raw !== 'object') return base;
  const out = {...base, ...raw, day};
  out.places = {...base.places};
  for (const [k] of PLACES) {
    const p = raw.places && raw.places[k];
    out.places[k] = {done: !!(p && p.done), at: Number(p && p.at) || 0};
  }
  out.links = Array.isArray(raw.links)
    ? raw.links.map((l, i) => ({id: String(l && l.id || 'l' + i), name: String(l && l.name || ''), url: String(l && l.url || ''), done: !!(l && l.done), at: Number(l && l.at) || 0, muted: !!(l && l.muted)}))
    : base.links;
  out.marketers = raw.marketers && typeof raw.marketers === 'object' ? {...raw.marketers} : {};
  out.caption = String(raw.caption || '');
  out.imageUrl = String(raw.imageUrl || '');
  out.reelUrl = String(raw.reelUrl || '');
  return out;
}

export function loadDay(store, day = dayKey()) {
  try {
    pruneDays(store, day);
    const raw = store.getItem(STORE_PREFIX + day);
    return normalizeDay(raw ? JSON.parse(raw) : null, day);
  } catch (e) {
    return emptyDay(day);
  }
}

export function saveDay(store, state) {
  try {
    store.setItem(STORE_PREFIX + state.day, JSON.stringify(state));
    return true;
  } catch (e) {
    return false;
  }
}

// بنمسح الأيام القديمة ونسيب آخر ٧ أيام.
export function pruneDays(store, today = dayKey(), keep = 7) {
  try {
    const keys = [];
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k && k.startsWith(STORE_PREFIX)) keys.push(k.slice(STORE_PREFIX.length));
    }
    const old = keys.filter(k => k < today).sort().slice(0, Math.max(0, keys.length - keep));
    old.forEach(k => store.removeItem(STORE_PREFIX + k));
    return old.length;
  } catch (e) {
    return 0;
  }
}

// لينكات آمنة بس (http/https) — مفيش javascript: ولا data: في href.
export function safeUrl(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) return '';
  return s;
}

export function togglePlace(state, place, now = Date.now()) {
  if (!state.places[place]) return state;
  const cur = state.places[place];
  return {...state, places: {...state.places, [place]: {done: !cur.done, at: cur.done ? 0 : now}}};
}

export function resetDay(state, day = dayKey()) {
  const fresh = emptyDay(day);
  return {...fresh, caption: state.caption, imageUrl: state.imageUrl, reelUrl: state.reelUrl, links: state.links.map(l => ({...l, done: false, at: 0}))};
}

export function addLink(state, name, url, now = Date.now()) {
  const n = String(name || '').trim(), u = safeUrl(url);
  if (!n || !u) return state;
  return {...state, links: [...state.links, {id: 'l' + now, name: n, url: u, done: false, at: 0, muted: false}]};
}

export function removeLink(state, id) {
  return {...state, links: state.links.filter(l => l.id !== id)};
}

export function toggleLink(state, id, now = Date.now()) {
  return {...state, links: state.links.map(l => l.id === id ? {...l, done: !l.done, at: l.done ? 0 : now} : l)};
}

export function toggleMute(state, id) {
  return {...state, links: state.links.map(l => l.id === id ? {...l, muted: !l.muted} : l)};
}

export function markMarketer(state, id, now = Date.now()) {
  if (!id) return state;
  return {...state, marketers: {...state.marketers, [id]: {sent: true, at: now}}};
}

export function clearMarketer(state, id) {
  const m = {...state.marketers};
  delete m[id];
  return {...state, marketers: m};
}

export function counts(state) {
  const places = PLACES.filter(([k]) => state.places[k] && state.places[k].done).length;
  const active = state.links.filter(l => !l.muted);
  return {
    places,
    placesTotal: PLACES.length,
    links: active.filter(l => l.done).length,
    linksTotal: active.length,
    marketers: Object.values(state.marketers).filter(m => m && m.sent).length
  };
}

// نص الرسالة اللي بتتبعت للمسوق: كابشن اليوم + لينك الموقع.
export function marketerMessage(caption) {
  const c = String(caption || '').trim();
  if (!c) return '';
  if (c.includes(SITE_URL)) return c;
  return `${c}\n\n${SITE_URL}`;
}

export function waLink(phone, text) {
  const n = normalizePhone(phone);
  if (!n || !text) return '';
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

const when = (at) => {
  if (!at) return '';
  const d = new Date(Number(at));
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function pageHTML({state, marketers = [], esc = (x => String(x ?? '')), now = Date.now()} = {}) {
  const st = state || emptyDay();
  const c = counts(st);
  const cap = String(st.caption || '');
  const msg = marketerMessage(cap);
  const img = safeUrl(st.imageUrl), reel = safeUrl(st.reelUrl);
  const placeChips = PLACES.map(([k, label]) => {
    const p = st.places[k] || {done: false, at: 0};
    return `<button class="btn btn-sm ${p.done ? 'btn-primary' : 'btn-ghost'}" style="width:auto" onclick="PubAsst.togglePlace('${k}')">
      <i class="fa-solid ${p.done ? 'fa-circle-check' : 'fa-circle'}"></i> ${esc(label)}${p.done && p.at ? ` · ${esc(when(p.at))}` : ''}
    </button>`;
  }).join('');

  const linkRows = st.links.map(l => `<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line);gap:8px;${l.muted ? 'opacity:.55' : ''}">
      <div style="min-width:0"><b style="font-size:13px">${esc(l.name)}</b><div style="font-size:11px;color:var(--ink-soft);word-break:break-all" dir="ltr">${esc(l.url)}</div>
        ${l.done && l.at ? `<div style="font-size:11px;color:var(--teal)">اتنشر ${esc(when(l.at))}</div>` : ''}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
        <a class="btn btn-sm btn-ghost" style="width:auto;text-decoration:none" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">افتح</a>
        <button class="btn btn-sm ${l.done ? 'btn-primary' : 'btn-ghost'}" style="width:auto" onclick="PubAsst.toggleLink('${esc(l.id)}')">${l.done ? 'تم ✓' : 'علّم تم'}</button>
        <button class="btn btn-sm btn-ghost" style="width:auto" onclick="PubAsst.toggleMute('${esc(l.id)}')">${l.muted ? 'شغّله' : 'كتم'}</button>
        <button class="btn btn-sm btn-ghost" style="width:auto" onclick="PubAsst.removeLink('${esc(l.id)}')" aria-label="حذف اللينك">حذف</button>
      </div>
    </div>`).join('') || '<p style="font-size:12.5px">مفيش لينكات. ضيف لينك تحت.</p>';

  const mkRows = marketers.map(m => {
    const sent = st.marketers[m.id] || null;
    const url = waLink(m.phone, msg);
    return `<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line);gap:8px">
      <div style="min-width:0"><b style="font-size:13px">${esc(m.name || 'بدون اسم')}</b>
        <div style="font-size:11px;color:var(--ink-soft)">كود: ${esc(m.code) || '—'} · ليدز: ${esc(m.total ?? '—')}${sent ? ` · اتبعتله ${esc(when(sent.at))}` : ''}</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
        ${url ? `<a class="btn btn-sm" style="width:auto;background:#25D366;border-color:#25D366;color:#fff;text-decoration:none" href="${esc(url)}" target="_blank" rel="noopener noreferrer" onclick="PubAsst.markMarketer('${esc(m.id)}')"><i class="fa-brands fa-whatsapp"></i> ابعت المحتوى</a>`
        : `<span class="badge-chip" style="opacity:.6">${m.phone ? 'رقم غير صالح' : 'مفيش رقم'}</span>`}
        ${sent ? `<button class="btn btn-sm btn-ghost" style="width:auto" onclick="PubAsst.clearMarketer('${esc(m.id)}')">تراجع</button>`
        : `<button class="btn btn-sm ${url ? 'btn-ghost' : 'btn-primary'}" style="width:auto" onclick="PubAsst.markMarketer('${esc(m.id)}')">تم الإرسال</button>`}
      </div>
    </div>`;
  }).join('') || '<p style="font-size:12.5px">مفيش مسوقين.</p>';

  return `
  <div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-circle-info"></i> محتوى النهارده وحالة النشر — كل حاجة بضغطة منك. مفيش أي نشر تلقائي ولا توكن، والبيانات محفوظة على الجهاز ده وبتتصفّر كل يوم.</div>

  <div class="card" style="margin-bottom:12px">
    <div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-pen-to-square"></i> محتوى اليوم</b><span class="badge-chip">${esc(st.day)}</span></div>
    <textarea id="pubCaption" rows="5" dir="auto" style="width:100%;margin-top:10px;font-size:13px" placeholder="كابشن البوست النهاردة…" oninput="PubAsst.setCaption(this.value)">${esc(cap)}</textarea>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <button class="btn btn-sm btn-primary" style="width:auto" onclick="PubAsst.copyCaption()"><i class="fa-solid fa-copy"></i> نسخ الكابشن</button>
      <button class="btn btn-sm btn-ghost" style="width:auto" onclick="PubAsst.downloadCaption()"><i class="fa-solid fa-download"></i> تنزيل الكابشن</button>
    </div>
    <div style="display:grid;gap:8px;margin-top:12px">
      <label style="font-size:12px">لينك صورة البوست
        <input id="pubImg" dir="ltr" style="width:100%;margin-top:4px;font-size:12px" value="${esc(img)}" placeholder="https://…" oninput="PubAsst.setUrl('image',this.value)">
      </label>
      ${img ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><a class="btn btn-sm btn-ghost" style="width:auto;text-decoration:none" href="${esc(img)}" target="_blank" rel="noopener noreferrer">افتح الصورة</a><a class="btn btn-sm btn-ghost" style="width:auto;text-decoration:none" href="${esc(img)}" download>تنزيل الصورة</a></div>` : ''}
      <label style="font-size:12px">لينك الريل
        <input id="pubReel" dir="ltr" style="width:100%;margin-top:4px;font-size:12px" value="${esc(reel)}" placeholder="https://…" oninput="PubAsst.setUrl('reel',this.value)">
      </label>
      ${reel ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><a class="btn btn-sm btn-ghost" style="width:auto;text-decoration:none" href="${esc(reel)}" target="_blank" rel="noopener noreferrer">افتح الريل</a><a class="btn btn-sm btn-ghost" style="width:auto;text-decoration:none" href="${esc(reel)}" download>تنزيل الريل</a></div>` : ''}
    </div>
  </div>

  <div class="card" style="margin-bottom:12px">
    <div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-share-nodes"></i> حالة النشر</b><span class="badge-chip">${c.places}/${c.placesTotal}</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${placeChips}</div>
    <button class="btn btn-sm btn-ghost" style="width:auto;margin-top:10px" onclick="PubAsst.resetDay()"><i class="fa-solid fa-rotate-left"></i> تصفير النهارده</button>
  </div>

  <div class="card" style="margin-bottom:12px">
    <div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-link"></i> لينكات النشر</b><span class="badge-chip">${c.links}/${c.linksTotal}</span></div>
    <div style="margin-top:6px">${linkRows}</div>
    <div style="display:grid;gap:8px;margin-top:10px">
      <input id="pubLinkName" style="width:100%;font-size:12px" placeholder="اسم اللينك (مثال: جروب محلات الجيزة)">
      <input id="pubLinkUrl" dir="ltr" style="width:100%;font-size:12px" placeholder="https://…">
      <button class="btn btn-sm btn-primary" style="width:auto" onclick="PubAsst.addLink()"><i class="fa-solid fa-plus"></i> ضيف لينك</button>
    </div>
  </div>

  <div class="card">
    <div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-bullhorn"></i> المسوقين</b><span class="badge-chip">اتبعتلهم النهارده: ${c.marketers}</span></div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0">الزرار بيفتح واتساب برسالة فيها كابشن النهارده ولينك الموقع — وانت اللي بتدوس إرسال.</p>
    ${msg ? '' : '<div class="hint-box" style="margin:8px 0">اكتب كابشن اليوم الأول عشان الزرار يشتغل.</div>'}
    <div>${mkRows}</div>
  </div>`;
}
