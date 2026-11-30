// فحص ملف قواعد v30: لازم يكون v29 + بلوك الامتحانات بس، ومفيش أي تغيير تاني.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const v29=fs.readFileSync('firestore.v29.full.rules','utf8');
const v30=fs.readFileSync('firestore.v30.full.rules','utf8');
const frag=fs.readFileSync('firestore.v30.provider-exams.fragment.rules','utf8');

// 1) الترويسة والرجوع
assert.ok(v30.startsWith('// v30'),'ترويسة v30 ناقصة');
assert.ok(v30.includes('firestore.v29.full.rules'),'الرجوع لازم يقول v29');

// 2) البلوك الجديد بس هو اللي اتضاف: كل سطر كود في v29 موجود بالترتيب في v30
const code=s=>s.split('\n').filter(l=>!l.trim().startsWith('//')).map(l=>l.trim()).filter(Boolean);
const a=code(v29), b=code(v30);
const start=b.indexOf('function examFields(d){');
const end=b.indexOf('match /examSubmissions/{subId} {');
assert.ok(start>0&&end>start,'بلوك الامتحانات مش موجود');
// آخر سطر في بلوك الامتحانات
const subEnd=b.indexOf('allow update, delete: if signedIn() && (isAdmin() || ownsMerchant(resource.data.ownerId));',end);
assert.ok(subEnd>end);
const blockEnd=b[subEnd+1]==='}'?subEnd+1:subEnd;
const block=b.slice(start,blockEnd+1);
const withoutBlock=b.slice(0,start).concat(b.slice(blockEnd+1));
assert.deepEqual(withoutBlock,a,'v30 لازم يكون v29 + بلوك الامتحانات بس');
assert.ok(block.length>20,'البلوك صغير أوي');

// 3) الحمايات المطلوبة في البلوك
const joined=block.join('\n');
assert.ok(joined.includes("allow get, list: if signedIn() && (isAdmin() || ownsMerchant(resource.data.ownerId));"),'قراءة الامتحان لازم للمدرس صاحبه والإدارة');
assert.ok(/match \/examPublic\/\{code\} \{\n\s*allow get: if signedIn\(\);/.test(v30),'نسخة الطالب لازم تتقرا من أي مسجل دخول');
assert.ok(joined.includes('request.resource.data.uid == request.auth.uid'),'التسليم لازم يكون للطالب نفسه');
assert.ok(joined.includes("request.resource.data.submittedAt == request.time"),'وقت التسليم لازم يكون وقت السيرفر');
// نسخة الطالب: الكتابة لصاحب النشاط بس (مش لأي مسجّل)
const pubBlock=v30.slice(v30.indexOf('match /examPublic/{code}'),v30.indexOf('match /examSubmissions/{subId}'));
assert.ok(/allow create: if signedIn\(\) && request\.resource\.data\.ownerId is string && ownsMerchant\(request\.resource\.data\.ownerId\)/.test(pubBlock),'كتابة نسخة الطالب لازم تكون لصاحب النشاط بس');
assert.ok(/allow update: if signedIn\(\) && ownsMerchant\(resource\.data\.ownerId\)/.test(pubBlock),'تعديل نسخة الطالب لازم يكون لصاحب النشاط بس');
// الإجابات الصح مالهاش أي ذكر في نسخة الطالب
const pub=v30.slice(v30.indexOf('match /examPublic/{code}'),v30.indexOf('match /examSubmissions/{subId}'));
assert.ok(!/\ba\b is (int|number)/.test(pub),'مفيش تحقق من الإجابة الصح في نسخة الطالب');

// 4) شكل الملف
const noComments=v30.split('\n').filter(l=>!l.trim().startsWith('//')).join('\n');
assert.equal(noComments.split('{').length,noComments.split('}').length,'أقواس مش متوازنة');
// 5) الفрагمنت فيه نفس البلوك
assert.ok(frag.includes('match /providerExams/{eid}'));
assert.ok(frag.includes('match /examPublic/{code}'));
assert.ok(frag.includes('match /examSubmissions/{subId}'));
console.log('firestore.v30.rules: ok');
