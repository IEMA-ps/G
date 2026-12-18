// معاينة قبل/بعد لسعر الهودي في «فكرة»: شاشة الأدمن (كارت سعر الهودي + تصميم معتمد) وشاشة العميل (منتج الهودي + العربون).
// بتبني hoodie-price-review.html من نفس CSS وملفات index.html الحقيقية، ومن غير Firebase.
// ?v=old بيوري الأرقام القديمة (750 / 450)، وأي حاجة تانية بتوري الجديدة (600 = 500 + 100).
import {readFileSync,writeFileSync} from 'node:fs';
const source=readFileSync('index.html','utf8');
const style=source.match(/<style>([\s\S]*?)<\/style>/)[1];

writeFileSync('hoodie-price-review.html',`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>معاينة سعر الهودي — فكرة</title>
<link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/redesign.css"><link rel="stylesheet" href="/product-list.css"><style>${style}</style>
<style>#mainContent{padding-bottom:40px}.pv-badge{display:inline-block;font-size:11.5px;font-weight:800;padding:3px 10px;border-radius:999px;background:var(--teal-tint);color:var(--teal)}
.pv-old{background:#fdecec;color:#b3261e}</style>
</head><body data-role="admin">
<div id="appRoot"><div id="appShell">
  <div id="topbar"><div class="tb-title">سعر الهودي في فكرة<small id="tbSub">معاينة ببيانات تجريبية</small></div></div>
  <main id="mainContent"></main>
</div></div>
<script type="module">
import * as Designs from '/designs.js';
import {productRow} from '/product-list.js';
const old=new URLSearchParams(location.search).get('v')==='old';
const fmtMoney=n=>{const v=Math.round((Number(n)||0)*100)/100;return v.toLocaleString('ar-EG',{maximumFractionDigits:Number.isInteger(v)?0:2})+' ج.م';};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// الأرقام: القديمة من النسخة اللي قبل التغيير، والجديدة من designs.js نفسه
const hoodie=old?{price:750,deposit:450,base:null,share:null}:{price:Designs.HOODIE_DEFAULT_PRICE,deposit:Designs.HOODIE_DEFAULT_DEPOSIT,base:Designs.HOODIE_BASE_PRICE,share:Designs.HOODIE_MARKETER_SHARE};
const note=old
  ? 'الهودي بينزل بسعره لوحده: <b>'+fmtMoney(750)+'</b> وعربونه <b>'+fmtMoney(450)+'</b> لكل المقاسات — لأن تكلفة المطبعة للهودي 570.'
  : 'الهودي بينزل بسعره لوحده: <b>'+fmtMoney(hoodie.price)+'</b> = '+fmtMoney(hoodie.base)+' أساسي + '+fmtMoney(hoodie.share)+' للمسوق، وعربونه <b>'+fmtMoney(hoodie.deposit)+'</b> لكل المقاسات — وتكلفة المطبعة 570.';
const design={id:'d1',title:'نسر',designerName:'سارة',price:450,deposit:225,sizes:{S:450,M:450,L:450}};
const adminCard=\`
  <div class="section-head"><h3>شاشة الأدمن — تصميمات المصممين</h3></div>
  \${old?'':\`<div class="card" style="margin-bottom:12px"><div class="row-between" style="gap:8px;flex-wrap:wrap"><div><b style="font-size:14px">سعر الهودي في المتجر</b><span style="display:block;font-size:12px;color:var(--ink-soft)">\${fmtMoney(hoodie.price)} = \${fmtMoney(hoodie.base)} أساسي + \${fmtMoney(hoodie.share)} للمسوق · العربون \${fmtMoney(hoodie.deposit)}</span></div><button class="btn btn-primary btn-sm" style="width:auto">حدّث منتجات الهودي</button></div><p style="font-size:11.5px;color:var(--ink-soft);margin:8px 0 0">الزرار بيحفظ السعر الجديد على كل تصميم معتمد ويحدّث منتج الهودي في «فكرة». سعر التيشيرت والمقاسات بتاعته ما بيتغيروش.</p></div>\`}
  <div class="card" style="margin-bottom:12px">
    <div style="display:flex;gap:10px;align-items:center"><img src="/img/mockups/nasr-hoodie.jpg" alt="" style="width:48px;height:48px;border-radius:10px;object-fit:cover"><div><b style="font-size:14px">\${esc(design.title)}</b><span style="display:block;font-size:12px;color:var(--ink-soft)">المصمم: \${esc(design.designerName)}</span></div></div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      <div class="field" style="flex:1;min-width:120px;margin:0"><label>السعر</label><input type="number" value="450" readonly></div>
      <div class="field" style="flex:1;min-width:120px;margin:0"><label>العربون</label><input type="number" value="225" readonly></div>
    </div>
    <p style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 0">\${note}</p>
  </div>\`;

const p={id:'design_d1_hoodie',title:'نسر',price:hoodie.price,deposit:hoodie.deposit,stock:100,isActive:true,isNew:false,isPopular:false,imageUrl:'/img/mockups/nasr-hoodie.jpg',discountPercent:0,oldPrice:null};
const customerCard=\`
  <div class="section-head"><h3>شاشة العميل — منتج الهودي والعربون</h3></div>
  \${productRow({p,category:{iconEmoji:'🧥'},priceHtml:'<span class="price">'+fmtMoney(hoodie.price)+'</span>'})}
  <div class="hint-box" style="margin:12px 0"><b>عربون \${fmtMoney(hoodie.deposit)}</b> بيتدفع قبل الطباعة، والباقي كاش عند الاستلام.<br><span style="font-size:12px">التحصيل على رقم الدعم 01067666047</span></div>\`;

document.getElementById('mainContent').innerHTML=\`
  <div class="card" style="margin-bottom:14px">
    <div class="row-between"><b style="font-size:15px">\${old?'قبل':'بعد'}</b><span class="pv-badge \${old?'pv-old':''}">\${old?'750 / 450':'600 = 500 + 100'}</span></div>
    <p style="font-size:12.5px;line-height:1.9;margin:8px 0 0">\${old?'سعر الهودي الافتراضي 750 ج.م والعربون 450 ج.م.':'سعر الهودي 600 ج.م = 500 أساسي + 100 حصة المسوق، والعربون 360 ج.م. سعر التيشيرت ما اتغيرش.'}</p>
  </div>
  \${adminCard}\${customerCard}\`;
</script></body></html>`);
console.log('wrote hoodie-price-review.html');
