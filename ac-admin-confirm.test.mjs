// الإداري بيأكد حضور الكباتن من شاشته، والنافذة المقفولة مابتمنعوش.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(/const can=role==='owner'\|\|role==='admin';/.test(src),'أزرار التأكيد ظاهرة للإداري زي المالك');
assert.ok(!/if\(role==='admin'&&!w\.ok\)\{UI\.toast\(w\.error\);return;\}/.test(src),'مفيش منع للإداري بره النافذة');
assert.ok(/لسه تقدر تأكد حضور الكباتن في أي وقت/.test(src),'الشاشة بتقول له إنه يقدر يأكد');
assert.ok(/const ownerLate=role==='owner'&&!w\.ok;/.test(src),'ownerEdited للمالك بس');
assert.ok(/CACHE='alababak-services-v1([5-9][0-9])'/.test(sw),'لازم رفع نسخة الكاش');
