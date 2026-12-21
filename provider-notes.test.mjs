// فحص «ملاحظات التقدّم»: بناء الملاحظة، الترتيب، الملخص، رسالة ولي الأمر، والربط في الشاشة.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as N from './provider-notes.js';

const ok=N.buildNoteDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',rating:'4',text:'  حل الواجب كامل  '},'u1');
assert.equal(ok.ok,true);
assert.equal(ok.data.text,'حل الواجب كامل','المسافات بتتشال');
assert.equal(ok.data.rating,4); assert.equal(ok.data.date,'2026-11-30'); assert.equal(ok.data.createdBy,'u1');
assert.equal(N.buildNoteDoc({ownerId:'',studentId:'s1',date:'2026-11-30',rating:4,text:'تمام'}).ok,false,'لازم صاحب نشاط');
assert.equal(N.buildNoteDoc({ownerId:'m1',studentId:'',date:'2026-11-30',rating:4,text:'تمام'}).ok,false,'لازم طالب');
assert.equal(N.buildNoteDoc({ownerId:'m1',studentId:'s1',date:'30/11/2026',rating:4,text:'تمام'}).ok,false,'تاريخ غلط');
assert.equal(N.buildNoteDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',rating:4,text:' '}).ok,false,'كلام فاضي');
assert.equal(N.buildNoteDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',rating:0,text:'تمام'}).ok,false,'تقييم بره المدى');
assert.equal(N.buildNoteDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',rating:6,text:'تمام'}).ok,false,'تقييم بره المدى');
assert.equal(N.buildNoteDoc({ownerId:'m1',studentId:'s1',date:'2026-11-30',rating:3,text:'x'.repeat(401)}).ok,false,'كلام طويل');
assert.equal(N.ratingLabel(5),'ممتاز'); assert.equal(N.ratingLabel(1),'محتاج شغل كتير'); assert.equal(N.ratingLabel(9),'');

const rows=[{id:'n1',studentId:'s1',date:'2026-11-28',rating:3,text:'أ'},{id:'n2',studentId:'s1',date:'2026-11-30',rating:5,text:'ب'},{id:'n3',studentId:'s2',date:'2026-11-29',rating:4,text:'ج'}];
assert.deepEqual(N.sortNotes(rows).map(n=>n.id),['n2','n3','n1'],'الأحدث الأول');
assert.deepEqual(N.notesOf(rows,'s1').map(n=>n.id),['n1','n2']);
assert.deepEqual(N.ratingSummary(N.notesOf(rows,'s1')),{avg:4,last:3,count:2});
assert.deepEqual(N.ratingSummary([]),{avg:0,last:0,count:0});
const rep=N.studentReport(rows,'s1');
assert.equal(rep.count,2); assert.equal(rep.recent[0].id,'n2','آخر ملاحظة هي الأحدث');
assert.equal(N.studentReport(rows,'nobody').count,0);

const txt=N.noteText({date:'2026-11-30',rating:5,text:'حل الواجب كامل'},{studentName:'محمد',providerName:'مدرس برمجه'});
assert.ok(txt.includes('محمد')&&txt.includes('30/11/2026')&&txt.includes('حل الواجب كامل')&&txt.includes('ممتاز'));
assert.ok(!/\d{3,}/.test(txt.replace(/30\/11\/2026/,'')),'مفيش أي مبلغ في الرسالة');
assert.ok(N.noteWaLink('01012345678',{date:'2026-11-30',rating:5,text:'تمام'},{studentName:'محمد'}).startsWith('https://wa.me/201012345678?text='));
assert.equal(N.noteWaLink('',{text:'تمام'}),'');

const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8');
assert.ok(html.includes("import * as Nt from '/provider-notes.js?v=nt-1;'") || html.includes("lazyNS('/provider-notes.js?v=nt-1')"),'الموديول مش متحمّل');
assert.ok(html.includes('function ntSectionHTML(){'),'شاشة الملاحظات مش موجودة');
assert.ok(html.includes("onclick=\"ntOpen('${esc(r.id)}')\""),'زرار الملاحظات مش في سطر الطالب');
assert.ok(html.includes("collection(db,'providerNotes'),where('ownerId','==',mid)"),'الاشتراك مش على مجموعة الملاحظات');
assert.ok(html.includes('مش مسموحلك بالعملية دي دلوقتي'),'رسالة القواعد الناقصة مش موجودة');
const sw=fs.readFileSync('sw.js','utf8');
assert.ok(sw.includes("'/provider-notes.js'"),'الملف مش في SHELL');
const frag=fs.readFileSync('firestore.v37.provider-notes.fragment.rules','utf8');
assert.ok(frag.includes('match /providerNotes/{nid}')&&frag.includes('rating >= 1 && request.resource.data.rating <= 5'),'بلوك القواعد ناقص');
assert.ok(!/allow read: if signedIn\(\);\n/.test(frag),'ممنوع قراءة مفتوحة');
console.log('provider-notes: ok');
