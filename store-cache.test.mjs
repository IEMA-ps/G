// كاش آخر قايمة متاجر: تخزين محدود، عمر محدود، ومسح لما القايمة تفضى.
import assert from 'node:assert/strict';
import {saveStores, loadStores, slim, clearStores, MAX_STORES, MAX_AGE_MS} from './store-cache.js';
const mk = () => { const d={}; return {d, setItem(k,v){d[k]=v}, getItem(k){return k in d?d[k]:null}, removeItem(k){delete d[k]}}; };

let s = mk();
assert.deepEqual(loadStores(s), [], 'مفيش كاش = قايمة فاضية');
assert.equal(saveStores([], s), false, 'قايمة فاضية مابتتخزنش');

s = mk();
saveStores([{id:'m1', businessName:'متجر', address:'x', secret:'لا يتخزن'}], s);
let got = loadStores(s);
assert.equal(got.length, 1);
assert.equal(got[0].id, 'm1');
assert.equal(got[0].secret, undefined, 'الحقول غير المسموحة ماتتخزنش');

// الحد الأقصى للعدد
s = mk();
const many = Array.from({length: MAX_STORES + 15}, (_, i) => ({id:'m'+i, businessName:'متجر '+i}));
saveStores(many, s);
assert.equal(loadStores(s).length, MAX_STORES);

// العمر: كاش أقدم من الحد مايتقريش
s = mk();
saveStores([{id:'m1', businessName:'متجر'}], s);
assert.equal(loadStores(s, Date.now() + MAX_AGE_MS + 1000).length, 0, 'الكاش القديم بيتسقط');
assert.equal(loadStores(s, Date.now() + 1000).length, 1);

// بيانات تالفة
s = mk(); s.setItem('alababak:stores:v1', '{bad json');
assert.deepEqual(loadStores(s), []);

// المسح
s = mk();
saveStores([{id:'m1', businessName:'متجر'}], s);
clearStores(s);
assert.deepEqual(loadStores(s), []);

// أي عنصر من غير id بيتشال
assert.equal(slim([{businessName:'بدون id'}, {id:'ok', businessName:'سليم'}]).length, 1);
console.log('store-cache: كل الاختبارات نجحت');
