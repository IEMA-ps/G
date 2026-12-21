// البروفايل العام لمتجر: بيتنشر وقت التفعيل بس، وبيتشال أول ما المتجر يخرج من ACTIVE أو يتحذف.
// الاختبار بيشغّل الدالتين نفسهم من index.html على Firestore مستعار وبيشوف النداءات.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw=fs.readFileSync('./sw.js','utf8');

const cut=(a,b)=>{ const i=src.indexOf(a); assert.ok(i>0,'مفيش '+a); const j=src.indexOf(b,i); assert.ok(j>i,'مفيش نهاية '+a); return src.slice(i,j); };
const codeSet=cut('window.setMerchantStatus = async','window.removeMerchant =');
const codeRemove=cut('window.removeMerchant = async','/* ================= حسابات التجار');

function harness(code){
  const calls=[];
  const doc=(_db,col,id)=>({col,id});
  const stubs={
    window:{}, db:{}, doc, S:{allMerchants:[{id:'m1'}],settings:{},role:'admin',user:{uid:'a'}},
    updateDoc:async(d,data)=>{calls.push(['update',d.col,d.id,data]);},
    setDoc:async(d,data)=>{calls.push(['set',d.col,d.id,data]);},
    deleteDoc:async(d)=>{calls.push(['delete',d.col,d.id]);},
    getDoc:async(d)=>({exists:()=>true,data:()=>({id:d.id,businessName:'م',status:'ACTIVE'})}),
    publicMerchantData:m=>({id:m.id,businessName:m.businessName,status:m.status}),
    logAudit:async()=>{}, UI:{toast:()=>{},closeModal:()=>{}},
    MERCHANT_STATUS:{ACTIVE:{label:'مفعّل'},SUSPENDED:{label:'معلّق'},PENDING:{label:'مراجعة'},REJECTED:{label:'مرفوض'}},
    isSuperAdmin:()=>true, confirm:()=>true, uiConfirm:()=>true, sealMerchant:async()=>{},
  };
  const names=Object.keys(stubs);
  new Function(...names, code)(...names.map(n=>stubs[n]));
  return {win:stubs.window, calls};
}

// 1) التفعيل: بينشر البروفايل ومابيشيلهوش
{
  const {win,calls}=harness(codeSet);
  await win.setMerchantStatus('m1','ACTIVE');
  const sets=calls.filter(c=>c[0]==='set'&&c[1]==='publicMerchantProfiles'&&c[2]==='m1');
  const dels=calls.filter(c=>c[0]==='delete'&&c[1]==='publicMerchantProfiles');
  assert.equal(sets.length,1,'التفعيل لازم ينشر البروفايل العام');
  assert.equal(dels.length,0,'التفعيل مايشيلش البروفايل');
}
// 2) التعليق/أي حالة تانية: بيشيل البروفايل
for(const st of ['SUSPENDED','PENDING','REJECTED']){
  const {win,calls}=harness(codeSet);
  await win.setMerchantStatus('m2',st);
  const dels=calls.filter(c=>c[0]==='delete'&&c[1]==='publicMerchantProfiles'&&c[2]==='m2');
  assert.equal(dels.length,1,st+': لازم يشيل البروفايل العام');
  assert.equal(calls.filter(c=>c[0]==='set'&&c[1]==='publicMerchantProfiles').length,0,st+': ماينشرش بروفايل');
}
// 3) حذف المتجر: بيشيل البروفايل قبل مستند المتجر
{
  const {win,calls}=harness(codeRemove);
  await win.removeMerchant('m3');
  const dp=calls.findIndex(c=>c[0]==='delete'&&c[1]==='publicMerchantProfiles'&&c[2]==='m3');
  const dm=calls.findIndex(c=>c[0]==='delete'&&c[1]==='merchants'&&c[2]==='m3');
  assert.ok(dp>=0,'حذف المتجر لازم يشيل البروفايل العام');
  assert.ok(dm>=0,'حذف المتجر لازم يتم');
  assert.ok(dp<dm,'البروفايل يتشال قبل مستند المتجر');
}
// 4) الكاش اتزود
assert.ok(cacheVersion(sw)>=392,'لازم رفع نسخة الكاش بعد v156');

// 5) القواعد بتسمح للإداري يشيل البروفايل العام (مش السوبر أدمن بس)
{
  const rules=fs.readFileSync('./firestore.v43.full.rules','utf8');
  const block=rules.slice(rules.indexOf('match /publicMerchantProfiles/'));
  const del=block.slice(block.indexOf('allow delete:'), block.indexOf('allow delete:')+90);
  assert.ok(/isSuper\(\) \|\| isAdmin\(\)/.test(del),'حذف البروفايل العام متاح للإداري كمان');
}
