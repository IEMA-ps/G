import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {requestMessage:rm,requestForm:rf}=await import('./support-requests.js');
const ok={name:'منى',phone:'01012345678',area:'الهرم',business:'عيادة',activity:'عيادات',marketerCode:'MK-ABC123'},acc={uid:'u1',email:'a@b.c'};
const t=rm('service',ok,acc);
assert.match(t,/^طلب الانضمام كمقدم خدمة/);assert.match(t,/نوع الخدمة: عيادات/);assert.match(t,/اسم الخدمة: عيادة/);assert.match(t,/معرّف الحساب: u1/);
assert.throws(()=>rm('service',{...ok,business:''},acc));assert.throws(()=>rm('service',{...ok,activity:''},acc));assert.throws(()=>rm('bogus',ok,acc));
assert.match(rm('merchant',ok,acc),/^طلب تسجيل متجر/);
// كود المسوّق اختياري للمتجر ومقدم الخدمة، وكمان للمندوب
const noCode=rm('merchant',{...ok,marketerCode:''},acc);
assert.match(noCode,/^طلب تسجيل متجر/);assert.doesNotMatch(noCode,/كود المسوّق/);
const svcNoCode=rm('service',{...ok,marketerCode:''},acc);
assert.match(svcNoCode,/^طلب الانضمام كمقدم خدمة/);assert.doesNotMatch(svcNoCode,/كود المسوّق/);
assert.match(rm('merchant',{...ok,marketerCode:'mk-abc123'},acc),/كود المسوّق للمراجعة: MK-ABC123/);
assert.throws(()=>rm('merchant',{...ok,marketerCode:'ab'},acc));
assert.doesNotThrow(()=>rm('delivery',{name:'م',phone:'01012345678',area:'الهرم',vehicle:'موتوسيكل'},acc));assert.match(rm('delivery',{name:'م',phone:'01012345678',area:'الهرم',vehicle:'موتوسيكل',marketerCode:'mk-abc123'},acc),/كود المسوّق للمراجعة: MK-ABC123/);
const svcForm=rf('service',{},true,s=>s);
assert.match(svcForm,/كود المسوّق \(اختياري\)/);assert.doesNotMatch(svcForm,/required maxlength="64"/);
const courierForm=rf('delivery',{},true,s=>s);
assert.match(courierForm,/كود المسوّق \(اختياري\)/);assert.doesNotMatch(courierForm,/required maxlength="64"/);
assert.match(rf('service',{},true,s=>s),/طلب الانضمام كمقدم خدمة/);
// الطلب داخل التطبيق: الكود اختياري، وبعد الإرسال الصفحة بتتقفل
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
const fn=html.slice(html.indexOf('window.submitMemberRequest'),html.indexOf('window.pickMemberId'));
assert.match(fn,/if\(mc\)\{/);
assert.match(fn,/UI\.closeModal\(\)/);
assert.doesNotMatch(fn,/marketerCode=mc;\s*\n\s*if\(kind!=='delivery'\)/);
console.log('PASS service join request message and form');
