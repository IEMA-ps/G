// معاينة مساعد النشر ٢ (صفحة المسوق + متابعة الأدمن) ببيانات تجريبية ومن غير Firebase.
// بيبني marketer-publisher-review.html من نفس CSS ودوال index.html الحقيقية.
import {readFileSync,writeFileSync} from 'node:fs';
const source=readFileSync('index.html','utf8');
const style=source.match(/<style>([\s\S]*?)<\/style>/)[1];

const rows=[
  {n:1,name:'بيتزا دهب',type:'مطعم',area:'مدينة نصر',phone:'201066739086',message:'أهلاً {الاسم}، أنا مسوّق من على بابك. بنعملك صفحة أونلاين لمحلك عليها منتجاتك وأسعارك، وإحنا بنوصّل والفلوس كاش عند الباب. تحب أوريك شكل الصفحة؟',sent:true,sentAt:Date.now()-26*60*1000},
  {n:2,name:'كشري عم فاروق',type:'مطعم',area:'مدينة نصر — مكرم عبيد',phone:'201001161699',message:'',sent:true,sentAt:Date.now()-21*60*1000},
  {n:3,name:'مكسراتي',type:'مكسرات',area:'مدينة نصر — المهدي بن بركة',phone:'201000486662',message:'',sent:false,sentAt:0},
  {n:4,name:'عطارة الدوران',type:'عطارة',area:'شبرا — ١٣٣ شارع شبرا',phone:'201044063634',message:'',sent:false,sentAt:0},
  {n:5,name:'OSCAR Pet Shop',type:'مستلزمات حيوانات',area:'مصر الجديدة',phone:'201203187777',message:'',sent:false,sentAt:0},
  {n:6,name:'صيدلية النور',type:'صيدلية',area:'الدقي',phone:'201012345678',message:'',sent:false,sentAt:0},
  {n:7,name:'حلاق الصفا',type:'حلاق',area:'فيصل',phone:'201112223334',message:'',sent:false,sentAt:0},
  {n:8,name:'سوبر ماركت الحي',type:'بقالة',area:'٦ أكتوبر — الحصري',phone:'201555667788',message:'',sent:false,sentAt:0}
];

const marketers=[
  {_id:'mk1',role:'MARKETER',firstName:'محمود',lastName:'عوض',referralCode:'MK-MAHMOUD'},
  {_id:'mk2',role:'MARKETER',firstName:'أحمد',lastName:'يحيى',referralCode:'MK-AHMED'},
  {_id:'mk3',role:'MARKETER',firstName:'سامي',lastName:'عبد الله',referralCode:'MK-SAMY'},
  {_id:'mk4',role:'MARKETER',firstName:'هبة',lastName:'سعيد',referralCode:'MK-HEBA'}
];
const sheets={
  mk1:{rows,updatedAt:Date.now()},
  mk2:{rows:[{n:1,name:'مطعم البركة',type:'مطعم',area:'المهندسين',phone:'201222333444',message:'',sent:true,sentAt:Date.now()-3*3600*1000},{n:2,name:'كافيه سمارت',type:'كافيه',area:'الدقي',phone:'201000111222',message:'',sent:false}],updatedAt:Date.now()-3*3600*1000},
  mk3:{rows:[]},
  mk4:{rows:[{n:1,name:'بقالة الحرية',type:'بقالة',area:'شبرا',phone:'201000999888',message:'',sent:false}]}
};

writeFileSync('marketer-publisher-review.html',`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>معاينة مساعد النشر ٢</title>
<link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/redesign.css"><link rel="stylesheet" href="/admin-panel.css"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"><style>${style}</style>
<style>#mainContent{padding-bottom:120px}</style>
<style>.reviewbar{position:sticky;top:0;z-index:50;background:#111;color:#fff;font:13px system-ui;padding:8px 12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}.reviewbar b{font-weight:700}.reviewbar a{color:#fff;background:#333;border-radius:8px;padding:5px 9px;text-decoration:none;font-size:12px}.reviewbar a.on{background:#1e9e5a}</style>
</head><body data-role="marketer" data-tab="mk_dashboard">
<div class="reviewbar"><b>معاينة ببيانات تجريبية — مش الموقع الحقيقي</b><a id="l-mk" href="?view=marketer">صفحة المسوق</a><a id="l-empty" href="?view=empty">من غير شيت</a><a id="l-admin" href="?view=admin">متابعة الأدمن</a></div>
<div id="appRoot"><div id="appShell">
  <div id="topbar"><div class="tb-title">حسابي<small id="tbSub">مسوّق · على بابك</small></div></div>
  <main id="mainContent"></main>
  <nav id="bottomNav" aria-label="أقسام المسوق"></nav>
</div></div>
<div id="modalRoot" class="hidden"><div class="modal-backdrop" onclick="UI.closeModal()"></div><div id="modalSheet" class="modal-sheet"></div></div>
<script type="module">
import * as MkPubMod from './marketer-publisher.js';
import {adminNavigation} from './admin-panel.js';
const rows=${JSON.stringify(rows)};
const marketers=${JSON.stringify(marketers)};
const sheets=${JSON.stringify(sheets)};
const view=new URLSearchParams(location.search).get('view')||'marketer';
document.querySelectorAll('.reviewbar a').forEach(a=>a.classList.toggle('on',a.getAttribute('href').includes('view='+view)));
window.UI={openModal:html=>{document.getElementById('modalSheet').innerHTML=html;document.getElementById('modalRoot').classList.remove('hidden');},closeModal:()=>document.getElementById('modalRoot').classList.add('hidden'),toast:msg=>alert('معاينة فقط: '+msg)};
window.MkPub={openNext(){},openRow(){},markSent(){},download(){},toggleReplace(){},importSheet(){},ensureTimer(){}};
window.setMkLeadFilter=k=>{location.search='?view=admin&filter='+k;};
window.openMkLeadDetail=id=>{const entry=MkPubMod.adminSummary(marketers,sheets).find(e=>e.id===id);UI.openModal('<div class="modal-head"><h3>ليدز المسوّق</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>'+MkPubMod.adminDetailHTML(entry,(sheets[id]||{}).rows||[]));};
window.openMkLeadUpload=id=>{const entry=MkPubMod.adminSummary(marketers,sheets).find(e=>e.id===id);UI.openModal('<div class="modal-head"><h3>شيت ليدز المسوّق</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>'+MkPubMod.adminUploadHTML(entry));};
window.MkPubAdmin={preview(){const ta=document.getElementById('mkLeadUpload'),el=document.getElementById('mkLeadCount');if(!ta||!el)return;const parsed=MkPubMod.parseSheet(ta.value);const m=MkPubMod.mergeRows((sheets[ta.dataset.uid]||{}).rows||[],parsed.rows);el.textContent=parsed.rows.length+' صف في الشيت: '+m.added+' جديد، '+m.updated+' موجود هيفضل بحالته'+(parsed.bad.length?'، '+parsed.bad.length+' رقم اتجاهل':'')+'. الإجمالي بعد الحفظ '+m.rows.length+' ليد.';},readFile(){},save(){alert('معاينة فقط — مفيش حفظ');}};
const mkNav=()=>[['mk_dashboard','fa-chart-line','الرئيسية'],['mk_merchants','fa-shop','محلاتي'],['mk_earnings','fa-sack-dollar','أرباحي'],['mk_tools','fa-bullhorn','أدواتي']].map(([t,i,l])=>'<button class="nav-btn '+(t==='mk_dashboard'?'active':'')+'"><i class="fa-solid '+i+'"></i><span>'+l+'</span></button>').join('');
function render(){
  if(view==='admin'){
    document.body.dataset.role='admin'; document.body.dataset.tab='a_mk_leads';
    document.getElementById('topbar').innerHTML='<div class="tb-title">متابعة المسوقين<small>معاينة فقط</small></div>';
    document.getElementById('bottomNav').innerHTML=adminNavigation('a_mk_leads',true,{});
    const filter=new URLSearchParams(location.search).get('filter')||'ALL';
    const entries=MkPubMod.adminSummary(marketers,sheets);
    document.getElementById('mainContent').innerHTML='<header class="admin-page-heading"><div><p>الإدارة / النمو</p><h1>متابعة المسوقين</h1></div><span class="admin-access">إدارة الموقع</span></header>'
      +'<div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-circle-info"></i> متابعة شغل المسوقين على مساعد النشر ٢: عدد الليدز، اللي اتبعت، الفاضل، وآخر نشاط. الشاشة دي متابعة شغل بس — مفيش أرقام فلوس أو عمولات هنا.</div>'
      +MkPubMod.adminListHTML({entries,filter});
    return;
  }
  document.body.dataset.role='marketer'; document.body.dataset.tab='mk_dashboard';
  document.getElementById('bottomNav').innerHTML=mkNav();
  const list=view==='empty'?[]:rows;
  document.getElementById('mainContent').innerHTML=MkPubMod.publisherHTML({rows:list,code:'MK-MAHMOUD',now:Date.now()})
    +'<div class="hint-box">تحت الكارت ده باقي صفحة المسوق زي ما هي (المستوى، الأرقام، أدواتك التسويقية).</div>';
}
render();
const params=new URLSearchParams(location.search);
const openId=params.get('open');
if(openId) openMkLeadDetail(openId);
const uploadId=params.get('upload');
if(uploadId){openMkLeadUpload(uploadId);
  if(params.get('demo')){const ta=document.getElementById('mkLeadUpload');ta.dataset.uid=uploadId;ta.value='الاسم\\tالنوع\\tالمنطقة\\tالرقم\\tالرسالة\\nحلاق الصفا\\tحلاق\\tفيصل\\t01112223334\\t\\nبقالة الحرية\\tبقالة\\tشبرا\\t01000999888\\t\\nبيتزا دهب\\tمطعم\\tمدينة نصر\\t01066739086\\t';MkPubAdmin.preview();}}
</script></body></html>`);
console.log('wrote marketer-publisher-review.html');
