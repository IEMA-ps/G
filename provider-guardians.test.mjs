// فحص «دفتر الأهل»: بناء المستند، التكرار، البحث، الربط بالطلاب، واللينكات.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
import * as G from './provider-guardians.js';

const ok=G.buildGuardianDoc({ownerId:'m1',name:'  أحمد  محمد ',relation:'والد',phone:'01012345678',studentIds:['s1','s1','s2'],note:'بيتواصل بعد ٦'},'u1');
assert.equal(ok.ok,true);
assert.equal(ok.data.name,'أحمد محمد','المسافات الزيادة بتتشال');
assert.equal(ok.data.phone,'01012345678');
assert.deepEqual(ok.data.studentIds,['s1','s2'],'مفيش تكرار للطلاب');
assert.equal(ok.data.relation,'والد'); assert.equal(ok.data.createdBy,'u1');
assert.equal(G.buildGuardianDoc({ownerId:'',name:'أحمد',phone:'01012345678'}).ok,false,'لازم صاحب نشاط');
assert.equal(G.buildGuardianDoc({ownerId:'m1',name:'أ',phone:'01012345678'}).ok,false,'اسم قصير');
assert.equal(G.buildGuardianDoc({ownerId:'m1',name:'أحمد',phone:''}).ok,false,'الرقم مطلوب');
assert.equal(G.buildGuardianDoc({ownerId:'m1',name:'أحمد',phone:'123'}).ok,false,'رقم غلط');
assert.equal(G.buildGuardianDoc({ownerId:'m1',name:'أحمد',phone:'01012345678',relation:'جيران'}).data.relation,'ولي أمر','صلة غير معروفة = ولي أمر');
const many=Array.from({length:21},(_,i)=>'s'+i);
assert.equal(G.buildGuardianDoc({ownerId:'m1',name:'أحمد',phone:'01012345678',studentIds:many}).ok,false,'حد أقصى للطلاب');
assert.equal(G.buildGuardianDoc({ownerId:'m1',name:'أحمد',phone:'01012345678',note:'x'.repeat(201)}).ok,false,'ملاحظة طويلة');

const rows=[{id:'g1',name:'أحمد',phone:'01012345678',relation:'والد',studentIds:['s1']},
            {id:'g2',name:'منى',phone:'01198765432',relation:'والدة',studentIds:['s1','s2']},
            {id:'g3',name:'سامي',phone:'01234567890',relation:'ولي أمر',studentIds:[]}];
assert.equal(G.isDuplicate(rows,{id:'g4',phone:'01012345678'}),true,'نفس الرقم = مكرر');
assert.equal(G.isDuplicate(rows,{id:'g1',phone:'01012345678'}),false,'نفس المستند مش مكرر');
assert.equal(G.isDuplicate(rows,{id:'g4',phone:'01099999999'}),false);
assert.deepEqual(G.searchGuardians(rows,'منى').map(r=>r.id),['g2']);
assert.deepEqual(G.searchGuardians(rows,'0119').map(r=>r.id),['g2'],'بحث بالرقم');
assert.deepEqual(G.searchGuardians(rows,'').map(r=>r.id),['g1','g2','g3']);
assert.deepEqual(G.guardiansOfStudent(rows,'s2').map(r=>r.id),['g2']);
assert.deepEqual(G.guardiansOfStudent(rows,'s9'),[]);
assert.deepEqual(G.studentNames(['s1','s2','sX'],[{id:'s1',name:'محمد'},{id:'s2',name:'سارة'}]),['محمد','سارة']);
assert.equal(G.waLink('01012345678'),'https://wa.me/201012345678');
assert.equal(G.waLink(''),'');
assert.equal(G.telLink('01012345678'),'tel:01012345678');
const txt=G.phoneBookText([rows[0],rows[1]],[{id:'s1',name:'محمد'},{id:'s2',name:'سارة'}]);
assert.ok(txt.includes('أحمد (والد) — 01012345678 — محمد'));
assert.ok(txt.includes('منى (والدة) — 01198765432 — محمد، سارة'));
assert.equal(txt.split('\n').length,2);

const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8');
assert.ok(html.includes("import * as Gd from '/provider-guardians.js?v=gd-1;'") || html.includes("lazyNS('/provider-guardians.js?v=gd-1')"),'الموديول مش متحمّل');
assert.ok(html.includes('function gdSectionHTML(){'),'شاشة الأهل مش موجودة');
assert.ok(html.includes("tabBtn('gd','الأهل')"),'تاب الأهل مش في طلابي');
assert.ok(html.includes("collection(db,'providerGuardians'),where('ownerId','==',mid)"),'الاشتراك مش على مجموعة الأهل');
assert.ok(html.includes("addDoc(collection(db,'providerGuardians')"),'الإضافة مش على مجموعة الأهل');
assert.ok(html.includes('مش مسموحلك بالعملية دي دلوقتي'),'رسالة القواعد الناقصة مش موجودة');
const sw=fs.readFileSync('sw.js','utf8');
assert.ok(sw.includes("'/provider-guardians.js'"),'الملف مش في SHELL');
assert.ok(cacheVersion(sw)>=392,'نسخة الكاش');
const frag=fs.readFileSync('firestore.v35.provider-guardians.fragment.rules','utf8');
assert.ok(frag.includes('match /providerGuardians/{gid}')&&frag.includes('ownsMerchant(resource.data.ownerId)'),'بلوك القواعد ناقص');
console.log('provider-guardians: ok');
