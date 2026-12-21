// v28 (طلاب المدرّس): فحص ثابت — v28 = v27 + بلوك providerStudents بس، والحقول اللي التطبيق بيكتبها
// هي نفسها اللي القواعد بتسمح بيها، والملف متوصل في الصفحة والـsw.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('./'+f,import.meta.url),'utf8');
const v27=read('firestore.v27.full.rules');
const v28=read('firestore.v28.full.rules');
const frag=read('firestore.v28.provider-students.fragment.rules');
const js=read('provider-students.js');
const html=read('index.html')+read('app.js'); // الشاشات اتنقلت من index.html لـapp.js
const sw=read('sw.js');

// 1) v28 = v27 + سطور مضافة بس
const a=v27.split('\n'), b=v28.split('\n');
let i=0;
for(const l of b){ if(i<a.length && l===a[i]) i++; }
assert.equal(i,a.length,'v28 لازم يبقى v27 + سطور مضافة بس (مفيش تعديل أو حذف)');

// 2) نفس مجموعات match + بلوك واحد جديد بس
const matches=s=>s.split('\n').filter(l=>/^\s*match \//.test(l)).map(l=>l.trim().replace(/\{.*/,'{'));
const m27=matches(v27), m28=matches(v28);
assert.equal(m28.length,m27.length+1,'لازم مجموعة واحدة جديدة بس');
assert.deepEqual(m28.filter(x=>!m27.includes(x)),['match /providerStudents/{']);
assert.deepEqual(m27.filter(x=>!m28.includes(x)),[],'مفيش مجموعة اتشالت');

// 3) القيود المهمة موجودة في الملف الكامل والبلوك
for(const s of [
  'match /providerStudents/{sid} {',
  "allow get, list: if signedIn() && (isAdmin() || ownsMerchant(resource.data.ownerId));",
  "&& request.resource.data.createdAt == request.time;",
  "affectedKeys().hasOnly(['name','phone','grade','note','active','updatedAt'])",
  "allow delete: if signedIn() && (isAdmin() || ownsMerchant(resource.data.ownerId));",
]){ assert.ok(v28.includes(s),'ناقص في الملف الكامل: '+s); assert.ok(frag.includes(s),'ناقص في البلوك: '+s); }
// مفيش قراءة مفتوحة لأي مسجّل
const block=v28.slice(v28.indexOf('match /providerStudents/{sid} {'),v28.indexOf('// ===== البوابين'));
assert.ok(!/allow (read|get, list): if signedIn\(\);\s*$/m.test(block),'providerStudents مفتوحة لأي مسجّل');

// 4) الحقول اللي التطبيق بيكتبها = اللي القواعد بتسمح بيها
const allowedCreate=['ownerId','name','phone','grade','note','active','createdBy'];
for(const k of allowedCreate) assert.ok(js.includes(k+':'),'provider-students.js مش بيكتب '+k);
assert.ok(html.includes('createdAt:serverTimestamp()'),'الإنشاء لازم يحط createdAt من السيرفر');
assert.ok(js.includes("createdBy:String(uid||'')"),'createdBy لازم يبقى uid المستخدم');
// التحديث بيكتب الحقول دي بس (مع updatedAt)
for(const k of ['name','phone','grade','note']) assert.ok(html.includes(k+':r.data.'+k),'شاشة الحفظ مش بتبعت '+k);
assert.ok(html.includes("updateDoc(doc(db,'providerStudents',d.id),{name:r.data.name,phone:r.data.phone,grade:r.data.grade,note:r.data.note,updatedAt:serverTimestamp()})"),'تحديث الطالب لازم يبعت الحقول المسموحة بس');
assert.ok(html.includes("updateDoc(doc(db,'providerStudents',id),{active:on,updatedAt:serverTimestamp()})"),'تشغيل/إيقاف الطالب');

// 5) التوصيل: الموديول متحمّل بإصدار، والملف في SHELL، والكاش اتغيّر
assert.ok(/\/provider-students\.js\?v=stu-\d+/.test(html),'الموديول مش متحمّل بـ?v');
assert.ok(html.includes('m_students: renderProviderStudents'),'الشاشة مش مربوطة بالراوت');
assert.ok(html.includes("['m_students','fa-users',stuIsTeacher(S.myMerchant)?'طلابي':'متدرّبيني']"),'تبويب طلابي/متدرّبيني مش في الناف بار');
assert.ok(sw.includes("'/provider-students.js'"),'الملف مش في SHELL بتاع الـsw');
assert.ok(cacheVersion(sw)>=392,'نسخة الكاش لازم تكون موجودة');
// الطلاب للمدرّسين بس
assert.ok(html.includes("function stuIsTeacher(m){ return String((m&&m.activityType)||'').trim()==='مدرسين'; }"));

// 6) ملف القواعد سليم شكليًا
const noComments=v28.split('\n').filter(l=>!l.trim().startsWith('//')).join('\n');
assert.equal(noComments.split('{').length,noComments.split('}').length,'أقواس مش متوازنة');
assert.ok(v28.startsWith('// v28'),'ترويسة v28 ناقصة');
assert.ok(v28.includes("rules_version = '2';")&&v28.includes('service cloud.firestore'));
assert.ok(!frag.includes('service cloud.firestore'),'البلوك لازم يبقى جزء مش ملف كامل');
