// طلب انضمام الموظف من لينك الفريق (?shop=) لازم يوصل لصاحب النشاط ويظهر في «فريق المحل»
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as Shop from './shop.js';
import * as Q from './queue.js';
import * as TJ from './team-join.js';
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
const sw=readFileSync('sw.js','utf8');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Services={isShopType:m=>!!m&&['حلاقة رجالي','صالون تجميل وميك أب'].includes(m.activityType),cairoNow:()=>({date:'2026-12-05'})};
const cut=(a,b)=>{const i=html.indexOf(a);assert.ok(i>0,'مفيش '+a);const j=html.indexOf(b,i);assert.ok(j>i);return html.slice(i,j);};

// (1) صفحة الدعوة: العميل الجديد بيتبعتله طلب انضمام لصاحب النشاط بدل ما يتقاله سجّل بس
const redeem=cut('async function tjRedeem(){','async function tjLoadMine(){');
assert.ok(redeem.includes('tjSendJoin(inv.code)'),'بيستخدم دالة واحدة لإرسال الطلب');
const cust=redeem.slice(redeem.indexOf("toUpperCase()==='CUSTOMER'"),redeem.indexOf("toUpperCase()==='MERCHANT'"));
assert.ok(/const sent=await tjSendJoin\(inv\.code\);/.test(cust),'الطلب بيتبعت قبل الرسالة للعميل');
assert.ok(cust.includes('سجّل كحلاق الأول'),'ورسالة «سجّل كحلاق» فضلت');
assert.ok(cust.includes("sent?'"),'والرسالة بتقول إن الطلب وصل');

// (2) الدالة نفسها: teamJoins PENDING بالكود، وتنبيه لصاحب النشاط
const send=cut('async function tjSendJoin(code){','async function tjLoadMine(){');
assert.ok(send.includes("setDoc(doc(db,'teamJoins'"),'بيكتب في teamJoins');
assert.ok(send.includes("status:'PENDING'"),'الحالة PENDING');
assert.ok(send.includes('createdAt:serverTimestamp()'),'والوقت من السيرفر زي ما القواعد بتشترط');
assert.ok(send.includes("pushNotification('MERCHANT',sh.merchantId"),'وبينبّه صاحب النشاط');
assert.ok(send.includes("teamJoinEnabled!==true"),'وبيحترم مفتاح الميزة');
assert.ok(send.includes('S.profile.merchantId===sh.merchantId'),'ومابيبعتش طلب لنفسه');

// (3) شاشة «فريق المحل»: بتعرض طلبات الموظفين من teamJoins مع قبول/رفض
const slice=(src,a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('slice '+a);return src.slice(i,j);};
const src=slice(html,'/* ===== «فريق المحل»','function shopProviderCard(){')+'\n'
  +slice(html,'function queueShopHTML(opts={}){','// نقل زبون مستني لكرسي تاني')+'\n'
  +slice(html,'function tjLabelHTML(){','function loadShopData(')+'\n'
  +slice(html,'function shopProviderCard(){','window.svcAdd=')+'\n'
  +'window.__t={shopTeamTab,shopTeamHTML};';
function run(S){
  const c={S,Shop,Q,Services,esc,TJ:{...TJ,loadInvite:()=>null},teamOn:()=>true,shopsOn:()=>true,subOk:m=>!!m&&(m.subEndsAt||0)>Date.now(),queueSubShop:()=>{},UI:{toast(){}},go(){},document:{getElementById:()=>null},setDoc:async()=>{},db:{},nowMs:()=>0,pushNotification:async()=>{},location:{search:''},localStorage:{getItem:()=>null},copyText(){},encodeURIComponent,URLSearchParams,Math,Date,Number,String,console};
  c.window=c; vm.createContext(c); vm.runInContext(src,c); return c.window.__t;
}
const MER='merch_shop01';
const base={role:'merchant',subEndsAt:0,myMerchant:{id:MER,activityType:'حلاقة رجالي',businessName:'صالون حلاقه'},profile:{merchantId:MER},myShop:{status:'ACTIVE',code:'ST-AB12CD',merchantId:MER},myChair:null,shopChairsMine:[],settings:{queueEnabled:false},qShopT:[],qShopC:{},qShopN:{},teamCount:{active:1},teamJoinsMine:[],svcDraft:[]};

// صاحب المحل عنده طلب موظف مستني + موظف اتوافق عليه
const withJoins=run({...base,teamJoinsMine:[{id:MER+'_u1',name:'محمود',status:'PENDING'},{id:MER+'_u2',name:'كريم',status:'ACTIVE'},{id:MER+'_u3',name:'مرفوض',status:'REJECTED'}]});
const out=withJoins.shopTeamHTML();
assert.match(out,/طلبات الموظفين \(1\)/,'عنوان طلبات الموظفين بعدد المستني');
assert.match(out,/محمود/,'اسم اللي مستني');
assert.match(out,/مستني موافقتك/,'وحالته');
assert.ok(out.includes(`tjApprove('${MER}_u1')`),'زرار قبول للطلب');
assert.ok(out.includes(`tjRemove('${MER}_u1')`),'وزرار رفض');
assert.match(out,/كريم/,'الموظف اللي اتوافق عليه');
assert.ok(out.includes(`tjRemove('${MER}_u2')`),'وزرار شيل للموظف');
assert.equal(out.includes('مرفوض'),false,'المرفوض مايظهرش');
assert.match(out,/الموظف بيشتغل بحساب مقدم خدمة/,'سطر بيوضح إن الكرسي محتاج حساب مقدم خدمة');

// من غير طلبات: مفيش قسم زيادة
assert.equal(run({...base}).shopTeamHTML().includes('طلبات الموظفين'),false,'القسم مايظهرش لو مفيش طلبات');

// (4) شارة التاب بتعد طلبات الموظفين كمان
assert.match(html,/Shop\.pendingChairs\(S\.shopChairsMine\|\|\[\],S\.profile\.merchantId\)\.length\+\(S\.teamJoinsMine\|\|\[\]\)\.filter\(x=>x\.status==='PENDING'\)\.length/,'الشارة بتجمع طلبات الكراسي وطلبات الموظفين');

// (5) نسخة الكاش اتزودت
assert.match(sw,/const CACHE='alababak-services-v\d+';/,'نسخة الكاش متعرّفة');
console.log('team-joins-owner: OK');
