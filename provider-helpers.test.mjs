// فحص «كود المساعد»: الكود، مستند الطلب، اللينك، الترتيب، والربط في الشاشة.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as H from './provider-helpers.js';

const code=H.makeCode(()=>0.5);
assert.equal(code.length,6); assert.ok(H.isValidCode(code));
assert.ok(!/[01IO]/.test(H.makeCode(()=>0.13)),'الكود مفيهوش حروف متلخبطة');
assert.equal(H.isValidCode('ABC23'),false,'٥ حروف مش كفاية');
assert.equal(H.isValidCode('abc234'),true,'بيتحول لكابيتال');
assert.equal(H.normCode(' ab12cd '),'AB12CD');

const cd=H.buildCodeDoc({ownerId:'m1',code:'ab12cd',uid:'u1'});
assert.equal(cd.ok,true); assert.equal(cd.data.code,'AB12CD'); assert.equal(cd.data.active,true);
assert.equal(H.buildCodeDoc({ownerId:'',code:'AB12CD'}).ok,false);
assert.equal(H.buildCodeDoc({ownerId:'m1',code:'AB-12'}).ok,false);

const hd=H.buildHelperDoc({ownerId:'m1',helperUid:'h1',helperName:'  سامي  ',code:'ab12cd'});
assert.equal(hd.ok,true); assert.equal(hd.data.helperName,'سامي'); assert.equal(hd.data.status,'PENDING','الطلب بيبدأ مستني');
assert.equal(H.buildHelperDoc({ownerId:'',helperUid:'h1',code:'AB12CD'}).ok,false);
assert.equal(H.buildHelperDoc({ownerId:'m1',helperUid:'',code:'AB12CD'}).ok,false);
assert.equal(H.buildHelperDoc({ownerId:'m1',helperUid:'h1',code:'XX'}).ok,false);
assert.equal(H.helperId('m1','h1'),'m1_h1');
assert.equal(H.helperLink('ab12cd'),'https://3alababk.com/?helper=AB12CD');
assert.equal(H.helperLink('bad'),'');
assert.equal(H.isActive({status:'ACTIVE'}),true);
assert.equal(H.isActive({status:'PENDING'}),false);
assert.equal(H.isActive(null),false);
const txt=H.helperText({providerName:'مدرس برمجه',code:'ab12cd'});
assert.ok(txt.includes('AB12CD')&&txt.includes('https://3alababk.com/?helper=AB12CD')&&txt.includes('مدرس برمجه'));
assert.ok(H.helperWaLink('01012345678',{code:'AB12CD'}).startsWith('https://wa.me/201012345678?text='));
assert.equal(H.helperWaLink('',{code:'AB12CD'}),'');

const rows=[{id:'x1',helperName:'ب',status:'ACTIVE'},{id:'x2',helperName:'أ',status:'PENDING'},{id:'x3',helperName:'ج',status:'PENDING'}];
assert.deepEqual(H.sortHelpers(rows).map(r=>r.id),['x2','x3','x1'],'الطلبات المستنية الأول');
assert.equal(H.pendingCount(rows),2);
assert.equal(H.statusLabel('PENDING'),'مستني موافقة');

const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8');
assert.ok(html.includes("import * as Hl from '/provider-helpers.js?v=hl-1;'") || html.includes("lazyNS('/provider-helpers.js?v=hl-1')"),'الموديول مش متحمّل');
assert.ok(html.includes('function hlCardHTML(){'),'كارت كود المساعد مش موجود');
assert.ok(html.includes('window.helperJoin=async code=>'),'دخول المساعد مش موجود');
assert.ok(html.includes('function renderHelperStudents(){'),'شاشة المساعد مش موجودة');
assert.ok(html.includes("get('helper')"),'لينك ?helper مش متقرا');
assert.ok(html.includes("collection(db,'providerHelpers'),where('ownerId','==',mid)"),'الاشتراك مش على طلبات المساعدين');
assert.ok(html.includes('مش مسموحلك بالعملية دي دلوقتي'),'رسالة القواعد الناقصة مش موجودة');
const sw=fs.readFileSync('sw.js','utf8');
assert.ok(sw.includes("'/provider-helpers.js'"),'الملف مش في SHELL');
const frag=fs.readFileSync('firestore.v40.provider-helper-code.fragment.rules','utf8');
assert.ok(frag.includes('function isHelper(ownerId)')&&frag.includes('match /providerHelperCodes/{ownerId}')&&frag.includes('match /providerHelpers/{hid}'),'بلوكات القواعد ناقصة');
assert.ok(frag.includes('|| isHelper(resource.data.ownerId)'),'قراءة الطلاب للمساعد مش مضافة');
assert.ok(!/allow read: if true;/.test(frag),'ممنوع قراءة مفتوحة للعامة');
console.log('provider-helpers: ok');
