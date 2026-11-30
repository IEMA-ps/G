// فحص قواعد v33: v32 + تقفيل قراءة بيانات مقدمي الخدمة على أصحابها بس.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const v32=fs.readFileSync('firestore.v32.full.rules','utf8');
const v33=fs.readFileSync('firestore.v33.full.rules','utf8');
const frag=fs.readFileSync('firestore.v33.provider-reads.fragment.rules','utf8');
assert.ok(v33.startsWith('// v33'),'ترويسة v33 ناقصة');
assert.ok(v33.includes('firestore.v32.full.rules'),'الرجوع لازم يقول v32');
const HDR=5; // سطور ترويسة v33
const body=v33.split('\n').slice(HDR).join('\n');
const swaps=[
 [`    match /shopChairs/{bid} {
      allow read: if signedIn();`,
  `    match /shopChairs/{bid} {
      // v33: صاحب المحل، أو الحلاق صاحب الكرسي، أو الإدارة، أو حساب عميل — مقدم خدمة ميشوفش كراسي غيره.
      allow read: if signedIn() && (isAdmin() || ownsMerchant(bid) || ownsMerchant(resource.data.shopId) || me().role != 'MERCHANT');`],
 [`    match /serviceItems/{mid} {
      allow read: if signedIn();`,
  `    match /serviceItems/{mid} {
      // v33: صاحب النشاط أو الإدارة أو حساب عميل — مقدم خدمة ميشوفش أسعار خدمات غيره.
      allow read: if signedIn() && (isAdmin() || ownsMerchant(mid) || me().role != 'MERCHANT');`],
 [`    match /serviceSchedules/{mid} {
      allow read: if signedIn();`,
  `    match /serviceSchedules/{mid} {
      // v33: صاحب النشاط أو الإدارة أو حساب عميل — مقدم خدمة ميشوفش مواعيد غيره.
      allow read: if signedIn() && (isAdmin() || ownsMerchant(mid) || me().role != 'MERCHANT');`],
 [`    match /bookedSlots/{sid} {
      allow read: if signedIn();`,
  `    match /bookedSlots/{sid} {
      // v33: صاحب النشاط أو صاحب الحجز أو الإدارة أو حساب عميل — مقدم خدمة ميشوفش حجوزات غيره.
      allow read: if signedIn() && (isAdmin() || ownsMerchant(resource.data.merchantId) || resource.data.customerId == request.auth.uid || me().role != 'MERCHANT');`],
];
let expect=v32;
for(const [a,b] of swaps){
  assert.equal(expect.split(a).length,2,'السطر القديم مش موجود مرة واحدة: '+a.split('\n')[0]);
  expect=expect.replace(a,b);
}
assert.equal(body,expect,'v33 لازم يكون v32 + الأربع قراءات بس');
// مفيش قراءة مفتوحة لغير أصحابها في الأربع مجموعات
for(const c of ['shopChairs','serviceItems','serviceSchedules','bookedSlots']){
  const i=v33.indexOf(`match /${c}/{`), blk=v33.slice(i,i+600);
  assert.ok(/me\(\)\.role != 'MERCHANT'/.test(blk),c+': لازم حساب العميل يكون مسموح ومقدم الخدمة لأ');
  assert.ok(!/allow (read|list): if true;/.test(blk),c+': اتفتحت للعامة — ممنوع');
  assert.ok(!/\n      allow read: if signedIn\(\);\n/.test(blk),c+': لسه القراءة القديمة موجودة');
}
// v32/v31 مضمومين زي ما هما
assert.ok(v33.includes("allow read: if signedIn() || resource.data.get('isActive',false) == true;"),'قراءة المنتجات بتاعة v32 لازم تفضل');
assert.ok(v33.includes('allow list: if true; // v31'),'قايمة البروفايلات العامة بتاعة v31 لازم تفضل');
const mer=v33.slice(v33.indexOf('match /merchants/{mid}'),v33.indexOf('match /merchants/{mid}')+900);
assert.ok(!/allow (get|list|read): if true;/.test(mer),'merchants مفتوحة للعامة — ممنوع');
const noComments=v33.split('\n').filter(l=>!l.trim().startsWith('//')).join('\n');
assert.equal(noComments.split('{').length,noComments.split('}').length,'أقواس مش متوازنة');
for(const line of frag.split('\n').filter(l=>l.trim().startsWith('allow read: if signedIn() &&'))) assert.ok(v33.includes(line.trim()),'سطر في الـfragment مش موجود في الملف الكامل: '+line.trim().slice(0,50));
console.log('firestore.v33.rules: ok');
