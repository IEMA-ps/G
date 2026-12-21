// فحص «قايمة الانتظار»: بناء المستند، الترتيب بالدور، البحث، ورسالة عرض الميعاد.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as W from './provider-waitlist.js';

const ok=W.buildWaitlistDoc({ownerId:'m1',name:'  أحمد علي ',phone:'01012345678',day:'السبت',time:'16:30',note:'بعد الضهر'},'u1');
assert.equal(ok.ok,true);
assert.equal(ok.data.name,'أحمد علي'); assert.equal(ok.data.status,'WAITING','الحالة الافتراضية مستني');
assert.equal(ok.data.day,'السبت'); assert.equal(ok.data.time,'16:30'); assert.equal(ok.data.createdBy,'u1');
assert.equal(W.buildWaitlistDoc({ownerId:'',name:'أحمد',phone:'01012345678'}).ok,false,'لازم صاحب نشاط');
assert.equal(W.buildWaitlistDoc({ownerId:'m1',name:'أ',phone:'01012345678'}).ok,false,'اسم قصير');
assert.equal(W.buildWaitlistDoc({ownerId:'m1',name:'أحمد',phone:''}).ok,false,'رقم مطلوب');
assert.equal(W.buildWaitlistDoc({ownerId:'m1',name:'أحمد',phone:'123'}).ok,false,'رقم غلط');
assert.equal(W.buildWaitlistDoc({ownerId:'m1',name:'أحمد',phone:'01012345678',day:'يوم غريب'}).ok,false,'يوم غلط');
assert.equal(W.buildWaitlistDoc({ownerId:'m1',name:'أحمد',phone:'01012345678',time:'25:00'}).ok,false,'ميعاد غلط');
assert.equal(W.buildWaitlistDoc({ownerId:'m1',name:'أحمد',phone:'01012345678',note:'x'.repeat(201)}).ok,false,'ملاحظة طويلة');
assert.equal(W.buildWaitlistDoc({ownerId:'m1',name:'أحمد',phone:'01012345678',status:'ANY'}).data.status,'WAITING','حالة غير معروفة = مستني');

const rows=[{id:'w1',name:'سامي',status:'BOOKED'},{id:'w2',name:'أحمد',status:'WAITING'},{id:'w3',name:'منى',status:'CONTACTED'},{id:'w4',name:'ياسر',status:'WAITING'}];
assert.deepEqual(W.sortWaitlist(rows).map(r=>r.id),['w2','w4','w3','w1'],'المستنيين الأول وبعدهم الترتيب الأبجدي');
assert.equal(W.waitingCount(rows),2);
assert.equal(W.nextWaiting(rows).id,'w2','أول واحد في الدور');
assert.equal(W.nextWaiting([{id:'x',status:'BOOKED'}]),null);
assert.deepEqual(W.searchWaitlist(rows,'أحمد').map(r=>r.id),['w2']);
assert.equal(W.searchWaitlist(rows,'').length,4);
assert.equal(W.statusLabel('WAITING'),'مستني'); assert.equal(W.statusLabel('X'),'');

const msg=W.slotText({name:'أحمد',providerName:'مدرس برمجه',day:'السبت',time:'16:30'});
assert.ok(msg.includes('أحمد')&&msg.includes('مدرس برمجه')&&msg.includes('السبت 16:30')&&msg.includes('تحب أحجزه'));
assert.ok(!/\d{3,}/.test(msg.replace(/16:30/,'')),'مفيش أي مبلغ في الرسالة');
assert.ok(W.slotWaLink('01012345678',{name:'أحمد'}).startsWith('https://wa.me/201012345678?text='));
assert.equal(W.slotWaLink('',{name:'أحمد'}),'');

const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8');
assert.ok(html.includes("import * as Wl from '/provider-waitlist.js?v=wl-1;'") || html.includes("lazyNS('/provider-waitlist.js?v=wl-1')"),'الموديول مش متحمّل');
assert.ok(html.includes('function wlSectionHTML(){'),'شاشة الانتظار مش موجودة');
assert.ok(html.includes("tabBtn('wl','الانتظار')"),'تاب الانتظار مش في طلابي');
assert.ok(html.includes("collection(db,'providerWaitlist'),where('ownerId','==',mid)"),'الاشتراك مش على مجموعة الانتظار');
assert.ok(html.includes('مش مسموحلك بالعملية دي دلوقتي'),'رسالة القواعد الناقصة مش موجودة');
const sw=fs.readFileSync('sw.js','utf8');
assert.ok(sw.includes("'/provider-waitlist.js'"),'الملف مش في SHELL');
const frag=fs.readFileSync('firestore.v38.provider-waitlist.fragment.rules','utf8');
assert.ok(frag.includes('match /providerWaitlist/{wid}')&&frag.includes("'WAITING','CONTACTED','BOOKED','DROPPED'"),'بلوك القواعد ناقص');
console.log('provider-waitlist: ok');
