// فحص فهرس القواعد: كل ملف قواعد في الريبو مذكور في RULES.md، والنسخة الشغالة والجاهزة مظبوطين.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const idx=fs.readFileSync('./RULES.md','utf8');
const files=fs.readdirSync('.').filter(f=>f.includes('rules')&&!f.endsWith('.test.mjs')&&fs.statSync(f).isFile());
assert.ok(files.length>=40,'عدد ملفات القواعد اتغير بشكل غريب: '+files.length);
for(const f of files) assert.ok(idx.includes('`'+f+'`'),'ملف قواعد مش مذكور في RULES.md: '+f);
assert.ok(/على السيرفر دلوقتي[^\n]*firestore\.v42\.full\.rules/.test(idx),'سطر «على السيرفر دلوقتي» لازم يشاور على v42');
assert.ok(/جاهزة للنشر[^\n]*firestore\.v42\.full\.rules/.test(idx),'سطر «جاهزة للنشر» لازم يشاور على v41');
assert.ok(idx.includes('academyWaitlist')&&idx.includes('academyNotes'),'v41 مذكور فيها الجديد');
assert.ok(idx.includes('Firebase Console'),'خطوة النشر مذكورة');
assert.ok(/الرجوع/.test(idx),'خطوة الرجوع مذكورة');
for(const f of files.filter(f=>f.endsWith('.full.rules'))){
  const line=idx.split('\n').find(l=>l.trim().startsWith('| `'+f+'`'));
  assert.ok(line&&line.includes('كاملة'),'الملف الكامل مش متسجل كـ«كاملة»: '+f);
}
for(const f of files.filter(f=>f.includes('.fragment'))){
  const line=idx.split('\n').find(l=>l.trim().startsWith('| `'+f+'`'));
  assert.ok(line&&line.includes('فراجمنت'),'الفراجمنت مش متسجل كفراجمنت: '+f);
}
for(const f of files){
  const n=idx.split('\n').filter(l=>l.trim().startsWith('| `'+f+'`')).length;
  assert.equal(n,1,'الملف متسجل '+n+' مرات في الجدول: '+f);
}
