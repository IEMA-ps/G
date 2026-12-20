// فحص «متابعة اللاعبين»: آخر الحصص، تجميع السجلات، النسبة، الترتيب، ونص متابعة الغياب.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as P from './academy-players.js';

const sessions=[
  {id:'t1_2026-11-30',teamId:'t1',date:'2026-11-30'},
  {id:'t1_2026-11-25',teamId:'t1',date:'2026-11-25'},
  {id:'t1_2026-11-20',teamId:'t1',date:'2026-11-20'},
  {id:'t2_2026-11-28',teamId:'t2',date:'2026-11-28'},
  {id:'t1_bad',teamId:'t1',date:'30/11/2026'}
];
assert.deepEqual(P.sessionsFor(sessions,'t1').map(s=>s.date),['2026-11-30','2026-11-25','2026-11-20'],'الأحدث الأول وبس بتاع الفريق');
assert.deepEqual(P.sessionsFor(sessions,'t2').map(s=>s.date),['2026-11-28']);
assert.deepEqual(P.sessionsFor(sessions,'t1',2).map(s=>s.date),['2026-11-30','2026-11-25'],'حد أقصى');
assert.deepEqual(P.sessionsFor(sessions,'t9'),[],'فريق ملهوش حصص');

const map=P.collect([
  {date:'2026-11-30',records:{p1:true,p2:false}},
  {date:'2026-11-25',records:{p1:true}},
  {date:'bad',records:{p1:false}}
]);
assert.deepEqual(map.p1.map(r=>[r.date,r.present]),[['2026-11-30',true],['2026-11-25',true]],'تاريخ غلط بيتشال');
assert.deepEqual(map.p2,[{date:'2026-11-30',present:false}]);
assert.deepEqual(P.collect([]),{});

const sum=P.summaryFor(map.p1);
assert.deepEqual({days:sum.days,present:sum.present,absent:sum.absent,rate:sum.rate,lastAbsent:sum.lastAbsent},
  {days:2,present:2,absent:0,rate:100,lastAbsent:''},'حضور كامل');
const sum2=P.summaryFor(map.p2);
assert.equal(sum2.rate,0); assert.equal(sum2.lastAbsent,'2026-11-30');
assert.equal(P.rateOf(0,0),0,'مفيش أيام = صفر مش NaN');
assert.equal(P.rateOf(2,3),67);
assert.deepEqual(P.summaryFor([]),{days:0,present:0,absent:0,rate:0,lastAbsent:''});

assert.equal(P.stateOf(sum),'GOOD');
assert.equal(P.stateOf(sum2),'LOW');
assert.equal(P.stateOf(P.summaryFor([])),'NONE','من غير حصص مش «محتاج متابعة»');
assert.equal(P.STATE_LABEL.LOW,'محتاج متابعة');

const players=[{name:'سامي',sum:P.summaryFor(map.p1)},{name:'باسم',sum:P.summaryFor(map.p2)},{name:'أحمد',sum:P.summaryFor([])}];
assert.deepEqual(P.sortPlayers(players).map(p=>p.name),['باسم','سامي','أحمد'],'المحتاج متابعة الأول');
assert.deepEqual(P.sortPlayers([{name:'ب',sum:{days:3,present:1,rate:33}},{name:'أ',sum:{days:3,present:1,rate:33}}]).map(p=>p.name),['أ','ب'],'نفس النسبة = ترتيب عربي');
assert.equal(P.filterPlayers(players,'سا').length,1);
assert.equal(P.filterPlayers(players,'').length,3);
assert.equal(P.filterPlayers(players,'  ').length,3,'مسافات = الكل');

const text=P.followupText({playerName:'سامي',academyName:'أكاديمية النجوم',date:'2026-11-30',rate:67});
assert.ok(text.includes('سامي')&&text.includes('30/11/2026')&&text.includes('أكاديمية النجوم')&&text.includes('67%'));
assert.ok(!/جنيه|ج\.م|مبلغ|دفع|سعر|فلوس/.test(text),'مفيش أي كلام عن فلوس');
assert.ok(P.followupText({}).includes('غاب'),'نص افتراضي مقبول');
assert.equal(P.fmtDate('2026-11-30'),'30/11/2026');
assert.equal(P.fmtDate('30/11/2026'),'');

const html=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(html.includes("'/academy-players.js?v=acp-1'"),'index.html بيستورد الموديول بـ v');
assert.ok(html.includes('acPlayersCard()'),'الكارت متوصّل في شاشة الأكاديمية');
assert.ok(/window\.acAttTeamSet=/.test(html),'هاندلر اختيار الفريق');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(fs.readFileSync('app.js','utf8').includes("lazyNS('/academy-players.js"),'الموديول بيتحمّل عند الحاجة مش في SHELL')

// دورة الحصص للأكاديمية: نفس المنطق على صفوف اللاعب
{
  const rows=[]; for(let i=1;i<=10;i++) rows.push({date:'2026-11-'+String(i).padStart(2,'0'),present:i!==2});
  const c=P.cycleOf(rows);
  assert.equal(c.total,10); assert.equal(c.done,2); assert.equal(c.cycle,2);
  assert.deepEqual(c.squares.slice(0,2),['PRESENT','PRESENT']);
  assert.equal(P.cycleText(c),'أتم 2 من 8');
  const full=P.cycleOf(rows.slice(0,8));
  assert.equal(full.done,0); assert.equal(full.complete,true); assert.equal(full.cycle,2);
  assert.equal(P.cycleOf([]).done,0);
}
console.log('PASS دورة الحصص في الأكاديمية: نفس منطق ٨ حصص.');
{ const eight=[]; for(let i=0;i<8;i++) eight.push({date:'2026-09-'+String(i+1).padStart(2,'0'),present:true});
  assert.equal(P.cycleLabel(P.cycleOf(eight)),'دورة 2 · أتم 0 من 8');
  assert.equal(P.cycleLabel(P.cycleOf(eight.slice(0,3))),'دورة 1 · أتم 3 من 8');
  console.log('PASS نص الدورة في الأكاديمية: نفس الصيغة.'); }
