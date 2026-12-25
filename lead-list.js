// ليدز الإرسال في لوحة الأدمن: صفوف شيت الباحثين عن شغل والمسوقين والمدرسين،
// مع فلتر بالنوع والمحافظة والحالة، وزرار واتساب لكل صف، وتعليم الحالة، ورفع شيت.
// القراءة والكتابة في مجموعة adminLeads (سوبر أدمن بس) — مفيش أي إرسال تلقائي.
import {normalizePhone} from './marketer-publisher.js';

export const LEADS_COLLECTION = 'adminLeads';
export const LEAD_KINDS = [['job', 'باحث عن شغل'], ['marketer', 'مسوق'], ['teacher', 'مدرسين']];
const kindLabel = k => (LEAD_KINDS.find(x => x[0] === k) || ['', 'غير محدد'])[1];

// حالات الصف زي شيت الليدز: لسه / اتبعت / رد / مهتم / مكالمة / اتسجل / رفض.
export const LEAD_STATUSES = [['new', 'لسه'], ['sent', 'اتبعت'], ['reply', 'رد'], ['interested', 'مهتم'], ['call', 'مكالمة'], ['registered', 'اتسجل'], ['rejected', 'رفض']];
export const statusLabel = k => (LEAD_STATUSES.find(x => x[0] === k) || ['', 'لسه'])[1];

// حالة الصف: الحقل الجديد status، والصفوف القديمة عندها sent (true/false) بس.
export function leadStatus(row) {
  const s = String((row && row.status) || '').trim();
  if (LEAD_STATUSES.some(x => x[0] === s)) return s;
  return row && row.sent ? 'sent' : 'new';
}

// رقم صالح للواتساب (نفس منطق باقي الموقع: مصري 01xxxxxxxxx).
export function leadPhone(raw) {
  return normalizePhone(raw);
}

// لينك واتساب بالرسالة الجاهزة بتاعة الصف.
export function leadWaUrl(row) {
  const n = leadPhone(row && row.phone);
  const msg = String((row && row.message) || '').trim();
  if (!n || !msg) return '';
  return `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
}

// المحافظات الموجودة في البيانات (مرتبة عربي).
export function govList(rows = []) {
  return [...new Set((Array.isArray(rows) ? rows : []).map(r => String(r && r.gov || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar'));
}

const GOV_NAMES = ['الجيزة', 'القاهرة', 'الإسكندرية', 'الغربية', 'القليوبية', 'الشرقية', 'الدقهلية', 'المنوفية', 'البحيرة', 'أسيوط', 'الفيوم', 'بني سويف', 'المنيا', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'بورسعيد', 'السويس', 'الإسماعيلية', 'دمياط', 'كفر الشيخ', 'مطروح', 'شمال سيناء', 'جنوب سيناء', 'البحر الأحمر', 'الوادي الجديد'];
// محافظة المنطقة: لو مكتوبة في النص ناخدها، وإلا نستنتجها من اسم المدينة/الحي.
const CITY_GOV = {'6 أكتوبر': 'الجيزة', 'الشيخ زايد': 'الجيزة', 'هرم سيتي': 'الجيزة', 'الحي 11': 'الجيزة', 'طيبة جاردنز': 'الجيزة', 'حدائق أكتوبر': 'الجيزة', 'مدينة نصر': 'القاهرة', 'المعادي': 'القاهرة', 'دار السلام': 'القاهرة', 'حدائق حلوان': 'القاهرة', 'مصر القديمة': 'القاهرة', '15 مايو': 'القاهرة', 'حلوان': 'القاهرة', 'العجمي': 'الإسكندرية', 'الإبراهيمية': 'الإسكندرية', 'طنطا': 'الغربية'};
export function govOf(text) {
  const s = String(text || '');
  for (const g of GOV_NAMES) if (s.includes(g)) return g;
  for (const [city, g] of Object.entries(CITY_GOV)) if (s.includes(city)) return g;
  return '';
}

// الفلترة: النوع + المحافظة + الحالة.
export function filterLeads(rows = [], {kind = 'all', gov = 'all', status = 'all'} = {}) {
  const list = Array.isArray(rows) ? rows : [];
  return list.filter(r => {
    if (!r) return false;
    if (kind !== 'all' && r.kind !== kind) return false;
    if (gov !== 'all' && String(r.gov || '').trim() !== gov) return false;
    if (status === 'all') return true;
    const st = leadStatus(r);
    if (status === 'sent') return st === 'sent';
    if (status === 'left') return st === 'new';
    return st === status;
  });
}

// أرقام الصفحة: إجمالي/اتبعت/فاضل/كل حالة، ولكل نوع.
export function leadStats(rows = []) {
  const list = Array.isArray(rows) ? rows : [];
  const out = {total: list.length, sent: 0, left: 0, noPhone: 0, byKind: {}, byStatus: {}};
  for (const k of LEAD_KINDS) out.byKind[k[0]] = {total: 0, sent: 0};
  for (const s of LEAD_STATUSES) out.byStatus[s[0]] = 0;
  for (const r of list) {
    if (!r) continue;
    const st = leadStatus(r);
    out.byStatus[st] = (out.byStatus[st] || 0) + 1;
    if (st === 'sent') out.sent += 1;
    if (st === 'new') out.left += 1;
    if (!leadPhone(r.phone)) out.noPhone += 1;
    const b = out.byKind[r.kind];
    if (b) {
      b.total += 1;
      if (st === 'sent') b.sent += 1;
    }
  }
  return out;
}

const when = at => {
  if (!at) return '';
  const d = new Date(Number(at));
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// سطر تفاصيل الصف: النوع + المادة/التخصص + المرحلة + المنطقة/المحافظة.
function rowMeta(r) {
  return [kindLabel(r.kind), r.subject || r.field, r.stage, r.area || r.gov].filter(Boolean).join(' · ');
}

// الصفحة كاملة.
export function leadsPageHTML({rows = [], filters = {}, status = 'ready', esc = (x => String(x ?? '')), limit = 150, seedCount = 0, uploading = false} = {}) {
  const all = Array.isArray(rows) ? rows : [];
  const f = {kind: 'all', gov: 'all', status: 'all', ...(filters || {})};
  const st = leadStats(all);
  const shown = filterLeads(all, f);
  const govs = govList(all);
  const chip = (active, label, onclick) => `<button class="btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}" style="width:auto" onclick="${onclick}">${esc(label)}</button>`;
  const kindChips = chip(f.kind === 'all', `الكل (${st.total})`, "AdminLeads.setFilter('kind','all')")
    + LEAD_KINDS.map(([k, label]) => chip(f.kind === k, `${label} (${st.byKind[k].total})`, `AdminLeads.setFilter('kind','${k}')`)).join('');
  const statusChips = chip(f.status === 'all', `الحالة: الكل (${st.total})`, "AdminLeads.setFilter('status','all')")
    + LEAD_STATUSES.filter(([k]) => k !== 'new').map(([k, label]) => chip(f.status === k, `${label} (${st.byStatus[k] || 0})`, `AdminLeads.setFilter('status','${k}')`)).join('')
    + chip(f.status === 'new', `لسه (${st.left})`, "AdminLeads.setFilter('status','new')");
  const govOptions = [`<option value="all"${f.gov === 'all' ? ' selected' : ''}>كل المحافظات (${all.length})</option>`]
    .concat(govs.map(g => `<option value="${esc(g)}"${f.gov === g ? ' selected' : ''}>${esc(g)} (${all.filter(r => String(r.gov || '').trim() === g).length})</option>`))
    .join('');
  const rowsHtml = shown.slice(0, limit).map(r => {
    const wa = leadWaUrl(r);
    const id = esc(r.id || '');
    const st0 = leadStatus(r);
    const sentLine = r.sentAt ? ` · ${esc(when(r.sentAt))}` : '';
    const statusOptions = LEAD_STATUSES.map(([k, label]) => `<option value="${k}"${st0 === k ? ' selected' : ''}>${esc(label)}</option>`).join('');
    return `<div class="row-between" style="padding:9px 0;border-top:1px solid var(--line);gap:8px">
      <div style="min-width:0">
        <b style="font-size:13px">${esc(r.name || 'بدون اسم')}</b>
        <div style="font-size:11px;color:var(--ink-soft)">${esc(rowMeta(r))}</div>
        <div style="font-size:11px;color:var(--ink-soft)"><span dir="ltr">${esc(r.phone || 'بدون رقم')}</span>
          <span style="color:${st0 === 'new' ? 'var(--gold-ink)' : 'var(--teal)'};font-weight:700"> · ${esc(statusLabel(st0))}${sentLine}</span></div>
        ${r.message ? `<details style="margin-top:3px"><summary style="font-size:10.5px;color:var(--ink-soft);cursor:pointer">الرسالة الجاهزة</summary><div style="font-size:11px;line-height:1.8;margin-top:4px">${esc(r.message)}</div></details>` : ''}
        ${r.note ? `<div style="font-size:10.5px;color:var(--ink-soft);margin-top:2px">${esc(r.note)}</div>` : ''}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center">
        ${wa ? `<a class="btn btn-sm" style="width:auto;background:#25D366;border-color:#25D366;color:#fff;text-decoration:none;white-space:nowrap" href="${esc(wa)}" target="_blank" rel="noopener noreferrer" onclick="AdminLeads.markSent('${id}',true)"><i class="fa-brands fa-whatsapp"></i> واتساب</a>`
          : '<span class="badge-chip" style="opacity:.6;white-space:nowrap">رقم غير صالح</span>'}
        <select aria-label="حالة الصف" style="width:auto;font-size:11.5px;padding:6px 8px" onchange="AdminLeads.setStatus('${id}',this.value)">${statusOptions}</select>
      </div>
    </div>`;
  }).join('') || (status === 'ready' ? '<p style="font-size:12.5px">مفيش صفوف في الفلتر ده.</p>' : '<p style="font-size:12.5px">جاري تحميل الليدز…</p>');

  return `<div class="card">
    <div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-address-book"></i> ليدز الإرسال</b><span class="badge-chip">${st.total} صف</span></div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0">شيت الباحثين عن شغل والمسوقين والمدرسين. الزرار بيفتح واتساب بالرسالة الجاهزة، والحالة بتتحفظ على السيرفر.</p>
    <div style="display:flex;gap:8px;margin:10px 0">
      <div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px">${st.total}</b><span style="font-size:11px;color:var(--ink-soft)">إجمالي</span></div>
      <div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px;color:var(--teal)">${st.sent}</b><span style="font-size:11px;color:var(--ink-soft)">اتبعت</span></div>
      <div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px">${st.left}</b><span style="font-size:11px;color:var(--ink-soft)">لسه</span></div>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
      <button class="btn btn-sm btn-primary" style="width:auto" onclick="AdminLeads.openUpload()"${uploading ? ' disabled' : ''}><i class="fa-solid fa-upload"></i> ارفع شيت</button>
      ${seedCount ? `<button class="btn btn-sm btn-ghost" style="width:auto" onclick="AdminLeads.seedTeachers()"><i class="fa-solid fa-download"></i> حمّل الـ${seedCount} مدرس</button>` : ''}
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${kindChips}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${statusChips}</div>
    <select aria-label="فلتر المحافظة" style="width:100%;font-size:12.5px;padding:8px;margin-bottom:8px" onchange="AdminLeads.setFilter('gov',this.value)">${govOptions}</select>
    <div style="font-size:11.5px;color:var(--ink-soft);margin-bottom:4px">بيبان ${Math.min(shown.length, limit)} من ${shown.length} صف في الفلتر الحالي${st.noPhone ? ` · ${st.noPhone} صف من غير رقم صالح` : ''}</div>
    <div>${rowsHtml}</div>
    ${shown.length > limit ? `<p style="font-size:11.5px;color:var(--ink-soft);margin-top:8px">بيبان أول ${limit} صف. ضيّق الفلتر (نوع/محافظة/حالة) عشان تشوف الباقي.</p>` : ''}
  </div>`;
}

// شاشة رفع الشيت: اختار النوع، الصق الصفوف من إكسل أو اختار ملف CSV، راجع، وبعدين احفظ.
export function leadUploadHTML({kind = 'teacher', esc = (x => String(x ?? '')), info = '', saving = false} = {}) {
  const kindOptions = LEAD_KINDS.map(([k, label]) => `<option value="${k}"${kind === k ? ' selected' : ''}>${esc(label)}</option>`).join('');
  return `<div class="card">
    <div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-upload"></i> ارفع شيت ليدز</b>
      <button class="btn btn-sm btn-ghost" style="width:auto" onclick="AdminLeads.closeUpload()">رجوع</button></div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 10px;line-height:1.9">اختار نوع الشيت، والصق الصفوف من إكسل (الأعمدة بتتقرا من عنوان الشيت: الاسم، المادة، المرحلة، المنطقة/المحافظة، الرقم، الرسالة الجاهزة، ملاحظة) أو اختار ملف CSV. الصفوف اللي عندها نفس الرقم مش هتتكرر، وحالة «اتبعت» القديمة بتفضل زي ما هي.</p>
    <select aria-label="نوع الشيت" style="width:100%;font-size:12.5px;padding:8px;margin-bottom:8px" onchange="AdminLeads.setUploadKind(this.value)">${kindOptions}</select>
    <textarea id="leadUpText" rows="7" dir="auto" style="width:100%;font-size:12px" placeholder="الاسم&#9;المادة&#9;المرحلة&#9;المنطقة&#9;الرقم&#9;الرسالة"></textarea>
    <label style="display:block;font-size:12px;margin-top:10px">أو ملف CSV
      <input type="file" id="leadUpFile" accept=".csv,.txt,.tsv,text/csv,text/plain" style="margin-top:6px;font-size:12px;width:100%" onchange="AdminLeads.readUploadFile(this)">
    </label>
    <div id="leadUpInfo" style="font-size:12px;color:var(--ink-soft);margin-top:10px">${esc(info || 'لسه مفيش صفوف. الصق الشيت أو اختار ملف الأول.')}</div>
    <button class="btn btn-primary" style="margin-top:10px" onclick="AdminLeads.saveUpload()"${saving ? ' disabled' : ''}><i class="fa-solid fa-check"></i> احفظ الشيت</button>
    <button class="btn btn-ghost" style="margin-top:8px" onclick="AdminLeads.previewUpload()">راجع الصفوف الأول</button>
  </div>`;
}

// قراءة الشيت المنسوخ من إكسل (تاب) أو CSV: بنعرف الأعمدة من عنوان الشيت، ولو مفيش عنوان بنمشي بالترتيب.
export function parseSheet(text, kind = 'teacher') {
  const lines = String(text || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).filter(l => l.trim());
  if (!lines.length) return [];
  const first = lines[0];
  const delim = first.includes('\t') ? '\t' : (first.includes(';') && !first.includes(',') ? ';' : ',');
  const cells = line => line.split(delim).map(c => c.trim().replace(/^"|"$/g, '').trim());
  const head = cells(first);
  const hasHeader = head.some(c => /الاسم|اسم|الرقم|رقم|المادة|المنطقة|الرسالة/.test(c));
  const find = (pats, nots = []) => head.findIndex(c => pats.some(p => p.test(c)) && !nots.some(n => n.test(c)));
  let map = null;
  if (hasHeader) {
    map = {
      name: find([/اسم/]),
      phone: find([/رقم/], [/لينك/]),
      subject: find([/مادة/]),
      field: find([/تخصص/, /نوع/]),
      stage: find([/مرحلة/]),
      area: find([/منطقة/]),
      gov: find([/محافظ/]),
      message: find([/رسالة/]),
      note: find([/ملاحظ/]),
      lastPost: find([/بوست/, /تاريخ/]),
    };
    // عمود واحد ممكن يكون «المنطقة / المحافظة»
    if (map.area < 0 && map.gov >= 0) map.area = map.gov;
    if (map.subject < 0) map.subject = map.field;
  }
  const positional = kind === 'teacher' ? {name: 0, subject: 1, stage: 2, area: 3, phone: 4, message: 5} : {name: 0, field: 1, area: 2, phone: 3, message: 4};
  const at = (row, key) => {
    const i = map && map[key] >= 0 ? map[key] : positional[key];
    return i >= 0 && i < row.length ? String(row[i] || '').trim() : '';
  };
  const looksPhone = v => /^\+?\d[\d\s-]{7,}$/.test(String(v || '').trim());
  const out = [];
  const seen = new Set();
  for (const line of lines.slice(hasHeader ? 1 : 0)) {
    const row = cells(line);
    let phone = at(row, 'phone');
    if (!looksPhone(phone)) {
      const guess = row.find(looksPhone);
      if (guess) phone = guess;
    }
    const name = at(row, 'name');
    const norm = leadPhone(phone);
    if (!name || !norm || seen.has(norm)) continue;
    seen.add(norm);
    const shown = String(phone).replace(/[^\d+]/g, '').replace(/^\+/, '');
    const area = at(row, 'area');
    // عمود «المنطقة / المحافظة» واحد: بناخد المحافظة منه، ولو العمودين منفصلين بناخد المحافظة زي ما هي.
    const govCell = at(row, 'gov');
    const gov = (govCell && GOV_NAMES.includes(govCell)) ? govCell : (govOf(area || govCell) || govCell);
    out.push({
      kind,
      name,
      subject: at(row, 'subject') || at(row, 'field'),
      stage: at(row, 'stage'),
      area,
      gov,
      phone: shown,
      message: at(row, 'message'),
      note: at(row, 'note'),
      lastPost: at(row, 'lastPost'),
      status: 'new',
      sent: false,
    });
  }
  return out;
}
