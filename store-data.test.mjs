// بوابة الطلب في /store-data: صفحة تعريفية أو محل موقوف مؤقتًا ماياخدش منتجات ولا إعدادات دفع،
// وبالتالي مفيش أي وعد بطلب على صفحة مش بتستقبل طلبات.
import test from 'node:test';import assert from 'node:assert/strict';
import {tokenToId} from './store-manifest.js';
import {onRequest} from './functions/store-data/[[path]].js';

const MID='merch_3e1d2a0d-0348-4022-872e-c53f31cc7bd0';
// نفس تشفير storeToken في store-sharing.js (نسخة المتجر): uuid → base64url بحرف u في الأول.
const tokenOf=(id)=>{const u=/^merch_([a-f0-9]{8})-([a-f0-9]{4})-([a-f0-9]{4})-([a-f0-9]{4})-([a-f0-9]{12})$/.exec(id);
  const hex=u?u.slice(1).join(''):'';return u?'u'+btoa(String.fromCharCode(...hex.match(/../g).map(x=>parseInt(x,16)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''):'i'+btoa(id).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');};
const TOKEN=tokenOf(MID);
const NOW=Date.now();
const res=(body)=>({ok:true,json:async()=>body});
const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='number'?{integerValue:String(v)}:typeof v==='boolean'?{booleanValue:v}:{stringValue:String(v)}]));

function stub(profile){
  const calls=[];
  globalThis.fetch=async(url)=>{
    const u=String(url);calls.push(u);
    if(u.includes('publicMerchantProfiles/')) return res({name:'projects/x/documents/publicMerchantProfiles/'+MID,fields:fields(profile)});
    if(u.includes(':runQuery')) return res([{document:{name:'projects/x/documents/products/p1',createTime:'2026-12-05T07:45:16Z',fields:fields({title:'منتج',price:10,isActive:true,merchantId:MID})}}]);
    if(u.includes('/categories')) return res({documents:[]});
    if(u.includes('settings/app')) return res({name:'projects/x/documents/settings/app',fields:fields({defaultDeliveryFee:40,multiStoreDeliveryDiscountPercent:30})});
    return res({});
  };
  return calls;
}
const call=async()=>{const r=await onRequest({request:{url:'https://3alababk.com/store-data/'+TOKEN}});return r.json();};

test('التوكن بيرجع نفس المتجر',()=>assert.equal(tokenToId(TOKEN),MID));

test('متجر بباقة طلبات سارية: منتجات + إعدادات الدفع',async()=>{
  stub({status:'ACTIVE',subPlanType:'ORDERING',subEndsAt:NOW+86400000,businessName:'فكرة'});
  const d=await call();
  assert.equal(d.orderable,true);
  assert.equal(d.products.length,1);
  assert.equal(d.settings.defaultDeliveryFee,40);
});

test('صفحة تعريفية: مفيش منتجات ولا إعدادات دفع (مفيش وعد بطلب)',async()=>{
  const calls=stub({status:'ACTIVE',subPlanType:'PROFILE',subEndsAt:NOW+86400000,businessName:'متجر'});
  const d=await call();
  assert.equal(d.orderable,false);
  assert.deepEqual(d.products,[]);
  assert.deepEqual(d.settings,{});
  assert.deepEqual(d.categories,[]);
  assert.ok(!calls.some(u=>u.includes(':runQuery')),'مايطلبش منتجات أصلًا');
});

test('محل موقوف مؤقتًا: مفيش منتجات ولا إعدادات دفع',async()=>{
  stub({status:'ACTIVE',subPlanType:'ORDERING',subEndsAt:NOW+86400000,temporarilyClosed:true,businessName:'متجر'});
  const d=await call();
  assert.equal(d.orderable,false);
  assert.deepEqual(d.products,[]);
  assert.deepEqual(d.settings,{});
  assert.equal(d.profile.temporarilyClosed,true);
});

test('باقة منتهية: مفيش منتجات ولا إعدادات دفع',async()=>{
  stub({status:'ACTIVE',subPlanType:'ORDERING',subEndsAt:NOW-1000,businessName:'متجر'});
  const d=await call();
  assert.equal(d.orderable,false);
  assert.deepEqual(d.products,[]);
});
