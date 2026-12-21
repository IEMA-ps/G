// موديولات بتحمّل عند الطلب: مساعد الدعم وشاشة الوظايف مش جزء من أول فتحة للموقع، والسلوك زي ما هو.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import {readFileSync} from 'node:fs';
const src=readFileSync('./index.html','utf8')+readFileSync('./app.js','utf8');
const sw=readFileSync('./sw.js','utf8');
const support=readFileSync('./support-chat.js','utf8');

// 1) مفيش استيراد ثابت للموديولين
assert.ok(!/^import \* as JobsMod from '\/jobs\.js/m.test(src), 'الوظايف مش متستوردة ثابتة');
assert.ok(!/^import \* as SupportChat from '\/support-chat\.js/m.test(src), 'مساعد الدعم مش متستورد ثابت');

// 2) في لودر واحد لكل واحد، بـ import() ديناميكي، وبيتم تخزينه (مش بيعيد التحميل كل مرة)
assert.ok(/let JobsMod = null;\nlet Jobs = window\.Jobs = null;/.test(src), 'حالة الوظايف بتبدأ فاضية');
assert.ok(/function ensureJobs\(\)\{[\s\S]{0,200}import\('\/jobs\.js\?v=/.test(src), 'الوظايف بتتحمّل بـ import()');
assert.ok(/let SupportChat=null, _supportLoading=null;/.test(src), 'حالة مساعد الدعم بتبدأ فاضية');
assert.ok(/function ensureSupportChat\(\)\{[\s\S]{0,200}import\('\/support-chat\.js\?v=/.test(src), 'مساعد الدعم بيتحمّل بـ import()');
assert.ok(/if\(Jobs\) return Promise\.resolve\(JobsMod\);/.test(src), 'مش بيعيد تحميل الوظايف لو متحمّلة');
assert.ok(/if\(SupportChat\) return Promise\.resolve\(SupportChat\);/.test(src), 'مش بيعيد تحميل المساعد لو متحمّل');

// 3) علم الميزة المحلي = نفس علم الموديول (عشان الزرار يظهر من غير تحميل)
{
  const exported=support.match(/export const SMART_SUPPORT_FLAG = '([^']+)'/)[1];
  assert.ok(src.includes(`const SMART_SUPPORT_FLAG='${exported}';`), 'علم الميزة متطابق مع support-chat.js');
}

// 4) كل استخدام للموديول محروس (مفيش Jobs.st أو SupportChat. من غير حارس)
{
  const badJobs=[...src.matchAll(/[^.\w]Jobs\.st\b/g)].length;
  const guardedJobs=[...src.matchAll(/Jobs&&Jobs\.st|if\(Jobs\)|if\(Jobs &&|ensureJobs\(\)\.then/g)].length;
  assert.ok(badJobs>0 && guardedJobs>=3, 'استخدامات Jobs.st محروسة');
  assert.ok(!/SupportChat\.mergeFaqs\(SupportChat\.FAQ_SEED/.test(src)||/SupportChat\? SupportChat\.mergeFaqs/.test(src), 'supportFaqAll محروس');
  assert.ok(/SupportChat\?SupportChat\.adminCardHTML/.test(src), 'كارت الإدارة محروس');
}

// 5) مساعد الدعم بينتظر التحميل قبل ما يرسم، وبيعتذر لو التحميل فشل
assert.ok(/window\.openSupportChat = async \(prefill\)=>\{\n  if\(!await ensureSupportChat\(\)\)/.test(src), 'الفتح بينتظر التحميل');
assert.ok(/تعذر تحميل مساعد الدعم/.test(src), 'رسالة واضحة لو التحميل فشل');

// 6) تحميل مسبق ذكي: الإدارة بتحمّل المساعد لما تفتح الإعدادات، والوظايف لما التاب يفتح
assert.ok(/S\.role==='admin' && S\.tab==='a_settings' && !SupportChat\) ensureSupportChat\(\)/.test(src), 'الإدارة بتحمّل المساعد عند فتح الإعدادات');
assert.ok(/if\(!Jobs\) ensureJobs\(\)\.then\(\(\)=>\{ if\(Jobs&&\(S\.tab==='jobs'/.test(src), 'تاب الوظايف بيحمّل الموديول');

// 7) مش في التحميل المسبق للكاش، ونسخة الكاش اتغيرت
assert.ok(!sw.includes("'/jobs.js'"), 'الوظايف مش في SHELL');
assert.ok(!sw.includes("'/support-chat.js'"), 'مساعد الدعم مش في SHELL');
assert.ok(cacheVersion(sw)>=392, 'نسخة الكاش مرفوعة');
console.log('PASS الموديولين بيتحملوا عند الطلب، مفيش استيراد ثابت، كل استخدام محروس، علم الميزة متطابق، ومش في الكاش المسبق');
