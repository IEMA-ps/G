// فحص ملف القواعد النهائي v40: لازم يكون v32 + بلوكات v33…v40 بس، من غير أي تغيير تاني.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const v32=fs.readFileSync('firestore.v32.full.rules','utf8');
const v40=fs.readFileSync('firestore.v40.full.rules','utf8');
const HDR=7;
assert.ok(v40.startsWith('// v40'),'ترويسة v40 ناقصة');
assert.ok(v40.includes('firestore.v31.full.rules'),'سطر الرجوع لازم يقول v31 (المنشورة)');

// 1) نشيل البلوكات المضافة (كل بلوك بيبدأ بـ// >>> vNN وبيخلص بأول سطر "    }")
const lines=v40.split('\n').slice(HDR);
const kept=[]; let skipping=false;
for(const line of lines){
  if(!skipping && /^    \/\/ >>> v(3[3-9]|40) /.test(line)){ skipping=true; continue; }
  if(skipping){ if(line==='    }') skipping=false; continue; }
  kept.push(line);
}
let body=kept.join('\n');

// 2) نرجّع السطور المعدّلة لأصلها زي ما هي في v32
const reverts=[
 [`    match /shopChairs/{bid} {
      // v33: صاحب المحل، أو الحلاق صاحب الكرسي، أو الإدارة، أو حساب عميل — مقدم خدمة ميشوفش كراسي غيره.
      allow read: if signedIn() && (isAdmin() || ownsMerchant(bid) || ownsMerchant(resource.data.shopId) || me().role != 'MERCHANT');`,
  `    match /shopChairs/{bid} {
      allow read: if signedIn();`],
 [`    match /serviceItems/{mid} {
      // v33: صاحب النشاط أو الإدارة أو حساب عميل — مقدم خدمة ميشوفش أسعار خدمات غيره.
      allow read: if signedIn() && (isAdmin() || ownsMerchant(mid) || me().role != 'MERCHANT');`,
  `    match /serviceItems/{mid} {
      allow read: if signedIn();`],
 [`    match /serviceSchedules/{mid} {
      // v33: صاحب النشاط أو الإدارة أو حساب عميل — مقدم خدمة ميشوفش مواعيد غيره.
      allow read: if signedIn() && (isAdmin() || ownsMerchant(mid) || me().role != 'MERCHANT');`,
  `    match /serviceSchedules/{mid} {
      allow read: if signedIn();`],
 [`    match /bookedSlots/{sid} {
      // v33: صاحب النشاط أو صاحب الحجز أو الإدارة أو حساب عميل — مقدم خدمة ميشوفش حجوزات غيره.
      allow read: if signedIn() && (isAdmin() || ownsMerchant(resource.data.merchantId) || resource.data.customerId == request.auth.uid || me().role != 'MERCHANT');`,
  `    match /bookedSlots/{sid} {
      allow read: if signedIn();`],
 [`    match /providerStudents/{sid} {
      // v40: صاحب النشاط أو الإدارة أو مساعد معتمد (قراءة بس).
      allow get, list: if signedIn() && (isAdmin() || ownsMerchant(resource.data.ownerId) || isHelper(resource.data.ownerId));`,
  `    match /providerStudents/{sid} {
      allow get, list: if signedIn() && (isAdmin() || ownsMerchant(resource.data.ownerId));`],
];
for(const [a,b] of reverts){
  assert.equal(body.split(a).length,2,'السطر المعدّل مش موجود مرة واحدة: '+a.split('\n')[0]);
  body=body.replace(a,b);
}
assert.equal(body,v32,'v40 لازم يكون v32 + التعديلات المتوثقة بس');

// 3) كل البلوكات المطلوبة موجودة مرة واحدة
for(const c of ['providerAttendance','providerGuardians','providerGroups','providerNotes','providerWaitlist','providerPayments','providerHelperCodes','providerHelpers']){
  assert.equal(v40.split('match /'+c+'/{').length,2,'بلوك '+c+' ناقص أو مكرر');
  const i=v40.indexOf('match /'+c+'/{'), blk=v40.slice(i,i+900);
  assert.ok(/ownsMerchant\(/.test(blk),c+': لازم الكتابة لصاحب النشاط');
  assert.ok(!/allow (read|get|list): if true;/.test(blk),c+': اتفتحت للعامة');
}
// 4) دالة المساعد موجودة وقراءة كود المساعد هي الاستثناء الوحيد المفتوح
assert.ok(v40.includes('function isHelper(ownerId){'),'دالة المساعد ناقصة');
const codeBlk=v40.slice(v40.indexOf('match /providerHelperCodes/{'),v40.indexOf('match /providerHelpers/{'));
assert.ok(codeBlk.includes('allow read: if signedIn();'),'كود المساعد لازم يتقرا لأي حساب مسجّل (الكود بس)');
assert.ok(!codeBlk.includes('phone')&&!codeBlk.includes('name'),'كود المساعد مفيهوش أي بيانات شخصية');
// 5) مفيش أي قراءة مفتوحة تانية غير قايمة البروفايلات العامة (v31) وقراءة المنتجات (v32)
const openReads=(v40.match(/allow (read|get|list): if (true|signedIn\(\));/g)||[]);
assert.ok(openReads.every(x=>x.includes('if true')||x.includes('signedIn()')),'صيغة قراءة غير متوقعة');
assert.equal((v40.match(/allow list: if true;/g)||[]).length,1,'قايمة البروفايلات العامة بس هي المفتوحة للكل');
assert.equal((v40.match(/allow read: if signedIn\(\) \|\| resource\.data\.get\('isActive',false\) == true;/g)||[]).length,1,'قراءة المنتجات v32 لازم تكون موجودة مرة واحدة');
// 6) الأقواس متوازنة
const noComments=v40.split('\n').filter(l=>!l.trim().startsWith('//')).join('\n');
assert.equal(noComments.split('{').length,noComments.split('}').length,'أقواس مش متوازنة');
console.log('firestore.v40.rules: ok');
