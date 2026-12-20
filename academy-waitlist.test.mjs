// فحص «قائمة انتظار الفرق»: بناء المستند، الترتيب، العدّاد، الأماكن الفاضية، ونص كود القيد.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as W from './academy-waitlist.js';

const ok=W.buildEntry({academyId:'ac1',teamId:'t1',name:'سامي',phone:'0101 234 5678',note:'مستني دور'},'u1');
assert.equal(ok.ok,true);
assert.equal(ok.data.phone,'01012345678','المسافات بتتشال');
assert.equal(ok.data.status,'WAITING'); assert.equal(ok.data.createdBy,'u1');
assert.equal(W.buildEntry({academyId:'ac1',teamId:'',name:'سامي',phone:'01012345678'}).ok,false,'لازم فريق');
assert.equal(W.buildEntry({academyId:'',teamId:'t1',name:'سامي',phone:'01012345678'}).ok,false,'لازم أكاديمية');
assert.equal(W.buildEntry({academyId:'ac1',teamId:'t1',name:'س',phone:'01012345678'}).ok,false,'الاسم قصير');
assert.equal(W.buildEntry({academyId:'ac1',teamId:'t1',name:'سامي',phone:'123'}).ok,false,'رقم غلط');
assert.equal(W.buildEntry({academyId:'ac1',teamId:'t1',name:'سامي',phone:'+201012345678'}).ok,true,'دولي مقبول');
assert.equal(W.buildEntry({academyId:'ac1',teamId:'t1',name:'سامي',phone:'01012345678',note:'x'.repeat(W.MAX_NOTE+1)}).ok,false,'ملاحظة طويلة');
assert.equal(W.buildEntry({academyId:'ac1',teamId:'t1',name:'سامي',phone:'01012345678',status:'ZZZ'}).data.status,'WAITING','حالة غريبة = مستني');
assert.equal(W.buildEntry({academyId:'ac1',teamId:'t1',name:'سامي',phone:'01012345678',status:'JOINED'}).data.status,'JOINED');

const rows=[
  {id:'w1',name:'باسم',phone:'01100000001',status:'WAITING',createdAt:200},
  {id:'w2',name:'أحمد',phone:'01100000002',status:'WAITING',createdAt:100},
  {id:'w3',name:'كريم',phone:'01100000003',status:'INVITED',createdAt:50},
  {id:'w4',name:'يوسف',phone:'01100000004',status:'JOINED',createdAt:10},
  {id:'w5',name:'هاني',phone:'01100000005',status:'DROPPED',createdAt:5}
];
assert.deepEqual(W.sortEntries(rows).map(r=>r.id),['w2','w1','w3','w4','w5'],'المستني الأول والأقدم أول');
assert.deepEqual(W.countByStatus(rows),{WAITING:2,INVITED:1,JOINED:1,DROPPED:1});
assert.equal(W.waitingCount(rows),2);
assert.equal(W.nextInLine(rows).id,'w2','اللي بعده في الدور');
assert.equal(W.nextInLine([{id:'x',status:'JOINED'}]),null);
assert.equal(W.filterEntries(rows,'كريم')[0].id,'w3');
assert.equal(W.filterEntries(rows,'01100000002')[0].id,'w2','بحث بالرقم');
assert.equal(W.filterEntries(rows,'').length,5);

const team={id:'t1',capacity:20};
assert.equal(W.placesLeft(team,[{teamId:'t1',status:'ACTIVE'},{teamId:'t1',status:'ACTIVE'},{teamId:'t2',status:'ACTIVE'}]),18,'بس بتاع الفريق');
assert.equal(W.placesLeft({id:'t9',capacity:3},[]),3);
assert.equal(W.placesLeft({id:'t1',capacity:1},[{teamId:'t1',status:'ACTIVE'},{teamId:'t1',status:'ACTIVE'}]),0,'مش بالسالب');

const text=W.inviteText({playerName:'سامي',academyName:'أكاديمية النجوم',teamName:'براعم',code:'ab2c3d'});
assert.ok(text.includes('سامي')&&text.includes('أكاديمية النجوم')&&text.includes('براعم')&&text.includes('AB2C3D'),'الكود كابيتال');
assert.ok(!/جنيه|ج\.م|مبلغ|دفع|سعر|فلوس/.test(text),'مفيش أي كلام عن فلوس');
assert.ok(W.inviteText({}).length>0,'نص افتراضي');

const html=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(html.includes("'/academy-waitlist.js?v=acw-1'"),'index.html بيستورد الموديول');
assert.ok(html.includes('acWaitlistCard()'),'الكارت متوصّل');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(fs.readFileSync('app.js','utf8').includes("lazyNS('/academy-waitlist.js"),'الموديول بيتحمّل عند الحاجة مش في SHELL')
