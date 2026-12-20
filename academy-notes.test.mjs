// فحص «ملاحظات اللاعبين»: بناء الملاحظة، الترتيب، الفلترة، وآخر ملاحظة لكل لاعب.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as N from './academy-notes.js';

const ok=N.buildNote({academyId:'ac1',teamId:'t1',playerId:'p1',kind:'BEHAVIOR',text:'  التزام كويس النهاردة  '},'u1');
assert.equal(ok.ok,true);
assert.equal(ok.data.text,'التزام كويس النهاردة','بيتشال المسافات');
assert.equal(ok.data.kind,'BEHAVIOR'); assert.equal(ok.data.createdBy,'u1');
assert.equal(N.buildNote({academyId:'ac1',teamId:'t1',playerId:'',text:'ملاحظة'}).ok,false,'لازم لاعب');
assert.equal(N.buildNote({academyId:'',teamId:'t1',playerId:'p1',text:'ملاحظة'}).ok,false,'لازم أكاديمية');
assert.equal(N.buildNote({academyId:'ac1',teamId:'t1',playerId:'p1',text:' '}).ok,false,'نص فاضي');
assert.equal(N.buildNote({academyId:'ac1',teamId:'t1',playerId:'p1',text:'x'.repeat(N.MAX_TEXT+1)}).ok,false,'نص طويل');
assert.equal(N.buildNote({academyId:'ac1',teamId:'t1',playerId:'p1',text:'ملاحظة',kind:'ZZZ'}).data.kind,'PROGRESS','نوع غريب = تقدم');
assert.equal(N.KIND_LABEL.ATTENDANCE,'انتظام');

const rows=[
  {id:'n1',playerId:'p1',text:'تقدم في السباحة',createdAt:100},
  {id:'n2',playerId:'p1',text:'اتأخر تاني',createdAt:300},
  {id:'n3',playerId:'p2',text:'سلوك ممتاز',createdAt:200}
];
assert.deepEqual(N.sortNotes(rows).map(r=>r.id),['n2','n3','n1'],'الأحدث الأول');
assert.deepEqual(N.filterNotes(rows,'p1').map(r=>r.id),['n1','n2'],'فلتر لاعب (بترتيب الدخل)');
assert.deepEqual(N.sortNotes(N.filterNotes(rows,'p1')).map(r=>r.id),['n2','n1'],'وبعد الترتيب الأحدث الأول');
assert.deepEqual(N.filterNotes(rows,null,'سباحة').map(r=>r.id),['n1'],'بحث في النص');
assert.equal(N.filterNotes(rows,'p1','').length,2);
assert.equal(N.filterNotes(rows,null,'').length,3);
assert.equal(N.latestByPlayer(rows).p1.id,'n2','آخر ملاحظة للاعب');
assert.equal(N.latestByPlayer(rows).p2.id,'n3');
assert.deepEqual(N.countByPlayer(rows),{p1:2,p2:1});
assert.equal(N.preview('  سطر\nتاني  ',20),'سطر تاني');
assert.equal(N.preview('x'.repeat(80),10).length,10,'القص بعلامة');

const html=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(html.includes("'/academy-notes.js?v=acn-1'"),'index.html بيستورد الموديول');
assert.ok(html.includes('acNotesCard()'),'الكارت متوصّل');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(fs.readFileSync('app.js','utf8').includes("lazyNS('/academy-notes.js"),'الموديول بيتحمّل عند الحاجة مش في SHELL')
