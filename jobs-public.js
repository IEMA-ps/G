// صفحات الوظايف العامة: HTML ثابت بيتولد على السيرفر عشان يفتح بسرعة وبتايكون معاينة على فيسبوك.
// مفيش أي حالة هنا — دوال صافية بتاخد بيانات الوظايف وترجّع نص.
import {imageOf, thumbOf, ogImageOf} from './job-image.js';
import { jobTitleHtml } from './job-title.js';
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const OG_IMAGE = 'https://3alababk.com/og-jobs.png';
export const TYPES = {HIRING:'مطلوب موظفين', SEEKING:'بدور على شغل'};
export const GOVS = ['القاهرة','الجيزة','الإسكندرية','الدقهلية','الشرقية','المنوفية','القليوبية','البحيرة','الغربية','بورسعيد','دمياط','الإسماعيلية','السويس','كفر الشيخ','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح','شمال سيناء','جنوب سيناء'];
// صفحات المحافظات: كل محافظة ليها رابط لاتيني ثابت (/jobs/cairo …). الصفحة بتتعمل بس للمحافظات اللي فيها وظايف حية.
export const GOV_SLUGS = {
  'القاهرة':'cairo','الجيزة':'giza','الإسكندرية':'alexandria','الدقهلية':'dakahlia','الشرقية':'sharqia',
  'المنوفية':'monufia','القليوبية':'qalyubia','البحيرة':'beheira','الغربية':'gharbia','بورسعيد':'port-said',
  'دمياط':'damietta','الإسماعيلية':'ismailia','السويس':'suez','كفر الشيخ':'kafr-el-sheikh','الفيوم':'fayoum',
  'بني سويف':'beni-suef','المنيا':'minya','أسيوط':'asyut','سوهاج':'sohag','قنا':'qena','الأقصر':'luxor',
  'أسوان':'aswan','البحر الأحمر':'red-sea','الوادي الجديد':'new-valley','مطروح':'matrouh',
  'شمال سيناء':'north-sinai','جنوب سيناء':'south-sinai',
};
export const govBySlug = slug => Object.keys(GOV_SLUGS).find(g => GOV_SLUGS[g] === String(slug || '').toLowerCase()) || '';
export const slugOfGov = gov => GOV_SLUGS[String(gov || '').trim()] || '';
// المحافظات اللي فيها وظايف حية فعلًا (مرتبة بعدد الوظايف) — مفيش صفحات فاضية.
export function govsWithJobs(jobs, now = Date.now(), country = 'EG') {
  const counts = new Map();
  for (const j of liveJobs(jobs, now)) {
    if (countryOf(j) !== country) continue;
    const g = govOf(j); if (!g) continue;
    counts.set(g, (counts.get(g) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([gov, count]) => ({ gov, count, slug: slugOfGov(gov) })).filter(x => x.slug);
}
// مدن السعودية — قسم «وظائف السعودية» منفصل تمامًا عن وظايف مصر. مفيش حقل جديد في قاعدة البيانات:
// الإعلان السعودي بيتعرّف من قيمة gov (مدينة سعودية)، وإعلانات مصر بتفضل على محافظاتها. القايمة لازم تتطابق
// مع نفس القايمة في jobs.js (فيه تست بيتأكد).
export const SA_CITIES = ['الرياض','جدة','مكة المكرمة','المدينة المنورة','الدمام','الخبر','الظهران','الجبيل','الأحساء','ينبع','رابغ','الطائف','أبها','خميس مشيط','تبوك','بريدة','حائل','جازان','نجران','الباحة','سكاكا','عرعر'];
export const COUNTRIES = {EG: 'مصر', SA: 'السعودية'};
// البلد من الحقل الصريح بس (مفيش استنتاج من النص): إعلان من غير gov = مصر زي ما كان.
export const countryOf = j => SA_CITIES.includes(String((j && j.gov) || '').trim()) ? 'SA' : 'EG';
export const placesOf = c => c === 'SA' ? SA_CITIES : GOVS;
const DAY = 86400000;
const ms = t => (t && typeof t.toMillis === 'function') ? t.toMillis() : Number(t) || 0;
// إعلان لكل المحافظات: gov = «كل المحافظات» → بيظهر في فلتر أي محافظة، والمنطقة الحقيقية تفضل في j.area.
export const NATIONWIDE = 'كل المحافظات';
export const isNationwide = j => String((j && j.gov) || '').trim() === NATIONWIDE;
// المحافظة: الحقل الصريح j.gov الأول (لو الإدارة اختارته)، وإلا بنستنتجها من المنطقة والتفاصيل.
// إعلان «كل المحافظات» مالهاش محافظة واحدة، فبترجّع فاضي عشان الكارت مايكرّرش المنطقة.
export const govOf = j => { const g = String((j && j.gov) || '').trim(); if (g) return isNationwide(j) ? '' : g; const t = String((j && (j.area + ' ' + j.description)) || ''); return placesOf(countryOf(j)).find(x => t.includes(x)) || ''; };
// مدة الإعلان: ١٥ يوم افتراضيًا، والقرار في الإدارة (تمدید أو حذف). الإعلان القديم اللي مالوش
// expiresAt بياخد ١٥ يوم من تاريخ نشره — كل إعلان بياخد مدته من تاريخه، فمش بيختفوا كلهم مرة واحدة.
export const EXPIRY_DAYS = [7, 14, 15, 30, 60];
export const DEFAULT_EXPIRY_DAYS = 15;
export const daysOf = j => { const d = Number(j && j.days); return EXPIRY_DAYS.includes(d) ? d : DEFAULT_EXPIRY_DAYS; };
export const expiryOf = j => ms(j && j.expiresAt) || ((ms(j && j.approvedAt) || ms(j && j.createdAt)) + daysOf(j) * DAY);
export const isLive = (j, now = Date.now()) => { if (!j || j.status !== 'APPROVED') return false; const e = expiryOf(j); return !e || now < e; };
export function liveJobs(list, now = Date.now()) {
  return (list || []).filter(j => isLive(j, now))
    .sort((a, b) => ms(b.createdAt) - ms(a.createdAt));
}
export function search(list, {q = '', gov = '', type = '', country = 'EG'} = {}) {
  const s = String(q).trim().toLowerCase();
  return (list || []).filter(j => countryOf(j) === country && (!gov || govOf(j) === gov || isNationwide(j)) && (!type || j.type === type) &&
    (!s || (String(j.title) + ' ' + String(j.area) + ' ' + String(j.description)).toLowerCase().includes(s)));
}
// لينك تقديم خارجي آمن (https بس) وسطر ملخص للزائر.
export const safeApplyUrl = u => { const s = String(u || '').trim(); return /^https:\/\/[^\s"'<>]{5,200}$/i.test(s) ? s : ''; };
// لينك مصدر/تقديم مكتوب جوّه نص الإعلان: بيتشال من أي نص بيتعرض للزائر — لينك المصدر مش بيظهر في الصفحة خالص.
export const stripLinks = s => String(s == null ? '' : s)
  .replace(/(?:على|من خلال|لينك|رابط|عبر)\s*:?\s*(?:https?:\/\/\S+|www\.\S+)/gi, ' ')
  .replace(/https?:\/\/\S+/gi, ' ')
  .replace(/\bwww\.\S+/gi, ' ')
  .replace(/\s+/g, ' ').trim();
export const summaryLine = (desc, n = 80) => {
  const t = stripLinks(desc);
  if (t.length <= n) return t;
  const cut = t.slice(0, n), sp = cut.lastIndexOf(' ');
  return (sp > 40 ? cut.slice(0, sp) : cut).trim() + '…';
};
export const ageText = (j, now = Date.now()) => {
  const d = Math.floor((now - (ms(j.createdAt) || now)) / DAY);
  return d <= 0 ? 'النهارده' : d === 1 ? 'امبارح' : d < 30 ? `من ${d} يوم` : 'أقدم من شهر';
};
// ألوان الموقع نفسه (برتقالي + ورقي) وخط IBM Plex Sans Arabic — نفس هوية التطبيق.
const CSS = `*{box-sizing:border-box}
body{margin:0;font-family:'IBM Plex Sans Arabic',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;background:#FFF8EE;color:#30251F;line-height:1.75}
a{color:#C9401D;text-decoration:none}
header{background:#C9401D;color:#fff;padding:11px 12px;display:flex;align-items:center;gap:6px;flex-wrap:nowrap}
header .brand{display:flex;align-items:center;gap:7px;color:#fff;font-weight:700;font-size:15px;white-space:nowrap}
header .brand img{width:26px;height:26px;border-radius:8px;display:block}
header .sp{flex:1}
header .hlink{color:#FFF1E6;font-size:12px;font-weight:700;border:1px solid #FFFFFF66;border-radius:999px;padding:5px 9px;white-space:nowrap}
header .hlink.on{background:#FFFDFA;color:#C9401D;border-color:#FFFDFA}
.wrap{max-width:720px;margin:0 auto;padding:16px}
.card{background:#FFFDFA;border:1px solid #EDDFCF;border-radius:22px;padding:18px;margin-bottom:14px;box-shadow:0 10px 30px #5A2A1110}
h1{font-size:21px;margin:0 0 8px;letter-spacing:-.3px}
h2{font-size:16px;margin:0 0 6px}
.muted{color:#7B6A5B;font-size:13px}
input,select{font:inherit;padding:13px 14px;border:1px solid #DCCBB8;border-radius:14px;width:100%;background:#FFFDFA;color:#30251F}
input:focus,select:focus{outline:2px solid #C9401D55;border-color:#C9401D}
.row{display:flex;gap:9px;flex-wrap:wrap}.row>*{flex:1;min-width:130px}
.btn{display:inline-flex;align-items:center;justify-content:center;background:#C9401D;color:#fff;border-radius:14px;padding:14px 18px;font-weight:600;font-size:15px;border:0;min-height:48px}
.btn:hover{background:#B23717}
.btn.ghost{background:#F3EADF;color:#543D2E}
.btn.ghost:hover{background:#EBDCCB}
.badge{display:inline-block;background:#FDE9DE;color:#C9401D;border-radius:999px;padding:3px 11px;font-size:12px;font-weight:700}
ul{list-style:none;padding:0;margin:0}
footer{color:#7B6A5B;font-size:12px;text-align:center;padding:22px 16px 30px}
footer a{color:#C9401D;font-weight:700}
/* صورة الإعلان: فوق كارت الوظيفة، وصغيرة في قايمة الوظايف. */
.poster{display:block;width:100%;height:auto;border-radius:16px;margin:0 0 12px;background:#F3EADF}
.thumb{width:76px;height:95px;border-radius:14px;object-fit:cover;float:left;margin:0 0 6px 12px;background:#F3EADF}
/* الشاشات الكبيرة: عمودين وعرض أوسع، والصور المصغرة على خلفية فاتحة بدل ما تبان مستطيل غامق */
@media(min-width:1200px){
  .wrap{max-width:1180px}
  .wrap>ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}
  .wrap>ul>li{margin:0;height:100%}
  .thumb{width:76px;height:76px;object-fit:contain;background:#FBF4EA;border:1px solid #EFE3D3;padding:4px}
  form .row{gap:8px}
  h1{font-size:26px}
}`;
const iso = t => new Date(Number(t) || 0).toISOString();
// بيانات منظمة (schema.org) — لازم تطلع في HTML من السيرفر عشان جوجل تشوفها من غير جافاسكريبت.
const ldJson = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const shell = (title, desc, body, og = {}, active = '/jobs') => `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="على بابك">
<meta property="og:title" content="${esc(og.title || title)}"><meta property="og:description" content="${esc(og.desc || desc)}">
<meta property="og:image" content="${esc(og.image || OG_IMAGE)}">
<meta property="og:image:width" content="${esc(og.width || 1200)}"><meta property="og:image:height" content="${esc(og.height || 630)}">
<meta property="og:url" content="${esc(og.url || 'https://3alababk.com/jobs')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${esc(og.url || 'https://3alababk.com/jobs')}">
${og.jsonLd || ''}
<link rel="stylesheet" href="/app-fonts.css?v=fonts-1">
<style>${CSS}</style></head><body><header>
  <a class="brand" href="/"><img src="/logo-reverse.svg" alt="على بابك"> على بابك</a>
  <span class="sp"></span>
  <a class="hlink${active === '/jobs' ? ' on' : ''}" href="/jobs">وظايف مصر</a>
  <a class="hlink${active === '/jobs/sa' ? ' on' : ''}" href="/jobs/sa">وظائف السعودية</a>
  <a class="hlink" href="/login">دخول</a>
</header>
<div class="wrap">${body}</div>
<footer>على بابك · وظايف مجانية بدون أرقام تليفون · <a href="/jobs">وظايف مصر</a> · <a href="/jobs/sa">وظائف السعودية</a></footer></body></html>`;
// تبديل القسم: مصر ولا السعودية — القسمين منفصلين في الصفحة والفلتر والروابط.
const countryTabs = c => `<div class="row" style="margin-bottom:12px">
  <a class="btn${c === 'EG' ? '' : ' ghost'}" href="/jobs" style="flex:1">وظايف مصر</a>
  <a class="btn${c === 'SA' ? '' : ' ghost'}" href="/jobs/sa" style="flex:1">وظائف السعودية</a></div>`;
export function listPage(jobs, {q = '', gov = '', type = ''} = {}, now = Date.now(), country = 'EG', opts = {}) {
  const sa = country === 'SA';
  // صفحة محافظة: govSlug جاي من المسار (/jobs/cairo). لو المحافظة مش معروفة أو مفيهاش وظايف → null (الصفحة بترجع 404).
  const govName = opts.govSlug ? govBySlug(opts.govSlug) : '';
  const baseAll = liveJobs(jobs, now).filter(j => countryOf(j) === country);
  // صفحة المحافظة بتعرض وظايف المحافظة نفسها بس — إعلانات «كل المحافظات» بتفضل في القائمة الرئيسية.
  // كده الصفحة مبتتعملش لمحافظة مفيهاش وظايف حقيقية، ومفيش ٢٧ صفحة متطابقة.
  const all = govName ? baseAll.filter(j => govOf(j) === govName) : baseAll;
  if (opts.govSlug && !govName) return null;
  if (govName && !all.length) return null;
  const rows = search(all, {q, gov: govName || gov, type, country});
  const govs = [...new Set(all.map(govOf).filter(Boolean))];
  const item = j => `<li class="card">${thumbOf(j) ? `<img class="thumb" src="${esc(thumbOf(j))}" alt="" loading="lazy">` : ''}<h2><a href="/jobs/${esc(j.id)}">${jobTitleHtml(j.title)}</a></h2>
    <div class="muted"><span class="badge">${esc(TYPES[j.type] || 'وظيفة')}</span> ${j.company ? esc(j.company) + ' · ' : ''}${esc(j.area)}${govOf(j) && govOf(j) !== j.area ? ' · ' + esc(govOf(j)) : ''} · ${esc(ageText(j, now))}</div>
    ${j.salary ? `<div class="muted">المرتب: ${esc(j.salary)}</div>` : ''}
    <div class="row" style="margin-top:6px"><a class="btn ghost" style="flex:0 0 auto;padding:6px 12px;font-size:13px" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent([j.title, j.company, j.area ? 'المنطقة: ' + j.area : ''].filter(Boolean).join(' — ') + ' — وظايف على بابك https://3alababk.com/jobs/' + j.id)}">شارك على واتساب</a></div></li>`;
  const employer = `<div class="card" style="border-color:#C9401D"><b>عندك وظيفة فاضية${sa ? ' في السعودية' : ''}؟</b><div class="muted">سجّل دخولك (أو اعمل حساب مجاني)، ضيف الوظيفة في دقيقة، والإدارة بتراجعها وتنشرها هنا وعلى صفحتنا على فيسبوك. مجاناً.</div><a class="btn" href="/?newjob=1">ضيف وظيفة</a> <a class="btn ghost" href="/?support=1">الدعم</a></div>`;
  const saNote = sa ? `<div class="card" style="background:#F7F7F8"><div class="muted">وظايف السعودية هنا من مواقع الشركات الرسمية بس — مفيش أرقام تليفون ولا إيميلات. لينك التقديم على موقع الشركة بيظهر للمسجّل لما يضغط «اطلب لينك التقديم».</div></div>` : '';
  const govLinks = (() => {
    const list = govsWithJobs(jobs, now, country).filter(x => x.gov !== govName).slice(0, 14);
    if (!list.length) return '';
    return `<div class="card"><b>وظايف حسب المحافظة</b><div class="row" style="margin-top:8px">${list.map(x => `<a class="btn ghost" style="flex:0 0 auto;padding:6px 12px;font-size:13px" href="/jobs/${esc(x.slug)}">${esc(x.gov)} (${x.count})</a>`).join('')}</div></div>`;
  })();
  const h1 = govName ? `وظايف في ${esc(govName)} (${all.length})` : `${sa ? 'وظايف السعودية المتاحة دلوقتي' : 'وظايف متاحة دلوقتي'} (${all.length})`;
  const body = `${countryTabs(country)}${govName ? `<div class="row" style="margin-bottom:8px"><a class="btn ghost" style="flex:0 0 auto;padding:6px 12px;font-size:13px" href="/jobs">كل وظايف مصر</a></div>` : ''}<h1>${h1}</h1>
    ${saNote}${employer}
    <form class="card" method="get" action="${sa ? '/jobs/sa' : '/jobs'}"><div class="row">
      <input name="q" value="${esc(q)}" placeholder="دوّر على وظيفة أو منطقة" aria-label="بحث">
      <select name="gov" aria-label="${sa ? 'المدينة' : 'المحافظة'}"><option value="">${sa ? 'كل المدن' : 'كل المحافظات'}</option>${govs.map(g => `<option value="${esc(g)}"${gov === g ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select>
      <button class="btn" type="submit">بحث</button></div></form>
    ${rows.length ? `<ul>${rows.map(item).join('')}</ul>` : `<div class="card">مفيش وظايف مطابقة دلوقتي. جرّب كلمة تانية أو شوف كل الوظايف.</div>`}
    ${govLinks}
    <div class="card"><b>دوّر على شغل؟</b><div class="muted">سجّل دخولك عشان تشوف تفاصيل الوظايف وتقدّم، وفعّل تنبيه الوظايف عشان يوصلك أول ما ينزل شغل جديد.</div><a class="btn ghost" href="/?support=1">الدعم</a></div>`;
  const ldList = govName ? itemListLd(all, { country, now, q, gov: govName, type }) : itemListLd(jobs, { country, now, q, gov, type });
  if (govName) {
    const url = `https://3alababk.com/jobs/${slugOfGov(govName)}`;
    const title = `وظايف في ${govName} — على بابك`;
    const desc = `${all.length} وظيفة متاحة دلوقتي في ${govName}: ${all.slice(0, 3).map(j => String(j.title || '').trim()).filter(Boolean).join('، ')}${all.length > 3 ? ' وغيرها' : ''}. اعرف التفاصيل وقدّم من على بابك.`;
    return shell(title, desc, body, { url, jsonLd: ldList ? ldJson(ldList) : '' }, '/jobs');
  }
  return sa
    ? shell(`وظايف السعودية — على بابك`, `وظايف متاحة دلوقتي في السعودية: ${all.length} وظيفة. بحث بالمدينة، وتقديم من غير أرقام تليفون.`, body, {url: 'https://3alababk.com/jobs/sa', jsonLd: ldList ? ldJson(ldList) : ''}, '/jobs/sa')
    : shell(`وظايف في مصر — على بابك`, `وظايف متاحة دلوقتي في مصر: ${all.length} وظيفة. بحث بالمحافظة والمنطقة، وتقديم من غير أرقام تليفون.`, body, {url: 'https://3alababk.com/jobs', jsonLd: ldList ? ldJson(ldList) : ''});
}
// JobPosting لكل إعلان توظيف (HIRING بس). إعلان «بدور على شغل» مش وظيفة معروضة فمش بياخد JobPosting.
// الوصف بيطلع بنفس اللي الصفحة بتعرضه للزائر (سطر ملخص) — التفاصيل الكاملة مقصود إنها بعد تسجيل الدخول.
// مرتب مُهيكل: بنطلّعه بس لما يكون رقم صافي (أرقام لاتينية أو عربية، مع فواصل آلاف، وممكن مدى «٨٠٠٠ - ١٢٠٠٠»).
// أي نص حر («حسب الخبرة»، «يُحدد في المقابلة») → مفيش baseSalary خالص، أحسن من رقم غلط.
const AR_DIGITS = {'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9','۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'};
const latinDigits = t => String(t || '').replace(/[٠-٩۰-۹]/g, d => AR_DIGITS[d] || d);
export function salaryLd(job) {
  // فواصل الآلاف (8,000 أو ٨٬٠٠٠) بتتشال بين الأرقام بس، عشان "8000 - 12000" تفضل مدى.
  const raw = latinDigits(job && job.salary).replace(/(\d)[,\u066c](\d)/g, '$1$2').replace(/(\d)[,\u066c](\d)/g, '$1$2').trim();
  if (!raw) return null;
  const nums = (raw.match(/\d{2,7}/g) || []).map(Number).filter(n => n >= 100 && n <= 1000000);
  if (!nums.length) return null;
  // لو النص فيه أرقام تانية غير المرتب (مثلاً «+ سنتين خبرة») بنتأكد إن الأرقام شكلها مرتب: ٣ أرقام على الأقل.
  const unit = /يومي|\/\s*يوم/.test(raw) ? 'DAY' : /أسبوع|اسبوع/.test(raw) ? 'WEEK' : /سنوي|سنويا|\/\s*سنة/.test(raw) ? 'YEAR' : /ساعة|بالساعة/.test(raw) ? 'HOUR' : 'MONTH';
  const currency = countryOf(job) === 'SA' ? 'SAR' : 'EGP';
  const value = nums.length > 1
    ? { '@type': 'QuantitativeValue', minValue: Math.min(...nums), maxValue: Math.max(...nums), unitText: unit }
    : { '@type': 'QuantitativeValue', value: nums[0], unitText: unit };
  return { '@type': 'MonetaryAmount', currency, value };
}
export function jobPostingLd(job, now = Date.now()) {
  if (!job || job.status !== 'APPROVED' || job.type !== 'HIRING') return null;
  const url = `https://3alababk.com/jobs/${job.id}`;
  const posted = ms(job.approvedAt) || ms(job.createdAt) || now;
  const validThrough = expiryOf(job) || (posted + DEFAULT_EXPIRY_DAYS * DAY);
  const country = countryOf(job) === 'SA' ? 'SA' : 'EG';
  const gov = govOf(job), area = String(job.area || '').trim();
  const address = { '@type': 'PostalAddress', addressCountry: country };
  if (gov) address.addressRegion = gov;
  if (area) address.addressLocality = area;
  if (!gov && !area) address.addressLocality = country === 'SA' ? 'السعودية' : 'مصر';
  const EMP = ['FULL_TIME', 'PART_TIME', 'CONTRACTOR', 'TEMPORARY', 'INTERN', 'VOLUNTEER', 'PER_DIEM', 'OTHER'];
  const emp = EMP.includes(String(job.employmentType || '').toUpperCase()) ? String(job.employmentType).toUpperCase() : 'OTHER';
  return {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: String(job.title || '').slice(0, 110),
    description: `<p>${esc(summaryLine(job.description, 80))}</p><p>التفاصيل الكاملة وطريقة التقديم بعد تسجيل الدخول على على بابك.</p>`,
    identifier: { '@type': 'PropertyValue', name: 'على بابك', value: String(job.id) },
    datePosted: iso(posted),
    validThrough: iso(validThrough),
    employmentType: emp,
    hiringOrganization: { '@type': 'Organization', name: String(job.company || 'على بابك').slice(0, 80), sameAs: 'https://3alababk.com' },
    jobLocation: { '@type': 'Place', address },
    directApply: true,
    url,
    ...(salaryLd(job) ? { baseSalary: salaryLd(job) } : {}),
  };
}
export function itemListLd(jobs, { country = 'EG', now = Date.now(), q = '', gov = '', type = '' } = {}) {
  const all = liveJobs(jobs, now).filter(j => countryOf(j) === country);
  const rows = search(all, { q, gov, type, country }).slice(0, 100);
  if (!rows.length) return null;
  return {
    '@context': 'https://schema.org/',
    '@type': 'ItemList',
    name: country === 'SA' ? 'وظايف السعودية على على بابك' : 'وظايف مصر على على بابك',
    numberOfItems: rows.length,
    itemListElement: rows.map((j, i) => ({ '@type': 'ListItem', position: i + 1, url: `https://3alababk.com/jobs/${j.id}`, name: String(j.title || '').slice(0, 110) })),
  };
}
export function jobPage(job, now = Date.now()) {
  if (!job || job.status !== 'APPROVED') return notFoundPage();
  const url = `https://3alababk.com/jobs/${job.id}`;
  // الزائر بيشوف العنوان والنوع والمحافظة والمنطقة وسطر ملخص بس. الوصف الكامل بعد تسجيل الدخول في التطبيق.
  const summary = summaryLine(job.description, 80);
  const desc = `${job.title} — ${summary}`.slice(0, 160);
  // لينك التقديم الخارجي مش بيتحط في الصفحة العامة خالص ولا جوّه نص الإعلان: الزائر بيدوس «اطلب لينك التقديم»
  // فيروحه على الدخول، وبعد ما يسجّل الدخول بيرجع لنفس الوظيفة، وهناك بس يقدر يطلبه من جوه التطبيق.
  const apply = safeApplyUrl(job.applyUrl);
  const sa = countryOf(job) === 'SA';
  const loginHref = `/?job=${encodeURIComponent(job.id)}`;
  // كل وظيفة ليها لينك لوحدها: زرار المشاركة بيبعت العنوان واللينك جاهزين للبوست على فيسبوك/واتساب.
  const share = `https://wa.me/?text=${encodeURIComponent([job.title, job.company, job.area ? 'المنطقة: ' + job.area : '', job.salary ? 'المرتب: ' + job.salary : ''].filter(Boolean).join(' — ') + (sa ? ' — وظايف السعودية على بابك ' : ' — وظايف على بابك ') + url)}`;
  const body = `<div class="card">${imageOf(job) ? `<img class="poster" src="${esc(imageOf(job))}" alt="">` : ''}<h1>${jobTitleHtml(job.title)}</h1>
    <div class="muted"><span class="badge">${esc(TYPES[job.type] || 'وظيفة')}</span> ${job.company ? esc(job.company) + ' · ' : ''}${esc(job.area)}${govOf(job) && govOf(job) !== job.area ? ' · ' + esc(govOf(job)) : ''}${sa ? ' · السعودية' : ''} · ${esc(ageText(job, now))}</div>
    ${job.salary ? `<div class="muted">المرتب: <b>${esc(job.salary)}</b></div>` : ''}
    <p>${esc(summary)}</p>
    <div class="card" style="background:#F7F7F8;margin:10px 0 0"><div class="muted">التفاصيل الكاملة وطريقة التقديم بعد تسجيل الدخول. بعد ما تدخل هنرجّعك لنفس الوظيفة عشان تكمّل تقديمك.${apply ? ' لينك التقديم على موقع الشركة مش بيبان هنا: بيظهر جوه التطبيق لما تضغط «اطلب لينك التقديم».' : ''}</div></div>
    <div class="row" style="margin-top:12px">
      ${apply ? `<a class="btn" href="${esc(loginHref)}">اطلب لينك التقديم</a>` : `<a class="btn" href="${esc(loginHref)}">سجّل دخولك عشان تشوف التفاصيل وتقدّم</a>`}
      <a class="btn ghost" href="${esc(share)}" target="_blank" rel="noopener">شارك على واتساب</a>
      <a class="btn ghost" href="/customer/jobs?alert=1">نبّهني لما تنزل وظيفة</a>
    </div>
    <div style="margin-top:12px"><div class="muted" style="margin-bottom:4px">لينك الوظيفة (اضغط عليه عشان تنسخه):</div>
      <input readonly value="${esc(url)}" onclick="this.select()" dir="ltr" aria-label="لينك الوظيفة"></div>
  </div>
    <div class="card"><b>عندك وظيفة فاضية؟</b><div class="muted">ضيفها بنفسك في دقيقة، والإدارة بتراجعها وتنشرها على صفحتنا على فيسبوك.</div><a class="btn" href="/?newjob=1">ضيف وظيفة</a> <a class="btn ghost" href="/?support=1">الدعم</a></div>
    <div class="card"><b>وظايف تانية</b><div class="muted">${sa ? 'شوف كل وظايف السعودية المتاحة.' : 'شوف كل الوظايف المتاحة.'}</div><a class="btn ghost" href="${sa ? '/jobs/sa' : '/jobs'}">${sa ? 'كل وظايف السعودية' : 'كل الوظايف'}</a></div>`;
  const ld = jobPostingLd(job, now);
  return shell(`${job.title} — وظايف على بابك`, desc, body, {title: `${job.title} | وظايف على بابك`, desc, url, ...ogImageOf(job, OG_IMAGE), jsonLd: ld ? ldJson(ld) : ''}, sa ? '/jobs/sa' : '/jobs');
}
export function notFoundPage(kind = 'job') {
  if (kind === 'gov') {
    return shell('الصفحة مش موجودة — على بابك', 'مفيش وظايف متاحة في المكان ده دلوقتي.', `<div class="card"><h1>مفيش وظايف هنا دلوقتي</h1><div class="muted">مفيش وظايف متاحة في المكان ده حاليًا. شوف كل الوظايف المتاحة على على بابك.</div><a class="btn" href="/jobs">شوف كل الوظايف</a></div>`);
  }
  return shell('الوظيفة مش موجودة — على بابك', 'الوظيفة دي مش متاحة أو انتهت.', `<div class="card"><h1>الوظيفة مش متاحة</h1><div class="muted">ممكن تكون انتهت مدتها أو اتشالت.</div><a class="btn" href="/jobs">شوف كل الوظايف</a></div>`);
}
