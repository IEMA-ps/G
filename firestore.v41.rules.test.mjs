// فحص ساكن لملف القواعد v41: كل مجموعة قديمة موجودة زي ما هي + بلوكين أكاديمية بس (انتظار + ملاحظات).
import assert from 'node:assert/strict';
import fs from 'node:fs';

const v41=fs.readFileSync('./firestore.v41.full.rules','utf8');
const v33=fs.readFileSync('./firestore.v33.full.rules','utf8');
const blocks=src=>[...new Set([...src.matchAll(/match \/([a-zA-Z]+)\//g)].map(m=>m[1]))];
const paths=src=>[...src.matchAll(/match \/([a-zA-Z]+)\//g)].map(m=>m[1]);
const b41=blocks(v41), b33=blocks(v33);

// ١) مفيش مجموعة من v33 اتشالت
for(const c of b33) assert.ok(b41.includes(c),'المجموعة '+c+' لازم تفضل موجودة');
// ٢) كل مجموعات الدفعات اللي بعد v33 لسه موجودة (v34…v40)
for(const c of ['providerAttendance','providerGuardians','providerGroups','providerNotes','providerWaitlist','providerPayments','providerHelperCodes','providerHelpers'])
  assert.ok(b41.includes(c),'مجموعة '+c+' من الدفعات السابقة لازم تفضل');
// ٣) الجديد بس: انتظار + ملاحظات
const added=b41.filter(c=>!b33.includes(c)).sort();
const FROM_V34_V40=['providerAttendance','providerGroups','providerGuardians','providerHelperCodes','providerHelpers','providerNotes','providerPayments','providerWaitlist'];
assert.deepEqual(added,['academyNotes','academyWaitlist',...FROM_V34_V40].sort(),'الجديد في v41 هو البلوكين بس فوق اللي جاي من v34–v40');
// ٤) مفيش تكرار لأي match (بلوك متكرر = قواعد متناقضة)
// users/{uid} و users/{uid}/storePoints/{mid} بيشتركوا في نفس الاسم من الأصل (v33) — فبنقارن بالقديم
const counts=src=>{const c={}; for(const p of paths(src)) c[p]=(c[p]||0)+1; return c;};
const c41=counts(v41), c33=counts(v33);
for(const [p,n] of Object.entries(c41)) assert.equal(n,c33[p]||1,'المجموعة '+p+' اتكررت زيادة عن v33');

// ٥) بلوك الانتظار: مالك/طاقم قراءة، كتابة لمالك أو إداري، الفريق تابع للأكاديمية، الحالات الأربعة
const w=v41.slice(v41.indexOf('match /academyWaitlist/{wid}'));
const wBlock=w.slice(0,w.indexOf('allow delete'));
assert.ok(wBlock.includes('acOwnerOrStaff(resource.data.academyId)'),'قراءة الانتظار لمالك/طاقم بس');
assert.ok(wBlock.includes('acOwnerOrAdmin(request.resource.data.academyId)'),'كتابة الانتظار لمالك/إداري');
assert.ok(wBlock.includes("documents/academyTeams/$(request.resource.data.teamId)).data.academyId == request.resource.data.academyId"),'الفريق لازم يكون تابع لنفس الأكاديمية');
assert.ok(wBlock.includes("['WAITING','INVITED','JOINED','DROPPED']"),'حالات الانتظار الأربعة');
assert.ok(wBlock.includes("phone.matches('^\\\\+?[0-9]{7,15}$')"),'تحقق التليفون');
assert.ok(w.slice(0,w.indexOf('match /academyNotes')).includes('ownsMerchant(resource.data.academyId)'),'حذف الانتظار للمالك بس');

// ٦) بلوك الملاحظات: اللاعب تابع للأكاديمية، الأنواع الأربعة، النص ٢–٢٨٠، مفيش تعديل
const n=v41.slice(v41.indexOf('match /academyNotes/{nid}'));
assert.ok(n.includes("documents/academyPlayers/$(request.resource.data.playerId)).data.academyId == request.resource.data.academyId"),'اللاعب لازم يكون تابع للأكاديمية');
assert.ok(n.includes("['PROGRESS','BEHAVIOR','ATTENDANCE','OTHER']"),'أنواع الملاحظة الأربعة');
assert.ok(n.includes('text.size() >= 2')&&n.includes('text.size() <= 280'),'حدود النص');
assert.ok(n.includes('createdAt == request.time'),'وقت الإنشاء من السيرفر');
assert.ok(!/match \/academyNotes\/\{nid\}[\s\S]*?allow update:/.test(n.slice(0,n.indexOf('allow delete'))),'مفيش تعديل على الملاحظات');

// ٧) الهيدر + المرجع للرجوع
assert.ok(v41.includes('v41'),'الملف مكتوب عليه v41');
assert.ok(v41.includes('firestore.v40.full.rules'),'سطر الرجوع لـ v40');
assert.ok(v41.includes('academyWaitlist')&&v41.includes('academyNotes'),'البلوكين مذكورين في الهيدر');
