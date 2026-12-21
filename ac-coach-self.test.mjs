// الكابتن اللي بيفتح الحصة بيتسجل حاضر تلقائيًا، ومابيتكتبش «مؤكد: غايب» من غير ما حد يأكد.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
// التسجيل التلقائي جوه اشتراك مستند الكابتن
const i=src.indexOf("coachAttId(r.id,S.user.uid)");
assert.ok(i>0,'مفيش اشتراك مستند الكابتن');
const block=src.slice(i,i+900);
assert.ok(/const had=sn\.exists\(\)/.test(block),'بنعرف لو فيه سجل قبل كده');
assert.ok(/selfTried/.test(block),'مرة واحدة بس');
assert.ok(/coachWindow\(tm,Date\.now\(\)\)\.ok/.test(block),'التسجيل التلقائي جوه النافذة بس');
assert.ok(/acMarkCoachSelf\(true\)/.test(block),'بيسجل حاضر');
// مفيش كتابة «غايب» تلقائية
assert.equal((src.match(/confirmed:\s*false/g)||[]).length,0,'مفيش confirmed:false ثابت في الكود');
assert.ok(!/acConfirmCoach\([^)]*,false\)/.test(src.replace(/onclick="acConfirmCoach\('\$\{esc\(c\.uid\)\}',false\)"/g,'')),'التأكيد بالغياب من زرار بس');
// قبل ما السجل يوصل الشاشة بتقول بيتحمّل مش لم يسجّل
assert.ok(/ss\.myCoachRec===undefined\?'بيتحمّل…'/.test(src),'حالة التحميل واضحة');
assert.ok(cacheVersion(sw)>=392,'لازم رفع نسخة الكاش بعد v156');
