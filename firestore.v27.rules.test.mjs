// v27 (تقفيل الخصوصية): فحص ثابت لملف القواعد الكامل والبلوك المنفصل.
// مش emulator: بيتأكد إن v27 = v26 + سطور مضافة بس (مفيش أي سطر قديم اتغيّر أو اتشال)،
// وإن الخمس مجموعات بقت مقفولة صح، وإن البلوك المنفصل فيه نفس السطور اللي في الملف الكامل.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('./'+f,import.meta.url),'utf8');
const v26=read('firestore.v26.full.rules');
const v27=read('firestore.v27.full.rules');
const frag=read('firestore.v27.privacy-lockdown.fragment.rules');

const lines26=v26.split('\n');
const lines27=v27.split('\n');

// 1) التغيير الوحيد المسموح: سطر settlements القديم + أربع سطور "allow read: if signedIn();"
//    جوه deliveryAgents/coupons/referrals/doormen. أي حاجة تانية لازم تفضل زي ما هي حرفيًا.
const idx=(arr,pred,from=0)=>{ for(let k=from;k<arr.length;k++) if(pred(arr[k])) return k; return -1; };
const blockStart=n=>idx(lines26,l=>l.startsWith('    match /'+n+'/{'));
const removed=[];
const setIdx=blockStart('settlements');
assert.ok(setIdx>0,'مش لاقي match /settlements في v26');
removed.push(setIdx);
for(const n of ['deliveryAgents','coupons','referrals','doormen']){
  const s=blockStart(n);
  assert.ok(s>0,'مش لاقي match /'+n+' في v26');
  const r=idx(lines26,l=>l.trim()==='allow read: if signedIn();',s);
  assert.ok(r>s && r<s+6,'مش لاقي القراءة المفتوحة في '+n+' في v26');
  removed.push(r);
}
const kept=lines26.filter((_,k)=>!removed.includes(k));
let i=0;
for(const l of lines27){ if(i<kept.length && l===kept[i]) i++; }
assert.equal(i,kept.length,'v27 لازم يبقى v26 ناقص الخمس سطور القديمة + سطور مضافة بس (مفيش تعديل تاني)');

// 2) نفس مجموعات match بالظبط: مفيش مجموعة اتشالت ولا اتضافت
const matches=s=>s.split('\n').filter(l=>/^\s*match \//.test(l)).map(l=>l.trim().replace(/\{.*/,'{'));
assert.deepEqual(matches(v27),matches(v26));

// 3) السطور الجديدة موجودة
const must=[
  "match /settlements/{id}     { allow read: if isAdmin() || (resource != null && ownsMerchant(settlementMerchant())); allow write: if isAdmin(); }",
  "function settlementMerchant(){ return resource.data.get('merchantId',''); }",
  "allow get: if signedIn() && (resource == null || isAdmin()",
  "|| me().get('deliveryAgentId','') == id",
  "allow list: if signedIn() && (isAdmin() || resource.data.get('status','') == 'ACTIVE');",
  "allow get: if signedIn();",
  "allow list: if isAdmin();",
  "|| resource.data.get('referrerId','') == request.auth.uid",
  "allow list: if isSuper();",
];
for(const s of must){ assert.ok(v27.includes(s),'ناقص في الملف الكامل: '+s); assert.ok(frag.includes(s),'ناقص في البلوك: '+s); }

// 4) القراءة المفتوحة القديمة اتشالت من الخمس مجموعات
const blocks={};
for(const name of ['deliveryAgents','coupons','referrals','doormen']){
  const re=new RegExp('match /'+name+'/\\{[^}]+\\} \\{([\\s\\S]*?)\\n    \\}','m');
  const m=v27.match(re);
  assert.ok(m,'مش لاقي بلوك '+name);
  blocks[name]=m[1];
}
for(const [name,body] of Object.entries(blocks)){
  assert.ok(!/allow read: if signedIn\(\);\s*$/.test(body.trim()),name+': لسه فيها allow read: if signedIn();');
}
assert.ok(!v27.includes('match /settlements/{id}     { allow read: if signedIn();'),'settlements لسه مفتوحة');
assert.ok(blocks.coupons.includes('allow get: if signedIn();'),'coupons: القراءة بالكود لازم تفضل شغالة');
assert.ok(blocks.deliveryAgents.includes("resource.data.get('status','') == 'ACTIVE'"),'deliveryAgents: لازم المندوبين النشطين يتقروا');
assert.ok(blocks.doormen.includes('allow list: if isSuper();'),'doormen: القائمة للسوبر أدمن بس');

// 5) ملف القواعد سليم شكليًا: كل { وراها } وعدد بلوكات match زي v26، وسطر rules_version موجود
const noComments=v27.split('\n').filter(l=>!l.trim().startsWith('//')).join('\n');
assert.equal(noComments.split('{').length,noComments.split('}').length,'أقواس مش متوازنة');
assert.ok(v27.startsWith('// v27'),'ترويسة v27 ناقصة');
assert.ok(v27.includes("rules_version = '2';"));
assert.ok(v27.includes('service cloud.firestore'));
// البلوك المنفصل مش ملف كامل
assert.ok(!frag.includes('service cloud.firestore'),'البلوك لازم يبقى جزء مش ملف كامل');
