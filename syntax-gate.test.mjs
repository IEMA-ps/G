// بوابة الصياغة: أي ملف جافاسكريبت بيتنشر لازم يتقرا من غير أخطاء صياغة.
import test from 'node:test';import assert from 'node:assert/strict';
import {checkRef,checkSource,isModule} from './tools/syntax-gate.mjs';
test('قوس ناقص في سكربت عادي بيتلقط',()=>{
  const err=checkSource('x.js','function a(){ if(1){ return 1 }\n');
  assert.ok(err,'المفروض يتلقط');
  assert.match(err.message,/SyntaxError|Unexpected/);
});
test('قوس ناقص في موديول بيتلقط',()=>{
  const err=checkSource('x.js',"import '/a.js';\nexport function b(){ return 1\n");
  assert.ok(err,'المفروض يتلقط');
});
test('ملف سليم بيعدي',()=>{
  assert.equal(checkSource('x.js','function a(){return 1}\na();\n'),null);
  assert.equal(checkSource('m.js',"import '/a.js';\nexport const x=1;\n"),null);
});
test('تمييز الموديول من السكربت',()=>{
  assert.equal(isModule("import '/a.js';\n"),true);
  assert.equal(isModule('var x=1;\n'),false);
});
test('كل ملفات الريبو اللي بتتنشر سليمة',()=>{
  const {checked,errors}=checkRef('HEAD',process.cwd());
  assert.ok(checked>100,'عدد الملفات قليل: '+checked);
  assert.deepEqual(errors,[],'ملفات مش قابلة للتحليل: '+JSON.stringify(errors));
});
test('app.js تحديدًا سليم (الملف اللي وقع قبل كده)',()=>{
  assert.equal(checkRef('HEAD',process.cwd()).errors.filter(e=>e.file==='app.js').length,0);
});
