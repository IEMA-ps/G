// قسم المصممين على «على بابك» — قسم مستقل، مش جوه متجر فكرة.
// المصمم بيسجّل، الإدارة بتوافق عليه، بيرفع تصميماته، والإدارة بتوافق على التصميم وتحدد السعر والعربون
// وحصة المصمم لكل قطعة. كل الدوال هنا صافية (منطق + HTML) عشان تتختبر وتتعرض في صفحة المراجعة من غير شبكة.

export const SIZES = ['S', 'M', 'L', 'XL', '2XL'];
export const LIMITS = {name: 60, phone: 20, city: 40, bio: 300, title: 60, description: 300, imageChars: 19800, photoChars: 20000, share: 100000, code: 30, publicDesigns: 12};
export const STATUS = {PENDING: 'PENDING', APPROVED: 'APPROVED', REJECTED: 'REJECTED'};
const LABEL = {PENDING: 'قيد المراجعة', APPROVED: 'معتمد', REJECTED: 'مرفوض'};
export const statusLabel = s => LABEL[s] || LABEL.PENDING;
export const isApproved = p => !!p && p.status === STATUS.APPROVED;

const clean = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
const digits = v => String(v == null ? '' : v).replace(/[^\d]/g, '');

// ===== كود الصفحة العامة =====
// من الاسم اللاتيني لو موجود (Ahmed Samir → ahmed-samir)، وإلا من آخر جزء من معرّف الحساب.
// الكود بيبقى صغير وحروف إنجليزي/أرقام وشرطة بس، عشان اللينك يبقى مقروء ويتشارك زي لينك المتجر.
export function codeFrom(name, uid) {
  const base = String(name || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
  if (base.length >= 3) return base;
  const tail = String(uid || '').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(-8);
  return tail ? 'd-' + tail : '';
}
export const validCode = c => /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(String(c || '')) && !/--/.test(String(c || ''));
export const publicPath = code => '/d/' + encodeURIComponent(String(code || ''));

// ===== تسجيل المصمم =====
// التليفون المصري: 01xxxxxxxxx أو +201xxxxxxxxx — بنخزّنه بالصيغة المحلية.
export function normalizePhone(v) {
  let d = digits(v);
  if (d.startsWith('0020')) d = d.slice(4);
  else if (d.startsWith('20') && d.length === 12) d = d.slice(2);
  if (d.length === 10 && d.startsWith('1')) d = '0' + d;
  return d;
}
export const validPhone = v => /^01[0125][0-9]{8}$/.test(normalizePhone(v));

export function validateProfile(input) {
  const name = clean(input && input.name, LIMITS.name);
  const city = clean(input && input.city, LIMITS.city);
  const bio = clean(input && input.bio, LIMITS.bio);
  const phone = normalizePhone(input && input.phone);
  const photoUrl = String((input && input.photoUrl) || '');
  const code = String((input && input.code) || '').trim().toLowerCase();
  if (name.length < 2) return {ok: false, error: 'اكتب اسمك'};
  if (!validPhone(phone)) return {ok: false, error: 'اكتب رقم موبايل مصري صح (01xxxxxxxxx)'};
  if (photoUrl && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photoUrl)) return {ok: false, error: 'الصورة لازم تكون JPG أو PNG'};
  if (photoUrl.length > LIMITS.photoChars) return {ok: false, error: 'صورتك كبيرة — جرّب صورة أصغر'};
  if (code && !validCode(code)) return {ok: false, error: 'لينك صفحتك: حروف إنجليزي وأرقام وشرطة بس (٣ حروف على الأقل)'};
  return {ok: true, data: {name, phone, city, bio, photoUrl, code}};
}

// ===== رفع التصميم =====
// التصميم: صورة + اسم + وصف + المقاسات المتاحة. السعر والعربون وحصة المصمم للإدارة بس.
export function validateDesign(input) {
  const title = clean(input && input.title, LIMITS.title);
  const description = clean(input && input.description, LIMITS.description);
  const imageUrl = String((input && input.imageUrl) || '');
  const sizes = [...new Set((Array.isArray(input && input.sizes) ? input.sizes : []).map(s => String(s).toUpperCase()).filter(s => SIZES.includes(s)))];
  if (title.length < 2) return {ok: false, error: 'اكتب اسم التصميم'};
  if (description.length < 10) return {ok: false, error: 'اكتب وصف قصير للتصميم (١٠ حروف على الأقل)'};
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(imageUrl)) return {ok: false, error: 'ارفع صورة التصميم (JPG أو PNG)'};
  if (imageUrl.length > LIMITS.imageChars) return {ok: false, error: 'الصورة كبيرة — جرّب صورة أصغر'};
  if (!sizes.length) return {ok: false, error: 'اختار مقاس واحد على الأقل'};
  return {ok: true, data: {title, description, imageUrl, sizes}};
}

// ===== حصة المصمم والمبيعات =====
// الحصة لكل قطعة بيدخلها الأدمن وقت الاعتماد (مش رقم مثبت في الكود). لو مش محددة، صفر.
export const shareOf = d => {
  const n = Number(d && d.designerShare);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};
export function validateShare(v) {
  const n = Number(String(v == null ? '' : v).replace(/[^\d.]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return {ok: false, error: 'اكتب حصة المصمم للقطعة (أكبر من صفر)'};
  if (n > LIMITS.share) return {ok: false, error: 'الحصة كبيرة أوي'};
  return {ok: true, share: Math.round(n * 100) / 100};
}
// كل تصميم معتمد بيتحول لمنتج (تيشيرت) ومنتج هودي في المتجر — المبيعات بتتقرا من عدّاد soldCount بتاعهم.
export const designProductIds = id => {
  const base = 'design_' + String(id || '').replace(/[^A-Za-z0-9_-]/g, '');
  return base === 'design_' ? [] : [base, base + '_hoodie'];
};
export function piecesOf(design, soldById) {
  const map = soldById || {};
  return designProductIds(design && design.id).reduce((a, pid) => a + (Number(map[pid]) || 0), 0);
}
export function summaryOf(designs, soldById) {
  const list = Array.isArray(designs) ? designs : [];
  const out = {total: list.length, approved: 0, pending: 0, rejected: 0, pieces: 0, share: 0, soldValue: 0};
  for (const d of list) {
    if (d && d.status === STATUS.APPROVED) out.approved++;
    else if (d && d.status === STATUS.REJECTED) out.rejected++;
    else out.pending++;
    const pieces = piecesOf(d, soldById);
    out.pieces += pieces;
    out.share += pieces * shareOf(d);
    out.soldValue += pieces * (Number(d && d.price) > 0 ? Number(d.price) : 0);
  }
  out.share = Math.round(out.share * 100) / 100;
  out.soldValue = Math.round(out.soldValue * 100) / 100;
  return out;
}

// ===== الصفحة العامة =====
// نسخة آمنة للزائر: مفيش تليفون ولا مبيعات ولا حصة. التصميمات المعتمدة بس اللي ليها سعر.
export function publicDesign(d) {
  if (!d || d.status !== STATUS.APPROVED || !(Number(d.price) > 0)) return null;
  if (clean(d.title, LIMITS.title).length < 2) return null;
  const sizes = [...new Set((Array.isArray(d.sizesWanted) ? d.sizesWanted : Object.keys(d.sizes || {})).map(s => String(s).toUpperCase()).filter(s => SIZES.includes(s)))];
  return {
    id: String(d.id || ''),
    title: clean(d.title, LIMITS.title),
    description: clean(d.description, LIMITS.description),
    imageUrl: String(d.imageUrl || ''),
    price: Math.round(Number(d.price) * 100) / 100,
    sizes,
  };
}
export function publicDoc(profile, designs, opts) {
  const p = profile || {};
  const list = (Array.isArray(designs) ? designs : []).map(publicDesign).filter(Boolean)
    .sort((a, b) => String(a.title).localeCompare(String(b.title))).slice(0, LIMITS.publicDesigns);
  const out = {code: String(p.code || ''), uid: String(p.uid || ''), name: clean(p.name, LIMITS.name), designs: list};
  if (p.photoUrl) out.photoUrl = String(p.photoUrl);
  if (p.bio) out.bio = clean(p.bio, LIMITS.bio);
  if (p.city) out.city = clean(p.city, LIMITS.city);
  const store = String((opts && opts.storePath) || '');
  if (/^\/[^<>"']{0,80}$/.test(store)) out.storePath = store;
  return out;
}

// ===== شاشات القسم =====
const money0 = n => Math.round((Number(n) || 0) * 100) / 100;
export function introHTML({esc = String, money = n => String(n)} = {}) {
  const step = (n, icon, title, text) => `<div class="card" style="margin-bottom:10px;display:flex;gap:12px;align-items:flex-start">
      <span style="width:30px;height:30px;border-radius:50%;background:var(--teal-tint,#eafaf8);color:var(--teal);display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0">${n}</span>
      <span><b style="font-size:14px"><i class="fa-solid ${icon}" style="color:var(--teal);margin-inline-end:6px"></i>${title}</b>
      <span style="display:block;font-size:12.5px;line-height:1.8;color:var(--ink-soft)">${text}</span></span>
    </div>`;
  return `<div class="card" style="border-color:var(--teal);background:var(--teal-tint,#eafaf8);margin-bottom:14px">
      <b style="font-size:16px"><i class="fa-solid fa-palette" style="color:var(--teal)"></i> قسم المصممين</b>
      <p style="font-size:13px;line-height:1.9;margin:6px 0 0;color:var(--ink-soft)">ارفع تصميمك، وإحنا نطبعه على تيشيرت أو هودي بعد ما حد يطلبه. الإدارة بتراجع التصميم وتحدد سعره، وإنت بتاخد حصة على كل قطعة تتبيع — وصفحة باسمك بتعرض تصميماتك.</p>
    </div>
    ${step(1, 'fa-user-plus', 'سجّل كمصمم', 'اسمك ورقمك ونبذة قصيرة وصورتك — والإدارة بتوافق على حسابك.')}
    ${step(2, 'fa-cloud-arrow-up', 'ارفع تصميمك', 'صورة التصميم واسمه ووصفه والمقاسات المتاحة. التصميم ما يظهرش للبيع غير بعد ما الإدارة توافق وتحدد السعر والعربون.')}
    ${step(3, 'fa-chart-line', 'تابع مبيعاتك', 'شوف كل تصميم وحالته، وعدد القطع اللي اتباعت، وحصتك محسوبة بسعر القطعة اللي حددته الإدارة.')}`;
}

export function statusCardHTML({esc = String, profile} = {}) {
  const p = profile || {};
  if (p.status === STATUS.REJECTED) {
    return `<div class="card" style="border-color:var(--danger,#C0392B);margin-bottom:14px">
        <b style="font-size:14px"><i class="fa-solid fa-circle-xmark" style="color:var(--danger,#C0392B)"></i> طلبك اترفض</b>
        <p style="font-size:12.5px;line-height:1.8;margin:6px 0 0;color:var(--ink-soft)">${p.note ? esc(p.note) : 'كلّم الدعم لو محتاج تعرف السبب.'} عدّل بياناتك وابعت الطلب تاني.</p>
      </div>`;
  }
  return `<div class="card" style="border-color:var(--teal);margin-bottom:14px">
      <b style="font-size:14px"><i class="fa-solid fa-hourglass-half" style="color:var(--teal)"></i> طلبك مستني موافقة الإدارة</b>
      <p style="font-size:12.5px;line-height:1.8;margin:6px 0 0;color:var(--ink-soft)">سجّلنا طلبك يا ${esc(p.name || '')}. أول ما يتوافق عليه هتقدر ترفع تصميماتك وتشوف صفحتك.</p>
    </div>`;
}

export function profileCardHTML({esc = String, profile, share = ''} = {}) {
  const p = profile || {};
  const link = publicPath(p.code);
  const photo = p.photoUrl ? `<img src="${esc(p.photoUrl)}" alt="" style="width:56px;height:56px;border-radius:16px;object-fit:cover;flex-shrink:0">` : '<span style="width:56px;height:56px;border-radius:16px;background:var(--teal-tint,#eafaf8);color:var(--teal);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0"><i class="fa-solid fa-palette"></i></span>';
  return `<div class="card" style="margin-bottom:14px">
      <div style="display:flex;gap:12px;align-items:center">${photo}
        <div style="min-width:0"><b style="font-size:15px">${esc(p.name || '')}</b>
        <span style="display:block;font-size:12px;color:var(--ink-soft)">${p.city ? esc(p.city) + ' · ' : ''}صفحتك: ${esc(link)}</span></div>
      </div>
      ${p.bio ? `<p style="font-size:12.5px;line-height:1.8;margin:10px 0 0;color:var(--ink-soft)">${esc(p.bio)}</p>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <a class="btn btn-primary btn-sm" style="width:auto;text-decoration:none" href="${esc(link)}" target="_blank" rel="noopener">شوف صفحتك</a>
        <button class="btn btn-ghost btn-sm" style="width:auto" onclick="designerSharePage()">شارك صفحتك</button>
        <button class="btn btn-ghost btn-sm" style="width:auto" onclick="designerSyncPage()">حدّث الصفحة</button>
      </div>
      ${share ? `<p style="font-size:11.5px;color:var(--ink-soft);margin:8px 0 0">${esc(share)}</p>` : ''}
    </div>`;
}

export function statsHTML({esc = String, money = n => String(n), stats} = {}) {
  const s = stats || {};
  const cell = (label, value, tone) => `<div style="flex:1;min-width:78px;border:1px solid var(--line,#eee);border-radius:14px;padding:10px;text-align:center">
      <b style="display:block;font-size:16px;color:${tone || 'var(--ink)'}">${value}</b><span style="font-size:11px;color:var(--ink-soft)">${label}</span></div>`;
  return `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
      ${cell('تصميمات', esc(String(s.total || 0)))}
      ${cell('معتمدة', esc(String(s.approved || 0)), 'var(--teal)')}
      ${cell('قيد المراجعة', esc(String(s.pending || 0)))}
      ${cell('قطع اتباعت', esc(String(s.pieces || 0)))}
      ${cell('حصتك', money(s.share || 0), 'var(--teal)')}
    </div>`;
}

export function designCardHTML({esc = String, money = n => String(n), design, pieces = 0} = {}) {
  const d = design || {};
  const tone = d.status === STATUS.APPROVED ? 'var(--teal)' : d.status === STATUS.REJECTED ? 'var(--danger,#C0392B)' : 'var(--ink-soft)';
  const sizes = [...new Set((Array.isArray(d.sizesWanted) ? d.sizesWanted : Object.keys(d.sizes || {})).map(s => String(s).toUpperCase()).filter(s => SIZES.includes(s)))];
  const share = shareOf(d);
  const price = Number(d.price) > 0 ? money(d.price) : 'السعر لسه ما اتحددش';
  const dep = Number(d.deposit) > 0 ? ` · عربون ${money(d.deposit)}` : '';
  return `<div class="card" style="margin-bottom:10px">
      <div style="display:flex;gap:10px;align-items:flex-start">
        ${d.imageUrl ? `<img src="${esc(d.imageUrl)}" alt="" style="width:62px;height:62px;border-radius:14px;object-fit:cover;flex-shrink:0">` : ''}
        <div style="min-width:0;flex:1">
          <b style="font-size:14px;display:block">${esc(d.title || 'تصميم')}</b>
          <span style="font-size:12px;color:${tone};font-weight:700">${esc(statusLabel(d.status))}</span>
          <span style="display:block;font-size:12px;color:var(--ink-soft);margin-top:2px">${esc(price)}${esc(dep)}${sizes.length ? ' · مقاسات ' + esc(sizes.join(' · ')) : ''}</span>
        </div>
      </div>
      ${d.status === STATUS.APPROVED ? `<div class="row-between" style="margin-top:10px;border-top:1px solid var(--line,#eee);padding-top:8px;font-size:12.5px">
          <span style="color:var(--ink-soft)">${esc(String(pieces))} قطعة اتباعت</span>
          <span>حصتك: <b style="color:var(--teal)">${money(pieces * share)}</b>${share ? ` <span style="color:var(--ink-soft)">(${money(share)}/قطعة)</span>` : ''}</span>
        </div>` : ''}
    </div>`;
}

export function designsListHTML({esc = String, money = n => String(n), designs, soldById} = {}) {
  const list = Array.isArray(designs) ? designs : [];
  if (!list.length) return '<p class="location-note" style="margin:8px 0">لسه مرفعتش تصميم. ابدأ بأول تصميم وهيوصل للإدارة للمراجعة.</p>';
  return list.map(d => designCardHTML({esc, money, design: d, pieces: piecesOf(d, soldById)})).join('');
}

export function uploadFormHTML({esc = String} = {}) {
  const box = SIZES.map(k => `<label style="display:flex;align-items:center;gap:6px;border:1px solid var(--line,#eee);border-radius:10px;padding:6px 10px;font-size:13px;margin:0"><input type="checkbox" id="dzs_${k}" value="${k}"> ${k}</label>`).join('');
  return `<div class="modal-head"><h3>ارفع تصميمك</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <p class="location-note" style="margin:0 0 12px">صورة التصميم واسمه ووصفه والمقاسات المتاحة. الإدارة بتراجع التصميم وتحدد السعر والعربون وحصتك على كل قطعة، والتصميم ما يظهرش للبيع قبل كده.</p>
    <div class="field"><label>صورة التصميم</label><input id="dzImg" type="file" accept="image/jpeg,image/png,image/webp" onchange="designerPick(this)"><p id="dzFileInfo" style="font-size:11.5px;color:var(--ink-soft);margin:4px 0 0">JPG أو PNG — صور الآيفون HEIC لازم تتحول الأول.</p></div>
    <div id="dzPrev" style="display:none;margin:8px 0"><img id="dzPrevImg" alt="معاينة التصميم" style="width:100%;max-width:260px;border-radius:14px;border:1px solid var(--line,#eee)"></div>
    <div class="field"><label>اسم التصميم</label><input id="dzTitle" maxlength="${LIMITS.title}" placeholder="مثال: قطة على السطوح"></div>
    <div class="field"><label>وصف قصير</label><textarea id="dzDesc" maxlength="${LIMITS.description}" rows="3" placeholder="إيه الفكرة في التصميم؟ ومين اللي هيعجبه؟"></textarea></div>
    <div class="field"><label>المقاسات المتاحة</label><div style="display:flex;gap:6px;flex-wrap:wrap">${box}</div></div>
    <button class="btn btn-primary" onclick="designerSubmit()">ابعت التصميم للمراجعة</button>`;
}
