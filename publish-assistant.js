// مساعد النشر في لوحة الأدمن: محتوى اليوم (كابشن + صورة + ريل)، تعليم «تم النشر» لكل مكان،
// قايمة لينكات النشر، وقسم المسوقين اللي بيتبعتلهم المحتوى على واتساب.
// مفيش أي أتمتة ولا توكن: كل حاجة بتتحفظ على الجهاز (localStorage) وبضغطة من الأدمن.
import {normalizePhone, waUrl, fillTemplate, DEFAULT_MESSAGE} from './marketer-publisher.js';
import {humanSize} from './pub-media.js';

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

// بيانات الملف المرفوع اللي بتتخزن في حالة اليوم (الملف نفسه في IndexedDB).
export function fileMeta(raw) {
  if (!raw || typeof raw !== 'object' || !raw.id) return null;
  return {id: String(raw.id), name: String(raw.name || ''), type: String(raw.type || ''), size: Number(raw.size) || 0};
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
  out.imageFile = fileMeta(raw.imageFile);
  out.reelFile = fileMeta(raw.reelFile);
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

export const LEAD_FILTER_KEY = STORE_PREFIX + 'leadFilter';

// اختيار المسوق في قسم الليدز بيتحفظ على الجهاز (مش جزء من يوم النشر).
export function leadFilter(store) {
  try {
    return String(store.getItem(LEAD_FILTER_KEY) || 'all');
  } catch (e) {
    return 'all';
  }
}

export function setLeadFilter(store, id) {
  try {
    store.setItem(LEAD_FILTER_KEY, String(id || 'all'));
    return true;
  } catch (e) {
    return false;
  }
}

// كل ليدز المسوقين مع فلتر بالمسوق — نفس بيانات شيتات marketerLeadSheets.
export function leadsSectionHTML({marketers = [], sheets = {}, filter = 'all', status = 'ready', esc = (x => String(x ?? '')), limit = 150} = {}) {
  const list = Array.isArray(marketers) ? marketers : [];
  const all = [];
  for (const m of list) {
    const sheet = (sheets || {})[m.id] || {};
    const rows = Array.isArray(sheet.rows) ? sheet.rows : [];
    for (const r of rows) all.push({mk: m, row: r});
  }
  const mine = filter && filter !== 'all' ? all.filter(x => x.mk.id === filter) : all;
  const sent = mine.filter(x => x.row.sent).length;
  const skipped = mine.filter(x => !x.row.sent && x.row.skipped).length;
  const left = mine.length - sent - skipped;
  const opts = [`<option value="all"${filter === 'all' ? ' selected' : ''}>كل المسوقين (${all.length})</option>`]
    .concat(list.map(m => `<option value="${esc(m.id)}"${filter === m.id ? ' selected' : ''}>${esc(m.name || 'بدون اسم')}${m.code ? ' · ' + esc(m.code) : ''} (${((sheets || {})[m.id] || {}).rows ? ((sheets || {})[m.id].rows || []).length : 0})</option>`))
    .join('');
  const shown = mine.slice(0, limit);
  const rows = shown.map(({mk, row}) => {
    const msg = fillTemplate(row.message || DEFAULT_MESSAGE, {name: row.name, area: row.area, code: mk.code});
    const num = normalizePhone(row.phone);
    const wa = num ? waUrl(num, msg) : '';
    const state = row.sent ? (row.sentAt ? `اتبعت ${when(row.sentAt)}` : 'اتبعت') : (row.skipped ? 'متخطي' : 'لسه');
    const color = row.sent ? 'var(--teal)' : (row.skipped ? 'var(--ink-soft)' : 'var(--gold-ink)');
    return `<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line);gap:8px">
      <div style="min-width:0"><b style="font-size:13px">${esc(row.name || 'بدون اسم')}</b>
        <div style="font-size:11px;color:var(--ink-soft)">${esc([row.type, row.area].filter(Boolean).join(' · ') || '—')} · <span dir="ltr">+${esc(row.phone || '')}</span></div>
        <div style="font-size:10.5px;color:var(--ink-soft);margin-top:2px">مسوق: ${esc(mk.name || 'بدون اسم')}${mk.code ? ' · ' + esc(mk.code) : ''} · <span style="color:${color};font-weight:700">${esc(state)}</span></div></div>
      ${wa ? `<a class="btn btn-sm" style="width:auto;background:#25D366;border-color:#25D366;color:#fff;text-decoration:none;white-space:nowrap" href="${esc(wa)}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-whatsapp"></i> واتساب</a>`
        : '<span class="badge-chip" style="opacity:.6">رقم غير صالح</span>'}
    </div>`;
  }).join('') || (status === 'ready'
    ? '<p style="font-size:12.5px">مفيش ليدز محفوظة للفلتر ده.</p>'
    : '<p style="font-size:12.5px">جاري تحميل ليدز المسوقين…</p>');
  return `<div class="card">
    <div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-address-book"></i> ليدز المسوقين</b><span class="badge-chip">${mine.length} ليد</span></div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0">كل ليد بيبان باسمه ورقمه وحالة الإرسال، وزرار واتساب بيفتح الرسالة الجاهزة. المصدر: الشيتات اللي الإدارة نزّلتها على حسابات المسوقين.</p>
    <div style="display:flex;gap:8px;margin:8px 0">
      <div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px">${mine.length}</b><span style="font-size:11px;color:var(--ink-soft)">ليدز</span></div>
      <div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px;color:var(--teal)">${sent}</b><span style="font-size:11px;color:var(--ink-soft)">اتبعت</span></div>
      <div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px">${left}</b><span style="font-size:11px;color:var(--ink-soft)">فاضل</span></div>
      ${skipped ? `<div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px;color:var(--ink-soft)">${skipped}</b><span style="font-size:11px;color:var(--ink-soft)">متخطي</span></div>` : ''}
    </div>
    <select id="pubLeadFilter" aria-label="فلتر المسوق" style="width:100%;font-size:12.5px;padding:8px" onchange="PubAsst.setLeadFilter(this.value)">${opts}</select>
    <div style="margin-top:6px">${rows}</div>
    ${mine.length > shown.length ? `<p style="font-size:11.5px;color:var(--ink-soft);margin-top:8px">بيبان أول ${shown.length} ليد من ${mine.length}. اختار مسوق من الفلتر عشان تشوف ليدزه كلها.</p>` : ''}
  </div>`;
}

export function pageHTML({state, marketers = [], esc = (x => String(x ?? '')), media = {}, canUpload = true, sheets = {}, leadFilterId = 'all', sheetsStatus = 'ready', now = Date.now()} = {}) {
  const st = state || emptyDay();
  const c = counts(st);
  const cap = String(st.caption || '');
  const msg = marketerMessage(cap);
  const img = safeUrl(st.imageUrl), reel = safeUrl(st.reelUrl);
  // بلوك الملف: رفع من الجهاز (الأساسي) + معاينة + تنزيل/نسخ، واللينك خيار تحت.
  const mediaBlock = (kind, label, accept, meta, linkVal, previewUrl) => {
    const has = !!(meta && meta.id);
    const preview = has && previewUrl
      ? (kind === 'image'
        ? `<img src="${esc(previewUrl)}" alt="${esc(label)}" style="width:100%;max-height:220px;object-fit:contain;border-radius:12px;background:var(--paper);margin-top:8px">`
        : `<video src="${esc(previewUrl)}" controls preload="metadata" playsinline style="width:100%;max-height:240px;border-radius:12px;background:#000;margin-top:8px"></video>`)
      : '';
    const acts = has ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-sm btn-ghost" style="width:auto" onclick="PubAsst.openMedia('${kind}')">افتح</button>
        <button class="btn btn-sm btn-primary" style="width:auto" onclick="PubAsst.downloadMedia('${kind}')"><i class="fa-solid fa-download"></i> تنزيل</button>
        ${kind === 'image' ? `<button class="btn btn-sm btn-ghost" style="width:auto" onclick="PubAsst.copyMedia('image')"><i class="fa-solid fa-copy"></i> نسخ الصورة</button>` : ''}
        <button class="btn btn-sm btn-ghost" style="width:auto" onclick="PubAsst.removeMedia('${kind}')">شيل الملف</button>
      </div>` : '';
    return `<div style="border:1px dashed var(--line);border-radius:12px;padding:10px;margin-top:8px">
      <div class="row-between"><b style="font-size:12.5px">${esc(label)}</b>${has ? `<span class="badge-chip">${esc(humanSize(meta.size))}</span>` : ''}</div>
      ${preview}
      ${has ? `<div style="font-size:11px;color:var(--ink-soft);margin-top:6px;word-break:break-all">${esc(meta.name)}</div>` : ''}
      ${acts}
      ${canUpload ? `<label class="btn btn-sm ${has ? 'btn-ghost' : 'btn-primary'}" style="width:auto;margin-top:8px;display:inline-flex;align-items:center;gap:6px;cursor:pointer">
        <i class="fa-solid fa-upload"></i> ${has ? 'استبدل الملف' : (kind === 'image' ? 'ارفع صورة من جهازك' : 'ارفع الريل من جهازك')}
        <input type="file" accept="${accept}" style="display:none" onchange="PubAsst.uploadMedia('${kind}',this)">
      </label>` : '<p style="font-size:11.5px;color:var(--ink-soft);margin-top:8px">الرفع من الجهاز مش متاح على المتصفح ده — استخدم لينك تحت.</p>'}
      <details style="margin-top:8px"><summary style="font-size:11.5px;color:var(--ink-soft);cursor:pointer">أو الزق لينك</summary>
        <input dir="ltr" style="width:100%;margin-top:6px;font-size:12px" value="${esc(linkVal)}" placeholder="https://…" oninput="PubAsst.setUrl('${kind}',this.value)">
      </details>
    </div>`;
  };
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
    <div style="margin-top:12px">
      ${mediaBlock('image', 'صورة البوست', 'image/*', st.imageFile, img, media.image)}
      ${mediaBlock('reel', 'الريل', 'video/*', st.reelFile, reel, media.reel)}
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
  </div>

  ${leadsSectionHTML({marketers, sheets, filter: leadFilterId, status: sheetsStatus, esc})}`;
}
