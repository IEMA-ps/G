// معاينة قبل/بعد لأكواد المسوقين القصيرة: شاشة الأدمن (متابعة شغل المسوقين) ولوحة المسوق.
// بتبني marketer-code-review.html من نفس CSS ودوال index.html الحقيقية، ومن غير Firebase.
import {readFileSync,writeFileSync} from 'node:fs';
const source=readFileSync('index.html','utf8');
const style=source.match(/<style>([\s\S]*?)<\/style>/)[1];

const long={name:'Mohamed',code:'MK-C7SWEBV3RYFNRXVWDDKY4RXBTJV2',total:0,sent:0,left:0,lastSentAt:0};
const short={name:'Mohamed',code:'A7K2P9',total:0,sent:0,left:0,lastSentAt:0};
const others=[{name:'Ahmed',code:'02FVK1',total:12,sent:9,left:3,lastSentAt:Date.now()-36e5},{name:'Sara',code:'4NHOZ2',total:5,sent:5,left:0,lastSentAt:Date.now()-864e5}];

writeFileSync('marketer-code-review.html',`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>معاينة أكواد المسوقين</title>
<link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/redesign.css"><link rel="stylesheet" href="/admin-panel.css"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"><style>${style}</style>
<style>#mainContent{padding-bottom:40px}</style>
</head><body data-role="admin" data-tab="a_mk_leads">
<div id="appRoot"><div id="appShell">
  <div id="topbar"><div class="tb-title">متابعة المسوقين<small id="tbSub">معاينة ببيانات تجريبية</small></div></div>
  <main id="mainContent"></main>
</div></div>
<script type="module">
import * as MkPubMod from '/marketer-publisher.js?v=mkpub-1';
import {renderMarketerGrowth} from '/marketer-tools.js?v=growth-review-1';
const long=${JSON.stringify(long)},short=${JSON.stringify(short)},others=${JSON.stringify(others)};
const q=new URLSearchParams(location.search);
const screen=q.get('screen')||'admin';
const shortCode=q.get('v')==='short';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const me=shortCode?short:long;
if(screen==='admin'){
  const entries=[me,...others];
  document.getElementById('mainContent').innerHTML='<header class="admin-page-heading"><div><p>الإدارة / النمو</p><h1>متابعة المسوقين</h1></div><span class="admin-access">إدارة الموقع</span></header>'
    +'<div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-circle-info"></i> متابعة شغل المسوقين على مساعد النشر ٢: عدد الليدز، اللي اتبعت، الفاضل، وآخر نشاط.</div>'
    +MkPubMod.adminListHTML({entries,filter:'ALL',dataStatus:'ready'});
}else{
  document.body.dataset.role='marketer';document.body.dataset.tab='mk_dashboard';
  document.getElementById('topbar').innerHTML='<div class="tb-title">حسابي<small>مسوّق · على بابك</small></div>';
  document.getElementById('mainContent').innerHTML=renderMarketerGrowth({profile:{referralCode:me.code},mkGrowthLoad:{merchants:'ready',subscriptions:'ready'},mkMerchants:[],mkSubs:[],user:{uid:'mk1'}},esc);
}
</script></body></html>`);
console.log('wrote marketer-code-review.html');
