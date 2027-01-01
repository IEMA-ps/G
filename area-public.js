// صفحة الحي العامة (/area/<محافظة>/<حي>): HTML بيتولد على السيرفر من بيانات المتاجر الحقيقية.
// مفيش أي نص متكرر ولا أرقام ثابتة: كل عدد في الصفحة محسوب من قايمة المتاجر اللي بتيجي من groupAreas.
// دوال صافية (بتاخد بيانات وترجّع نص) عشان تتختبر من غير شبكة.
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const ORIGIN = 'https://3alababk.com';
// أرقام الموبايل المصرية اللي ممكن يكون التاجر كتبها في وصفه: بتتشال من الوصف اللي بيظهر في جوجل
// (meta description و schema) عشان رقم المتجر مايتفهرسش. نص الصفحة نفسه مالوش دعوة — ده بيتعرض زي ما هو.
const PHONE_RE=/(?:\+?20[\s-]?)?0?1[0125][\s-]?\d{4}[\s-]?\d{4}\b|\d{10,}/g;
export function stripPhones(text){
  return String(text==null?'':text)
    .replace(PHONE_RE,' ')
    .replace(/(?:\s*[-–—,،/]\s*){2,}/g,' ')   // الفواصل اللي فضلت فاضية بعد شيل الأرقام
    .replace(/^[\s-–—,،/]+|[\s-–—,،/]+$/g,'')
    .replace(/\s{2,}/g,' ').trim();
}

// بعد ما الأرقام بتتشال من الوصف بتفضل لافتات فاضية زي «للحجز والطلبات: .» — بتتشال هي كمان.
const EMPTY_LABEL=/(?:للحجز\s+والطلبات|للحجز|للطلبات|للطلب|للتواصل|للاستفسار|هاتف|تليفون|موبايل|واتساب|واتس|رقم)\s*[:：]\s*(?=$|[.،,\-–—)])/g;
export function cleanDescription(text){
  return stripPhones(String(text==null?'':text))
    .replace(EMPTY_LABEL,' ')
    .replace(/\s*([.،,])\s*(?=[.،,]|$)/g,'$1')
    .replace(/[\s.،,\-–—]{2,}/g,' ')
    .replace(/^[\s.،,\-–—]+|[\s.،,\-–—]+$/g,'')
    .trim();
}

const CSS = `*{box-sizing:border-box}
body{margin:0;font-family:'IBM Plex Sans Arabic',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;background:#FFF8EE;color:#30251F;line-height:1.8}
a{color:#C9401D;text-decoration:none}
header{background:#C9401D;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px}
header .brand{display:flex;align-items:center;gap:9px;color:#fff;font-weight:700;font-size:17px}
header .brand img{width:32px;height:32px;border-radius:9px;display:block}
header .sp{flex:1}
header .hlink{color:#FFF1E6;font-size:13px;font-weight:700;border:1px solid #FFFFFF66;border-radius:999px;padding:6px 13px;white-space:nowrap}
.wrap{max-width:760px;margin:0 auto;padding:16px}
.card{background:#FFFDFA;border:1px solid #EDDFCF;border-radius:22px;padding:18px;margin-bottom:14px;box-shadow:0 10px 30px #5A2A1110}
h1{font-size:22px;margin:0 0 6px;letter-spacing:-.3px}
h2{font-size:16px;margin:0 0 10px}
.muted{color:#7B6A5B;font-size:13px}
.sum{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}
.pill{background:#FDE9DE;color:#C9401D;border-radius:999px;padding:5px 13px;font-size:12.5px;font-weight:700}
.pill.gray{background:#F3EADF;color:#5C4A3B}
ul{list-style:none;padding:0;margin:0}
.store{display:flex;gap:12px;align-items:center;padding:12px 10px;margin:0 -10px;border-radius:16px;border-top:1px solid #EDDFCF;color:inherit;text-decoration:none}
.store:first-child{border-top:0}
.store:hover,.store:focus-visible{background:#FFF3E6}
.thumb{width:56px;height:56px;border-radius:16px;object-fit:contain;background:#fff;padding:3px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-size:24px;color:#7B6A5B;border:1px solid #EDDFCF}
.store .main{flex:1;min-width:0}
.store .nm{font-size:16px;font-weight:700;display:block;margin-bottom:3px}
.store .meta{color:#7B6A5B;font-size:12.5px;display:block;line-height:2}
.store .meta .sep{margin:0 4px}
.store:hover .nm{text-decoration:underline}
.lead{color:#5C4A3B;font-size:13.5px;margin:10px 0 0}
.st{font-weight:700}
.st.open{color:#2F6B3A}
.st.closed{color:#7B6A5B}
.types{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.type{background:#F3EADF;border-radius:999px;padding:4px 12px;font-size:12.5px;color:#5C4A3B}
.btn{display:inline-flex;align-items:center;justify-content:center;background:#C9401D;color:#fff;border-radius:14px;padding:12px 18px;font-weight:600;font-size:14px;border:0;min-height:46px}
.btn.ghost{background:#F3EADF;color:#543D2E}
footer{color:#7B6A5B;font-size:12px;text-align:center;padding:22px 16px 30px}
footer a{color:#C9401D;font-weight:700}
@media(max-width:420px){.thumb{width:48px;height:48px;border-radius:14px}h1{font-size:20px}}`;

const shell = ({title, description, canonical, jsonld, body, robots = 'index,follow'}) => `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="robots" content="${esc(robots)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="على بابك">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${ORIGIN}/icon-512.png">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/app-fonts.css?v=fonts-1">
<style>${CSS}</style>${(Array.isArray(jsonld)?jsonld:[jsonld]).filter(Boolean).map(j=>`<script type="application/ld+json">${j}</script>`).join('')}</head><body>
<header><a class="brand" href="/"><img src="/logo-reverse.svg" alt="على بابك"> على بابك</a><span class="sp"></span>
<a class="hlink" href="/area">مناطق</a><a class="hlink" href="/jobs">وظايف</a><a class="hlink" href="/">المتاجر</a></header>
<div class="wrap">${body}</div>
<footer>على بابك · محلات وأماكن منطقتك · <a href="/area">كل المناطق</a> · <a href="/">كل المتاجر</a> · <a href="/jobs">وظايف</a> · <a href="/privacy.html">الخصوصية</a></footer>
</body></html>`;

// جملة حالة المواعيد: بتفرّق بين «مفتوح من العدد المعروف» و«مش كاتب مواعيده» بدل ما تخترع رقم.
export function hoursLine(area){
  const total = area.stores.length, known = area.hoursKnown, open = area.openNow;
  if(!known) return 'مفيش متجر كاتب مواعيده، فاتأكد قبل ما تروح';
  if(known === total) return `مفتوح دلوقتي: ${open} من ${total}`;
  return `مفتوح دلوقتي: ${open} · ${total - known} متجر مش كاتب مواعيده`;
}
export function pageTitle(area){
  return `محلات ${area.area} في ${area.governorate} — ${area.stores.length} متاجر | على بابك`;
}
export function pageDescription(area){
  const names = area.stores.slice(0, 4).map(s => s.name).join('، ');
  const more = area.stores.length > 4 ? ' وغيرهم' : '';
  return `محلات ${area.area} في ${area.governorate} على على بابك: ${area.stores.length} متاجر (${area.types.map(t => t.name).join('، ')}). ${names}${more}. المواعيد والعنوان وصفحة كل متجر.`.slice(0, 300);
}
export function itemListJsonLd(area){
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `محلات ${area.area} في ${area.governorate}`,
    numberOfItems: area.stores.length,
    itemListElement: area.stores.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Store',
        name: s.name,
        url: ORIGIN + s.href,
        address: {
          '@type': 'PostalAddress',
          addressLocality: area.area,
          addressRegion: area.governorate,
          addressCountry: 'EG'
        }
      }
    }))
  });
}
export function breadcrumbJsonLd(area){
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'على بابك', item: ORIGIN + '/'},
      {'@type': 'ListItem', position: 2, name: `محلات ${area.area}`, item: ORIGIN + area.path}
    ]
  });
}

const storeRow = s => `<li><a class="store" href="${esc(s.href)}">
  ${s.logo ? `<img class="thumb" src="${esc(s.logo)}" alt="" loading="lazy">` : `<span class="thumb" aria-hidden="true">⌂</span>`}
  <span class="main"><span class="nm">${esc(s.name)}</span>
    <span class="meta">${s.type ? esc(s.type) : ''}${s.type && s.neighborhood ? '<span class="sep">·</span>' : ''}${s.neighborhood ? esc(s.neighborhood) : ''}<span class="sep">·</span>${s.open === 'open' ? '<span class="st open">مفتوح دلوقتي</span>' : s.open === 'closed' ? '<span class="st closed">مقفول دلوقتي</span>' : '<span class="st closed">المواعيد مش مكتوبة</span>'}
    </span></span>
</a></li>`;

export function areaPage(area, {otherAreas = []} = {}){
  const title = pageTitle(area), description = pageDescription(area);
  const canonical = ORIGIN + area.path;
  const others = (otherAreas || []).filter(a => a.path !== area.path).slice(0, 12);
  const body = `<div class="card">
    <h1>محلات ${esc(area.area)}</h1>
    <div class="muted">${esc(area.governorate)} · ${area.stores.length} متجر على على بابك</div>
    <div class="sum"><span class="pill gray">${esc(hoursLine(area))}</span></div>
    <p class="lead">دي كل المتاجر المنشورة على على بابك في ${esc(area.area)}. أي متجر جديد في الحي بيظهر هنا لوحده، والصفحة بتتحدّث من بياناته.</p>
  </div>
  ${area.types.length ? `<div class="card"><h2>الأنواع الموجودة في ${esc(area.area)}</h2><div class="types">${area.types.map(t => `<span class="type">${esc(t.name)} · ${t.count}</span>`).join('')}</div></div>` : ''}
  <div class="card"><h2>متاجر ${esc(area.area)}</h2><ul>${area.stores.map(storeRow).join('')}</ul>
    <div class="muted" style="margin-top:10px">البيانات دي من صفحات المتاجر نفسها على على بابك، وبتتحدّث مع تعديل المتجر لبياناته.</div>
  </div>
  ${others.length ? `<div class="card"><h2>أحياء تانية فيها متاجر</h2><div class="types">${others.map(a => `<a class="type" href="${esc(a.path)}">${esc(a.area)} · ${a.stores.length}</a>`).join('')}</div></div>` : ''}
  <div class="card"><b>عندك محل في ${esc(area.area)}؟</b><div class="muted">ضيف متجرك على على بابك، والإدارة بتراجع الطلب قبل ما يظهر للزوار.</div><a class="btn" href="/?support=1">اعرف إزاي تضيف متجرك</a></div>`;
  return shell({title, description, canonical, jsonld: [itemListJsonLd(area), breadcrumbJsonLd(area)], body});
}

export function notFoundPage(){
  const body = `<div class="card"><h1>الصفحة مش موجودة</h1><div class="muted">الحي ده لسه مفيش فيه متاجر منشورة على على بابك، أو الرابط اتغيّر.</div><a class="btn" href="/area">شوف المناطق</a></div>`;
  return shell({title: 'الصفحة مش موجودة — على بابك', description: 'الحي ده لسه مفيش فيه متاجر منشورة على على بابك.', canonical: ORIGIN + '/area', jsonld: '', robots: 'noindex,follow', body});
}

// عدّ عربي سليم: «محافظة واحدة / محافظتين / ٣ محافظات / ١١ محافظة» بدل «1 محافظة».
export function arCount(n, forms){
  const v = Number(n) || 0;
  if (v === 1) return forms.one;
  if (v === 2) return forms.two;
  if (v >= 3 && v <= 10) return v + ' ' + forms.few;
  return v + ' ' + forms.many;
}
const GOV_WORD = {one: 'محافظة واحدة', two: 'محافظتين', few: 'محافظات', many: 'محافظة'};
const AREA_WORD = {one: 'حي واحد', two: 'حيين', few: 'أحياء', many: 'حي'};
const STORE_WORD = {one: 'متجر واحد', two: 'متجرين', few: 'متاجر', many: 'متجر'};

// صفحة تجمع كل المناطق (/area): المحافظات اللي فيها متاجر، وكل حي فيه صفحة، بلينكات HTML حقيقية.
// دي اللي بتوصل جوجل من الرئيسية لصفحات الأحياء والمتاجر كلها — من غيرها الصفحات بتفضل معزولة.
export function areasIndexPage(areas){
  const list = (areas || []).filter(a => a && a.path);
  const groups = new Map();
  for (const a of list) {
    const g = String(a.governorate || '').trim() || 'مصر';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(a);
  }
  const govs = [...groups.entries()].sort((x, y) => y[1].length - x[1].length || x[0].localeCompare(y[0], 'ar'));
  const totalStores = list.reduce((n, a) => n + a.stores.length, 0);
  const title = 'مناطق على بابك — محلات وأماكن أحياء مصر في مكان واحد | على بابك';
  const counts = `${arCount(govs.length, GOV_WORD)} · ${arCount(list.length, AREA_WORD)} · ${arCount(totalStores, STORE_WORD)} منشورة`;
  const description = `كل المناطق اللي فيها محلات على على بابك: ${arCount(list.length, AREA_WORD)} في ${arCount(govs.length, GOV_WORD)}، و${arCount(totalStores, STORE_WORD)} منشورة. اختار منطقتك وشوف المحلات والأماكن القريبة منك.`;
  const jsonld = [JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'مناطق على بابك',
    url: ORIGIN + '/area',
    description,
    hasPart: list.slice(0, 200).map(a => ({'@type': 'WebPage', name: `محلات ${a.area}`, url: ORIGIN + a.path}))
  }), JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'على بابك', item: ORIGIN + '/' },
      { '@type': 'ListItem', position: 2, name: 'كل المناطق', item: ORIGIN + '/area' }
    ]
  })];
  const body = `<div class="card">
    <h1>مناطق على بابك</h1>
    <div class="muted">${counts}</div>
    <p class="lead">كل حي فيه متجرين أو أكتر ليه صفحة بتجمع محلاته: الأسماء والأنواع والمواعيد والعنوان. الصفحات بتتحدّث لوحدها من بيانات المتاجر.</p>
  </div>
  ${govs.length ? govs.map(([gov, arr]) => `<div class="card"><h2>${esc(gov)}</h2><div class="types">${arr.map(a => `<a class="type" href="${esc(a.path)}">${esc(a.area)} · ${a.stores.length}</a>`).join('')}</div></div>`).join('')
    : `<div class="card"><h2>لسه مفيش مناطق</h2><div class="muted">أول ما يبقى في حي متجرين منشورين، صفحته بتظهر هنا لوحدها.</div></div>`}
  <div class="card"><b>عندك محل ومش لاقي منطقتك؟</b><div class="muted">ضيف متجرك على على بابك، والإدارة بتراجع الطلب قبل ما يظهر للزوار.</div><a class="btn" href="/?support=1">اعرف إزاي تضيف متجرك</a></div>`;
  return shell({title, description, canonical: ORIGIN + '/area', jsonld, body});
}

// لينك متجر مش موجود (/s/<اسم مش معروف>): 404 حقيقي بدل صفحة المتجر اللي بتقول «تعذّر تحميل الصفحة».
// من غير كده جوجل بيعتبر اللينكات الغلط صفحات صحيحة (soft 404) وده بيضر شغل الـSEO نفسه.
export function storeNotFoundPage(){
  const body = `<div class="card"><h1>المتجر مش موجود</h1><div class="muted">اللينك ده مش بيوصّل لمتجر على على بابك — يمكن الاسم اتغيّر أو اللينك اتقصّ وهو مكتوب.</div><a class="btn" href="/">شوف المتاجر</a></div>`;
  return shell({title: 'المتجر مش موجود — على بابك', description: 'اللينك ده مش بيوصّل لمتجر على على بابك.', canonical: ORIGIN + '/', jsonld: '', robots: 'noindex,follow', body});
}

// وسوم رأس صفحة المتجر (/s/...): نفس صفحة المتجر الحالية، بس بعنوان ووصف وبيانات منظمة للمتجر نفسه.
export function storeHead(profile, {path, area, governorate} = {}){
  const name = String(profile.businessName || 'متجر').trim();
  const type = String(profile.activityType || '').trim();
  const where = [area, governorate].filter(Boolean).join('، ');
  const title = [name, type, where ? 'في ' + where : ''].filter(Boolean).join(' — ') + ' | على بابك';
  const rawDesc = cleanDescription(String(profile.description || '').replace(/\s+/g, ' ').trim());
  const fallback = `${name}${type ? ' — ' + type : ''}${where ? ' في ' + where : ''}. العنوان والمواعيد وطريقة التواصل على على بابك.`;
  const description = (rawDesc.length >= 15 ? rawDesc : fallback).slice(0, 160);
  const url = ORIGIN + path;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name,
    url
  };
  // صورة الصفحة في المشاركة: https زي ما هي، واللوجو المدمج (data:) بيتقدم من /store-icon/<توكن>
  // لأن جوجل وفيسبوك مش بيقبلوا data: في og:image.
  const token = String(path || '').split('~').pop();
  const iconUrl = /^[ui][A-Za-z0-9_-]{10,}$/.test(token) ? ORIGIN + '/store-icon/' + encodeURIComponent(token) : '';
  const logo = String(profile.logoUrl || '').trim();
  if (/^https:\/\//.test(logo)) data.image = logo;
  else if (logo && iconUrl) data.image = iconUrl;
  const addr = String(profile.address || '').trim();
  if(addr || area || governorate){
    data.address = {'@type': 'PostalAddress', ...(addr ? {streetAddress: addr} : {}), ...(area ? {addressLocality: area} : {}), ...(governorate ? {addressRegion: governorate} : {}), addressCountry: 'EG'};
  }
  if(profile.activityType) data.description = description;
  const o = String(profile.openTime || '').trim(), c = String(profile.closeTime || '').trim();
  if(/^\d{1,2}:\d{2}$/.test(o) && /^\d{1,2}:\d{2}$/.test(c)) data.openingHours = `Mo-Su ${o}-${c}`;
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    `<meta name="robots" content="index,follow">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="business.business">`,
    `<meta property="og:site_name" content="على بابك">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    ...(data.image ? [`<meta property="og:image" content="${esc(data.image)}">`] : []),
    `<meta name="twitter:card" content="summary">`,
    `<script type="application/ld+json">${JSON.stringify(data)}</script>`
  ];
  return {title, description, tags};
}

// محتوى صفحة المتجر من السيرفر: الاسم والنوع والمواعيد والعنوان وأول المنتجات،
// بدل «جاري تحميل صفحة المتجر...» اللي كانت الصفحة الوحيدة اللي جوجل بيشوفها.
export function storeSummaryHtml(profile, {path, area, governorate, products = []} = {}){
  const name = String(profile.businessName || 'متجر').trim();
  const type = String(profile.activityType || '').trim();
  const where = [area, governorate].filter(Boolean).join('، ');
  // العنوان المخزّن بصيغة «المحافظة: X | المنطقة: Y | الحي: Z | الشارع» — بنعرض الشارع بس.
  const street = stripPhones(String(profile.address || '').split('|').map(x => x.replace(/^\s*(?:المحافظة|المنطقة|الحي)\s*:/, '')).pop() || '').replace(/\s{2,}/g, ' ').trim();
  const o = String(profile.openTime || '').trim(), c = String(profile.closeTime || '').trim();
  const hours = /^\d{1,2}:\d{2}$/.test(o) && /^\d{1,2}:\d{2}$/.test(c) ? `من ${o} لـ ${c}` : '';
  const desc = cleanDescription(String(profile.description || '').replace(/\s+/g, ' ').trim());
  const items = (products || []).filter(p => p && String(p.title || '').trim()).slice(0, 10);
  const money = n => Number(n) > 0 ? Number(n).toLocaleString('ar-EG') + ' ج.م' : '';
  return `<h1>${esc(name)}</h1>
<p>${esc([type, where].filter(Boolean).join(' · ') || 'متجر على على بابك')}</p>
${desc ? `<p>${esc(desc)}</p>` : ''}
${hours ? `<p>المواعيد: ${esc(hours)}</p>` : ''}
${street ? `<p>العنوان: ${esc(street)}</p>` : ''}
${items.length ? `<h2>منتجات من ${esc(name)}</h2><ul>${items.map(p => `<li>${esc(String(p.title).trim())}${money(p.price) ? ' — ' + esc(money(p.price)) : ''}</li>`).join('')}</ul>` : ''}
<p><a href="${esc(ORIGIN + (path || ''))}">${esc(name)} على على بابك</a> · <a href="${ORIGIN}/area">محلات المناطق التانية</a></p>`;
}

// بيحط البلوك جوه عنصر «جاري التحميل» نفسه، فأول ما الصفحة ترسم بيتخفي معاه — مفيش تكرار للزائر.
export function injectStoreSummary(html, block){
  const out = String(html);
  const re = /<div id="message"[^>]*>[\s\S]*?<\/div>/;
  if (!re.test(out)) return out;
  return out.replace(re, `<div id="message" class="hero" role="status">${block}</div>`);
}

// بيدخل وسوم المتجر في رأس صفحة المتجر بدل العنوان والوصف والـ noindex القديمين.
export function injectStoreHead(html, profile, opts){
  const {tags} = storeHead(profile, opts);
  let out = String(html);
  out = out.replace(/<title>[\s\S]*?<\/title>/i, '');
  out = out.replace(/<meta name="robots"[^>]*>/i, '');
  out = out.replace(/<meta name="description"[^>]*>/i, '');
  out = out.replace('</head>', tags.join('') + '</head>');
  return out;
}
