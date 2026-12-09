import {test} from 'node:test';import assert from 'node:assert/strict';
import {offersFromSettings,offersLine} from './store-offers.js';
const money=n=>n+' ج.م';

test('offers come from settings/app only',()=>{
  const o=offersFromSettings({defaultDeliveryFee:40,multiStoreDeliveryDiscountPercent:30},money);
  assert.equal(o.length,2);
  assert.match(o[0].text,/التوصيل/);assert.match(o[0].text,/40/);
  assert.match(o[1].text,/30٪/);
});
test('no setting means no offer: no free trial month anywhere',()=>{
  const o=offersFromSettings({},money);
  assert.deepEqual(o,[]);
  assert.equal(offersLine(o,' • '),'');
  assert.doesNotMatch(offersLine(offersFromSettings({defaultDeliveryFee:40},money),' • '),/تجربة/);
});
test('zero or missing values never show a claim',()=>{
  assert.deepEqual(offersFromSettings({defaultDeliveryFee:0,multiStoreDeliveryDiscountPercent:0},money),[]);
  assert.deepEqual(offersFromSettings({defaultDeliveryFee:null,multiStoreDeliveryDiscountPercent:null},money),[]);
  assert.deepEqual(offersFromSettings(undefined,money),[]);
});
test('line joins the real offers in order',()=>{
  const line=offersLine(offersFromSettings({defaultDeliveryFee:40,multiStoreDeliveryDiscountPercent:30},money),' • ');
  assert.equal(line,'التوصيل بـ 40 ج.م • خصم 30٪ على التوصيل لو طلبت من أكتر من محل');
});
