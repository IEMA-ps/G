// «الموافقات»: شغل بيتعمل (تصميم/ريل/بوست/إعلان/نص) وبيستنى موافقة الإدارة قبل النشر.
// مجموعة واحدة teamWork، وكل واحد بيشوف بتاعه بس — الإدارة بتشوف الكل.
// الموديول ده دوال نقية + HTML بس (مفيش شبكة ولا DOM) عشان يتختبر.
export const TYPES = {DESIGN: 'تصميم', REEL: 'ريل', POST: 'بوست', AD: 'إعلان', TEXT: 'نص', CAMPAIGN: 'حملة إعلانية'};
export const STATUS = {DRAFT: 'مسودة', PENDING: 'مستني موافقة', APPROVED: 'جاهزة للنشر', PUBLISHED: 'منشور', REJECTED: 'مرفوض'};
// أهداف الحملة (نفس أهداف ميتا بالعربي)
export const GOALS = {AWARENESS: 'وعي بالعلامة', MESSAGES: 'رسائل', TRAFFIC: 'زيارات', LEADS: 'عملاء محتملين', SALES: 'مبيعات'};
export const GOAL_KEYS = Object.keys(GOALS);
export const goalLabel = g => GOALS[String(g || '').toUpperCase()] || '—';
export const STATUS_TONE = {DRAFT: 'draft', PENDING: 'pending', APPROVED: 'ok', PUBLISHED: 'live', REJECTED: 'bad'};
export const TYPE_KEYS = Object.keys(TYPES);
export const STATUS_KEYS = Object.keys(STATUS);

export const typeLabel = t => TYPES[String(t || '').toUpperCase()] || 'شغل';
export const statusLabel = s => STATUS[String(s || '').toUpperCase()] || 'مسودة';
export const statusTone = s => STATUS_TONE[String(s || '').toUpperCase()] || 'draft';
export const isImageType = t => ['DESIGN', 'REEL', 'POST', 'AD'].includes(String(t || '').toUpperCase());
export const isCampaign = t => String(t || '').toUpperCase() === 'CAMPAIGN';
// الميزانية: رقم صحيح بالجنيه، بين ٥٠ و١٠٠٠٠٠ في اليوم، ومدة من ١ لـ٩٠ يوم.
export const MIN_BUDGET = 50, MAX_BUDGET = 100000, MAX_DAYS = 90, MAX_IMAGES = 5;
export const money = n => (Number(n) || 0).toLocaleString('en-US');
export const campaignTotal = it => (Number(it && it.budgetDaily) || 0) * (Number(it && it.durationDays) || 0);
// لينكات الصور: بنشيل الفاضي والمكرر، وبنسيب ٥ بالكتير.
export function cleanImages(list) {
  const out = [];
  for (const v of (Array.isArray(list) ? list : [])) {
    const u = String(v || '').trim();
    if (!validUrl(u) || out.includes(u)) continue;
    out.push(u);
    if (out.length >= MAX_IMAGES) break;
  }
  return out;
}

// عدادات الشاشة: مسودات / مستني موافقتك / جاهز للنشر / منشور
export function counts(items) {
  const out = {draft: 0, pending: 0, approved: 0, published: 0};
  for (const it of (items || [])) {
    const s = String(it && it.status || '').toUpperCase();
    if (s === 'DRAFT') out.draft++;
    else if (s === 'PENDING') out.pending++;
    else if (s === 'APPROVED') out.approved++;
    else if (s === 'PUBLISHED') out.published++;
  }
  return out;
}

// الترتيب: اللي مستني موافقة الأول، وبعدها الأحدث.
const RANK = {PENDING: 0, APPROVED: 1, DRAFT: 2, REJECTED: 3, PUBLISHED: 4};
export function sortItems(items) {
  return (items || []).slice().sort((a, b) => {
    const ra = RANK[String(a && a.status || '').toUpperCase()] ?? 9;
    const rb = RANK[String(b && b.status || '').toUpperCase()] ?? 9;
    if (ra !== rb) return ra - rb;
    return (Number(b && b.createdAt) || 0) - (Number(a && a.createdAt) || 0);
  });
}

export const isOwner = (item, uid) => !!item && !!uid && String(item.ownerUid || '') === String(uid);
// صاحب الشغل يعدّل وهو مسودة أو مستني موافقة أو مرفوض (عشان يصلّح ويبعت تاني)؛ الإدارة تعدّل أي حاجة.
export function canEdit(item, uid, admin) {
  if (!item) return false;
  if (admin) return true;
  if (!isOwner(item, uid)) return false;
  const s = String(item.status || '').toUpperCase();
  return s === 'DRAFT' || s === 'PENDING' || s === 'REJECTED';
}
// صاحب الشغل يبعت للموافقة من مسودة أو يرجّع المرفوض لمسودة.
export function canSubmit(item, uid) {
  if (!item || !isOwner(item, uid)) return false;
  const s = String(item.status || '').toUpperCase();
  return s === 'DRAFT' || s === 'REJECTED';
}

export const cleanText = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const validUrl = v => /^https?:\/\/[^\s]+$/i.test(String(v || '').trim());

// تحقق الإرسال: النوع والعنوان مطلوبين، والصورة/الرابط مطلوب لنواع الصور.
export function validateDraft({type, title, body, goal, targeting, budgetDaily, durationDays, images}) {
  const t = String(type || '').toUpperCase();
  if (!TYPES[t]) return {ok: false, error: 'اختار نوع الشغل'};
  const ti = cleanText(title, 140);
  if (ti.length < 3) return {ok: false, error: 'اكتب عنوان واضح (٣ حروف على الأقل)'};
  const b = String(body || '').trim().slice(0, 2000);
  if (isCampaign(t)) {
    const g = String(goal || '').toUpperCase();
    if (!GOALS[g]) return {ok: false, error: 'اختار هدف الحملة'};
    const tg = cleanText(targeting, 400);
    if (tg.length < 3) return {ok: false, error: 'اكتب الاستهداف (المنطقة والجمهور)'};
    const budget = Math.round(Number(budgetDaily));
    if (!(budget >= MIN_BUDGET && budget <= MAX_BUDGET)) return {ok: false, error: `الميزانية اليومية لازم تكون بين ${MIN_BUDGET} و${money(MAX_BUDGET)} جنيه`};
    const days = Math.round(Number(durationDays));
    if (!(days >= 1 && days <= MAX_DAYS)) return {ok: false, error: `مدة الحملة من ١ لـ${MAX_DAYS} يوم`};
    if (cleanText(b, 2000).length < 3) return {ok: false, error: 'اكتب نص الإعلان'};
    return {ok: true, type: t, title: ti, body: b, goal: g, targeting: tg, budgetDaily: budget, durationDays: days, images: cleanImages(images)};
  }
  if (isImageType(t) && !validUrl(b)) return {ok: false, error: 'حط رابط الصورة أو الفيديو (https://…)'};
  if (!isImageType(t) && cleanText(b, 2000).length < 3) return {ok: false, error: 'اكتب النص'};
  return {ok: true, type: t, title: ti, body: b};
}

// بيانات العنصر اللي بتتحفظ — نفس الشكل في كل الحالات.
export function itemPayload({type, title, body, ownerUid, ownerName, ownerEmail, status, now, goal, targeting, budgetDaily, durationDays, images}) {
  const out = {
    type: String(type || '').toUpperCase(),
    title: cleanText(title, 140),
    body: String(body || '').slice(0, 2000),
    status: String(status || 'DRAFT').toUpperCase(),
    ownerUid: String(ownerUid || ''),
    ownerName: cleanText(ownerName, 80),
    ownerEmail: cleanText(ownerEmail, 120),
    createdAt: Number(now) || 0,
    updatedAt: Number(now) || 0
  };
  // حقول الحملة بتتكتب للحملات بس — عشان القواعد تفضل ضيقة على باقي الأنواع.
  if (isCampaign(out.type)) {
    out.goal = String(goal || '').toUpperCase();
    out.targeting = cleanText(targeting, 400);
    out.budgetDaily = Math.round(Number(budgetDaily)) || 0;
    out.durationDays = Math.round(Number(durationDays)) || 0;
    out.images = cleanImages(images);
  }
  return out;
}

const esc1 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

export const WORK_CSS = `<style>
.tw-counters{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px}
@media(min-width:620px){.tw-counters{grid-template-columns:repeat(4,1fr)}}
.tw-c{background:#fff;border:1px solid #EADFD5;border-radius:14px;padding:10px 12px;text-align:center}
.tw-c b{display:block;font-size:19px;line-height:1.3}
.tw-c span{font-size:11.5px;color:#6B5B52}
.tw-item{background:#fff;border:1px solid #EADFD5;border-radius:16px;padding:12px;margin-bottom:10px}
.tw-top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.tw-title{font-size:14px;font-weight:800;margin:0 0 3px}
.tw-meta{font-size:11.5px;color:#6B5B52;line-height:1.7}
.tw-chip{font-size:11px;border-radius:999px;padding:2px 9px;font-weight:700;white-space:nowrap}
.tw-draft{background:#F1ECE7;color:#6B5B52}.tw-pending{background:#FFF3E2;color:#8A5A12}
.tw-ok{background:#E8F5EE;color:#1B7A46}.tw-live{background:#E7F0FB;color:#1B4E8A}.tw-bad{background:#FBEAE7;color:#8A2D1C}
.tw-body{font-size:12.5px;line-height:1.8;color:#3A2F28;margin:8px 0 0;word-break:break-word}
.tw-body img{max-width:100%;max-height:230px;object-fit:cover;border-radius:12px;display:block;margin-top:6px}
.tw-note{font-size:12px;background:#FBEAE7;color:#8A2D1C;border-radius:10px;padding:8px 10px;margin-top:8px}
.tw-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.tw-actions button{flex:1;min-width:92px;padding:10px;border-radius:10px;border:0;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.tw-b1{background:#C9401D;color:#fff}.tw-b2{background:#F1ECE7;color:#3A2F28}.tw-b3{background:#E8F5EE;color:#1B7A46}
.tw-empty{font-size:13px;color:#6B5B52;background:#FFF8EE;border:1px dashed #EADFD5;border-radius:12px;padding:16px;text-align:center}
.tw-camp{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:8px 0 0}
.tw-camp div{background:#FFF8EE;border:1px solid #EADFD5;border-radius:10px;padding:6px 8px}
.tw-camp span{display:block;font-size:10.5px;color:#6B5B52}
.tw-camp b{font-size:12.5px}
.tw-imgs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.tw-imgs img{width:100%;height:74px;object-fit:cover;border-radius:10px;display:block}
.tw-metanote{font-size:11.5px;line-height:1.7;background:#EEF3FB;color:#1B4E8A;border-radius:10px;padding:7px 9px;margin-top:8px}
</style>`;

export function countersHTML(items) {
  const c = counts(items);
  return `<div class="tw-counters">
    <div class="tw-c"><b>${c.draft}</b><span>مسودات</span></div>
    <div class="tw-c"><b>${c.pending}</b><span>مستني موافقتك</span></div>
    <div class="tw-c"><b>${c.approved}</b><span>جاهز للنشر</span></div>
    <div class="tw-c"><b>${c.published}</b><span>منشور</span></div>
  </div>`;
}

export function itemHTML(item, {admin = false, uid = ''} = {}) {
  const s = String(item.status || '').toUpperCase();
  const camp = isCampaign(item.type);
  const imgs = camp ? cleanImages(item.images) : [];
  const img = camp
    ? `${esc1(item.body || '')}${imgs.length ? `<div class="tw-imgs">${imgs.map(u => `<img loading="lazy" src="${esc1(u)}" alt="">`).join('')}</div>` : ''}`
    : (isImageType(item.type) && validUrl(item.body) ? `<img loading="lazy" src="${esc1(item.body)}" alt="">` : esc1(item.body || ''));
  const campBox = camp ? `<div class="tw-camp">
      <div><span>الهدف</span><b>${esc1(goalLabel(item.goal))}</b></div>
      <div><span>الميزانية اليومية</span><b>${esc1(money(item.budgetDaily))} ج</b></div>
      <div><span>المدة</span><b>${esc1(Number(item.durationDays) || 0)} يوم</b></div>
      <div><span>إجمالي تقديري</span><b>${esc1(money(campaignTotal(item)))} ج</b></div>
    </div>
    <div class="tw-meta">الاستهداف: ${esc1(item.targeting || '—')}</div>
    <div class="tw-metanote">الصرف بيتدفع من ميتا (فوري أو كارت) — مش من الموقع.</div>` : '';
  const note = s === 'REJECTED' && item.rejectNote ? `<div class="tw-note">ملاحظة الرفض: ${esc1(item.rejectNote)}</div>` : '';
  const owner = admin ? `<div class="tw-meta">صاحب الشغل: ${esc1(item.ownerName || item.ownerEmail || '—')}</div>` : '';
  const when = item.createdAt ? new Date(Number(item.createdAt)).toLocaleDateString('ar-EG') : '';
  let actions = '';
  if (admin && s === 'PENDING') {
    actions = `<div class="tw-actions"><button class="tw-b3" onclick="twApprove('${esc1(item.id)}')">موافقة</button><button class="tw-b2" onclick="twReject('${esc1(item.id)}')">رفض</button></div>`;
  } else if (admin && s === 'APPROVED') {
    actions = `<div class="tw-actions"><button class="tw-b1" onclick="twPublish('${esc1(item.id)}')">${camp ? 'اتنشرت على ميتا' : 'تم النشر'}</button><button class="tw-b2" onclick="twReject('${esc1(item.id)}')">رفض</button></div>`;
  } else if (!admin && s === 'REJECTED' && canEdit(item, uid, false)) {
    actions = `<div class="tw-actions"><button class="tw-b1" onclick="twEdit('${esc1(item.id)}')">عدّل وابعت تاني</button></div>`;
  } else if (!admin && canSubmit(item, uid)) {
    actions = `<div class="tw-actions"><button class="tw-b1" onclick="twSubmit('${esc1(item.id)}')">ابعت للموافقة</button></div>`;
  }
  return `<div class="tw-item">
    <div class="tw-top"><div><p class="tw-title">${esc1(item.title || 'بدون عنوان')}</p><div class="tw-meta">${esc1(typeLabel(item.type))}${when ? ' · ' + esc1(when) : ''}</div>${owner}</div>
      <span class="tw-chip tw-${statusTone(s)}">${esc1(statusLabel(s))}</span></div>
    <div class="tw-body">${img}</div>${campBox}${note}${actions}
  </div>`;
}

export function listHTML(items, opts = {}) {
  const list = sortItems(items);
  if (!list.length) return '<div class="tw-empty">مفيش شغل هنا لسه. ابدأ عنصر جديد وهوظهر هنا.</div>';
  return list.map(it => itemHTML(it, opts)).join('');
}
