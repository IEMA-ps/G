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
// كود القيد
const team={id:'T1',capacity:20};
const ti=A.buildTeamInvite(team,'M1','U1',now,15);
ok(ti.ok,'team invite ok');
assert.deepStrictEqual(Object.keys(ti.data).sort(),['academyId','createdBy','expiresAt','maxUses','revoked','teamId','usedCount']);
ok(ti.data.expiresAt>now&&ti.data.expiresAt<=now+2592000000,'within 30 days');
ok(ti.data.usedCount===0&&ti.data.revoked===false&&ti.data.maxUses===15,'fresh');
ok(A.buildTeamInvite(team,'M1','U1',now,15,99).data.expiresAt<=now+2592000000,'days capped at 30');
ok(A.buildTeamInvite(team,'M1','U1',now,15,3).data.expiresAt<now+4*86400000,'3 days');
ok(!A.buildTeamInvite(team,'M1','U1',now,0).ok,'0 places');
ok(!A.buildTeamInvite(team,'M1','U1',now,201).ok,'201 places');
ok(!A.buildTeamInvite(team,'M1','U1',now,2.5).ok,'fraction places');
ok(!A.buildTeamInvite(null,'M1','U1',now,5).ok,'no team');
const invs=[{id:'A',teamId:'T1',expiresAt:now+1000,revoked:false,maxUses:5,usedCount:2},{id:'B',teamId:'T1',expiresAt:now+5000,revoked:false,maxUses:5,usedCount:5},{id:'C',teamId:'T1',expiresAt:now+9000,revoked:true,maxUses:5,usedCount:0},{id:'D',teamId:'T2',expiresAt:now+9000,revoked:false,maxUses:5,usedCount:0},{id:'E',teamId:'T1',expiresAt:now-1,revoked:false,maxUses:5,usedCount:0}];
ok(A.activeTeamInvite(invs,'T1',now).id==='B','latest live, ignores revoked/expired/other team');
ok(A.activeTeamInvite(invs,'T3',now)===null,'none');
ok(A.placesLeft(invs[0])===3&&A.placesLeft(invs[1])===0&&A.placesLeft(null)===0,'places left');
const pl=[{teamId:'T1',status:'ACTIVE'},{teamId:'T1',status:'ACTIVE'},{teamId:'T1',status:'SUSPENDED'},{teamId:'T2',status:'ACTIVE'}];
ok(A.enrolledCount(pl,'T1')===2,'enrolled counts active only');
ok(A.suggestedPlaces({id:'T1',capacity:20},pl)===18&&A.suggestedPlaces({id:'T1',capacity:2},pl)===1,'suggested places');
// الكابتن
const fresh={academyId:'M1',createdBy:'U1',expiresAt:now+1000,usedBy:null,usedAt:null,revoked:false};
ok(A.checkRedeem('k7m2qx',fresh,now).ok,'valid, lowercase ok');
ok(!A.checkRedeem('K7M2Q',fresh,now).ok&&!A.checkRedeem('',fresh,now).ok&&!A.checkRedeem('K7M2Q0',fresh,now).ok,'bad shape');
ok(A.checkRedeem('K7M2QX',null,now).error==='الكود مش موجود','missing');
ok(/اتستخدم/.test(A.checkRedeem('K7M2QX',{...fresh,usedBy:'U9'},now).error),'used');
ok(/اتلغى/.test(A.checkRedeem('K7M2QX',{...fresh,revoked:true},now).error),'revoked');
ok(/انتهى/.test(A.checkRedeem('K7M2QX',{...fresh,expiresAt:now-1},now).error),'expired');
ok(A.staffDocId('U2','M1')==='U2_M1','staff id');
const sd=A.buildStaffDoc('U2','M1','  أحمد  ','k7m2qx'); ok(sd.ok,'staff doc');
assert.deepStrictEqual(Object.keys(sd.data).sort(),['academyId','active','code','name','role','uid']);
ok(sd.data.role==='coach'&&sd.data.active===true&&sd.data.code==='K7M2QX'&&sd.data.name==='أحمد','coach only, trimmed, code upper');
ok(!A.buildStaffDoc('U2','M1','   ','K7M2QX').ok,'name required');
ok(A.buildStaffDoc('U2','M1','x'.repeat(80),'K7M2QX').data.name.length===60,'name capped 60');
const rp=[{id:'a',teamId:'T1',status:'ACTIVE',firstName:'يوسف',ageGroup:'7 إلى 9',parentUid:'SECRET'},{id:'b',teamId:'T1',status:'SUSPENDED',firstName:'مريم',ageGroup:'7 إلى 9'},{id:'c',teamId:'T2',status:'ACTIVE',firstName:'علي',ageGroup:'4 إلى 6'}];
const ro=A.captainRoster(rp,'T1'); ok(ro.length===1&&ro[0].firstName==='يوسف','roster active in team only');
assert.deepStrictEqual(Object.keys(ro[0]).sort(),['ageGroup','firstName','id']);
// ولي الأمر
const ei={teamId:'T1',academyId:'M1',expiresAt:now+1000,maxUses:2,usedCount:1,revoked:false};
ok(A.checkEnrollCode('K7M2QX',ei,now).ok,'valid enroll code');
ok(!A.checkEnrollCode('K7M2QX',null,now).ok,'missing');
ok(/اتلغى/.test(A.checkEnrollCode('K7M2QX',{...ei,revoked:true},now).error),'revoked');
ok(/انتهى/.test(A.checkEnrollCode('K7M2QX',{...ei,expiresAt:now-1},now).error),'expired');
ok(/مكتمل/.test(A.checkEnrollCode('K7M2QX',{...ei,usedCount:2},now).error),'full');
ok(!A.checkEnrollCode('bad',ei,now).ok,'bad shape');
const form={firstName:' يوسف ',ageGroup:'7 إلى 9',consent:true};
const pp=A.buildPlayer('k7m2qx',ei,form,'P1'); ok(pp.ok,'player ok');
ok(pp.id==='K7M2QX_1','id = code_usedCountBefore');
assert.deepStrictEqual(Object.keys(pp.data).sort(),['academyId','ageGroup','code','consent','firstName','parentUid','status','teamId']);
ok(pp.data.status==='ACTIVE'&&pp.data.consent===true&&pp.data.parentUid==='P1'&&pp.data.firstName==='يوسف','fields');
ok(!A.buildPlayer('K7M2QX',ei,{...form,consent:false},'P1').ok,'consent false');
ok(!A.buildPlayer('K7M2QX',ei,{...form,consent:undefined},'P1').ok,'consent missing');
ok(!A.buildPlayer('K7M2QX',ei,{...form,consent:'true'},'P1').ok,'consent must be boolean true');
ok(!A.buildPlayer('K7M2QX',ei,{...form,firstName:''},'P1').ok,'empty name');
ok(!A.buildPlayer('K7M2QX',ei,{...form,firstName:'x'.repeat(31)},'P1').ok,'long name');
ok(!A.buildPlayer('K7M2QX',ei,{...form,ageGroup:'3'},'P1').ok,'age list');
ok(!('birthDate' in pp.data)&&!('phone' in pp.data),'no extra personal fields');
ok(A.parentLinkId('T1','P1')==='T1_P1','link id');
assert.deepStrictEqual(Object.keys(A.parentLinkData(ei,'k7m2qx','P1')).sort(),['academyId','code','parentUid','teamId']);
// الحضور
ok(A.todayStr(Date.UTC(2026,10,30,22,30))==='2026-12-01','Cairo date rolls over at 00:30 local (UTC+2)');
ok(A.todayStr(Date.UTC(2026,10,30,10,0))==='2026-11-30','Cairo midday');
const ld=A.lastDays(Date.UTC(2026,10,30,10,0),3); ok(ld.length===3&&ld[0]==='2026-11-30'&&ld[2]==='2026-11-28','last days');
ok(A.sessionId('T1','2026-11-30')==='T1_2026-11-30','session id');
const bs=A.buildSession({id:'T1'},'M1','U1','2026-11-30'); ok(bs.ok&&bs.id==='T1_2026-11-30','session ok');
assert.deepStrictEqual(Object.keys(bs.data).sort(),['absent','academyId','createdBy','date','present','teamId']);
ok(bs.data.present===0&&bs.data.absent===0,'starts at zero');
ok(!A.buildSession({id:'T1'},'M1','U1','30/11/2026').ok&&!A.buildSession(null,'M1','U1','2026-11-30').ok,'bad date/team');
const br=A.buildRecord('P1',true,'U1'); assert.deepStrictEqual(Object.keys(br).sort(),['markedBy','playerId','present']);
ok(br.present===true&&br.markedBy==='U1'&&A.buildRecord('P1','yes','U1').present===false,'present strictly boolean');
const rc={a:true,b:false,c:true,z:true};
const cn=A.countRecords(rc,['a','b','c','d']); ok(cn.present===2&&cn.absent===1,'unmarked not counted, ignores non-roster');
ok(A.countRecords({},[]).present===0,'empty');
const ss=[{teamId:'T1',date:'2026-11-28',present:8,absent:2},{teamId:'T1',date:'2026-11-30',present:9,absent:1},{teamId:'T2',date:'2026-11-30',present:5,absent:0}];
const sm=A.summarizeSessions(ss,'T1'); ok(sm.sessions===2&&sm.totalPresent===17&&sm.last.date==='2026-11-30'&&sm.last.present===9,'summary');
ok(A.summarizeSessions([],'T1').last===null,'no sessions');
const hs=A.childHistory([{date:'2026-11-28',present:true},{date:'2026-11-30',present:false},{date:'2026-11-29',present:null}]); ok(hs.length===2&&hs[0].date==='2026-11-30','child history');
// فتح الحصة: بدون قراية للمستند الناقص
{ let reads=0;
  const a=await A.ensureSession({create:async()=>{},probe:async()=>{reads++;}}); ok(a.ok&&a.created&&reads===0,'ensureSession: new session created, no read');
  const b=await A.ensureSession({create:async()=>{throw new Error('exists')},probe:async()=>{reads++;}}); ok(b.ok&&!b.created&&reads===1,'ensureSession: existing session proven by probe');
  const c2=await A.ensureSession({create:async()=>{throw new Error('denied')},probe:async()=>{throw new Error('denied')}}); ok(!c2.ok,'ensureSession: real denial reported'); }
// أدوار الطاقم وأكواد الإداري
ok(A.normInviteRole('admin')==='admin'&&A.normInviteRole('coach')==='coach'&&A.normInviteRole(undefined)==='coach'&&A.normInviteRole('x')==='coach','invite role normalize');
const ai=A.buildAdminInvite('M1','U1',Date.UTC(2026,10,30,10,0));
assert.deepStrictEqual(Object.keys(ai).sort(),['academyId','createdBy','expiresAt','revoked','role','usedAt','usedBy']);
ok(ai.role==='admin'&&ai.revoked===false&&ai.usedBy===null,'admin invite shape');
const sd2=A.buildStaffDoc('U1','M1','اسم','K7M2QX','admin'); ok(sd2.ok&&sd2.data.role==='admin','staff doc admin role');
ok(A.buildStaffDoc('U1','M1','اسم','K7M2QX').data.role==='coach','staff doc defaults to coach');
ok(A.buildStaffDoc('U1','M1','اسم','K7M2QX','junk').data.role==='coach','staff doc junk role -> coach');
// نافذة حضور المدربين (بتوقيت القاهرة، UTC+2 في نوفمبر)
ok(A.DAY_IDX['الاثنين']===1&&A.DAY_IDX['السبت']===6&&Object.keys(A.DAY_IDX).length===7,'day map');
const cp=A.cairoParts(Date.UTC(2026,10,30,10,0)); ok(cp.date==='2026-11-30'&&cp.dayIdx===1,'cairo parts: 2026-11-30 is Monday');
ok(A.cairoEpoch('2026-11-30','17:00')===Date.UTC(2026,10,30,15,0),'cairo epoch 17:00 -> 15:00 UTC');
const teamMon={id:'T1',schedule:[{day:'الاثنين',from:'17:00',to:'18:30'}]};
ok(A.todaySlot(teamMon,Date.UTC(2026,10,30,10,0))!==null,'slot found on Monday');
ok(A.todaySlot(teamMon,Date.UTC(2026,11,1,10,0))===null,'no slot on Tuesday');
ok(A.todaySlot({id:'T1',schedule:[{day:'الثلاثاء',from:'17:00',to:'18:30'}]},Date.UTC(2026,10,30,10,0))===null,'no slot when day differs');
{ const open=Date.UTC(2026,10,30,14,50),close=Date.UTC(2026,10,30,17,0);
  const w1=A.coachWindow(teamMon,Date.UTC(2026,10,30,14,50)); ok(w1.ok&&w1.openAt===open&&w1.closeAt===close,'window opens 10 min before slot');
  const w0=A.coachWindow(teamMon,Date.UTC(2026,10,30,14,49)); ok(!w0.ok&&/يفتح/.test(w0.error),'before window');
  const w2=A.coachWindow(teamMon,close); ok(w2.ok,'at close time still open');
  const w3=A.coachWindow(teamMon,close+60000); ok(!w3.ok&&/خلص/.test(w3.error),'after window closed');
  const w4=A.coachWindow(teamMon,Date.UTC(2026,11,1,14,55)); ok(!w4.ok&&/مفيش حصة/.test(w4.error),'no session day'); }
// مستند حضور المدرب
const wOk={openAt:Date.UTC(2026,10,30,14,50),closeAt:Date.UTC(2026,10,30,17,0)};
const ca=A.buildCoachAtt('M1',teamMon,'2026-11-30','U1',wOk,{self:true});
ok(ca.ok&&ca.id==='T1_2026-11-30_U1','coach att id');
assert.deepStrictEqual(Object.keys(ca.data).sort(),['academyId','coachUid','confirmed','confirmedAt','confirmedBy','date','ownerEdited','self','teamId','windowClose','windowOpen']);
ok(ca.data.self===true&&ca.data.confirmed===null&&ca.data.confirmedBy===null&&ca.data.ownerEdited===false,'coach self mark shape');
const cc=A.buildCoachAtt('M1',teamMon,'2026-11-30','U1',wOk,{confirmed:false,by:'A1',ownerEdited:true});
ok(cc.ok&&cc.data.self===null&&cc.data.confirmed===false&&cc.data.confirmedBy==='A1'&&cc.data.ownerEdited===true,'confirm create shape');
ok(!A.buildCoachAtt('M1',teamMon,'30/11/2026','U1',wOk,{self:true}).ok,'bad date');
ok(!A.buildCoachAtt('M1',teamMon,'2026-11-30','U1',{openAt:5,closeAt:5},{self:true}).ok,'bad window');
ok(!A.buildCoachAtt('M1',null,'2026-11-30','U1',wOk,{self:true}).ok,'no team');
ok(A.coachAttLabel(null)==='لم يسجّل','label none');
ok(/مستني/.test(A.coachAttLabel({self:true,confirmed:null})),'label self pending');
ok(/مؤكد: حاضر/.test(A.coachAttLabel({confirmed:true,ownerEdited:false})),'label confirmed');
ok(/تعديل المالك/.test(A.coachAttLabel({confirmed:false,ownerEdited:true})),'label owner edited');
// أزرار المدرب: تظهر جوه النافذة وبس، وتختفي بعد التأكيد
ok(A.coachCanSelfMark(null,{ok:true})===true,'coach buttons in window');
ok(A.coachCanSelfMark({self:true,confirmed:null},{ok:true})===true,'coach buttons before confirm');
ok(A.coachCanSelfMark({confirmed:true,confirmedBy:'x'},{ok:true})===false,'coach buttons hidden after confirm');
ok(A.coachCanSelfMark({confirmed:false,ownerEdited:true},{ok:true})===false,'coach buttons hidden after owner edit');
ok(A.coachCanSelfMark(null,{ok:false,error:'x'})===false,'coach buttons hidden outside window');
console.log('academy-owner: ok');

// «حصة النهاردة» في أيام التدريب بس
const teamMonOnly={id:'T9',schedule:[{day:'الاثنين',from:'17:00',to:'18:30'}]};
ok(A.sessionToday(teamMonOnly,Date.UTC(2026,10,30,10,0)).ok===true,'session today on a training day');
ok(A.sessionToday(teamMonOnly,Date.UTC(2026,11,1,10,0)).ok===false,'no session today off training days');
ok(A.sessionToday(teamMonOnly,Date.UTC(2026,11,1,10,0)).days==='الاثنين','training days label');
ok(A.sessionToday({id:'T8',schedule:[{day:'السبت',from:'10:00',to:'11:00'},{day:'السبت',from:'12:00',to:'13:00'}]},Date.UTC(2026,11,1,10,0)).days==='السبت','label has no duplicates');
ok(A.sessionToday({id:'T7'},Date.UTC(2026,11,1,10,0)).ok===false,'no schedule means no session');

// لينك قيد اللاعبين ومشاركته
ok(A.enrollLink('ABC234')==='https://3alababk.com/?ac=ABC234','enroll link');
ok(A.enrollLink(' abc234 ')==='https://3alababk.com/?ac=ABC234','enroll link normalizes');
ok(A.enrollLink('abc')==='https://3alababk.com/','enroll link rejects short');
ok(A.enrollLink('')==='https://3alababk.com/','enroll link empty');
ok(A.codeFromSearch('?ac=ABC234')==='ABC234','search ac');
ok(A.codeFromSearch('?ac=abc234')==='ABC234','search ac upper');
ok(A.codeFromSearch('?x=1&ac=XYZ789')==='XYZ789','search ac among others');
ok(A.codeFromSearch('?ac=ab')==='','search ac too short');
ok(A.codeFromSearch('?ac=ABC01O')==='','search ac bad letter');
ok(A.codeFromSearch('')==='','search empty');
const shareTxt=A.enrollShareText({code:'ABC234',academyName:'أكاديمية النجوم',teamName:'براعم ٢٠١٥'});
ok(shareTxt.includes('براعم ٢٠١٥')&&shareTxt.includes('أكاديمية النجوم'),'share has names');
ok(shareTxt.includes('https://3alababk.com/?ac=ABC234'),'share has link');
ok(!/جنيه|سعر|مبلغ|دفع/.test(shareTxt),'share has no money words');
ok(A.enrollShareText({code:'bad'})==='','share rejects bad code');
ok(A.enrollShareText({code:'ABC234'}).includes('https://3alababk.com/?ac=ABC234'),'share without names still has link');
ok(A.AC_CODE_KEY==='alababk.acCode','ac code storage key');
console.log('academy-owner share: ok');
