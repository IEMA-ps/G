// فحص «المجموعات»: بناء المستند، الطلاب داخل/بره، البحث، والنص الجاهز للنسخ.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from './provider-groups.js';
import {DAY_NAMES, GRADES} from './services.js';

const ok=G.buildGroupDoc({ownerId:'m1',name:'  مجموعة السبت ',grade:GRADES[9],day:'السبت',time:'16:30',studentIds:['s1','s1','s2'],note:'مراجعة'},'u1');
assert.equal(ok.ok,true);
assert.equal(ok.data.name,'مجموعة السبت');
assert.equal(ok.data.grade,GRADES[9]); assert.equal(ok.data.day,'السبت'); assert.equal(ok.data.time,'16:30');
assert.deepEqual(ok.data.studentIds,['s1','s2']); assert.equal(ok.data.createdBy,'u1');
assert.equal(G.buildGroupDoc({ownerId:'',name:'مجموعة'}).ok,false,'لازم صاحب نشاط');
assert.equal(G.buildGroupDoc({ownerId:'m1',name:'م'}).ok,false,'اسم قصير');
assert.equal(G.buildGroupDoc({ownerId:'m1',name:'مجموعة',grade:'سنة غريبة'}).ok,false,'سنة مش معروفة');
assert.equal(G.buildGroupDoc({ownerId:'m1',name:'مجموعة',day:'يوم غريب'}).ok,false,'يوم مش معروف');
assert.equal(G.buildGroupDoc({ownerId:'m1',name:'مجموعة',time:'25:00'}).ok,false,'ميعاد غلط');
assert.equal(G.buildGroupDoc({ownerId:'m1',name:'مجموعة',time:''}).ok,true,'الميعاد اختياري');
assert.equal(G.buildGroupDoc({ownerId:'m1',name:'مجموعة',note:'x'.repeat(201)}).ok,false,'ملاحظة طويلة');
assert.equal(G.buildGroupDoc({ownerId:'m1',name:'مجموعة',studentIds:Array.from({length:61},(_,i)=>'s'+i)}).ok,false,'حد أقصى للطلاب');
assert.deepEqual(G.days(),DAY_NAMES); assert.equal(G.grades().length,GRADES.length);
assert.equal(G.isTime('09:05'),true); assert.equal(G.isTime('9:5'),false);

assert.deepEqual(G.addStudent(['s1'],'s2'),['s1','s2']);
assert.deepEqual(G.addStudent(['s1'],'s1'),['s1'],'مفيش تكرار');
assert.deepEqual(G.removeStudent(['s1','s2'],'s1'),['s2']);
assert.deepEqual(G.toggleStudent(['s1'],'s1'),[]);
assert.deepEqual(G.toggleStudent(['s1'],'s9'),['s1','s9']);
const students=[{id:'s1',name:'محمد',phone:'01012345678'},{id:'s2',name:'سارة',phone:'01198765432'},{id:'s3',name:'يوسف',phone:''}];
const grp={id:'g1',name:'مجموعة السبت',day:'السبت',time:'16:30',grade:GRADES[9],studentIds:['s1','s3','gone']};
const gs=G.groupStudents(grp,students);
assert.deepEqual(gs.inside.map(s=>s.id),['s1','s3']);
assert.deepEqual(gs.missing,['gone'],'الطالب المتشال بيتقال عليه');
assert.equal(G.groupLabel(grp),'مجموعة السبت · السبت 16:30 · '+GRADES[9]);
const txt=G.groupText(grp,students);
assert.ok(txt.startsWith('مجموعة السبت · السبت 16:30'));
assert.ok(txt.includes('محمد — 01012345678')&&txt.includes('يوسف'));
assert.equal(txt.split('\n').length,3);
assert.equal(G.groupWaLink('01012345678'),'https://wa.me/201012345678');

const rows=[{name:'مجموعة السبت',grade:GRADES[9],day:'السبت'},{name:'مجموعة الثلاثاء',grade:GRADES[10],day:'الثلاثاء'}];
assert.equal(G.searchGroups(rows,'الثلاثاء').length,1);
assert.equal(G.searchGroups(rows,'').length,2);
assert.equal(G.searchGroups(rows,'مجموعة').length,2);

const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8');
assert.ok(html.includes("import * as Gr from '/provider-groups.js?v=gr-1;'") || html.includes("lazyNS('/provider-groups.js?v=gr-1')"),'الموديول مش متحمّل');
assert.ok(html.includes('function grSectionHTML(){'),'شاشة المجموعات مش موجودة');
assert.ok(html.includes("tabBtn('gr','المجموعات')"),'تاب المجموعات مش في طلابي');
assert.ok(html.includes("collection(db,'providerGroups'),where('ownerId','==',mid)"),'الاشتراك مش على مجموعة المجموعات');
assert.ok(html.includes('مش مسموحلك بالعملية دي دلوقتي'),'رسالة القواعد الناقصة مش موجودة');
const sw=fs.readFileSync('sw.js','utf8');
assert.ok(sw.includes("'/provider-groups.js'"),'الملف مش في SHELL');
const frag=fs.readFileSync('firestore.v36.provider-groups.fragment.rules','utf8');
assert.ok(frag.includes('match /providerGroups/{gid}')&&frag.includes('ownsMerchant(resource.data.ownerId)'),'بلوك القواعد ناقص');
console.log('provider-groups: ok');
