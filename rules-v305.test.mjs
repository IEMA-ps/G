// v305 = v304 + التعيين المباشر للمسوق (mode = DIRECT) بس. الفحص: مفيش أي تغيير تاني في أي مجموعة.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const a = fs.readFileSync('./firestore.v304.full.rules', 'utf8').split('\n');
const raw = fs.readFileSync('./firestore.v305.full.rules', 'utf8');
const b = raw.split('\n');
test('رأس الملف بيقول إن التغيير في التعيين المباشر بس', () => {
  assert.ok(raw.startsWith('// ===== v305 = v304 + تعيين المسوق مباشرة'));
  assert.ok(raw.includes('الرجوع: انشر firestore.v304.full.rules'));
});
test('السطر اللي اتغير هو سطر EXCEPTION بس (اتزود قبله شرط DIRECT)', () => {
  const set = new Set(b);
  const removed = a.filter(l => !set.has(l));
  assert.equal(removed.length, 1, removed.join('\n').slice(0, 300));
  assert.ok(removed[0].includes("a.mode == 'EXCEPTION'"));
});
test('السطور المضافة هي شرط DIRECT وحدوده', () => {
  const set = new Set(a);
  const added = b.slice(6).filter(l => !set.has(l));
  assert.equal(added.length, 2, added.join('\n'));
  assert.ok(added.some(l => /a.mode == 'DIRECT'/.test(l)));
  for (const l of added) assert.ok(/DIRECT|EXCEPTION/.test(l), l);
  assert.ok(raw.includes("(a.mode == 'DIRECT' && ids is list && ids.size()==0 && a.reason == '')"));
});
test('الشروط القديمة (TARGET/EXCEPTION) لسه مقبولة لنسخ التطبيق القديمة', () => {
  assert.ok(raw.includes("(a.mode == 'EXCEPTION' && ids.size()==0 && a.reason is string && a.reason.size()>=10 && a.reason.size()<=1000)"));
  assert.ok(raw.includes("(a.mode == 'TARGET' && ids is list && ids.size()==5 && ids.toSet().size()==5 && a.reason == ''"));
});
test('شروط التعيين التانية زي v304 بالظبط', () => {
  for (const l of [
    "&& get(/databases/$(database)/documents/users/$(uid)).data.role == 'CUSTOMER'",
    "&& getAfter(/databases/$(database)/documents/users/$(uid)).data.role == 'MARKETER'",
    "&& getAfter(/databases/$(database)/documents/marketerWindows/$(a.windowId)).data.kind == 'APPOINTMENT'",
    "&& a.keys().hasOnly(['id','windowId','mode','proofIds','reason','createdAt','createdBy'])",
  ]) assert.ok(raw.includes(l), l);
});
test('نفس عدد مجموعات match زي v304 (مفيش مجموعة اتلمست)', () => {
  const n = s => s.filter(l => l.includes('match /')).length;
  assert.equal(n(b), n(a));
});
test('الفراجمنت بيطابق الدالة اللي في الملف الكامل', () => {
  const frag = fs.readFileSync('./firestore.v305.marketer-direct.fragment.rules', 'utf8');
  const fn = s => s.slice(s.indexOf('function validAppointment'), s.indexOf('function promotionHasProof'));
  assert.equal(fn(frag).trim(), fn(raw).trim());
});
