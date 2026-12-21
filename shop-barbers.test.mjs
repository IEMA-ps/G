// كروت الحلاقين في صفحة المحل: كل حلاق كارت بحالته وطابوره، والزبون ياخد دور عنده، وأكتر من زبون عند نفس الحلاق.
// صاحب المحل بيشوف نفس الكروت + يوقف/يرجّع الحلاق + يفتح طابوره.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as Q from './queue.js';
import * as Shop from './shop.js';
import * as QP from './queue-presence.js';
import * as QueuePay from './queue-pay.js';
import * as ShopReport from './shop-report.js';
import * as Staff from './staff-attendance.js';
import * as QueuePayout from './queue-payout.js';
import * as FeatureFlags from './feature-flags.js';

const h=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(h.includes('function shopBarbersHTML(m){'),'كروت الحلاقين موجودة');
assert.ok(h.includes('shopBarbersHTML(m);')||h.includes('const barbers=shopBarbersHTML(m)'),'صفحة المحل بتستخدمها');
assert.ok(h.includes('if(S._shopCardsMid===m.id) return \'\';'),'لوحة الزبون القديمة مبتتكررش تحت الكروت');
assert.ok(h.includes("doc(db,'serviceItems',b)")&&h.includes("RD.get(k,RD_TTL.chairSvc)"),'خدمات كل حلاق بتتحمّل لكارته (من الكاش لو موجود)');
assert.ok(h.includes("window.shopAnyChair=mid=>{"),'زرار «أي حلاق متاح» موجود');
assert.ok(!h.includes('onchange="S.qSvc'),'handlers لازم window.*');

const D=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
const src=h.slice(h.indexOf('function shopMonthCard('),h.indexOf('window.shopChairOpen='));
const mk=({role='CUSTOMER',uid='u1',paused=false,away=false,items=true,shopItems=true,queue=true,tickets=[],open=null,myMerchantId=null})=>{
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const S={settings:{queueEnabled:true},user:uid?{uid}:null,role,myMerchant:myMerchantId?{id:myMerchantId}:null,activeMerchantId:'SHOP',
    shopPub:{SHOP:{items:shopItems?[{name:'حلاقة رجالي',minutes:30}]:[]},b1:{items:items?[{name:'حلاقة دجق',minutes:15}]:[]},b2:{items:[{name:'حلاقة أطفال',minutes:20}]},
      },qShopT:tickets,qShopC:away?{b1:{presence:'away'}}:paused?{b1:{paused:true}}:{},qShopN:{},qOpenChair:open};
  const c={S,Shop,Q,QP,QueuePay,ShopReport,Staff,QueuePayout,FeatureFlags,merchantSubOk:()=>true,doc:(db,col,id)=>({col,id}),getDoc:async()=>({exists:()=>false,data:()=>({})}),Services:{isShopType:()=>true,cairoNow:()=>({date:D})},shopsOn:()=>true,queueSubShop(){},queueAlertHTML:()=>'',esc,render(){},fmtMoney:v=>String(v)+' ج.م',db:{},collection:()=>({}),query:()=>({}),where:()=>({}),onSnapshot:(q,cb)=>{ if(S._paySnap) cb({docs:Object.entries(S._paySnap).map(([id,v])=>({id,data:()=>v}))}); return()=>{}; },Math,Date,Number,String,console,document:{getElementById:()=>null}};
  c.window=c; vm.createContext(c);
  vm.runInContext(src,c);
  const m={id:'SHOP',businessName:'صالون حلاقه'};
  S.shopPub.SHOP.chairs=[{barberId:'b1',name:'محمود'},{barberId:'b2',name:'كريم'}];
  return {S,c,m};
};
const tk=(o)=>({id:'t'+o.n,chairId:o.chairId,shopId:'SHOP',date:D,number:o.n,status:o.status||'waiting',serviceName:'حلاقة رجالي',minutes:30,customerId:o.customerId||'x'});

// 1) زبون: كارت لكل حلاق + كارت صاحب المحل، وكل كارت فيه زرار حجز بيبعت رقم الكرسي
{ const {c,S,m}=mk({tickets:[tk({n:1,chairId:'b1',status:'in_service',customerId:'z'}),tk({n:2,chairId:'b1',customerId:'z2'})]});
  const html=c.shopBarbersHTML(m);
  assert.ok(html.includes('صالون حلاقه'),'كارت صاحب المحل ظاهر');
  assert.ok(html.includes('محمود')&&html.includes('كريم'),'كل حلاق ليه كارت');
  assert.ok(html.includes("shopQueueTake('b1','SHOP')"),'الحجز من كارت الحلاق نفسه');
  assert.ok(html.includes('الحلاقين (3)'),'العدد = صاحب المحل + الحلاقين');
  assert.ok(html.includes('في الطابور 2'),'عدد المستنيين ظاهر');
  assert.ok(html.includes('بيحلق دلوقتي'),'حالة الحلاق ظاهرة');
  assert.ok(html.includes('حلاقة دجق'),'خدمات الحلاق في كارت');
  assert.ok(!/\d+ دقيقة/.test(html),'مفيش مدد ولا وقت متوقع في كروت الزبون');
  assert.ok(!html.includes('· 30 دقيقة'),'اختيار الخدمة بالاسم بس');
  assert.ok(!html.includes('استراحة"'),'الزبون مش بيشوف أزرار تحكم');
}
// 2) حلاق في استراحة: الحجز لسه شغال، بس الحالة ووقت الدور ظاهرين
{ const {c,S,m}=mk({paused:true}); const html=c.shopBarbersHTML(m);
  assert.ok(html.includes('في استراحة'),'الاستراحة ظاهرة');
  assert.ok(html.includes("shopQueueTake('b1','SHOP')"),'الحجز شغال عند حلاق في استراحة');
  assert.ok(html.includes('تقدر تاخد دور'),'رسالة إن الدور بيبدأ لما يرجع');
  assert.ok(html.includes("shopQueueTake('b2','SHOP')"),'الباقي بيحجز عادي');
}
// 2ب) «أي حلاق متاح» = أقصر طابور، وبيتخطى اللي في استراحة
{ const {c,S,m}=mk({tickets:[tk({n:1,chairId:'SHOP',status:'in_service',customerId:'z'}),tk({n:2,chairId:'SHOP',customerId:'z2'}),tk({n:3,chairId:'SHOP',customerId:'z3'}),tk({n:1,chairId:'b1',customerId:'z4'})]});
  S.qShopC={b2:{paused:true}};
  const html=c.shopBarbersHTML(m);
  assert.ok(html.includes("shopAnyChair('SHOP')"),'زرار «أي حلاق متاح» ظاهر للزبون');
  let picked=null; c.window.shopQueueTake=async(id)=>{picked=id;};
  c.shopAnyChair('SHOP');
  assert.equal(picked,'b1','اختار أقصر طابور (محمود 1) وتخطى صاحب المحل (3) والحلاق اللي في استراحة');
}
// 2ج) كل الحلاقين في استراحة: بيختار الأقصر برضه
{ const {c,S,m}=mk({tickets:[tk({n:1,chairId:'SHOP',status:'in_service',customerId:'z'}),tk({n:2,chairId:'SHOP',customerId:'z2'}),tk({n:1,chairId:'b1',customerId:'z4'})]});
  S.qShopC={SHOP:{paused:true},b1:{paused:true},b2:{paused:true}};
  let picked=null; c.window.shopQueueTake=async(id)=>{picked=id;};
  c.shopAnyChair('SHOP');
  assert.equal(picked,'b2','مفيش حد متاح = الأقصر (كريم 0)');
}
// 3) زبون عنده دور: بيشوف رقمه بدل زرار الحجز
{ const {c,S,m}=mk({tickets:[tk({n:4,chairId:'b1',customerId:'u1'})]}); const html=c.shopBarbersHTML(m);
  assert.ok(html.includes('دورك رقم'),'رقم الدور ظاهر');
  assert.ok(html.includes("queueCancel('t4')"),'يقدر يلغي دوره');
  assert.ok(!html.includes("shopQueueTake('b1','SHOP')"),'مش بياخد دور تاني على نفس الكرسي');
}
// 4) صاحب المحل: يشوف الطابور ويتحكم، ومش بيحجز لنفسه
{ const {c,S,m}=mk({role:'merchant',myMerchantId:'SHOP',tickets:[tk({n:1,chairId:'b1',customerId:'z'})],open:'b1'});
  const html=c.shopBarbersHTML(m);
  assert.ok(html.includes("shopChairPause('b1',true)"),'زرار استراحة للحلاق');
  assert.ok(html.includes("shopChairOpen('b1')"),'فتح طابور الحلاق');
  assert.ok(html.includes("queueMove('t1','ready')"),'ينادي الزبون');
  assert.ok(!html.includes("shopQueueTake('SHOP','SHOP')"),'صاحب المحل مش بيحجز لنفسه');
  assert.ok(!html.includes('احجز دوري'),'مفيش حجز في وضع صاحب المحل');
  assert.ok(!html.includes("shopAnyChair('SHOP')"),'صاحب المحل مش محتاج «أي حلاق متاح»');
}
// 5) الحلاق اللي ماضافش خدمات بنفسه بياخد خدمات المحل (نفس الخدمات لكل الحلاقين)
{ const {c,S,m}=mk({items:false}); const html=c.shopBarbersHTML(m);
  assert.ok(!html.includes('لسه ماضافش خدماته'),'مش بيقول ماضافش خدماته وهو ليه خدمات المحل');
  assert.ok(html.includes("shopQueueTake('b1','SHOP')"),'الحجز شغال بخدمات المحل');
  assert.ok(html.includes('<option value="حلاقة رجالي">حلاقة رجالي</option>'),'خدمة المحل ظاهرة في كارت الحلاق');
}
// 5ب) مفيش خدمات في المحل ولا عند الحلاق
{ const {c,S,m}=mk({items:false,shopItems:false}); const html=c.shopBarbersHTML(m);
  assert.ok(html.includes('لسه ماضافش خدماته'),'رسالة واضحة');
  assert.ok(!html.includes("shopQueueTake('b1','SHOP')"),'مفيش حجز من غير خدمات');
}
// 5ج) اختيار الخدمة عند الحلاق: خدماته هو الأول، وإلا خدمات المحل
{ assert.equal(Q.chairServices([{name:'أ',minutes:10}],[{name:'ب',minutes:20}])[0].name,'أ','خدمات الحلاق الأول');
  assert.equal(Q.chairServices([],[{name:'ب',minutes:20}])[0].name,'ب','وإلا خدمات المحل');
  assert.deepEqual(Q.chairServices(null,null),[],'مفيش حاجة = فاضي');
}
// 6) مقفول بالمفتاح / مش محل
{ const {c,S,m}=mk({});
  const c2={...c,Services:{isShopType:()=>false,cairoNow:()=>({date:D})},shopsOn:()=>true};
  c2.window=c2; vm.createContext(c2); vm.runInContext(src,c2);
  assert.equal(c2.shopBarbersHTML(m),'','مش محل حلاقة = مفيش كروت');
}
// 7) كارت الخدمات في صفحة المحل من غير مدد + الحجز بيرجع لخدمات المحل
assert.ok(!h.includes('${esc(Shop.durationLabel(x.minutes))}</span>'),'كارت الخدمات من غير مدة');
assert.ok(h.includes("if(!(Array.isArray(svcItems)&&svcItems.length)&&shopId&&shopId!==chairId)"),'queueTakeTurn بيرجع لخدمات المحل لو الحلاق ماضافش');
assert.ok(h.includes("Q.chairServices("),'كروت الحلاقين بتستخدم نفس منطق الخدمات');
// 8) صاحب المحل يعيّن نفسه حلاق باسمه أو يشيل نفسه
{ const {c,S,m}=mk({role:'merchant',myMerchantId:'SHOP'});
  const html=c.shopBarbersHTML({...m,chairName:'أحمد'});
  assert.ok(html.includes('أحمد'),'اسم كرسي صاحب المحل ظاهر');
  assert.ok(html.includes('id="myChairName"'),'يقدر يكتب اسمه');
  assert.ok(html.includes("shopChairSelf(false)"),'يقدر يشيل نفسه');
  assert.ok(html.includes("shopChairName()"),'زرار حفظ الاسم');
}
{ const {c,S,m}=mk({role:'merchant',myMerchantId:'SHOP'});
  const html=c.shopBarbersHTML({...m,chairActive:false});
  assert.ok(!html.includes('(صاحب المحل)'),'اتشال من قائمة الحلاقين');
  assert.ok(html.includes('انت مش ظاهر في قائمة الحلاقين'),'كارت الرجوع ظاهر لصاحب المحل');
  assert.ok(html.includes("shopChairSelf(true)"),'يقدر يرجع');
  assert.ok(html.includes('الحلاقين (2)'),'العدد بقى الحلاقين بس');
}
{ const {c,S,m}=mk({});
  const html=c.shopBarbersHTML({...m,chairActive:false});
  assert.ok(!html.includes('انت مش ظاهر'),'الزبون مش بيشوف كارت الرجوع');
  assert.ok(!html.includes('id="myChairName"'),'الزبون مش بيعدل الاسم');
  assert.ok(!html.includes('(صاحب المحل)'),'صاحب المحل اللي شال نفسه مش ظاهر للزبون');
}
assert.ok(h.includes("doc(db,'merchants',mid),patch,{merge:true}"),'الاسم/الظهور بيتحفظوا على مستند المحل');
// 9) قواعد v49: المالك يقدر يكتب chairName/chairActive
{ const r=fs.readFileSync('./firestore.v49.full.rules','utf8');
  assert.ok(r.includes("'chairName','chairActive'"),'المفاتيح مضافة لمفاتيح المالك');
  assert.ok(r.includes('function validChairCfg()'),'تحقق من الاسم والظهور');
  assert.ok(r.includes("d.chairName.size() <= 40"),'أقصى طول للاسم 40');
  assert.ok(r.includes('d.chairActive is bool'),'الظهور bool');
}
// 10) مدير المحل: نفس تحكم صاحب المحل على الطوابير + المدفوعات، ومش بيتحكم في كرسي صاحب المحل
{ const {c,S,m}=mk({role:'merchant',myMerchantId:'b1',tickets:[tk({n:1,chairId:'b1',customerId:'z'})],open:'b1'});
  const html=c.shopBarbersHTML({...m,managerId:'b1'});
  assert.ok(html.includes("shopChairPause('b1',true)"),'المدير يوقف/يرجع الحلاق');
  assert.ok(html.includes("queueMove('t1','ready')"),'المدير ينادي الزبون');
  assert.ok(html.includes("queuePay('t1','b1','SHOP')"),'المدير يسجل الدفع');
  assert.ok(!html.includes('id="myChairName"'),'المدير مش بيغيّر كرسي صاحب المحل');
  assert.ok(!html.includes("shopChairSelf("),'المدير مش بيشيل صاحب المحل');
  assert.ok(!html.includes("shopAnyChair('SHOP')"),'المدير مش محتاج «أي حلاق متاح»');
  assert.ok(!html.includes('احجز دوري'),'المدير مش بيحجز');
}
// 11) المدفوعات: المبلغ بيظهر لصاحب المحل/المدير بس
{ const {c,S,m}=mk({role:'merchant',myMerchantId:'SHOP',tickets:[tk({n:1,chairId:'b1',customerId:'z'})],open:'b1'});
  S._paySnap={t1:{amount:50,at:Date.now(),chairId:'b1'}};
  const html=c.shopBarbersHTML(m);
  assert.ok(html.includes('دفع 50 ج.م'),'المبلغ ظاهر في صف الزبون');
  assert.ok(html.includes('إجمالي الشهر'),'إجمالي الشهر ظاهر');
  assert.ok(html.includes('تعديل التحصيل'),'يقدر يعدّل المبلغ');
}
{ const {c,S,m}=mk({tickets:[tk({n:1,chairId:'b1',customerId:'z'})]});
  S._paySnap={t1:{amount:50}};
  const html=c.shopBarbersHTML(m);
  assert.ok(!html.includes('دفع 50 ج.م'),'الزبون مش بيشوف المبلغ');
  assert.ok(!html.includes("queuePay("),'الزبون مش بيسجل دفع');
  assert.ok(!html.includes('إجمالي المحل النهارده'),'الزبون مش بيشوف الإجمالي');
}
// 12) قواعد v50: المدير + المدفوعات
{ const r=fs.readFileSync('./firestore.v50.full.rules','utf8');
  assert.ok(r.includes('function managesShop(mid)'),'دالة المدير');
  assert.ok(r.includes("d.managerId == '' || (exists(/databases/$(database)/documents/shopChairs/$(d.managerId))"),'المدير لازم حلاق في نفس المحل');
  assert.ok(r.includes('match /queuePayments/{tid}'),'مجموعة المدفوعات');
  assert.ok(r.includes("request.resource.data.amount is number"),'المبلغ رقم');
  assert.ok(h.includes('function queuePaySub(mid)'),'اشتراك المدفوعات في الكود');
  assert.ok(h.includes("doc(db,'queuePayments',tid)"),'حفظ الدفع');
  assert.ok(h.includes("doc(db,'shops',mid),{managerId:on?bid:''}"),'حفظ المدير على مستند المحل');
}
console.log('shop-barbers: ok');
// حلاق مش في المحل: الكارت بيقول كده
{ const {c,m}=mk({away:true}); const html=c.window.shopBarbersHTML?c.window.shopBarbersHTML(m):c.shopBarbersHTML(m); assert.ok(html.includes('مش في المحل'),'away chip'); assert.ok(html.includes('الحلاق مش في المحل دلوقتي'),'away note'); }
console.log('shop-barbers away ok');
