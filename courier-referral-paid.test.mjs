// حالة «مدفوع» لمكافأة المندوب: الحفظ، تعليم مدفوع، الرجوع لمستحق، والشكل في الأدمن.
// بتتشغّل على المحاكي/البيئة الاختبارية مش على لايف.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {install,adminSectionHTML} from './courier-referral.js';

const esc=s=>String(s==null?'':s);
function harness(stateObj){
  const writes=[];
  const api={
    doc:(db,c,id)=>({collection:c,id,path:c+'/'+id}),
    setDoc:async(ref,data,opts)=>{writes.push({path:ref.path,data,opts});}
  };
  globalThis.document={getElementById:id=>({value:'150'})};
  const ui={toast:m=>{globalThis.__toast=m;}};
  const CR=install({state:()=>stateObj,ui,db:{},api,esc});
  return {CR,writes};
}

test('حفظ مبلغ أول مرة بيسجّله «مستحق» وبيربطه بالمندوب',async()=>{
  const st={courierPayouts:{},allMerchants:[{id:'m1',courierId:'agent_1'}],user:{uid:'adm'}};
  const {CR,writes}=harness(st);
  await CR.savePayout('m1');
  assert.equal(writes.length,1);
  assert.equal(writes[0].path,'courierReferralPayouts/m1');
  assert.equal(writes[0].data.amount,150);
  assert.equal(writes[0].data.status,'DUE');
  assert.equal(writes[0].data.courierId,'agent_1');
  assert.equal(writes[0].data.merchantId,'m1');
  assert.equal(globalThis.__toast,'تم حفظ المبلغ ✅');
});

test('تعليم «مدفوع» بيكتب PAID وبيسيب المبلغ زي ما هو',async()=>{
  const st={courierPayouts:{m1:{amount:150,status:'DUE'}},allMerchants:[{id:'m1',courierId:'agent_1'}],user:{uid:'adm'}};
  const {CR,writes}=harness(st);
  await CR.markPaid('m1','PAID');
  assert.equal(writes[0].data.status,'PAID');
  assert.equal(writes[0].data.amount,150);
  assert.equal(writes[0].data.courierId,'agent_1');
  assert.equal(globalThis.__toast,'اتسجل مدفوع ✅');
});

test('الرجوع من مدفوع لمستحق شغال',async()=>{
  const st={courierPayouts:{m1:{amount:150,status:'PAID'}},allMerchants:[{id:'m1',courierId:'agent_1'}],user:{uid:'adm'}};
  const {CR,writes}=harness(st);
  await CR.markPaid('m1','DUE');
  assert.equal(writes[0].data.status,'DUE');
  assert.equal(globalThis.__toast,'اتسجل مستحق');
});

test('حفظ مبلغ جديد بعد ما اتعلم مدفوع مايرجّعش الحالة لمستحق',async()=>{
  const st={courierPayouts:{m1:{amount:150,status:'PAID'}},allMerchants:[{id:'m1',courierId:'agent_1'}],user:{uid:'adm'}};
  const {CR,writes}=harness(st);
  await CR.savePayout('m1');
  assert.equal(writes[0].data.status,'PAID');
});

test('الشكل في الأدمن: الحالة والزرار وعدد التجار',()=>{
  const settings={courierReferralEnabled:true};
  const agents=[{id:'agent_1',name:'TEST مندوب',status:'ACTIVE',referralEnabled:true,referralCode:'DL-AGENT_1'}];
  const merchants=[{id:'m1',businessName:'متجر الاختبار',status:'ACTIVE',courierId:'agent_1'}];
  const due=adminSectionHTML({settings,agents,merchants,payouts:{m1:{amount:150,status:'DUE'}},esc,superAdmin:true});
  assert.match(due,/جاب 1 تاجر/);
  assert.match(due,/مستحق/);
  assert.match(due,/تم الدفع/);
  assert.match(due,/value="150"/);
  const paid=adminSectionHTML({settings,agents,merchants,payouts:{m1:{amount:150,status:'PAID'}},esc,superAdmin:true});
  assert.match(paid,/مدفوع/);
  assert.match(paid,/رجّعها مستحق/);
  const staff=adminSectionHTML({settings,agents,merchants,payouts:{},esc,superAdmin:false});
  assert.match(staff,/disabled/);
  assert.match(staff,/التعديل متاح للمشرف العام بس/);
});
