// شاشات الأكاديمية بتفتح على فريق فيه لاعبين، مش على أول فريق في القايمة (اللي ممكن يكون فاضي).
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
const i=src.indexOf('function acDefaultTeamId(');
assert.ok(i>0,'مفيش acDefaultTeamId');
const j=src.indexOf('\n}',i)+2;
const fn=new Function(src.slice(i,j)+'\nreturn acDefaultTeamId;')();
const teams=[{id:'t1'},{id:'t2'},{id:'t3'}];
const players=[{id:'p1',teamId:'t2',status:'ACTIVE'},{id:'p2',teamId:'t3',status:'INACTIVE'}];
assert.equal(fn(teams,players),'t2','يفتح على أول فريق فيه لاعبين مقيدين');
assert.equal(fn(teams,[]),'t1','مفيش لاعبين خالص: أول فريق');
assert.equal(fn(teams,[{id:'x',teamId:'t3',status:'INACTIVE'}]),'t1','اللاعب الموقوف مش بيحسب');
assert.equal(fn([],players),'','مفيش فرق');
assert.ok(/acAttTeam[\s\S]{0,120}acDefaultTeamId\(teams,S\.acPlayers\)/.test(src),'متابعة اللاعبين بتستخدم الفريق الافتراضي');
assert.ok(/acNoteTeam[\s\S]{0,120}acDefaultTeamId\(teams,S\.acPlayers\)/.test(src),'ملاحظات اللاعبين بتستخدم الفريق الافتراضي');
assert.ok(cacheVersion(sw)>=392,'لازم رفع نسخة الكاش بعد v156');
