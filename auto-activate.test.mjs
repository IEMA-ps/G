// التفعيل التلقائي: المالك يقلب متجره PENDING→ACTIVE بعد 60 دقيقة، والقواعد هي اللي بتسمح.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8');
const rules=fs.readFileSync('./firestore.v43.draft.full.rules','utf8');
const v42=fs.readFileSync('./firestore.v42.full.rules','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(/const AUTO_ACTIVATE_MS = 60\*60\*1000;/.test(src),'مدة الساعة معرّفة');
assert.ok(/function autoActivateDue\(m, id\)/.test(src),'دالة التفعيل موجودة');
assert.ok(/const at = Number\(m\.registeredAt\)\|\|0;/.test(src) && /nowMs\(\) < at \+ AUTO_ACTIVATE_MS/.test(src),'بتحسب من وقت التسجيل');
assert.ok(/S\.role==='merchant'\) autoActivateDue\(S\.myMerchant, mId\)/.test(src),'التاجر نفسه بيفعّل متجره');
assert.ok(/S\.role==='admin'\) S\.allMerchants\.filter\(x=>x\.status==='PENDING'\)\.forEach\(m=>autoActivateDue/.test(src),'لوحة الأدمن بتعمل sweep');
assert.ok(/function autoActivateLabel\(m\)/.test(src),'سطر الوقت المتبقي للأدمن');
assert.ok(/autoActivateLabel\(m\)/.test(src),'السطر مستخدم في كارت المتجر');
// القواعد: فرع المالك بيتطلب 60 دقيقة وبحقل status بس
assert.ok(/resource\.data\.registeredAt \+ 3600000 <= request\.time\.toMillis\(\)/.test(rules),'شرط الستين دقيقة في القواعد');
assert.ok(/affectedKeys\(\)\.hasOnly\(\['status'\]\)/.test(rules),'تغيير status بس');
assert.ok(!/registeredAt \+ 3600000/.test(v42),'v42 مكنش فيه التفاعل التلقائي');
assert.ok(/CACHE='alababak-services-v164'/.test(sw),'نسخة الكاش مرفوعة');
