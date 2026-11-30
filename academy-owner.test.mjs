import assert from 'assert';
import fs from 'fs';
// services.js بيتحمّل بمسار مطلق في المتصفح: نبدّله بمسار محلي للاختبار
const src=fs.readFileSync(new URL('./academy-owner.js',import.meta.url),'utf8').replace("'/services.js?v=svc-8'","'./services.js'");
const tmp=new URL('./.academy-owner.tmp.mjs',import.meta.url); fs.writeFileSync(tmp,src);
const A=await import(tmp.href); fs.unlinkSync(tmp);
const ok=(c,m)=>assert.ok(c,m);
// الأكواد
const c=A.newCode(()=>0.5); ok(A.CODE_RE.test(c),'code shape'); ok(c.length===6,'6 chars');
for(let i=0;i<200;i++) ok(A.CODE_RE.test(A.newCode()),'random code shape');
// الجدول
ok(A.cleanSchedule([{day:'السبت',from:'17:00',to:'18:30'}]).length===1,'valid slot');
ok(A.cleanSchedule([{day:'السبت',from:'18:30',to:'17:00'}]).length===0,'end before start');
ok(A.cleanSchedule([{day:'السبت',from:'17:00',to:'17:00'}]).length===0,'zero length');
ok(A.cleanSchedule([{day:'Sat',from:'17:00',to:'18:00'}]).length===0,'unknown day');
ok(A.cleanSchedule([{day:'السبت',from:'25:00',to:'26:00'}]).length===0,'bad time');
ok(A.cleanSchedule(Array.from({length:20},(_,i)=>({day:'السبت',from:'1'+(i%10)+':00',to:'2'+(i%4)+':30'}))).length<=14,'max 14');
ok(A.cleanSchedule([{day:'السبت',from:'17:00',to:'18:00'},{day:'السبت',from:'17:00',to:'18:00'}]).length===1,'dedupe');
ok(A.scheduleLabel([{day:'السبت',from:'17:00',to:'18:30'}])==='السبت من 17:00 إلى 18:30','label');
// الفريق
const base={name:'براعم ٢٠١٥',sport:'كرة قدم',ageGroup:'7 إلى 9',capacity:'20',schedule:[{day:'السبت',from:'17:00',to:'18:30'}]};
const t=A.buildTeam(base,'M1'); ok(t.ok,'team ok');
assert.deepStrictEqual(Object.keys(t.data).sort(),['academyId','active','ageGroup','capacity','name','schedule','sport']);
ok(t.data.capacity===20&&t.data.active===true,'types');
ok(!A.buildTeam({...base,name:''},'M1').ok,'empty name');
ok(!A.buildTeam({...base,name:'x'.repeat(41)},'M1').ok,'long name');
ok(!A.buildTeam({...base,sport:'شطرنج'},'M1').ok,'sport list');
ok(!A.buildTeam({...base,ageGroup:'3'},'M1').ok,'age list');
ok(!A.buildTeam({...base,capacity:0},'M1').ok,'cap 0');
ok(!A.buildTeam({...base,capacity:201},'M1').ok,'cap 201');
ok(!A.buildTeam({...base,capacity:2.5},'M1').ok,'cap fraction');
ok(!A.buildTeam({...base,schedule:[{day:'السبت',from:'18:00',to:'17:00'}]},'M1').ok,'bad slot rejects whole team');
ok(A.buildTeam({...base,schedule:[{day:'',from:'',to:''}]},'M1').ok,'blank row ignored');
ok(A.buildTeam({...base,schedule:[]},'M1').ok,'no schedule ok');
ok(A.buildTeam(base,'M1',false).data.active===false,'inactive team');
// كود الكابتن
const now=1_700_000_000_000; const inv=A.buildStaffInvite('M1','U1',now);
assert.deepStrictEqual(Object.keys(inv).sort(),['academyId','createdBy','expiresAt','revoked','usedAt','usedBy']);
ok(inv.expiresAt>now&&inv.expiresAt<=now+604800000,'within 7 days');
ok(inv.usedBy===null&&inv.usedAt===null&&inv.revoked===false,'fresh');
ok(A.inviteState(inv,now)==='ACTIVE','active');
ok(A.inviteState(inv,now+8*86400000)==='EXPIRED','expired');
ok(A.inviteState({...inv,revoked:true},now)==='REVOKED','revoked');
ok(A.inviteState({...inv,usedBy:'U2'},now)==='USED','used');
ok(A.daysLeft(inv,now)===7,'days left');
console.log('academy-owner: ok');
