// معاينة صفحة «أدوات المسوق» بفيديو الشرح: بتبني marketer-tools-guide-review.html من نفس CSS index.html الحقيقي،
// وبترسم الصفحة من موديول marketer-tools.js نفسه ببيانات تجريبية (من غير Firebase).
// الاستخدام: node marketer-tools-guide-review.build.mjs   ثم افتح الصفحة، وزوّد ?open=1 عشان تشوف مشغل الفيديو.
import {readFileSync,writeFileSync} from 'node:fs';
const source=readFileSync('index.html','utf8');
const style=source.match(/<style>([\s\S]*?)<\/style>/)[1];
const version=(source.match(/marketer-tools\.js\?v=([\w.-]+)/)||[])[1]||'guide-1';
const nav=[['mk_dashboard','fa-chart-line','الرئيسية'],['mk_leads','fa-list-check','الليدز'],['mk_merchants','fa-shop','المحلات'],['mk_earnings','fa-sack-dollar','أرباحي'],['mk_tools','fa-bullhorn','أدواتي']]
  .map(([tab,icon,label])=>`<button class="nav-btn ${tab==='mk_tools'?'active':''}"><span style="position:relative"><i class="fa-solid ${icon}"></i></span><span>${label}</span></button>`).join('');

writeFileSync('marketer-tools-guide-review.html',`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>معاينة فيديو الشرح في أدوات المسوق</title>
<link rel="stylesheet" href="/app-fonts.css"><style>${style}</style><link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/redesign.css"><link rel="stylesheet" href="/admin-panel.css">
</head><body data-role="marketer" data-tab="mk_tools">
<div id="appRoot"><div id="appShell">
  <div id="topbar"><div class="tb-title">لوحة المسوّق<small>مرحبًا، محمد</small></div><button class="icon-btn" aria-label="وظايف"><i class="fa-solid fa-briefcase"></i></button><button class="icon-btn" aria-label="الإشعارات"><i class="fa-solid fa-bell"></i></button><button class="icon-btn" aria-label="تسجيل الخروج"><i class="fa-solid fa-arrow-right-from-bracket"></i></button></div>
  <main id="mainContent"></main>
  <nav id="bottomNav">${nav}</nav>
</div></div>
<div id="modalRoot" class="hidden"><div class="modal-backdrop" onclick="UI.closeModal()"></div><div class="modal-sheet" id="modalSheet"></div></div>
<div id="toast"></div>
<script type="module">
import {createMarketerTools} from '/marketer-tools.js?v=${version}';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S={profile:{referralCode:'MK-A7X2'},user:{uid:'mk1'},settings:{}};
const UI={toast(){},openModal(html){document.getElementById('modalSheet').innerHTML=html;document.getElementById('modalRoot').classList.remove('hidden');},closeModal(){document.getElementById('modalRoot').classList.add('hidden');document.getElementById('modalSheet').innerHTML='';}};
window.UI=UI;
const T=createMarketerTools({state:()=>S,ui:UI,escape:esc,callBackend:async()=>({})});
window.MarketerTools=T;
document.getElementById('mainContent').innerHTML=T.render();
if(new URLSearchParams(location.search).get('open')==='1') T.openGuide();
</script></body></html>`);
console.log('wrote marketer-tools-guide-review.html');
