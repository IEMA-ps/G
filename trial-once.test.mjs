import test from 'node:test';
import assert from 'node:assert/strict';
import {isTrialPlan,trialUsed,blocked,TRIAL_MESSAGE,trialDocId,requestState} from './trial-once.js';

const trial={_id:'plan_trial',name:'تجربه شهر',price:0,months:1};
const trial2={_id:'plan_trial2',name:'تجربة شهر',price:0,months:1};
const paid={_id:'plan_p',name:'باقة الطلبات 3 شهور',price:400,months:3};
const plans=[trial,paid];

test('تمييز باقة التجربة',()=>{
  assert.equal(isTrialPlan(trial),true);
  assert.equal(isTrialPlan(trial2),true);
  assert.equal(isTrialPlan(paid),false);
  assert.equal(isTrialPlan(null),false);
  assert.equal(isTrialPlan({name:'تجربة',price:0,months:3}),false,'٣ شهور مش تجربة شهر');
  assert.equal(isTrialPlan({name:'تجربة',price:100,months:1}),false,'بفلوس مش تجربة');
  assert.equal(isTrialPlan({planName:'تجربة شهر',price:0,months:1}),true,'مستند اشتراك مش باقة');
});

test('متجر استفاد من التجربة قبل كده ميتعملهوش طلب تاني',()=>{
  const subs=[{status:'APPROVED',planId:'plan_trial',planName:'تجربه شهر'}];
  assert.equal(trialUsed(subs,plans),true);
  assert.equal(blocked(trial,subs,plans),true);
  assert.equal(blocked(paid,subs,plans),false,'الباقات المدفوعة مش متأثرة');
});

test('المطابقة بالاسم كمان لو الباقة اتغير معرّفها',()=>{
  assert.equal(trialUsed([{status:'APPROVED',planId:'old_id',planName:'تجربة شهر'}],plans),true);
  assert.equal(blocked(trial,[{status:'APPROVED',planId:'old_id',planName:'تجربة شهر'}],[]),true,'حتى لو الباقات مش محمّلة');
});

test('طلب مرفوض أو قيد المراجعة مش «استفاد»',()=>{
  assert.equal(trialUsed([{status:'REJECTED',planId:'plan_trial'}],plans),false);
  assert.equal(trialUsed([{status:'PENDING',planId:'plan_trial'}],plans),false);
  assert.equal(blocked(trial,[{status:'REJECTED',planName:'تجربة شهر'}],plans),false,'المرفوض يقدر يطلب تاني');
});

test('متجر جديد ممنوعش',()=>{
  assert.equal(trialUsed([],plans),false);
  assert.equal(blocked(trial,[{status:'APPROVED',planId:'plan_p',planName:'باقة الطلبات 3 شهور'}],plans),false);
});

test('مستند طلب التجربة ثابت لكل متجر',()=>{
  assert.equal(trialDocId('merch_abc'),trialDocId('merch_abc'));
  assert.notEqual(trialDocId('merch_abc'),trialDocId('merch_xyz'));
});

test('حالة المستند الثابت: قيد المراجعة / مستفيد / حر',()=>{
  assert.equal(requestState({status:'PENDING'}),'pending');
  assert.equal(requestState({status:'APPROVED'}),'used');
  assert.equal(requestState({status:'REJECTED'}),'free');
  assert.equal(requestState(null),'free');
  assert.equal(requestState({}),'free');
});

test('رسالة واضحة للمتجر',()=>{
  assert.match(TRIAL_MESSAGE,/مرة واحدة لكل متجر/);
  assert.ok(TRIAL_MESSAGE.length>40);
});
