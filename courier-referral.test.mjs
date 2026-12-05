// كود إحالة المندوب: مساحة مستقلة عن المسوقين، والربط على سجل المتجر، والمبالغ بإدخال المشرف العام.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PREFIX,codeFor,clean,validCode,isCourierCode,globalOn,agentOn,showsCode,codeOf,link,shareText,lookup,ensureMine,attributed,summary,payoutsByMerchant,payoutLabel,cardHTML,adminSectionHTML} from './courier-referral.js';

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('كود المندوب بيبدأ بـ DL- ومش بيتلخبط مع كود المسوق', ()=>{
  assert.equal(PREFIX,'DL-');
  assert.equal(codeFor('agent_abc'),'DL-AGENT_ABC');
  assert.equal(isCourierCode('MK-ABC'),false);
  assert.equal(validCode('MK-ABC'),false);
  assert.equal(validCode('DL-AGENT_ABC'),true);
  assert.equal(validCode('DL-'),false);
  assert.equal(clean(' dl-agent_abc '),'DL-AGENT_ABC');
});

test('السويتش العام والفردي بيقفلوا الكود', ()=>{
  const agent={id:'agent_1',status:'ACTIVE'};
  assert.equal(globalOn({}),false);
  assert.equal(globalOn({courierReferralEnabled:true}),true);
  assert.equal(showsCode({},agent),false);
  assert.equal(showsCode({courierReferralEnabled:true},{...agent,referralEnabled:false}),false);
  assert.equal(showsCode({courierReferralEnabled:true},agent),true);
  assert.equal(agentOn({id:'agent_1',status:'SUSPENDED'}),false);
  assert.equal(showsCode({courierReferralEnabled:true},{...agent,status:'SUSPENDED'}),false);
  assert.equal(codeOf({id:'agent_1',referralCode:'DL-CUSTOM'}),'DL-CUSTOM');
  assert.equal(codeOf({id:'agent_1'}),'DL-AGENT_1');
});

test('رابط المشاركة وكود المندوب جوه الرسالة', ()=>{
  const l=link('dl-agent_1');
  assert.match(l,/^https:\/\/3alababk\.com\/register\?courier=DL-AGENT_1$/);
  assert.equal(link('MK-X'),'');
  const text=shareText('DL-AGENT_1','أحمد');
  assert.match(text,/DL-AGENT_1/);
  assert.match(text,/أحمد/);
  assert.match(text,/courier=DL-AGENT_1/);
});

test('البحث بالكود بيقرا مستند واحد بس ويرجّع المندوب', async ()=>{
  const reads=[];
  const api={doc:(db,c,id)=>c+'/'+id,getDoc:async ref=>{reads.push(ref);return ref==='courierCodes/DL-AGENT_1'?{exists:()=>true,data:()=>({agentId:'agent_1'})}:{exists:()=>false,data:()=>({})};}};
  assert.equal(await lookup(api,{},'DL-AGENT_1'),'agent_1');
  assert.equal(await lookup(api,{},'MK-AGENT_1'),null);
  assert.deepEqual(reads,['courierCodes/DL-AGENT_1']);
});

test('الكود بيتكتب على سجل المندوب والنسخة بتتعمل مرة واحدة', async ()=>{
  const writes=[];
  const api={doc:(db,c,id)=>c+'/'+id,getDoc:async()=>({exists:()=>false}),setDoc:async(ref,d)=>writes.push(['set',ref,d]),updateDoc:async(ref,d)=>writes.push(['update',ref,d])};
  await ensureMine(api,{}, {id:'agent_1'});
  assert.deepEqual(writes,[['update','deliveryAgents/agent_1',{referralCode:'DL-AGENT_1'}],['set','courierCodes/DL-AGENT_1',{agentId:'agent_1'}]]);
  writes.length=0;
  const api2={...api,getDoc:async()=>({exists:()=>true}),};
  await ensureMine(api2,{}, {id:'agent_1',referralCode:'DL-AGENT_1'});
  assert.deepEqual(writes,[]);
});

test('الربط على سجل المتجر: مين المندوب ووقت التسجيل', ()=>{
  const merchants=[{id:'m1',courierId:'agent_1',courierSince:111},{id:'m2',courierId:'agent_2'},{id:'m3'}];
  assert.deepEqual(attributed(merchants,'agent_1').map(m=>m.id),['m1']);
  const rows=summary([{id:'agent_1',name:'أحمد'},{id:'agent_2',name:'سامي'}],merchants);
  assert.equal(rows[0].count,1);
  assert.equal(rows[1].count,1);
  assert.equal(rows[0].code,'DL-AGENT_1');
});

test('بطاقة المندوب مش بتظهر لو الميزة مقفولة', ()=>{
  assert.equal(cardHTML({agent:{id:'agent_1'},settings:{},esc}),'');
  assert.equal(cardHTML({agent:{id:'agent_1',referralEnabled:false},settings:{courierReferralEnabled:true},esc}),'');
  const html=cardHTML({agent:{id:'agent_1',name:'أحمد'},settings:{courierReferralEnabled:true},esc});
  assert.match(html,/DL-AGENT_1/);
  assert.match(html,/CourierRef\.copy\(\)/);
  assert.match(html,/CourierRef\.share\(\)/);
});

test('قسم الأدمن: سويتش عام + عدد التجار + مبلغ وحالة لكل تاجر', ()=>{
  const settings={courierReferralEnabled:true};
  const agents=[{id:'agent_1',name:'أحمد'},{id:'agent_2',name:'سامي',referralEnabled:false}];
  const merchants=[{id:'m1',businessName:'متجر النور',courierId:'agent_1',courierSince:1}];
  const payouts={m1:{amount:150,status:'PAID'}};
  const html=adminSectionHTML({settings,agents,merchants,payouts,esc,superAdmin:true});
  assert.match(html,/courierRefGlobal/);
  assert.match(html,/جاب 1 تاجر/);
  assert.match(html,/متجر النور/);
  assert.match(html,/value="150"/);
  assert.match(html,/مدفوع/);
  assert.match(html,/CourierRef\.savePayout\('m1'\)/);
  const staff=adminSectionHTML({settings,agents,merchants,payouts,esc,superAdmin:false});
  assert.match(staff,/التعديل متاح للمشرف العام بس/);
  assert.match(staff,/disabled/);
});

test('حالة الدفع ومبالغ التجار', ()=>{
  const map=payoutsByMerchant([{merchantId:'m1',amount:200,status:'PAID'},{id:'m2',amount:'75'}]);
  assert.deepEqual(map.m1,{amount:200,status:'PAID'});
  assert.deepEqual(map.m2,{amount:75,status:'DUE'});
  assert.equal(payoutLabel('PAID'),'مدفوع');
  assert.equal(payoutLabel('DUE'),'مستحق');
});

test('الوصل في الموقع: الاستيراد، الكارت في لوحة المندوب، قسم الأدمن، والحفظ', async ()=>{
  const {readFileSync}=await import('node:fs');
  const html=readFileSync('index.html','utf8');
  assert.match(html,/import \* as CourierRefMod from '\/courier-referral\.js\?v=courier-1'/);
  assert.match(html,/CourierRefMod\.cardHTML\(\{agent:a,settings:S\.settings,esc\}\)/);
  assert.equal((html.match(/CourierRefMod\.cardHTML/g)||[]).length>=2,true);
  assert.match(html,/CourierRefMod\.adminSectionHTML\(\{settings:S\.settings,agents:S\.allDeliveryAgents\|\|\[\]/);
  assert.match(html,/collection\(db,'courierReferralPayouts'\)/);
  assert.match(html,/CourierRefMod\.lookup\(\{doc,getDoc\},db,cc\)/);
  assert.match(html,/courierCode:role==='MERCHANT'\?\(r\.courierCode\|\|''\):''/);
  assert.match(html,/memberRecordCourier/);
  assert.match(html,/CourierRefMod\.ensureMine/);
  assert.doesNotMatch(html,/role:'DELIVERY'.*courierCode/);
  const rules=readFileSync('firestore.v55.full.rules','utf8');
  assert.match(rules,/match \/courierCodes\/\{code\}/);
  assert.match(rules,/match \/courierReferralPayouts\/\{merchantId\}/);
  assert.match(rules,/allow read: if isAdmin\(\);\n      allow create, update: if isSuper\(\)/);
  assert.match(rules,/courierCode','vehicle/);
  const sw=readFileSync('sw.js','utf8');
  assert.match(sw,/alababak-services-v242/);
  assert.match(sw,/'\/courier-referral\.js'/);
});

test('مفيش أي نسبة أو مبلغ ثابت محسوب في الكود', async ()=>{
  const {readFileSync}=await import('node:fs');
  const src=readFileSync('courier-referral.js','utf8');
  assert.doesNotMatch(src,/commissionPercent|\bpercent\b|نسبة مئوية/);
  assert.match(src,/المشرف العام بيدخل المبلغ بنفسه/);
});
