// معاينة تاب «ليدز الإرسال» بقسم المدرسين الجديد: بيبني admin-leads-review.html
// من نفس CSS ودالة الصفحة الحقيقية (lead-list.js) ومن غير Firebase.
import {readFileSync,writeFileSync} from 'node:fs';
import {TEACHER_LEADS} from './lead-seed-teachers.js';
import {leadsPageHTML, leadUploadHTML} from './lead-list.js';

const source=readFileSync('index.html','utf8');
const style=source.match(/<style>([\s\S]*?)<\/style>/)[1];

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// صفوف قديمة (باحثين ومسوقين) عشان يبان إن الأقسام القديمة زي ما هي
const older=[
  {id:'j1',kind:'job',name:'عمر عبدالله',field:'مبيعات',gov:'القاهرة',area:'مدينة نصر',phone:'01287879747',message:'مساء الخير يا عمر — على بابك فيه وظايف…',status:'sent',sent:true,sentAt:Date.now()-36e5},
  {id:'j2',kind:'job',name:'سارة محمد',field:'تعليم',gov:'الجيزة',area:'6 أكتوبر',phone:'01111882796',message:'مساء الخير يا سارة — على بابك فيه وظايف…',status:'new',sent:false,sentAt:0},
  {id:'m1',kind:'marketer',name:'محمود صالح',field:'تسويق',gov:'الجيزة',area:'الشيخ زايد',phone:'01019368935',message:'مساء الخير يا محمود — تحب تبقى مسوق مع على بابك؟…',status:'interested',sent:true,sentAt:Date.now()-864e5}
];
// حالات تجريبية على أول صفين مدرسين عشان يبان عمود الحالة شغال
const teachers=TEACHER_LEADS.map((r,i)=>i===0?{...r,status:'sent',sent:true,sentAt:Date.now()-2*36e5}:i===1?{...r,status:'interested',sent:true,sentAt:Date.now()-864e5}:{...r,status:'new',sent:false,sentAt:0});
const rows=[...teachers,...older];

writeFileSync('admin-leads-review.html',`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>معاينة ليدز الإرسال — قسم المدرسين</title>
<link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/redesign.css"><link rel="stylesheet" href="/admin-panel.css"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"><style>${style}</style>
<style>#mainContent{padding-bottom:40px}.lead-review-note{margin:0 0 12px}</style>
</head><body data-role="admin" data-tab="a_mk_all_leads">
<div id="appRoot"><div id="appShell">
  <div id="topbar"><div class="tb-title">ليدز الإرسال<small id="tbSub">معاينة ببيانات الشيت — مش الموقع الحقيقي</small></div></div>
  <main id="mainContent"></main>
</div></div>
<script type="module">
import {leadsPageHTML, leadUploadHTML} from '/lead-list.js?v=leads-2';
const rows=${JSON.stringify(rows)};
const esc=${esc.toString()};
const q=new URLSearchParams(location.search);
const screen=q.get('screen')||'leads';
const head='<header class="admin-page-heading"><div><p>الإدارة / النمو</p><h1>ليدز الإرسال</h1></div><span class="admin-access">إدارة الموقع</span></header>';
const note='<div class="hint-box lead-review-note"><i class="fa-solid fa-circle-info"></i> قسم «مدرسين» جديد جنب «باحث عن شغل» و«مسوق»: نفس الأعمدة ونفس فلتر النوع والمحافظة، وكل صف ليه حالة (اتبعت/رد/مهتم/مكالمة/اتسجل/رفض).</div>';
let body='';
if(screen==='upload'){
  body=leadUploadHTML({kind:'teacher',esc,info:'25 صف جاهز للحفظ (مستر محمود الشريف، مس مريم الويشي، مستر عادل فتحي…)'});
}else if(screen==='empty'){
  body=leadsPageHTML({rows:[...rows.filter(r=>r.kind!=='teacher')],filters:{kind:'teacher'},status:'ready',esc,seedCount:25});
}else{
  body=leadsPageHTML({rows,filters:{kind:'teacher'},status:'ready',esc,seedCount:0});
}
document.getElementById('mainContent').innerHTML=head+note+body;
</script></body></html>`);
console.log('wrote admin-leads-review.html');
