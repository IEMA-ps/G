import {test} from 'node:test';import assert from 'node:assert/strict';
import {orderFacts,returnPolicyText,similarProducts} from './product-page.js';
const money=n=>n+' ج.م';

test('order steps use the real settings and merchant limits',()=>{
  const f=orderFacts({defaultDeliveryFee:40,multiStoreDeliveryDiscountPercent:30},{minOrderAmount:150},money);
  const all=f.join(' | ');
  assert.match(all,/كاش عند الاستلام/);
  assert.match(all,/40 ج.م/);
  assert.match(all,/30٪/);
  assert.match(all,/150 ج.م/);
});
test('no fee and no minimum means no line about them',()=>{
  const all=orderFacts({}, {}, money).join(' | ');
  assert.doesNotMatch(all,/رسوم التوصيل/);
  assert.doesNotMatch(all,/أقل قيمة/);
  assert.match(all,/كاش عند الاستلام/);
});
test('return policy only when a real policy text exists',()=>{
  assert.equal(returnPolicyText({}),'');
  assert.equal(returnPolicyText({returnPolicy:'   '}),'');
  assert.equal(returnPolicyText({returnPolicy:'الاستبدال خلال ٣ أيام'}),'الاستبدال خلال ٣ أيام');
  assert.equal(returnPolicyText({refundPolicy:'استرداد كامل قبل التسليم'}),'استرداد كامل قبل التسليم');
});
test('similar products: same category, active, without the product itself',()=>{
  const list=[
    {id:'a',categoryId:'c1',isActive:true},
    {id:'b',categoryId:'c1',isActive:true},
    {id:'c',categoryId:'c2',isActive:true},
    {id:'d',categoryId:'c1',isActive:false},
    {id:'e',categoryId:'c1',isActive:true}
  ];
  assert.deepEqual(similarProducts(list,list[0],6).map(p=>p.id),['b','e']);
  assert.deepEqual(similarProducts(list,list[0],1).map(p=>p.id),['b']);
  assert.deepEqual(similarProducts(list,{id:'x',categoryId:''},6),[]);
  assert.deepEqual(similarProducts(list,null,6),[]);
});
