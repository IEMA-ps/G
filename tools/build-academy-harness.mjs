// Builds /tmp/harness.html: renders the REAL academy UI functions from index.html with stubbed globals,
// so screenshots show the actual markup this PR ships. Illustrative harness, not the live app.
import fs from 'fs';
import { loadAcorn, mainModule } from './split-lib.mjs';

const L = await loadAcorn(); if (!L) { console.error('acorn not found'); process.exit(2); }
const { acorn } = L;
const { html, code } = mainModule('index.html');
const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module' });

const WANT = ['acActive', 'acSubscribe', 'academyOwnerCard', 'acTeamCodeRow', 'academyCaptainCard', 'acCapSubscribe',
  'acAdminTeamsHTML', 'acAdminCodeRow', 'acAttendanceRow', 'acCoachAttHTML'];
const found = {};
for (const n of ast.body) {
  if (n.type === 'FunctionDeclaration' && WANT.includes(n.id.name)) found[n.id.name] = code.slice(n.start, n.end);
}
const missing = WANT.filter(w => !found[w]);
if (missing.length) { console.error('missing functions:', missing); process.exit(1); }

const style = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '';
const brand = fs.readFileSync('brand.css', 'utf8');

// team slot that covers "now" in Cairo so the attendance window is open in the shots
const now = Date.now();
const hm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(now));
const wd = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'short' }).format(new Date(now));
const WD = { Sun: 'الأحد', Mon: 'الاثنين', Tue: 'الثلاثاء', Wed: 'الأربعاء', Thu: 'الخميس', Fri: 'الجمعة', Sat: 'السبت' };
const [h, m] = hm.split(':').map(Number);
const from = String(Math.max(0, h - 1)).padStart(2, '0') + ':' + String(m).padStart(2, '0');
const to = String(Math.min(23, h + 1)).padStart(2, '0') + ':' + String(m).padStart(2, '0');
const dayName = WD[wd];
console.log('slot used:', dayName, from, '->', to);

const acSrc = fs.readFileSync('academy-owner.js', 'utf8')
  .replace("import { ACADEMY_SPORTS, ACADEMY_AGES } from '/services.js?v=svc-8';", '')
  .replace(/export /g, '');

const TEAM = { id: 'T1', academyId: 'M1', name: 'فريق البراعم', sport: 'كرة قدم', ageGroup: '7 إلى 9', capacity: 20, active: true, schedule: [{ day: dayName, from, to }] };
const TEAM_JSON = JSON.stringify(TEAM);
const fns = WANT.map(w => found[w]).join('\n');

const harness = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>${style}</style><style>${brand}</style>
<style>body{background:#FFF8F0;padding:16px;max-width:430px;margin:0 auto}h2.sec{font-size:14px;color:#8a6a55;margin:26px 0 8px;border-top:2px dashed #d9c4b2;padding-top:14px}</style>
</head><body>
<div id="root"></div>
<script>
${acSrc}
${fns}
// ---- stubs for globals the real functions read ----
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const render=()=>{},renderMain=()=>{};
const UI={toast:()=>{}};
const Services={isAcademy:()=>true,academiesEnabled:()=>true,ACADEMY_SPORTS:['كرة قدم','جمباز'],ACADEMY_AGES:['7 إلى 9','10 إلى 12']};
const getMerchant=id=>({id,businessName:'اكاديمية النجوم (TEST)'});
const AcOwner={cleanSchedule,scheduleLabel,buildTeam,buildStaffInvite,STAFF_ROLES,STAFF_ROLE_LABEL,normInviteRole,buildAdminInvite,inviteState,INVITE_LABEL,daysLeft,TEAM_CODE_DAYS,MAX_USES,buildTeamInvite,activeTeamInvite,placesLeft,enrolledCount,suggestedPlaces,checkRedeem,staffDocId,buildStaffDoc,captainRoster,FIRST_NAME_MAX,checkEnrollCode,buildPlayer,parentLinkId,parentLinkData,DATE_RE,todayStr,sessionId,lastDays,buildSession,ensureSession,buildRecord,countRecords,summarizeSessions,childHistory,COACH_OPEN_BEFORE_MS,COACH_CLOSE_AFTER_MS,DAY_IDX,cairoParts,cairoEpoch,todaySlot,coachWindow,coachAttId,buildCoachAtt,coachAttLabel,DAYS,MAX_SLOTS,STAFF_DAYS,CODE_RE,newCode,normCode};
const S={unsubs:[],acSub:'M1',acErr:false,acDraft:null,acAdmDraft:null,acBusy:false,acSess:null,acSessUnsub:null,
  acTeams:[${TEAM_JSON}],
  acInvites:[{id:'G4LDB6',academyId:'M1',createdBy:'OWNER1',expiresAt:Date.now()+6*86400000,usedBy:null,usedAt:null,revoked:false},{id:'AD9K2M',academyId:'M1',createdBy:'OWNER1',expiresAt:Date.now()+5*86400000,usedBy:null,usedAt:null,revoked:false,role:'admin'}],
  acStaff:[{id:'C1_M1',academyId:'M1',uid:'C1',role:'coach',name:'كابتن أحمد',active:true},{id:'C2_M1',academyId:'M1',uid:'C2',role:'coach',name:'كابتن سارة',active:true},{id:'A1_M1',academyId:'M1',uid:'A1',role:'admin',name:'إداري محمود',active:true}],
  acTInv:[],acPlayers:[{id:'P1',teamId:'T1',status:'ACTIVE',firstName:'يوسف',ageGroup:'7 إلى 9'}],acSessions:[],
  acCapSub:null,acMyStaff:[],acCapTeams:{},acCapPlayers:{},acAdmStaff:{},acAdmTInv:{},acCapErr:false};
const root=document.getElementById('root');
const sec=t=>'<h2 class="sec">'+t+'</h2>';
let out='';
// 1) owner panel: both code buttons + staff with role labels
S.role='merchant'; S.myMerchant={id:'M1'}; S.settings={}; S.user={uid:'OWNER1'}; S.profile={merchantId:'M1',firstName:'TEST',lastName:'مالك'};
S.acSess=null;
out+=sec('1) لوحة صاحب الأكاديمية: كود كابتن + كود إداري، والطاقم بالأدوار')+academyOwnerCard();
// 2) coach during window, self-marked present, waiting confirmation
S.user={uid:'C1'}; S.profile={merchantId:null,firstName:'أحمد',lastName:''}; S.acCapSub='C1';
S.acMyStaff=[{id:'C1_M1',academyId:'M1',role:'coach',active:true}];
S.acCapTeams={M1:[${TEAM_JSON}]}; S.acCapPlayers={M1:[{id:'P1',teamId:'T1',status:'ACTIVE',firstName:'يوسف',ageGroup:'7 إلى 9'}]};
S.acSess={academyId:'M1',teamId:'T1',date:'2026-11-30',sid:'T1_2026-11-30',records:{P1:true},myRole:'coach',myCoachRec:{self:true,confirmed:null},coachRecs:null};
out+=sec('2) شاشة الكابتن أثناء النافذة: سجّل حضوره بنفسه ومستني التأكيد')+academyCaptainCard();
// 3) coach during window before marking
S.acSess={academyId:'M1',teamId:'T1',date:'2026-11-30',sid:'T1_2026-11-30',records:{},myRole:'coach',myCoachRec:null,coachRecs:null};
out+=sec('3) شاشة الكابتن قبل التسجيل (الأزرار ظاهرة أثناء النافذة)')+academyCaptainCard();
// 4) admin during window: team management + coach confirm list
S.user={uid:'A1'}; S.profile={merchantId:null,firstName:'محمود',lastName:''}; S.acCapSub='A1';
S.acMyStaff=[{id:'A1_M1',academyId:'M1',role:'admin',active:true}];
S.acAdmStaff={M1:[{id:'C1_M1',uid:'C1',role:'coach',name:'كابتن أحمد',active:true},{id:'C2_M1',uid:'C2',role:'coach',name:'كابتن سارة',active:true}]};
S.acAdmTInv={M1:[]};
S.acSess={academyId:'M1',teamId:'T1',date:'2026-11-30',sid:'T1_2026-11-30',records:{},myRole:'admin',myCoachRec:undefined,coachRecs:{'T1_2026-11-30_C1':{self:true,confirmed:null},'T1_2026-11-30_C2':{self:null,confirmed:false,confirmedBy:'A1',ownerEdited:false}}};
out+=sec('4) شاشة الإداري أثناء النافذة: إدارة الفرق والجداول + تأكيد حضور الكباتن')+academyCaptainCard();
// 5) owner after the window: can still edit (flagged as owner edit)
S.user={uid:'OWNER1'}; S.profile={merchantId:'M1',firstName:'TEST',lastName:'مالك'};
S.acTeams=[{...${TEAM_JSON},schedule:[{day:'${dayName}',from:'00:00',to:'00:30'}]}];
S.acSess={academyId:'M1',teamId:'T1',date:'2026-11-30',sid:'T1_2026-11-30',records:{},myRole:'owner',myCoachRec:undefined,coachRecs:{'T1_2026-11-30_C1':{self:true,confirmed:true,confirmedBy:'A1',ownerEdited:false},'T1_2026-11-30_C2':{self:null,confirmed:null}}};
out+=sec('5) شاشة المالك بعد قفل النافذة: يقدر يعدّل وبيتسجل كتعديل مالك')+academyOwnerCard();
root.innerHTML=out;
</script>
</body></html>`;

fs.writeFileSync('/tmp/harness.html', harness);
console.log('wrote /tmp/harness.html');
