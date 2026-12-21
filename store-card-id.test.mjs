// كارت المتجر لازم يفتح المتجر: أي مستند merchants من غير حقل id بياخد معرّف المستند.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('./app.js', import.meta.url), 'utf8');

assert.ok(/snap\.docs\.map\(d=>\(\{\.\.\.d\.data\(\), id: d\.data\(\)\.id \|\| d\.id\}\)\)/.test(src),
  'قايمة المتاجر لازم تاخد معرّف المستند لما الحقل id ناقص');
assert.ok(!/S\._rawMerchants = snap\.docs\.map\(d=>d\.data\(\)\);/.test(src),
  'مفيش قراءة للمتاجر من غير معرّف');
console.log('store-card-id ok');
