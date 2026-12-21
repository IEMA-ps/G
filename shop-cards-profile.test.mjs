// كروت المحل (خدماتي، فريق المحل، انضمام لمحل) في «صفحتي» مش في «المواعيد»، والموظف مايشوفش عدّاد الفريق
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sched=html.slice(html.indexOf('function renderProviderSchedule(){'),html.indexOf('const REM_PREFS'));
assert.ok(!sched.includes('shopProviderCard()'),'الكروت لسه في المواعيد');
const prof=html;
assert.ok(prof.includes('${storePageCard(m)}')&&prof.includes('${shopProviderCard()}'),'الكروت مش في صفحتي');
const f=html.slice(html.indexOf('function shopProviderCard(){'),html.indexOf('window.svcAdd='));
assert.ok(f.includes("const emp=!!(ch&&ch.status==='ACTIVE')"));
assert.ok(f.includes("(ownerWithTeam?'':joinCard)+teamLink")&&f.includes("const teamLink=ownerWithTeam?"),'إدارة الفريق وكود الانضمام للمالك بس');
console.log('shop-cards-profile: ok');
