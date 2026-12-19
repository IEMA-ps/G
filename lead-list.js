// ليدز الإرسال في لوحة الأدمن: صفوف شيت الباحثين عن شغل والمسوقين،
// مع فلتر بالنوع والمحافظة والحالة، وزرار واتساب لكل صف، وتعليم «تم الإرسال».
// القراءة والكتابة في مجموعة adminLeads (سوبر أدمن بس) — مفيش أي إرسال تلقائي.
import {normalizePhone} from './marketer-publisher.js';

export const LEADS_COLLECTION = 'adminLeads';
export const LEAD_KINDS = [['job', 'باحث عن شغل'], ['marketer', 'مسوق']];
const kindLabel = k => (LEAD_KINDS.find(x => x[0] === k) || ['', 'غير محدد'])[1];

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

// الفلترة: النوع + المحافظة + الحالة.
export function filterLeads(rows = [], {kind = 'all', gov = 'all', status = 'all'} = {}) {
  const list = Array.isArray(rows) ? rows : [];
  return list.filter(r => {
    if (!r) return false;
    if (kind !== 'all' && r.kind !== kind) return false;
    if (gov !== 'all' && String(r.gov || '').trim() !== gov) return false;
    if (status === 'sent' && !r.sent) return false;
    if (status === 'left' && r.sent) return false;
    return true;
  });
}

// أرقام الصفحة: إجمالي/اتبعت/فاضل لكل نوع.
export function leadStats(rows = []) {
  const list = Array.isArray(rows) ? rows : [];
  const out = {total: list.length, sent: 0, left: 0, noPhone: 0, byKind: {}};
  for (const k of LEAD_KINDS) out.byKind[k[0]] = {total: 0, sent: 0};
  for (const r of list) {
    if (!r) continue;
    if (r.sent) out.sent += 1;
    if (!leadPhone(r.phone)) out.noPhone += 1;
    const b = out.byKind[r.kind];
    if (b) {
      b.total += 1;
      if (r.sent) b.sent += 1;
    }
  }
  out.left = out.total - out.sent;
  return out;
}

const when = at => {
  if (!at) return '';
  const d = new Date(Number(at));
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// الصفحة كاملة.
export function leadsPageHTML({rows = [], filters = {}, status = 'ready', esc = (x => String(x ?? '')), limit = 150} = {}) {
  const all = Array.isArray(rows) ? rows : [];
  const f = {kind: 'all', gov: 'all', status: 'all', ...(filters || {})};
  const st = leadStats(all);
  const shown = filterLeads(all, f);
  const govs = govList(all);
  const chip = (active, label, onclick) => `<button class="btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}" style="width:auto" onclick="${onclick}">${esc(label)}</button>`;
  const kindChips = chip(f.kind === 'all', `الكل (${st.total})`, "AdminLeads.setFilter('kind','all')")
    + LEAD_KINDS.map(([k, label]) => chip(f.kind === k, `${label} (${st.byKind[k].total})`, `AdminLeads.setFilter('kind','${k}')`)).join('');
  const statusChips = chip(f.status === 'all', 'الحالة: الكل', "AdminLeads.setFilter('status','all')")
    + chip(f.status === 'left', `لسه (${st.left})`, "AdminLeads.setFilter('status','left')")
    + chip(f.status === 'sent', `اتبعت (${st.sent})`, "AdminLeads.setFilter('status','sent')");
  const govOptions = [`<option value="all"${f.gov === 'all' ? ' selected' : ''}>كل المحافظات (${all.length})</option>`]
    .concat(govs.map(g => `<option value="${esc(g)}"${f.gov === g ? ' selected' : ''}>${esc(g)} (${all.filter(r => String(r.gov || '').trim() === g).length})</option>`))
    .join('');
  const rowsHtml = shown.slice(0, limit).map(r => {
    const wa = leadWaUrl(r);
    const id = esc(r.id || '');
    const sentLine = r.sent && r.sentAt ? ` · ${esc(when(r.sentAt))}` : '';
    return `<div class="row-between" style="padding:9px 0;border-top:1px solid var(--line);gap:8px">
      <div style="min-width:0">
        <b style="font-size:13px">${esc(r.name || 'بدون اسم')}</b>
        <div style="font-size:11px;color:var(--ink-soft)">${esc([kindLabel(r.kind), r.gov, r.field].filter(Boolean).join(' · '))}</div>
        <div style="font-size:11px;color:var(--ink-soft)"><span dir="ltr">${esc(r.phone || 'بدون رقم')}</span>
          <span style="color:${r.sent ? 'var(--teal)' : 'var(--gold-ink)'};font-weight:700"> · ${r.sent ? 'تم الإرسال' : 'لسه'}${sentLine}</span></div>
        ${r.note ? `<div style="font-size:10.5px;color:var(--ink-soft);margin-top:2px">${esc(r.note)}</div>` : ''}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center">
        ${wa ? `<a class="btn btn-sm" style="width:auto;background:#25D366;border-color:#25D366;color:#fff;text-decoration:none;white-space:nowrap" href="${esc(wa)}" target="_blank" rel="noopener noreferrer" onclick="AdminLeads.markSent('${id}',true)"><i class="fa-brands fa-whatsapp"></i> واتساب</a>`
          : '<span class="badge-chip" style="opacity:.6;white-space:nowrap">رقم غير صالح</span>'}
        ${r.sent
          ? `<button class="btn btn-sm btn-ghost" style="width:auto" onclick="AdminLeads.markSent('${id}',false)">تراجع</button>`
          : `<button class="btn btn-sm btn-primary" style="width:auto;white-space:nowrap" onclick="AdminLeads.markSent('${id}',true)">تم الإرسال</button>`}
      </div>
    </div>`;
  }).join('') || (status === 'ready' ? '<p style="font-size:12.5px">مفيش صفوف في الفلتر ده.</p>' : '<p style="font-size:12.5px">جاري تحميل الليدز…</p>');

  return `<div class="card">
    <div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-address-book"></i> ليدز الإرسال</b><span class="badge-chip">${st.total} صف</span></div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0">شيت الباحثين عن شغل والمسوقين. الزرار بيفتح واتساب بالرسالة الجاهزة، و«تم الإرسال» بيتحفظ على السيرفر.</p>
    <div style="display:flex;gap:8px;margin:10px 0">
      <div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px">${st.total}</b><span style="font-size:11px;color:var(--ink-soft)">إجمالي</span></div>
      <div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px;color:var(--teal)">${st.sent}</b><span style="font-size:11px;color:var(--ink-soft)">اتبعت</span></div>
      <div style="flex:1;text-align:center;background:var(--paper);border-radius:12px;padding:8px"><b style="display:block;font-size:15px">${st.left}</b><span style="font-size:11px;color:var(--ink-soft)">فاضل</span></div>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${kindChips}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${statusChips}</div>
    <select aria-label="فلتر المحافظة" style="width:100%;font-size:12.5px;padding:8px;margin-bottom:8px" onchange="AdminLeads.setFilter('gov',this.value)">${govOptions}</select>
    <div style="font-size:11.5px;color:var(--ink-soft);margin-bottom:4px">بيبان ${Math.min(shown.length, limit)} من ${shown.length} صف في الفلتر الحالي${st.noPhone ? ` · ${st.noPhone} صف من غير رقم صالح` : ''}</div>
    <div>${rowsHtml}</div>
    ${shown.length > limit ? `<p style="font-size:11.5px;color:var(--ink-soft);margin-top:8px">بيبان أول ${limit} صف. ضيّق الفلتر (نوع/محافظة/حالة) عشان تشوف الباقي.</p>` : ''}
  </div>`;
}
