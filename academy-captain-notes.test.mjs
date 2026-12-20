// فحص «الكابتن يكتب ملاحظة»: التوصيل في index.html + إنه بيستخدم نفس مجموعة academyNotes
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as N from './academy-notes.js';

const html=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');

// ١) الكارت بيعرض سطر لكل لاعب فيه زرار ملاحظة
assert.ok(html.includes('function acCapPlayerLine('),'سطر اللاعب للكابتن موجود');
assert.ok(html.includes("ro.map(r=>acCapPlayerLine(r,x.academyId,t.id))"),'الكابتن بيرسم سطر لكل لاعب');
assert.ok(/acCapNoteNew\('\$\{esc\(aid\)\}/.test(html)||html.includes("onclick=\"acCapNoteNew("),'زرار الملاحظة متوصّل');
// ٢) الهاندلرات
for(const h of ['window.acCapNoteNew=','window.acCapNoteField=','window.acCapNoteSave=','window.acCapNoteCancel='])
  assert.ok(html.includes(h),'هاندلر ناقص: '+h);
// ٣) نفس المجموعة، ومفيش مجموعة جديدة
assert.ok(html.includes("addDoc(collection(db,'academyNotes')"),'بيكتب في academyNotes');
assert.ok(!/collection\(db,'academyCaptainNotes'\)|collection\(db,'coachNotes'\)/.test(html),'مفيش مجموعة جديدة');
// ٤) الكابتن بيقرا الملاحظات (القراءة مسموحة للطاقم النشط في القواعد)
assert.ok(html.includes("q(query(collection(db,'academyNotes'),where('academyId','==',x.academyId))"),'الطاقم بيشترك في ملاحظات أكاديميته');
// ٥) النص بيتحقق بنفس دوال الموديول
assert.ok(html.includes('AcNotes.buildNote('),'بيستخدم تحقق الموديول');
assert.ok(html.includes('AcNotes.MAX_TEXT'),'حد النص من الموديول');
assert.ok(html.includes('AcNotes.preview('),'معاينة آخر ملاحظة');
assert.equal(N.buildNote({academyId:'a',teamId:'t',playerId:'p',text:'ملاحظة الكابتن'},'u1').ok,true);
assert.equal(N.buildNote({academyId:'a',teamId:'t',playerId:'p',text:''},'u1').ok,false,'نص فاضي مرفوض');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(fs.readFileSync('app.js','utf8').includes("lazyNS('/academy-notes.js"),'الموديول بيتحمّل عند الحاجة مش في SHELL')
