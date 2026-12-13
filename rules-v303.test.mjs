// v303 = v302 + حقول صاحب العمل في jobs بس. الفحص: مفيش أي تغيير تاني في أي مجموعة.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const a = fs.readFileSync('./firestore.v302.full.rules', 'utf8').split('\n');
const raw = fs.readFileSync('./firestore.v303.full.rules', 'utf8');
const b = raw.split('\n');
test('رأس الملف بيقول إن التغيير في jobs بس', () => {
  assert.ok(raw.startsWith('// ===== v303 = v302 + حقول صاحب العمل'));
  assert.ok(raw.includes('الرجوع: انشر firestore.v302.full.rules'));
});
test('مفيش سطر اتشال من v302 غير سطر مفاتيح jobBase', () => {
  const set = new Set(b);
  const removed = a.filter(l => !set.has(l));
  assert.equal(removed.length, 1, removed.join('\n').slice(0, 300));
  assert.ok(removed[0].includes("hasOnly(['type','title','area','description','ownerUid'"));
});
test('السطور المضافة كلها في الحقول الجديدة', () => {
  const set = new Set(a);
  const added = b.slice(8).filter(l => !set.has(l));
  assert.ok(added.length >= 4);
  for (const l of added) assert.ok(/company|salary|requirements|v303|hasOnly/.test(l), l);
});
test('الحقول الجديدة بحدودها', () => {
  assert.ok(raw.includes("d.company is string && d.company.size() >= 1 && d.company.size() <= 60"));
  assert.ok(raw.includes("d.salary is string && d.salary.size() >= 1 && d.salary.size() <= 40"));
  assert.ok(raw.includes("d.requirements is string && d.requirements.size() >= 1 && d.requirements.size() <= 150"));
});
test('نفس عدد مجموعات match زي v302 (مفيش مجموعة اتلمست)', () => {
  const n = s => s.filter(l => l.includes('match /')).length;
  assert.equal(n(b), n(a));
});
test('قواعد users زي ما هي (المصدر بيتكتب بتحديث من صاحب الحساب)', () => {
  const users = s => s.filter(l => l.includes("match /users/{uid}") || l.includes('validSelfUser'));
  assert.deepEqual(users(b), users(a));
});
