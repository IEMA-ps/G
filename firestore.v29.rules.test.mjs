// v29 (مدفوع لحد للمدرّس): فحص ثابت — v29 = v28 + حقل paidUntil بس، والشاشة بتكتبه صح،
// والتوصيل (إصدار الموديول + كاش الـsw) اتغيّر.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('./'+f,import.meta.url),'utf8');
const v28=read('firestore.v28.full.rules');
const v29=read('firestore.v29.full.rules');
const frag=read('firestore.v29.provider-paid-until.fragment.rules');
const js=read('provider-students.js');
const html=read('index.html')+read('app.js'); // الشاشات اتنقلت من index.html لـapp.js
const sw=read('sw.js');

// 1) v29 = v28 + سطور مضافة بس، ونفس مجموعات match
const a=v28.split('\n'), b=v29.split('\n');
// التغيير المسموح: ٣ سطور جوه بلوك providerStudents (سطر التحقق + قايمتين hasOnly) + ترويسة v29
const changed=[
  '        && d.active is bool;',
  "        && request.resource.data.keys().hasOnly(['ownerId','name','phone','grade','note','active','createdBy','createdAt'])",
  "        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['name','phone','grade','note','active','updatedAt'])",
];
for(const l of changed) assert.equal(a.filter(x=>x===l).length,1,'سطر v28 مش موجود مرة واحدة: '+l);
const kept=a.filter(l=>!changed.includes(l));
let i=0;
for(const l of b){ if(i<kept.length && l===kept[i]) i++; }
assert.equal(i,kept.length,'v29 لازم يبقى v28 ناقص الـ٣ سطور دي + سطور مضافة بس');
const matches=s=>s.split('\n').filter(l=>/^\s*match \//.test(l)).map(l=>l.trim().replace(/\{.*/,'{'));
assert.deepEqual(matches(v29),matches(v28),'مفيش مجموعة جديدة ولا محذوفة');

// 2) paidUntil مسموح ومحدود
for(const s of [
  "'paidUntil'",
  "d.paidUntil.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$')",
  "affectedKeys().hasOnly(['name','phone','grade','note','paidUntil','active','updatedAt'])",
  "keys().hasOnly(['ownerId','name','phone','grade','note','paidUntil','active','createdBy','createdAt'])",
]){ assert.ok(v29.includes(s),'ناقص في الملف الكامل: '+s); assert.ok(frag.includes(s),'ناقص في البلوك: '+s); }
// الحقل اختياري في التحقق (مستند قديم من غير paidUntil مايتكسرش)
assert.ok(v29.includes("!d.keys().hasAny(['paidUntil'])"),'التحقق لازم يقبل مستند قديم من غير paidUntil');
// حدود المجموعة ما اتغيرتش
assert.ok(v29.includes("allow get, list: if signedIn() && (isAdmin() || ownsMerchant(resource.data.ownerId));"));
assert.ok(v29.includes("allow delete: if signedIn() && (isAdmin() || ownsMerchant(resource.data.ownerId));"));

// 3) الشاشة بتكتب paidUntil صح (الحقول المسموحة بس)
assert.ok(js.includes('paidUntil:pd'),'الموديول لازم يرجّع paidUntil');
assert.ok(js.includes("if(pd&&!DATE_RE.test(pd)) return {ok:false,error:'تاريخ الاشتراك مش صحيح'};"),'تحقق صيغة التاريخ في الموديول');
assert.ok(html.includes("updateDoc(doc(db,'providerStudents',id),{paidUntil:pd,updatedAt:serverTimestamp()})"),'حفظ التاريخ لازم يبعت paidUntil وupdatedAt بس');
assert.ok(html.includes('paidUntil:cur.paidUntil||\'\''),'حفظ بيانات الطالب لازم يحافظ على التاريخ');
assert.ok(html.includes("paidUntil:'',active:true"),'الاستيراد لازم يحط paidUntil فاضي');
// تذكير واتساب بالتاريخ بس
assert.ok(js.includes('export function reminderText('),'نص التذكير ناقص');
assert.ok(js.includes('export function reminderWaLink('),'لينك تذكير الواتساب ناقص');

// 4) التوصيل: إصدار الموديول وكاش الـsw
assert.ok(/\/provider-students\.js\?v=stu-\d+/.test(html),'الموديول لازم يتحمّل بـ?v=stu-N');
assert.ok(cacheVersion(sw)>=392,'نسخة الكاش لازم تكون v1NN');
assert.ok(sw.includes("'/provider-students.js'"));

// 5) ملف القواعد سليم شكليًا
const noComments=v29.split('\n').filter(l=>!l.trim().startsWith('//')).join('\n');
assert.equal(noComments.split('{').length,noComments.split('}').length,'أقواس مش متوازنة');
assert.ok(v29.startsWith('// v29'),'ترويسة v29 ناقصة');
assert.ok(v29.includes("rules_version = '2';"));
assert.ok(!frag.includes('service cloud.firestore'),'البلوك لازم يبقى جزء مش ملف كامل');
