// قسم «شغل»: إعلانات "مطلوب موظفين" و"بدور على شغل". مجاني، من غير أرقام تليفون ولا سيرة ذاتية.
// مفيش تواصل مباشر: «تقدّم» بيوصل للإدارة (إشعار تطبيق + تليجرام) والإدارة هي اللي توصّل الطرفين.
import {IMAGE, imageOf, safeImageUrl} from './job-image.js';
import { jobTitleHtml } from './job-title.js';
export const TYPES = {HIRING: 'مطلوب موظفين', SEEKING: 'بدور على شغل'};
export const LIMITS = {title: 60, area: 60, description: 300, gov: 40, company: 60, salary: 40, requirements: 150};
// حقول صاحب العمل الاختيارية: المحل/الشركة، المرتب، الشروط. بتتحفظ كحقول لوحدها لما قواعد v303 تكون منشورة،
// ولو لسه مش منشورة بنحطها في الوصف (foldExtras) عشان الإعلان ما يضيعش.
export const EXTRA = ['company', 'salary', 'requirements'];
// محافظات مصر — نفس قايمة jobs-public.js (فيها تست بيتأكد إن الاتنين متطابقين).
export const GOVS = ['القاهرة','الجيزة','الإسكندرية','الدقهلية','الشرقية','المنوفية','القليوبية','البحيرة','الغربية','بورسعيد','دمياط','الإسماعيلية','السويس','كفر الشيخ','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح','شمال سيناء','جنوب سيناء'];
// مدن السعودية — قسم «وظائف السعودية» منفصل عن وظايف مصر. مفيش حقل جديد في قاعدة البيانات:
// الإعلان السعودي بيتعرّف من قيمة gov (مدينة سعودية)، وإعلانات مصر بتفضل على محافظاتها.
// القايمة لازم تتطابق مع نفس القايمة في jobs-public.js (فيه تست بيتأكد).
export const SA_CITIES = ['الرياض','جدة','مكة المكرمة','المدينة المنورة','الدمام','الخبر','الظهران','الجبيل','الأحساء','ينبع','رابغ','الطائف','أبها','خميس مشيط','تبوك','بريدة','حائل','جازان','نجران','الباحة','سكاكا','عرعر'];
export const COUNTRIES = {EG: 'مصر', SA: 'السعودية'};
// البلد من الحقل الصريح بس (مفيش استنتاج من النص): إعلان من غير gov = مصر زي ما كان.
export const countryOf = j => SA_CITIES.includes(String((j && j.gov) || '').trim()) ? 'SA' : 'EG';
export const placesOf = c => c === 'SA' ? SA_CITIES : GOVS;
// إعلان لكل المحافظات (اختيار الإدارة): gov = «كل المحافظات» — نفس القيمة في jobs-public.js.
export const NATIONWIDE = 'كل المحافظات';
export const TTL_DAYS = 15, MAX_ACTIVE = 3; // مدة الإعلان الافتراضية (أيام) — القرار في الإدارة: تمديد أو حذف
export const EXTEND_CHOICES = [7, 14, 15, 30, 60];
const DAY = 86400000;

const toMs = t => (t && typeof t.toMillis === 'function') ? t.toMillis() : Number(t) || 0;

// فحص رقم تليفون أو رابط في حقل واحد. الأرقام العربية بتتحول، والمسافات والشرطات بتتشال جوه نفس الحقل
// (عشان «0101 234 5678» يتقفل)، لكن مش بنلزق أرقام حقلين مع بعض عشان «6000» + «2026» مايتحسبوش رقم تليفون.
function hasContact(s) {
  const t = String(s || '').replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660));
  return /\d{8,}/.test(t.replace(/[\s\-.()]/g, '')) || /https?:|www\.|wa\.me|t\.me|@\w/i.test(t);
}
// لينك مصدر/تقديم لو مكتوب جوّه نص الإعلان: بيتشال من أي نص بيتعرض — لينك المصدر مش بيظهر في الكارت.
export function stripLinks(s) {
  return String(s == null ? '' : s)
    .replace(/(?:على|من خلال|لينك|رابط|عبر)\s*:?\s*(?:https?:\/\/\S+|www\.\S+)/gi, ' ')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\bwww\.\S+/gi, ' ')
    .replace(/\s+/g, ' ').trim();
}
// نسخة احتياطية: المحل والمرتب والشروط بيتحطوا في الوصف بدل الحقول (لما القواعد المنشورة لسه v302).
export function foldExtras(d) {
  const parts = [];
  if (d.company) parts.push('المحل: ' + d.company);
  if (d.salary) parts.push('المرتب: ' + d.salary);
  if (d.requirements) parts.push('الشروط: ' + d.requirements);
  if (!parts.length) return d;
  const head = parts.join(' · ');
  const rest = String(d.description || '');
  const room = Math.max(0, LIMITS.description - head.length - 3);
  const tail = rest ? (rest.length > room ? rest.slice(0, room).trim() + '…' : rest) : '';
  const out = {type: d.type, title: d.title, area: d.area, description: (head + (tail ? ' · ' + tail : '')).slice(0, LIMITS.description)};
  if (d.gov) out.gov = d.gov;
  if (d.applyUrl) out.applyUrl = d.applyUrl;
  return out;
}
// تنضيف مدخلات الإعلان. مفيش أي تليفون أو لينك في النص: الإعلان من غير وسيلة تواصل مباشرة.
// legacy:true = ادمج الحقول الاختيارية في الوصف (شكل المستند القديم المقبول من قواعد v302).
export function cleanJob(input, {admin = false, legacy = false} = {}) {
  const type = input && input.type;
  if (!TYPES[type]) return {ok: false, error: 'اختار نوع الإعلان'};
  const f = k => String((input && input[k]) || '').replace(/\s+/g, ' ').trim().slice(0, LIMITS[k]);
  const data = {type, title: f('title'), area: f('area'), description: f('description')};
  // القسم (مصر / السعودية) من الفورم، والفلتر بيعتمد على قيمة gov نفسها: مدينة سعودية = قسم السعودية.
  const country = String((input && input.country) || '').toUpperCase() === 'SA' ? 'SA' : 'EG';
  const places = placesOf(country);
  const gov = f('gov');
  if (gov) { if (!places.includes(gov) && !(country === 'EG' && gov === NATIONWIDE)) return {ok: false, error: country === 'SA' ? 'اختار المدينة من القايمة' : 'اختار المحافظة من القايمة'}; data.gov = gov; }
  else if (country === 'SA') return {ok: false, error: 'اختار المدينة (وظايف السعودية لازم يكون ليها مدينة)'};
  if (data.title.length < 3) return {ok: false, error: 'اكتب الوظيفة (٣ حروف على الأقل)'};
  if (data.area.length < 2) return {ok: false, error: 'اكتب المنطقة'};
  if (data.description.length < 5) return {ok: false, error: 'اكتب تفاصيل قصيرة'};
  for (const k of EXTRA) { const v = f(k); if (v) data[k] = v; }
  const all = [data.title, data.area, data.description, data.company, data.salary, data.requirements].filter(Boolean);
  if (all.some(hasContact)) return {ok: false, error: 'ممنوع تكتب رقم تليفون أو رابط أو حساب. التواصل بيتم عن طريق الإدارة.'};
  // لينك التقديم الخارجي بيتحدد من الإدارة بس (وظايف الشركات)، ومش بيتكتب في الوصف.
  const apply = safeApplyUrl(input && input.applyUrl);
  if (admin && apply) data.applyUrl = apply;
  // صورة الإعلان: الأدمن بس (صاحب الإعلان مايحددهاش). صورة مرفوعة مصغّرة أو لينك https، وأي حاجة تانية خطأ واضح.
  const img = String((input && input.imageUrl) || '').trim();
  if (admin && img) {
    const safe = safeImageUrl(img);
    if (!safe) return {ok: false, error: 'الصورة لازم تكون صورة مرفوعة أو لينك https قصير'};
    data.imageUrl = safe;
  }
  return {ok: true, data: legacy ? foldExtras(data) : data};
}

// تاريخ انتهاء الإعلان: expiresAt لو متسجل، وإلا تاريخ النشر + المدة (١٥ يوم افتراضي — والأدمن يمدد أو يحذف).
// الإعلانات القديمة اللي مالها expiresAt بتاخد مدتها من تاريخ نشرها، فمش بتختفي كلها مرة واحدة.
export const daysOf = job => { const d = Number(job && job.days); return EXTEND_CHOICES.includes(d) ? d : TTL_DAYS; };
export const expiryOf = job => toMs(job && job.expiresAt) || ((toMs(job && job.approvedAt) || toMs(job && job.createdAt)) + daysOf(job) * DAY);
export function isLive(job, now = Date.now()) {
  if (!job || job.status !== 'APPROVED') return false;
  const e = expiryOf(job);
  return !e || now < e;
}
export const isExpired = (job, now = Date.now()) => !!job && job.status === 'APPROVED' && !!expiryOf(job) && now >= expiryOf(job);
export const expiredDays = (job, now = Date.now()) => isExpired(job, now) ? Math.floor((now - expiryOf(job)) / DAY) : 0;
export const daysLeft = (job, now = Date.now()) => { const e = expiryOf(job); return e ? Math.max(0, Math.ceil((e - now) / DAY)) : null; };
export function activeCount(mine, now = Date.now()) {
  return (mine || []).filter(j => j.status === 'PENDING' || isLive(j, now)).length;
}
export function filterJobs(list, {type, q, country = 'EG', gov = ''} = {}, now = Date.now()) {
  const s = String(q || '').trim().toLowerCase();
  return (list || []).filter(j => isLive(j, now) && countryOf(j) === country && (!type || j.type === type) && (!gov || j.gov === gov) &&
    (!s || (j.title + ' ' + j.area + ' ' + j.description).toLowerCase().includes(s)))
    .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
}
export function ageText(job, now = Date.now()) {
  const d = Math.floor((now - toMs(job.createdAt)) / DAY);
  return d <= 0 ? 'اتنشر النهارده' : d === 1 ? 'اتنشر امبارح' : d === 2 ? 'اتنشر من يومين' : `اتنشر من ${d} أيام`;
}
const STATUS = {PENDING: 'مستني مراجعة الإدارة', APPROVED: 'ظاهر للناس', REJECTED: 'اترفض', HIDDEN: 'مخفي'};
// لينك التقديم الخارجي (وظايف الشركات): https بس وبحد أقصى 200 حرف. أي حاجة تانية = مفيش لينك.
export const APPLY_MAX = 200;
export function safeApplyUrl(u) {
  const s = String(u || '').trim();
  if (!s || s.length > APPLY_MAX) return '';
  return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : '';
}
export const isExternal = job => !!safeApplyUrl(job && job.applyUrl);
export const jobURL = job => 'https://3alababk.com/jobs/' + encodeURIComponent(job && job.id);
// كابشن بوست فيسبوك: أول سطر الوظيفة + المحل + المرتب، وبعده النوع والمكان، وبعده إن التفاصيل والتقديم
// بعد تسجيل الدخول على على بابك، وفي الآخر ٣ هاشتاج.
export function fbCaption(job) {
  // لو عنوان الوظيفة أصلاً فيه اسم الشركة، مانكررهوش في الكابشن.
  const t = String(job.title || '').trim(), c = String(job.company || '').trim();
  const dup = !!c && t.toLowerCase().includes(c.toLowerCase());
  const first = [t, dup ? '' : c, job.salary ? 'المرتب: ' + job.salary : ''].filter(Boolean).join(' — ');
  const where = [job.area, job.gov && job.gov !== NATIONWIDE ? job.gov : ''].filter(Boolean).join(' · ');
  const sa = countryOf(job) === 'SA';
  return `${first}\n${TYPES[job.type] || 'وظيفة'}${where ? ' في ' + where : ''}\nالتفاصيل والتقديم بعد تسجيل الدخول على على بابك: ${jobURL(job)}\n#وظايف #توظيف ${sa ? '#السعودية' : '#مصر'}`;
}
// نسخ نص البوست: Clipboard API، ولو المتصفح رفضها بنستخدم textarea مخفي.
export function copyText(text, onDone) {
  const done = () => { try { onDone && onDone(); } catch (e) {} };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done).catch(() => legacyCopy(text, done)); return; }
  } catch (e) {}
  legacyCopy(text, done);
}
function legacyCopy(text, done) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, ta.value.length);
    const ok = document.execCommand('copy'); document.body.removeChild(ta);
    if (ok) done();
  } catch (e) {}
}
// زرار «انشر على الصفحة»: مشاركة فيسبوك بكابشن ولينك جاهزين. مفيش توكن ولا صلاحيات.
export function fbShareURL(job) {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(jobURL(job))}&quote=${encodeURIComponent(fbCaption(job))}`;
}

export function listHTML(st, uid, esc, extraHTML = '', admin = false) {
  const country = st.country === 'SA' ? 'SA' : 'EG';
  const sa = country === 'SA';
  const type = st.type || 'HIRING';
  const jobs = filterJobs(st.list, {type, q: st.q, country, gov: sa ? (st.gov || '') : ''});
  const tab = k => `<button type="button" class="jb-tab${type === k ? ' active' : ''}" onclick="Jobs.setType('${k}')">${TYPES[k]}</button>`;
  // قسمين منفصلين: وظايف مصر ووظائف السعودية. فلتر المدينة بيظهر في السعودية بس.
  const ctab = (k, label) => `<button type="button" class="jb-tab${country === k ? ' active' : ''}" onclick="Jobs.setCountry('${k}')">${label}</button>`;
  const cities = sa ? [...new Set((st.list || []).filter(j => countryOf(j) === 'SA').map(j => j.gov).filter(Boolean))] : [];
  const citySel = sa ? `<div class="searchbox jb-search"><select onchange="Jobs.setGov(this.value)" aria-label="المدينة"><option value="">كل المدن</option>${cities.map(g => `<option value="${esc(g)}"${st.gov === g ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select></div>` : '';
  const applied = st.applied || {};
  const card = j => {
    const mine = j.ownerUid === uid;
    const ext = isExternal(j);
    // لينك التقديم على موقع الشركة (لينك المصدر) مش بيبان لحد: لا في الكارت ولا في الصفحة العامة.
    // المسجّل بيدوس «اطلب لينك التقديم» فاللينك يظهر، والزائر بيتودّى للدخول ويرجع لنفس الوظيفة.
    const shown = !!(st.linkShown && st.linkShown[j.id]);
    const btn = mine ? '<span class="jb-mine">ده إعلانك</span>'
      : applied[j.id] ? '<button type="button" class="btn btn-ghost btn-sm" disabled>اتبعت للإدارة ✓</button>'
      : ext && shown ? `<a class="btn btn-primary btn-sm" href="${esc(safeApplyUrl(j.applyUrl))}" target="_blank" rel="noopener nofollow">افتح لينك التقديم ↗</a>`
      : ext ? `<button type="button" class="btn btn-primary btn-sm" onclick="Jobs.requestLink('${esc(j.id)}')">اطلب لينك التقديم</button>`
      : `<button type="button" class="btn btn-primary btn-sm" onclick="Jobs.apply('${esc(j.id)}')">${j.type === 'HIRING' ? 'تقدّم' : 'اعرض نفسك'}</button>`;
    const focus = !!(st.focusId && st.focusId === j.id);
    // الأدمن بس بيشوف «انشر على الصفحة» جنب كل إعلان ظاهر: بيفتح مشاركة فيسبوك بالكابشن واللينك.
    const share = admin && !mine ? `<a class="btn btn-ghost btn-sm" href="${esc(fbShareURL(j))}" target="_blank" rel="noopener">انشر على فيسبوك</a><button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.copyCaption('${esc(j.id)}')">انسخ الكابشن</button>` : '';
    const poster = imageOf(j);
    return `<div class="card jb-card" id="jb-${esc(j.id)}"${focus ? ' style="outline:3px solid var(--teal,#0B7A6B);outline-offset:2px"' : ''}>${poster ? `<img class="jb-poster" src="${esc(poster)}" alt="" loading="lazy">` : ''}<h3>${jobTitleHtml(j.title, esc)}</h3><div class="jb-meta"><i class="fa-solid fa-location-dot"></i> ${esc(j.area)}${countryOf(j) === 'SA' && j.gov && j.gov !== j.area ? ' · ' + esc(j.gov) : ''}${j.company ? ' · ' + esc(j.company) : ''} · <span class="jb-age">${ageText(j)}</span></div>
      ${j.salary ? `<div class="jb-meta">المرتب: ${esc(j.salary)}</div>` : ''}
      <p>${esc(stripLinks(j.description))}</p><div class="jb-acts">${btn}${share}${mine ? '' : `<button type="button" class="jb-report" onclick="Jobs.report('${esc(j.id)}')">بلّغ</button>`}</div></div>`;
  };
  // سطر رفيع تحت النتايج: الباحث عن شغل ممكن يكون مسوّق. بيوصل لصفحة «كن مسوق».
  const mkLine = uid && !admin ? `<button type="button" class="jb-mk" onclick="go('marketerBenefits')"><span><i class="fa-solid fa-bullhorn"></i> بتدور على شغل؟ ممكن كمان تشتغل مسوّق على على بابك وتعرّف التجار بينا.</span><b>كن مسوق ←</b></button>` : '';
  return `<div class="section-head"><h3>شغل</h3><button type="button" class="btn btn-primary btn-sm" onclick="Jobs.openForm()">+ إعلان جديد</button></div>
    <div class="jb-tabs">${ctab('EG', 'وظايف مصر')}${ctab('SA', 'وظائف السعودية')}</div>
    <div class="jb-tabs">${tab('HIRING')}${tab('SEEKING')}</div>
    ${extraHTML}
    ${citySel}
    <div class="searchbox jb-search"><input placeholder="${sa ? 'ابحث بالوظيفة أو المدينة' : 'ابحث بالوظيفة أو المنطقة'}" value="${esc(st.q || '')}" oninput="Jobs.setQuery(this.value)"></div>
    <p class="jb-note">${sa ? 'وظايف السعودية دي وظايف شركات من مواقعها الرسمية، من غير أرقام تليفون ولا إيميلات. لينك التقديم على موقع الشركة بيظهر لما المسجّل يطلبه.' : 'مفيش أرقام تليفون هنا. لما تتقدّم، الإدارة بتوصّلك بصاحب الإعلان. عندك وظيفة؟ اضغط «+ إعلان جديد» — الإدارة بتراجعها وبتنشرها على صفحة فيسبوك.'}</p>
    <div class="list-gap">${jobs.length ? jobs.map(card).join('') : '<div class="card"><p style="margin:0;color:var(--ink-soft)">مفيش إعلانات دلوقتي في القسم ده.</p></div>'}</div>
    ${mkLine}
    ${mineHTML(st, esc)}`;
}
function mineHTML(st, esc) {
  const mine = st.mine || [];
  if (!mine.length) return '';
  const counts = st.appCounts || {};
  return `<div class="section-head"><h3>إعلاناتي</h3></div><div class="list-gap">${mine.map(j => `<div class="card jb-card">
    <h3>${jobTitleHtml(j.title, esc)}</h3><div class="jb-meta">${TYPES[j.type] || ''} · ${STATUS[j.status] || ''}${j.status === 'APPROVED' ? ` · المهتمين: ${counts[j.id] || 0}${isExpired(j) ? ' · <b style="color:var(--danger)">انتهى</b>' : (daysLeft(j) != null ? ` · باقي ${daysLeft(j)} يوم` : '')}` : ''}</div>
    <div class="jb-acts"><button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.remove('${esc(j.id)}')">مسح الإعلان</button></div></div>`).join('')}</div>`;
}
export function formHTML(st, esc, admin) {
  const f = st.form || {};
  const type = f.type || 'HIRING';
  const note = admin
    ? `الإعلان هيتنشر على طول من غير مراجعة، وهيوصل تنبيه (جرس وموبايل) لكل حساب عامل تنبيه شغل مطابق. بيفضل ظاهر ${TTL_DAYS} يوم، وبعدها الإدارة إما تمدده أو تحذفه.`
    : `من غير أرقام تليفون ولا روابط ولا صور ولا سيرة ذاتية. الإدارة بتراجع الإعلان، وبعد الموافقة بننشره هنا وعلى صفحة فيسبوك. بيفضل ظاهر ${TTL_DAYS} يوم، وبعدها الإدارة إما تمدده أو تحذفه.`;
  const btn = admin
    ? '<button type="button" class="btn btn-primary" style="width:100%" onclick="Jobs.adminPublish()">انشر على طول</button>'
    : '<button type="button" class="btn btn-primary" style="width:100%" onclick="Jobs.submit()">ابعت للمراجعة</button>';
  const tab = k => `<button type="button" class="jb-tab${type === k ? ' active' : ''}" onclick="Jobs.formType('${k}')">${TYPES[k]}</button>`;
  return `<div class="modal-head"><h3>إعلان جديد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <div class="jb-tabs">${tab('HIRING')}${tab('SEEKING')}</div>
    <label class="jb-lbl">${type === 'HIRING' ? 'الوظيفة المطلوبة' : 'الشغل اللي بتدور عليه'}<input id="jbTitle" maxlength="${LIMITS.title}" value="${esc(f.title || '')}" placeholder="مثلا: كاشير"></label>
    <label class="jb-lbl">المنطقة<input id="jbArea" maxlength="${LIMITS.area}" value="${esc(f.area || '')}" placeholder="مثلا: الشيخ زايد"></label>
    <label class="jb-lbl">${type === 'HIRING' ? 'اسم المحل أو الشركة (اختياري)' : 'اسم المكان (اختياري)'}<input id="jbCompany" maxlength="${LIMITS.company}" value="${esc(f.company || '')}" placeholder="مثلا: سوبر ماركت النور"></label>
    <label class="jb-lbl">المرتب (اختياري)<input id="jbSalary" maxlength="${LIMITS.salary}" value="${esc(f.salary || '')}" placeholder="مثلا: ٦٠٠٠ جنيه أو حسب الخبرة"></label>
    <label class="jb-lbl">الشروط (اختياري)<input id="jbReq" maxlength="${LIMITS.requirements}" value="${esc(f.requirements || '')}" placeholder="مثلا: خبرة سنة، من ٢٠ لـ ٣٥ سنة"></label>
    <label class="jb-lbl">تفاصيل قصيرة<textarea id="jbDesc" maxlength="${LIMITS.description}" rows="4" placeholder="الخبرة، الدوام، أي حاجة مهمة">${esc(f.description || '')}</textarea></label>
    ${admin ? `<label class="jb-lbl">القسم<select id="jbCountry" onchange="Jobs.formCountry(this.value)"><option value="EG"${f.country === 'SA' ? '' : ' selected'}>وظايف مصر</option><option value="SA"${f.country === 'SA' ? ' selected' : ''}>وظائف السعودية</option></select></label>
    <label class="jb-lbl">${f.country === 'SA' ? 'المدينة' : 'المحافظة'}<select id="jbGov"><option value="">${f.country === 'SA' ? 'اختار المدينة (مطلوبة)' : 'اختار المحافظة (اختياري)'}</option>${f.country === 'SA' ? '' : `<option value="${esc(NATIONWIDE)}"${f.gov === NATIONWIDE ? ' selected' : ''}>كل المحافظات (إعلان عام)</option>`}${placesOf(f.country === 'SA' ? 'SA' : 'EG').map(g => `<option value="${esc(g)}"${f.gov === g ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select><span class="jb-note" style="display:block;margin-top:4px">${f.country === 'SA' ? 'المدينة هي اللي الزائر بيفلتر بيها في قسم وظائف السعودية، ولازم تختار واحدة عشان الإعلان يبان هناك مش في وظايف مصر.' : 'المحافظة هي اللي الزائر بيفلتر بيها في صفحة الوظايف. لو سبتها فاضية بنحاول نستنتجها من المنطقة والتفاصيل.'}</span></label>
    <label class="jb-lbl">لينك التقديم على موقع الشركة (اختياري)<input id="jbApply" dir="ltr" maxlength="${APPLY_MAX}" value="${esc(f.applyUrl || '')}" placeholder="https://..."><span class="jb-note" style="display:block;margin-top:4px">لو حطيته، الزرار بيبقى «اطلب لينك التقديم»: اللينك مش بيبان في الصفحة العامة ولا جوّه نص الإعلان، وبيظهر للمسجّل بس لما يدوس الزرار. سيبك فاضي لوظايف أصحاب المحلات.</span></label>` : ''}
    ${admin ? imageFieldHTML(st, esc) : ''}
    <p class="jb-note">${note}</p>
    ${btn}`;
}
// حقل صورة الإعلان في فورم الأدمن: معاينة + اختيار ملف (بيتصغّر) + لينك https كبديل.
function imageFieldHTML(st, esc) {
  const f = (st && st.form) || {};
  const src = safeImageUrl(f.imageUrl);
  return `<div class="jb-lbl" style="display:block;margin-top:10px">صورة الإعلان (اختياري)
    <div style="display:flex;align-items:center;gap:12px;margin-top:6px">
      <div id="jbImgPrev" style="width:96px;height:96px;border-radius:16px;background:var(--teal-tint,#E8F4F1);overflow:hidden;display:flex;align-items:center;justify-content:center;flex-shrink:0">${src ? `<img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:cover">` : '<i class="fa-solid fa-image" style="font-size:24px;color:var(--teal,#0B7A6B)"></i>'}</div>
      <label class="btn btn-ghost btn-sm" style="width:auto;cursor:pointer;margin:0"><i class="fa-solid fa-upload"></i> ${src ? 'تغيير الصورة' : 'اختيار صورة'}<input type="file" accept="image/*" style="display:none" onchange="Jobs.pickImage(this)"></label>
      <button type="button" class="btn btn-ghost btn-sm" style="width:auto" onclick="Jobs.clearImage()">شيل الصورة</button>
    </div>
    <input id="jbImgLink" dir="ltr" maxlength="${IMAGE.link}" style="margin-top:8px" value="${esc(src && !src.startsWith('data:') ? src : '')}" placeholder="أو لينك صورة https://...">
    <span class="jb-note" style="display:block;margin-top:4px">بتظهر فوق كارت الوظيفة وفي صفحة الوظيفة، وبتتصغّر تلقائي. الصورة الرسمية بترجع مستطيلة عشان ما تتقصّش.</span></div>`;
}
// تغيير صورة إعلان موجود: نفس الحقل بس في مودال لوحده، من غير ما الأدمن يعيد كتابة الإعلان.
export function imageModalHTML(job, esc) {
  const src = safeImageUrl(job && job.imageUrl);
  return `<div class="modal-head"><h3>صورة الإعلان</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <p class="jb-note" style="margin-top:0">${esc((job && job.title) || '')}</p>
    ${imageFieldHTML({form: {imageUrl: src}}, esc)}
    <button type="button" class="btn btn-primary" style="width:100%;margin-top:12px" onclick="Jobs.saveImage()">احفظ الصورة</button>`;
}
// تصغير صورة الإعلان في المتصفح: أقصى ضلع IMAGE.side، وبعدين بننزّل الجودة لحد ما تدخل تحت حد الحجم.
export function fitJobImage(w, h, max = IMAGE.side) {
  const k = Math.min(1, max / Math.max(w || 1, h || 1));
  return {w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k))};
}
export function resizeJobImage(file) {
  return new Promise((ok, no) => {
    if (!file || !/^image\//.test(file.type || '')) return no(new Error('اختار صورة'));
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      try {
        const {w, h} = fitJobImage(img.naturalWidth, img.naturalHeight);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        let q = IMAGE.quality, out = c.toDataURL('image/jpeg', q);
        while (out.length > IMAGE.chars && q > 0.4) { q -= 0.08; out = c.toDataURL('image/jpeg', q); }
        URL.revokeObjectURL(url);
        out.length <= IMAGE.chars ? ok(out) : no(new Error('الصورة كبيرة — جرّب صورة أصغر'));
      } catch (e) { no(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('مش قادر أقرا الصورة')); };
    img.src = url;
  });
}
export function adminHTML(st, esc, users) {
  const rep = st.reportCounts || {}, apps = st.adminApps || {};
  const pending = (st.pending || []);
  const live = (st.list || []).filter(j => isLive(j));
  const expired = (st.list || []).filter(j => isExpired(j));
  const uMap = {}; (users || []).forEach(u => { if (u && u._id) uMap[u._id] = u; });
  const who = uid => { const u = uMap[uid]; if (!u) return 'حساب مش ظاهر'; const n = ((u.firstName || '') + ' ' + (u.lastName || '')).trim() || 'بدون اسم'; return esc(n) + (u.phone ? ' · ' + esc(u.phone) : ''); };
  const dt = a => { const ms = toMs(a.createdAt); return ms ? new Date(ms).toLocaleDateString('ar-EG', {day: 'numeric', month: 'short'}) : ''; };
  const applicants = j => {
    const list = (st.adminAppList || []).filter(a => a.jobId === j.id).sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
    return `<div class="jb-note" style="margin:6px 0 10px"><b>صاحب الإعلان:</b> ${who(j.ownerUid)}</div>`
      + (list.length ? `<div class="jb-note" style="margin:0 0 10px"><b>المتقدمون (${list.length}):</b>${list.map(a => `<div>• ${who(a.applicantUid)}${dt(a) ? ' · ' + dt(a) : ''}</div>`).join('')}</div>` : '<div class="jb-note" style="margin:0 0 10px">مفيش متقدمين لسه.</div>');
  };
  const hidden = (st.hidden || []);
  // زرار «انشر على الصفحة»: بيفتح مشاركة فيسبوك ومعاها لينك الوظيفة والكابشن جاهزين (fbShareURL).
  const fbLink = fbShareURL;
  const row = (j, pend, hid, exp) => `<div class="card jb-card"><h3>${jobTitleHtml(j.title, esc)}</h3><div class="jb-meta">${TYPES[j.type] || ''}${countryOf(j) === 'SA' ? ' · <b>وظائف السعودية</b>' : ''} · ${esc(j.area)}${j.company ? ' · ' + esc(j.company) : ''}${j.salary ? ' · <b>المرتب: ' + esc(j.salary) + '</b>' : ''}${rep[j.id] ? ` · <b style="color:var(--danger)">بلاغات: ${rep[j.id]}</b>` : ''}${!pend && !hid ? ` · تقدّم: ${apps[j.id] || 0}` : ''}</div>
    <p>${esc(j.description)}</p>${j.requirements ? `<div class="jb-note">الشروط: ${esc(j.requirements)}</div>` : ''}${applicants(j)}${exp ? `<div class="jb-note" style="color:var(--danger);margin:6px 0">منتهي من ${expiredDays(j)} يوم${expiryOf(j) ? ' · انتهى ' + new Date(expiryOf(j)).toLocaleDateString('ar-EG', {day: 'numeric', month: 'short'}) : ''} · <b>مش ظاهر للناس</b></div>` : ''}<div class="jb-acts">${!pend ? `<button type="button" class="btn btn-primary btn-sm" onclick="Jobs.extend('${esc(j.id)}',15)">+١٥ يوم</button><button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.extend('${esc(j.id)}',30)">+٣٠ يوم</button>` : ''}${hid ? `<button type="button" class="btn btn-primary btn-sm" onclick="Jobs.review('${esc(j.id)}','APPROVED',true)">إظهار تاني</button>` : pend ? `<button type="button" class="btn btn-primary btn-sm" onclick="Jobs.review('${esc(j.id)}','APPROVED')">قبول</button><button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.review('${esc(j.id)}','REJECTED')">رفض</button>` : `<button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.review('${esc(j.id)}','HIDDEN')">إخفاء</button>`}
    ${!pend && !hid ? `<a class="btn btn-ghost btn-sm" href="${esc(fbLink(j))}" target="_blank" rel="noopener">انشر على فيسبوك</a><button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.copyCaption('${esc(j.id)}')">انسخ الكابشن</button>` : ''}<button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.imageForm('${esc(j.id)}')">صورة الإعلان</button><button type="button" class="btn btn-danger btn-sm" onclick="Jobs.remove('${esc(j.id)}')">حذف</button></div></div>`;
  const TABS = [['PENDING','مستنية'],['LIVE','ظاهرة'],['EXPIRED','منتهية'],['HIDDEN','مخفية']];
  const q = String(st.adminQ || '').trim().toLowerCase();
  const hit = j => !q || [j.title, j.company, j.area, j.description, j.requirements].some(v => String(v || '').toLowerCase().includes(q));
  const buckets = {PENDING: pending.filter(hit), LIVE: live.filter(hit), EXPIRED: expired.filter(hit), HIDDEN: hidden.filter(hit)};
  const af = TABS.some(t => t[0] === st.adminTab) ? st.adminTab : (TABS.map(t => t[0]).find(k => buckets[k].length) || 'PENDING');
  const all = buckets[af] || [];
  const PAGE = 10, pages = Math.max(1, Math.ceil(all.length / PAGE));
  const page = Math.min(Math.max(1, Number(st.adminPage) || 1), pages);
  const shown = all.slice((page - 1) * PAGE, page * PAGE);
  const rowFor = j => af === 'PENDING' ? row(j, true) : af === 'EXPIRED' ? row(j, false, false, true) : af === 'HIDDEN' ? row(j, false, true) : row(j, false);
  return `<div class="section-head"><h3>مراجعة الشغل (${pending.length} مستني)</h3><button type="button" class="btn btn-primary btn-sm" onclick="Jobs.adminForm()">+ إعلان جديد</button></div>
    <div class="seg" style="margin-bottom:10px">${TABS.map(([k, label]) => `<button class="${af === k ? 'active' : ''}" onclick="Jobs.setAdminTab('${k}')">${label} (${buckets[k].length})</button>`).join('')}</div>
    <div class="searchbox jb-search" style="margin-bottom:10px"><input placeholder="ابحث بالوظيفة أو الشركة أو المنطقة" value="${esc(st.adminQ || '')}" oninput="Jobs.setAdminQuery(this.value)"></div>
    ${af === 'EXPIRED' && buckets.EXPIRED.length ? `<button type="button" class="btn btn-danger btn-sm" style="width:auto;margin-bottom:10px" onclick="Jobs.sweep()">حذف المنتهية كلها (${buckets.EXPIRED.length})</button>` : ''}
    <div class="list-gap">${shown.length ? shown.map(rowFor).join('') : `<div class="card"><p style="margin:0;color:var(--ink-soft)">${q ? 'مفيش نتايج للبحث ده.' : 'مفيش إعلانات في القسم ده.'}</p></div>`}</div>
    ${pages > 1 ? `<div class="row-between" style="margin:12px 0;font-size:12.5px"><button type="button" class="btn btn-ghost btn-sm" style="width:auto" ${page <= 1 ? 'disabled' : ''} onclick="Jobs.setAdminPage(${page - 1})">السابق</button><span>صفحة ${page} من ${pages} · ${all.length} إعلان</span><button type="button" class="btn btn-ghost btn-sm" style="width:auto" ${page >= pages ? 'disabled' : ''} onclick="Jobs.setAdminPage(${page + 1})">التالي</button></div>` : ''}
    <p class="jb-note">لما حد يتقدّم، بيوصلك إشعار (تطبيق وتليجرام). تواصل مع الطرفين بنفسك. بيانات التواصل بتتاخد من حساباتهم الموجودة.</p>`;
}

// الربط بالتطبيق: كل الاعتماديات بتتبعت من index.html (من غير استيراد Firebase هنا).
export function install(d) {
  const {db, fs, S, esc, UI, uid, isAdmin, render, notifyAdmin, pushAdmin, confirm, onApproved} = d;
  const openModal = h => UI.openModal(h);
  const {collection, query, where, limit, getDocs, doc, setDoc, addDoc, updateDoc, deleteDoc, serverTimestamp, deleteField} = fs;
  const st = S.jobs = S.jobs || {type: 'HIRING', country: 'EG', gov: '', q: '', list: [], mine: [], applied: {}, linkShown: {}, appCounts: {}, pending: [], reportCounts: {}, adminApps: {}, form: {}};
  const withId = s => s.docs.map(x => ({...x.data(), id: x.id}));
  const count = (docs, key) => docs.reduce((m, x) => { const k = x.data()[key]; m[k] = (m[k] || 0) + 1; return m; }, {});
  const J = {
    st,
    async load() {
      try {
        const me = uid();
        const jobs = await getDocs(query(collection(db, 'jobs'), where('status', '==', 'APPROVED'), limit(100)));
        st.list = withId(jobs);
        if (me) {
          const [mine, ap, owned] = await Promise.all([
            getDocs(query(collection(db, 'jobs'), where('ownerUid', '==', me), limit(20))),
            getDocs(query(collection(db, 'jobApplications'), where('applicantUid', '==', me), limit(200))),
            getDocs(query(collection(db, 'jobApplications'), where('jobOwnerUid', '==', me), limit(300)))
          ]);
          st.mine = withId(mine);
          st.applied = Object.fromEntries(ap.docs.map(x => [x.data().jobId, true]));
          st.appCounts = count(owned.docs, 'jobId');
        }
        if (isAdmin()) {
          const [pend, reps, apps, hid] = await Promise.all([
            getDocs(query(collection(db, 'jobs'), where('status', '==', 'PENDING'), limit(100))),
            getDocs(query(collection(db, 'jobReports'), limit(300))),
            getDocs(query(collection(db, 'jobApplications'), limit(500))),
            getDocs(query(collection(db, 'jobs'), where('status', '==', 'HIDDEN'), limit(100)))
          ]);
          st.hidden = withId(hid);
          st.pending = withId(pend); st.reportCounts = count(reps.docs, 'jobId'); st.adminApps = count(apps.docs, 'jobId'); st.adminAppList = apps.docs.map(x => x.data());
        }
      } catch (e) { st.error = true; console.warn('jobs load', e); }
      st.loaded = true;
      render();
      // وظيفة معيّنة جاي عليها من لينك: ننزّل عليها ونوّضحها
      if (st.focusId && st._scrolled !== st.focusId) {
        st._scrolled = st.focusId;
        setTimeout(() => { try { document.getElementById('jb-' + st.focusId)?.scrollIntoView({ block: 'center' }); } catch (e) {} }, 120);
      }
    },
    setType(k) { st.type = k; render(); },
    // القسم: وظايف مصر ولا وظائف السعودية — القايستين منفصلين في العرض والفلتر.
    setCountry(k) { st.country = k === 'SA' ? 'SA' : 'EG'; st.gov = ''; render(); },
    setGov(g) { st.gov = g || ''; render(); },
    formCountry(k) { readForm(); st.form.country = k === 'SA' ? 'SA' : 'EG'; st.form.gov = ''; openModal(formHTML(st, esc, true)); },
    setQuery(v) { st.q = v; clearTimeout(st._qh); st._qh = setTimeout(render, 250); },
    setAdminTab(k) { st.adminTab = ['PENDING','LIVE','EXPIRED','HIDDEN'].includes(k) ? k : ''; st.adminPage = 1; render(); },
    setAdminQuery(v) { st.adminQ = v; st.adminPage = 1; clearTimeout(st._aqh); st._aqh = setTimeout(render, 250); },
    setAdminPage(n) { st.adminPage = Math.max(1, Number(n) || 1); render(); },
    openForm() {
      if (!uid()) { UI.toast('سجّل دخولك الأول'); return; }
      if (activeCount(st.mine) >= MAX_ACTIVE) { UI.toast(`أقصى عدد إعلانات شغالة ${MAX_ACTIVE}. امسح واحد الأول.`); return; }
      st.form = {type: st.type};
      openModal(formHTML(st, esc));
    },
    formType(k) { readForm(); st.form.type = k; openModal(formHTML(st, esc, st.form.admin)); },
    // الأدمن بينشر إعلان على طول من غير مرور على نفسه.
    adminForm() {
      if (!isAdmin()) return;
      st.form = {type: st.type || 'HIRING', admin: true, country: st.country === 'SA' ? 'SA' : 'EG'};
      openModal(formHTML(st, esc, true));
    },
    // حفظ الإعلان: الحقول الاختيارية الجديدة بتتحفظ لوحدها، ولو القواعد على السيرفر لسه v302
    // (مش عارفة company/salary/requirements) بنحفظ تاني بالحقول مدموجة في الوصف بدل ما الإعلان يضيع.
    async create(data) {
      const payload = {...data, ownerUid: uid(), status: 'PENDING', createdAt: serverTimestamp()};
      try {
        const ref = await addDoc(collection(db, 'jobs'), payload);
        return {ok: true, id: ref.id};
      } catch (e) {
        if (!EXTRA.some(k => data[k])) return {ok: false, error: e};
        try {
          const ref = await addDoc(collection(db, 'jobs'), {...foldExtras(data), ownerUid: uid(), status: 'PENDING', createdAt: serverTimestamp()});
          return {ok: true, id: ref.id, folded: true};
        } catch (e2) { return {ok: false, error: e2}; }
      }
    },
    async adminPublish() {
      if (!isAdmin()) return;
      readForm();
      const r = cleanJob(st.form, {admin: true});
      if (!r.ok) { UI.toast(r.error); return; }
      const saved = await J.create(r.data);
      if (!saved.ok) { UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); return; }
      try {
        await updateDoc(doc(db, 'jobs', saved.id), {status: 'APPROVED', approvedAt: serverTimestamp(), reviewedAt: serverTimestamp(), expiresAt: Date.now() + TTL_DAYS * DAY});
      } catch (e) {
        UI.closeModal();
        UI.toast('اتحفظ بس لسه محتاج موافقة من «مراجعة الشغل»');
        await J.load();
        return;
      }
      UI.closeModal();
      const job = {...r.data, id: saved.id, ownerUid: uid(), status: 'APPROVED'};
      let n = 0;
      if (onApproved) { try { n = await onApproved(job); } catch (e) {} }
      UI.toast(n > 0 ? `اتنشر، واتبعت تنبيه لـ ${n} واحد مهتم بالشغل` : 'اتنشر ✅');
      await J.load();
    },
    async submit() {
      readForm();
      const r = cleanJob(st.form);
      if (!r.ok) { UI.toast(r.error); return; }
      if (activeCount(st.mine) >= MAX_ACTIVE) { UI.toast(`أقصى عدد إعلانات شغالة ${MAX_ACTIVE}`); return; }
      const saved = await J.create(r.data);
      if (!saved.ok) { UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); return; }
      UI.closeModal();
      UI.toast('اتبعت للمراجعة. هيظهر بعد موافقة الإدارة.');
      notifyAdmin('إعلان شغل جديد للمراجعة 💼', `${TYPES[r.data.type]}: ${r.data.title}`);
      await J.load();
    },
    // «اطلب لينك التقديم»: اللينك مش بيبان غير بعد الطلب. الزائر بيتودّى للدخول ويرجع لنفس الوظيفة.
    requestLink(jobId) {
      const me = uid();
      if (!me) {
        UI.toast('سجّل دخولك عشان تطلب لينك التقديم');
        setTimeout(() => { try { location.href = '/?job=' + encodeURIComponent(jobId); } catch (e) {} }, 700);
        return;
      }
      st.linkShown = st.linkShown || {};
      st.linkShown[jobId] = true;
      render();
      UI.toast('لينك التقديم ظهر — قدّم على موقع الشركة');
    },
    // صورة الإعلان من فورم الأدمن: الملف بيتصغّر في المتصفح وبيدخل الفورم كـ data URL جاهز للحفظ.
    async pickImage(input) {
      const f = input && input.files && input.files[0];
      if (!f) return;
      try {
        const url = await resizeJobImage(f);
        st.form = st.form || {}; st.form.imageUrl = url;
        syncImgPrev(url);
        UI.toast('الصورة جاهزة');
      } catch (e) { UI.toast(e.message || 'تعذّر قراءة الصورة'); }
    },
    clearImage() {
      st.form = st.form || {}; st.form.imageUrl = '';
      const link = document.getElementById('jbImgLink'); if (link) link.value = '';
      syncImgPrev('');
    },
    // صورة إعلان موجود (اختيار أو تغيير أو شيل) من غير ما الأدمن يعيد كتابة الإعلان.
    imageForm(jobId) {
      if (!isAdmin()) return;
      const job = [...(st.list || []), ...(st.pending || []), ...(st.hidden || [])].find(j => j.id === jobId);
      if (!job) return;
      st.imgJob = jobId;
      st.form = {imageUrl: job.imageUrl || ''};
      openModal(imageModalHTML(job, esc));
    },
    async saveImage() {
      if (!isAdmin()) return;
      const jobId = st.imgJob; if (!jobId) return;
      const link = document.getElementById('jbImgLink');
      let url = (st.form && st.form.imageUrl) || '';
      const typed = link ? String(link.value || '').trim() : '';
      if (typed) url = typed;
      const safe = url ? safeImageUrl(url) : '';
      if (url && !safe) { UI.toast('الصورة لازم تكون صورة مرفوعة أو لينك https قصير'); return; }
      try {
        await updateDoc(doc(db, 'jobs', jobId), {imageUrl: safe || deleteField()});
        st.imgJob = ''; st.form = {};
        UI.closeModal();
        UI.toast(safe ? 'الصورة اتحدّثت ✅' : 'الصورة اتشالت');
        await J.load();
      } catch (e) { UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
    },
    async apply(jobId) {
      const me = uid();
      if (!me) {
        // الزائر: بنوديه شاشة الدخول وبعدها بنرجّعه لنفس الوظيفة عشان يكمّل تقديمه.
        UI.toast('سجّل دخولك عشان تكمّل تقديمك على الوظيفة');
        setTimeout(() => { try { location.href = '/?job=' + encodeURIComponent(jobId); } catch (e) {} }, 700);
        return;
      }
      const job = st.list.find(j => j.id === jobId); if (!job || job.ownerUid === me) return;
      try {
        await setDoc(doc(db, 'jobApplications', jobId + '_' + me), {jobId, jobOwnerUid: job.ownerUid, applicantUid: me, createdAt: serverTimestamp()});
        st.applied[jobId] = true; render();
        UI.toast('اتبعت للإدارة. هتتواصل معاك لو مناسب.');
        notifyAdmin('تقدّم جديد على إعلان شغل 💼', `${TYPES[job.type]}: ${job.title}`);
      } catch (e) { UI.toast('تعذّر الإرسال دلوقتي، جرّب بعد شوية'); }
    },
    async report(jobId) {
      const me = uid(); if (!me) { UI.toast('سجّل دخولك الأول'); return; }
      try {
        await setDoc(doc(db, 'jobReports', jobId + '_' + me), {jobId, reporterUid: me, createdAt: serverTimestamp()});
        UI.toast('شكرا، الإدارة هتراجع الإعلان.');
        const job = st.list.find(j => j.id === jobId);
        notifyAdmin('بلاغ على إعلان شغل ⚠️', job ? job.title : jobId);
      } catch (e) { UI.toast('تعذّر الإرسال دلوقتي، جرّب بعد شوية'); }
    },
    async remove(jobId) {
      if (!(await confirm('تمسح الإعلان ده؟'))) return;
      try { await deleteDoc(doc(db, 'jobs', jobId)); await J.load(); } catch (e) { UI.toast('تعذّر المسح دلوقتي، جرّب بعد شوية'); }
    },
    // تمديد إعلان منتهي (أو لسه شغال): بيضيف المدة من تاريخ الانتهاء أو من دلوقتي، أيهما أبعد.
    async extend(jobId, days) {
      if (!isAdmin()) return;
      const d = EXTEND_CHOICES.includes(Number(days)) ? Number(days) : TTL_DAYS;
      const job = [...(st.list || []), ...(st.pending || []), ...(st.hidden || [])].find(j => j.id === jobId);
      const base = Math.max(Date.now(), expiryOf(job) || 0);
      if (!(await confirm(`تمدّد الإعلان ${d} يوم؟`))) return;
      try {
        await updateDoc(doc(db, 'jobs', jobId), {expiresAt: base + d * DAY, days: d, extendedAt: serverTimestamp()});
        UI.toast(`اتمدد ${d} يوم ✅`);
        await J.load();
      } catch (e) { UI.toast('تعذّر التمديد دلوقتي، جرّب بعد شوية'); }
    },
    // تنظيف: حذف كل الإعلانات المنتهية (بقرار الأدمن، مفيش حذف تلقائي).
    async sweep() {
      if (!isAdmin()) return;
      const gone = (st.list || []).filter(j => isExpired(j));
      if (!gone.length) { UI.toast('مفيش إعلانات منتهية'); return; }
      if (!(await confirm(`هتحذف ${gone.length} إعلان منتهي نهائيًا. تكمل؟`))) return;
      let n = 0;
      for (const j of gone) { try { await deleteDoc(doc(db, 'jobs', j.id)); n++; } catch (e) {} }
      UI.toast(`اتحذف ${n} إعلان منتهي`);
      await J.load();
    },
    // بينسخ نص البوست كامل (نفس كابشن فيسبوك) عشان الأدمن يلزقه في البوست بنفسه.
    copyCaption(jobId) {
      const job = [...(st.list || []), ...(st.pending || [])].find(j => j.id === jobId);
      if (!job) return;
      copyText(fbCaption(job), () => UI.toast('اتنسخ الكابشن — الصقه في البوست'));
    },
    async review(jobId, status, quiet) {
      if (!isAdmin()) return;
      try {
        const patch = {status, reviewedAt: serverTimestamp()};
        if (status === 'APPROVED') { patch.approvedAt = serverTimestamp(); patch.expiresAt = Date.now() + TTL_DAYS * DAY; }
        await updateDoc(doc(db, 'jobs', jobId), patch);
        const job = quiet ? null : [...st.pending, ...st.list].find(j => j.id === jobId);
        if (job && status === 'APPROVED') pushAdmin && pushAdmin(job.ownerUid, 'إعلانك اتقبل ✅', job.title);
        if (job && status === 'APPROVED' && onApproved) {
          try { const n = await onApproved(job); if (n > 0) UI.toast('اتبعت تنبيه لـ ' + n + ' واحد مهتم بالشغل'); } catch (e) {}
        }
        if (job && status === 'REJECTED') pushAdmin && pushAdmin(job.ownerUid, 'إعلانك اترفض', job.title);
        await J.load();
      } catch (e) { UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
    }
  };
  function syncImgPrev(src) {
    const p = document.getElementById('jbImgPrev');
    if (!p) return;
    p.innerHTML = src ? `<img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:cover">` : '<i class="fa-solid fa-image" style="font-size:24px;color:var(--teal,#0B7A6B)"></i>';
  }
  function readForm() {
    const g = id => { const el = document.getElementById(id); return el ? el.value : undefined; };
    const f = st.form = st.form || {};
    const t = g('jbTitle'), a = g('jbArea'), ds = g('jbDesc'), ap = g('jbApply'), gv = g('jbGov'), cn = g('jbCountry');
    const co = g('jbCompany'), sa = g('jbSalary'), rq = g('jbReq');
    if (t !== undefined) f.title = t; if (a !== undefined) f.area = a; if (ds !== undefined) f.description = ds; if (ap !== undefined) f.applyUrl = ap; if (gv !== undefined) f.gov = gv;
    if (cn !== undefined) f.country = cn === 'SA' ? 'SA' : 'EG';
    if (co !== undefined) f.company = co; if (sa !== undefined) f.salary = sa; if (rq !== undefined) f.requirements = rq;
    const im = g('jbImgLink');
    if (im !== undefined) { const v = String(im).trim(); if (v) f.imageUrl = v; else if (!(f.imageUrl && String(f.imageUrl).startsWith('data:'))) f.imageUrl = ''; }
  }
  return J;
}
