// شاشة «فريق المحل» لصاحب المحل: كود الفريق + الطلبات + الحلاقين بحالتهم + طوابير النهارده
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as Shop from './shop.js';
import * as Q from './queue.js';
import * as TJ from './team-join.js';
import * as QP from './queue-presence.js';
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Services={isShopType:m=>!!m&&['حلاقة رجالي','صالون تجميل وميك أب'].includes(m.activityType),cairoNow:()=>({date:'2026-12-04'})};
const MER='merch_shop01';
const chairs=[{barberId:'merch_b1',shopId:MER,code:'ST-AB12CD',name:'Sam1',status:'ACTIVE'},{barberId:'merch_b2',shopId:MER,code:'ST-AB12CD',name:'محمود',status:'ACTIVE'},{barberId:'merch_b3',shopId:MER,code:'ST-AB12CD',name:'كريم',status:'PENDING'}];
const tickets=[{id:'t1',chairId:'merch_b1',shopId:MER,date:'2026-12-04',number:1,status:'in_service',serviceName:'حلاقة رجالي',minutes:30},{id:'t2',chairId:'merch_b1',shopId:MER,date:'2026-12-04',number:2,status:'waiting',serviceName:'حلاقة رجالي',minutes:30}];
const slice=(src,a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('slice '+a);return src.slice(i,j);};
const src=slice(html,'/* ===== «فريق المحل»','function shopProviderCard(){')+'\n'
  +slice(html,'function queueShopHTML(opts={}){','// نقل زبون مستني لكرسي تاني')+'\n'
  +slice(html,'function tjLabelHTML(){','function loadShopData(')+'\n'
  +slice(html,'function shopProviderCard(){','window.svcAdd=')+'\n'
  +'window.__t={shopTeamTab,shopTeamHTML,queueShopHTML,shopProviderCard};';
function run(S){
  const c={S,Shop,Q,QP,chairPublicEnsure:()=>{},Services,esc,TJ:{...TJ,loadInvite:()=>null},teamOn:()=>true,shopsOn:()=>true,subOk:m=>!!m&&(m.subEndsAt||0)>Date.now(),queueSubShop:()=>{},UI:{toast(){}},go(){},document:{getElementById:()=>null},setDoc:async()=>{},db:{},nowMs:()=>0,pushNotification:async()=>{},location:{search:''},localStorage:{getItem:()=>null},copyText(){},encodeURIComponent,URLSearchParams,Math,Date,Number,String,console};
  c.window=c; vm.createContext(c); vm.runInContext(src,c); return c.window.__t;
}
const base={role:'merchant',subEndsAt:0,myMerchant:{id:MER,activityType:'حلاقة رجالي',businessName:'صالون حلاقه'},profile:{merchantId:MER},myShop:{status:'ACTIVE',code:'ST-AB12CD',merchantId:MER},myChair:null,shopChairsMine:chairs,settings:{queueEnabled:true},qShopT:tickets,qShopC:{merch_b2:{paused:true}},qShopN:{},teamCount:{active:2},teamJoinsMine:[{id:'tj1',name:'Sam1',status:'ACTIVE'}],svcDraft:[{name:'حلاقة رجالي',minutes:30}]};

// 1) مين يشوف التاب: صاحب محل بس، مش الحلاق الشغال في محل ولا نوع تاني
assert.equal(run({...base}).shopTeamTab(),true);
assert.equal(run({...base,myChair:{status:'ACTIVE',shopId:'merch_other'}}).shopTeamTab(),true,'صاحب المحل بيفضل عنده تاب فريقه حتى لو شغال على كرسي في محل تاني');
assert.equal(run({...base,myMerchant:{id:MER,activityType:'بقالة'}}).shopTeamTab(),false);

// 2) الشاشة: كود الفريق + الحد + طلب مستني + الحلاقين بحالتهم وأزرارهم
const t=run({...base}), out=t.shopTeamHTML();
assert.match(out,/فريق المحل/);
assert.match(out,/ST-AB12CD/);
assert.match(out,/الموظفين: 2 من 2/);
assert.match(out,/طلبات مستنية \(1\)/);
assert.match(out,/chairApprove\('merch_b3'\)/);
assert.match(out,/chairRemove\('merch_b3'\)/);
assert.match(out,/الحلاقين \(2\)/);
assert.match(out,/بيشتغل دلوقتي/);          // Sam1 عنده واحد شغال
assert.match(out,/في استراحة/);              // محمود واقف
assert.match(out,/chairPause\('merch_b1',true\)/);   // مش واقف → زرار «استراحة»
assert.match(out,/chairPause\('merch_b2',false\)/);  // واقف → زرار «رجّعه»
assert.match(out,/chairSee\('merch_b1'\)/);

// 3) رسالة الباقة: تجهيز الفريق مش محتاج باقة، والباقة بتفتح للزباين
assert.match(out,/تجهيز الفريق مش محتاج باقة/);
assert.match(out,/اختار باقة/);
assert.match(run({...base,myMerchant:{...base.myMerchant,subEndsAt:Date.now()+86400000}}).shopTeamHTML(),/باقة المحل سارية/);

// 4) طوابير المحل: كرسي صاحب المحل مايظهرش فاضي في شاشة الفريق، وبيظهر لو عنده زباين
const noOwner=t.queueShopHTML({ownerChair:false});
assert.doesNotMatch(noOwner,/كرسيك/);
assert.match(noOwner,/Sam1/);
assert.match(t.queueShopHTML({ownerChair:false,}),/طوابير المحل/);
const busy=t.queueShopHTML({ownerChair:false});
assert.match(busy,/chairQ_merch_b1/);
assert.match(t.queueShopHTML(),/كرسيك/); // الشكل القديم في «الحجوزات» زي ما هو

// 5) صاحب المحل اللي عمل كود فريق مايشوفش «انضمامي لمحل» (الحلاق بس)
assert.doesNotMatch(t.shopProviderCard(),/انضمامي لمحل/);
assert.match(run({...base,myShop:null,shopChairsMine:[]}).shopProviderCard(),/انضمام لمحل/);
console.log('PASS shop team screen: code, pending, chairs states, pause, plan hint, queues, join card');
