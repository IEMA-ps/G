// صفحة المصمم العامة (3alababk.com/d/<code>): اسم المصمم وصورته وتصميماته المعتمدة.
// كل الدوال هنا صافية — بتاخد الدوك العام من publicDesigners وبترجّع HTML، عشان تتختبر وتتعرض في صفحة المراجعة.
const SIZES = ['S', 'M', 'L', 'XL', '2XL'];

const esc0 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const money0 = n => Number(n || 0).toLocaleString('ar-EG', {maximumFractionDigits: 2}) + ' ج.م';

// اللينك اللي الزائر بيطلبه من عنده: صفحة المتجر اللي فيها التصميم لو معروفة، وإلا التطبيق.
export const orderPath = doc => {
  const p = String((doc && doc.storePath) || '');
  return /^\/[^<>"']{0,80}$/.test(p) ? p : '/';
};

export function shareText(doc) {
  const name = String((doc && doc.name) || '');
  const n = Array.isArray(doc && doc.designs) ? doc.designs.length : 0;
  return name ? `تصميمات ${name} على على بابك${n ? ' — ' + n + ' تصميم' : ''}` : 'تصميمات على على بابك';
}

export function metaTags(doc) {
  const name = String((doc && doc.name) || '');
  const title = name ? `تصميمات ${name} | على بابك` : 'مصمم على على بابك';
  const desc = (doc && doc.bio) ? String(doc.bio).slice(0, 150) : 'تصميمات مطبوعة على تيشيرت وهودي، اطلبها من على بابك.';
  const img = (doc && doc.photoUrl && /^data:image\//.test(String(doc.photoUrl))) ? '' : String((doc && doc.photoUrl) || '');
  return {title, desc, img};
}

export function shareLinks(code) {
  const url = 'https://3alababk.com/d/' + encodeURIComponent(String(code || ''));
  return {
    url,
    whatsapp: 'https://wa.me/?text=' + encodeURIComponent(url),
    facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url),
  };
}

export function designCardHTML(d, {esc = esc0, money = money0, href = '/'} = {}) {
  const sizes = [...new Set((Array.isArray(d && d.sizes) ? d.sizes : []).map(s => String(s).toUpperCase()).filter(s => SIZES.includes(s)))];
  return `<article class="dcard">
    ${d && d.imageUrl ? `<img src="${esc(d.imageUrl)}" alt="${esc(d.title || '')}" loading="lazy">` : '<div class="dimg">⌂</div>'}
    <div class="dbody">
      <h3>${esc((d && d.title) || '')}</h3>
      ${d && d.description ? `<p class="ddesc">${esc(d.description)}</p>` : ''}
      <div class="drow"><b>${money(d && d.price)}</b>${sizes.length ? `<span class="dsizes">${esc(sizes.join(' · '))}</span>` : ''}</div>
      <a class="dbtn" href="${esc(href)}">اطلب من التطبيق</a>
    </div>
  </article>`;
}

export function bodyHTML(doc, {esc = esc0, money = money0} = {}) {
  const d = doc || {};
  if (!d || !d.name) return `<main><div class="empty"><b>الصفحة مش موجودة</b><span>يمكن اللينك غلط أو المصمم شال صفحته.</span><a class="dbtn" href="/">افتح على بابك</a></div></main>`;
  const designs = Array.isArray(d.designs) ? d.designs : [];
  const href = orderPath(d);
  const links = shareLinks(d.code);
  return `<main>
    <section class="hero">
      <div class="hero-top">
        ${d.photoUrl ? `<img class="avatar" src="${esc(d.photoUrl)}" alt="${esc(d.name)}">` : '<div class="avatar ph">✎</div>'}
        <div>
          <span class="eyebrow">مصمم على على بابك</span>
          <h1>${esc(d.name)}</h1>
          ${d.city ? `<p class="muted">${esc(d.city)}</p>` : ''}
        </div>
      </div>
      ${d.bio ? `<p class="bio">${esc(d.bio)}</p>` : ''}
      <div class="sharerow">
        <button type="button" class="sbtn" data-share="whatsapp" data-href="${esc(links.whatsapp)}">واتساب</button>
        <button type="button" class="sbtn" data-share="facebook" data-href="${esc(links.facebook)}">فيسبوك</button>
        <button type="button" class="sbtn" data-share="copy" data-href="${esc(links.url)}">انسخ اللينك</button>
      </div>
      <p class="copy-note" id="copyNote"></p>
    </section>
    <div class="sec-head"><h2>تصميماته</h2><span class="muted">${designs.length ? designs.length + ' تصميم' : ''}</span></div>
    ${designs.length ? `<section class="dgrid">${designs.map(x => designCardHTML(x, {esc, money, href})).join('')}</section>`
      : '<div class="empty"><b>لسه مفيش تصميمات معتمدة</b><span>أول ما تصميم يتعتمد هيظهر هنا.</span></div>'}
    <p class="foot-note">الطلب من تطبيق على بابك، والدفع كاش عند الاستلام. التصميم بيتطبع بعد الطلب.</p>
  </main>`;
}

export const CSS = `:root{--ink:#30251F;--muted:#7B6A5B;--green:#C9401D;--line:#EDDFCF;--paper:#FFF8EE}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:Cairo,system-ui,sans-serif;line-height:1.8}
header{max-width:880px;margin:auto;padding:20px;display:flex;align-items:center;justify-content:space-between;font-size:13px}
header img{width:124px;max-height:46px}main{max-width:840px;margin:0 auto;padding:4px 20px 32px}a{color:inherit;text-decoration:none}
.hero{border:1px solid var(--line);background:#fff;border-radius:24px;padding:24px;margin-bottom:16px}
.hero-top{display:flex;align-items:center;gap:16px}
.avatar{width:76px;height:76px;border-radius:22px;object-fit:cover;border:1px solid var(--line);flex-shrink:0}
.avatar.ph{display:flex;align-items:center;justify-content:center;font-size:30px;background:#eef4eb;color:var(--green)}
.eyebrow{font-size:12px;color:var(--green);font-weight:800}
h1{margin:2px 0;font-size:26px;line-height:1.4}.muted{color:var(--muted);font-size:13px;margin:2px 0}
.bio{font-size:14px;margin:14px 0 0;white-space:pre-line;color:#4b3a2e}
.sharerow{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.sbtn{border:1px solid var(--line);background:#fff;border-radius:12px;padding:9px 14px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;color:var(--ink)}
.sbtn:hover{border-color:var(--green);color:var(--green)}
.copy-note{font-size:12px;color:var(--muted);margin:8px 0 0;min-height:1px}
.sec-head{display:flex;align-items:baseline;justify-content:space-between;margin:18px 0 10px}.sec-head h2{font-size:17px;margin:0}
.dgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.dcard{border:1px solid var(--line);background:#fff;border-radius:20px;overflow:hidden;display:flex;flex-direction:column}
.dcard img,.dimg{width:100%;height:170px;object-fit:cover;display:block;background:#f3ece2}
.dimg{display:flex;align-items:center;justify-content:center;font-size:28px;color:var(--muted)}
.dbody{padding:12px 14px 14px;display:flex;flex-direction:column;gap:6px;flex:1}
.dbody h3{font-size:13.5px;margin:0;line-height:1.7}
.ddesc{font-size:12px;color:var(--muted);margin:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.drow{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-top:auto}
.drow b{font-size:14px;color:var(--green)}.dsizes{font-size:11.5px;color:var(--muted)}
.dbtn{display:block;text-align:center;border:1px solid var(--green);background:var(--green);color:#fff;border-radius:12px;padding:9px 12px;font-size:12.5px;font-weight:800;margin-top:8px}
.empty{border:1px solid var(--line);background:#fff;border-radius:20px;padding:28px;text-align:center;display:flex;flex-direction:column;gap:6px}
.empty b{font-size:15px}.empty span{font-size:12.5px;color:var(--muted)}.empty .dbtn{width:auto;align-self:center;padding-inline:22px}
.foot-note{font-size:11.5px;color:var(--muted);text-align:center;margin-top:20px}
footer{text-align:center;font-size:11px;color:var(--muted);padding:8px 20px 24px}
@media(max-width:540px){main{padding:2px 16px 26px}.hero{padding:20px;border-radius:20px}.avatar{width:62px;height:62px;border-radius:18px}h1{font-size:22px}
.dgrid{grid-template-columns:1fr;gap:12px}.dcard img,.dimg{height:200px}.dbody{padding:10px 12px 12px}}`;
