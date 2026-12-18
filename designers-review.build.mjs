// معاينة قسم المصممين (قسم مستقل) ببيانات تجريبية ومن غير Firebase.
// بيبني designers-review.html من نفس CSS وملفات القسم الحقيقية: designers.js + designer-page.js.
import {readFileSync, writeFileSync} from 'node:fs';
import * as D from './designers.js';
import * as P from './designer-page.js';

const source = readFileSync('index.html', 'utf8');
const style = source.match(/<style>([\s\S]*?)<\/style>/)[1];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const money = n => Math.round((Number(n) || 0) * 100) / 100 ? Math.round((Number(n) || 0) * 100) / 100 + ' ج.م' : '0 ج.م';

// صورة تصميم وهمية: مربع رمادي بسيط (مفيش صور حقيقية في المعاينة)
const shot = (label, tone) => 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="${tone}"/><text x="150" y="160" font-family="sans-serif" font-size="26" fill="#fff" text-anchor="middle">${label}</text></svg>`);

const profile = {uid: 'u1', name: 'أحمد سمير', phone: '01012345678', city: 'الجيزة', bio: 'بصمم تيشيرتات وهوديز بطابع مصري — شغل بسيط وواضح.', code: 'ahmed-samir', status: D.STATUS.APPROVED, photoUrl: ''};
const designs = [
  {id: 'd1', title: 'قطة على السطوح', description: 'قطة بتقعد على سطوح القاهرة القديمة', imageUrl: shot('قطة', '#C9401D'), status: D.STATUS.APPROVED, price: 450, deposit: 225, designerShare: 50, sizesWanted: ['M', 'L', 'XL']},
  {id: 'd2', title: 'كوباية شاي', description: 'كوباية شاي على ترابيزة قهوة بلدي', imageUrl: shot('شاي', '#2F6B3A'), status: D.STATUS.PENDING, sizesWanted: ['S', 'M', 'L']},
  {id: 'd3', title: 'توك توك', description: 'توك توك ملوّن في شوارع المحروسة', imageUrl: shot('توك توك', '#7B6A5B'), status: D.STATUS.REJECTED},
];
const sold = {design_d1: 7, design_d1_hoodie: 3};

const view = (name) => {
  if (name === 'intro') return D.introHTML({esc, money}) + `
    <div class="card" style="margin-bottom:14px"><b style="font-size:15px"><i class="fa-solid fa-user-plus" style="color:var(--teal)"></i> سجّل كمصمم</b>
      <div class="field" style="margin-top:10px"><label>اسمك</label><input value="أحمد سمير"></div>
      <div class="field"><label>رقم الموبايل</label><input value="01012345678" dir="ltr"></div>
      <div class="field"><label>المحافظة / المدينة</label><input value="الجيزة"></div>
      <div class="field"><label>نبذة قصيرة</label><textarea rows="3">بصمم تيشيرتات وهوديز بطابع مصري</textarea></div>
      <div class="field"><label>صورتك (اختياري)</label><input type="file"></div>
      <div class="field"><label>لينك صفحتك</label><div style="display:flex;align-items:center;gap:6px;direction:ltr"><span style="font-size:12.5px;color:var(--ink-soft)">3alababk.com/d/</span><input value="ahmed-samir" style="flex:1;min-width:0"></div></div>
      <button class="btn btn-primary">سجّل كمصمم</button>
    </div>`;
  if (name === 'pending') return D.statusCardHTML({esc, profile: {...profile, status: D.STATUS.PENDING}}) + D.introHTML({esc, money});
  if (name === 'panel') {
    const stats = D.summaryOf(designs, sold);
    return D.profileCardHTML({esc, profile, share: 'حصة القطعة بتتحدد من الإدارة وقت اعتماد كل تصميم، وبتتحسب على القطع اللي اتباعت.'})
      + D.statsHTML({esc, money, stats})
      + `<div class="row-between" style="margin:6px 0 10px"><h3 style="font-size:15px;margin:0">تصميماتي</h3><button class="btn btn-primary btn-sm" style="width:auto">ارفع تصميم</button></div>`
      + D.designsListHTML({esc, money, designs, soldById: sold});
  }
  if (name === 'upload') return D.uploadFormHTML({esc});
  if (name === 'public') return P.bodyHTML({...profile, designs: designs.filter(d => d.status === D.STATUS.APPROVED).map(d => D.publicDesign(d))}, {esc, money});
  return '';
};

const publicShell = body => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>معاينة صفحة المصمم العامة</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>${P.CSS}</style></head><body>
<header><a class="brand-link" href="/" aria-label="على بابك"><img src="/logo.svg" alt="على بابك"></a><a class="muted" href="/">الرئيسية</a></header>
${body}
<footer>على بابك — اطلب اللي محتاجه، وإحنا نوصّله لحد بابك</footer>
</body></html>`;

const appShell = body => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>معاينة قسم المصممين</title>
<link rel="stylesheet" href="/app-fonts.css?v=fonts-1"><link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/redesign.css"><link rel="stylesheet" href="/admin-panel.css"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"><style>${style}</style>
<style>#mainContent{padding-bottom:40px}.reviewbar{position:sticky;top:0;z-index:50;background:#111;color:#fff;font:12px system-ui;padding:7px 10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}.reviewbar b{font-weight:700}.reviewbar a{color:#fff;background:#333;border-radius:8px;padding:4px 8px;text-decoration:none;font-size:11.5px}.reviewbar a.on{background:#1e9e5a}</style>
</head><body data-role="customer" data-tab="designers">
<div class="reviewbar"><b>معاينة ببيانات تجريبية — مش الموقع الحقيقي</b><a href="?view=intro">قبل التسجيل</a><a href="?view=pending">مستني الموافقة</a><a href="?view=panel">شاشة المصمم</a><a href="?view=upload">رفع تصميم</a><a href="?view=public">صفحته العامة</a></div>
<div id="appRoot"><div id="appShell"><main id="mainContent"><div class="section-head"><h3>قسم المصممين</h3></div>${body}</main></div></div>
<script>document.querySelectorAll('.reviewbar a').forEach(a=>{if(a.getAttribute('href')==='?view='+new URLSearchParams(location.search).get('view'))a.classList.add('on');});</script>
</body></html>`;

const which = process.argv[2] || 'all';
const views = ['intro', 'pending', 'panel', 'upload', 'public'];
for (const v of views) {
  if (which !== 'all' && which !== v) continue;
  const html = v === 'public' ? publicShell(view(v)) : appShell(view(v));
  writeFileSync('designers-' + v + '-review.html', html);
}
if (which === 'all') writeFileSync('designers-review.html', appShell(view('panel')));
console.log('built designers-review pages');
