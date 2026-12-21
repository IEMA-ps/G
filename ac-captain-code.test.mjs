// كود الكابتن: أكتر من كود شغال في نفس الوقت مسموح — كود جديد مش بيلغي القديم.
// كل كود لسه مرة واحدة وصالح ٧ أيام (التحقق ده في AcOwner.checkRedeem).
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
const cut=(a,b)=>{const i=src.indexOf(a);assert.ok(i>0,'مفيش '+a);const j=src.indexOf(b,i);assert.ok(j>i);return src.slice(i,j);};

// 1) دالة الإلغاء القديمة اتشالت خلاص
assert.equal(src.includes('window.acRevokeOldInvites'),false,'acRevokeOldInvites لازم تكون اتشالت');
assert.equal(src.includes("acRevokeOldInvites('coach')"),false,'مفيش إلغاء تلقائي لكود الكابتن');
assert.equal(src.includes("acRevokeOldInvites('admin')"),false,'مفيش إلغاء تلقائي لكود الإداري');

// 2) كود كابتن جديد: بيكتب الكود بس، ومابيلمسش الأكواد الشغالة
const coach=cut('window.acNewInvite=async()=>{','window.acNewAdminInvite=async()=>{');
const written=[];
const stub={
  window:{}, S:{profile:{merchantId:'m1'},user:{uid:'u1'},acInvites:[{id:'OLD1',role:'coach',expiresAt:Date.now()+86400000}]},
  AcOwner:{newCode:()=>'NEW111',buildStaffInvite:()=>({academyId:'m1'})},
  doc:(_db,c,id)=>({c,id}), db:{}, serverTimestamp:()=>({__ts:1}),
  setDoc:async(d,data)=>{written.push([d.id,data]);},
  updateDoc:async()=>{throw new Error('مايستدعيش updateDoc');},
  UI:{toast:()=>{}}, acActive:()=>true
};
const names=Object.keys(stub);
new Function(...names,coach)(...names.map(n=>stub[n]));
await stub.window.acNewInvite();
assert.deepEqual(written.map(w=>w[0]),['NEW111'],'كود واحد جديد بس اتكتب');
assert.equal(stub.S.acInvites.length,1,'قائمة الأكواد الشغالة مالمستش');
assert.equal(stub.S.acInvites[0].revoked,undefined,'الكود القديم مااتلغاش');

// 3) كود الإداري الجديد برضه مايلغيش الشغال
const admin=cut('window.acNewAdminInvite=async()=>{','window.acRevokeInvite=async');
const w2=[];
const stub2={
  window:{}, S:{profile:{merchantId:'m1'},user:{uid:'u1'}},
  AcOwner:{newCode:()=>'ADM222',buildAdminInvite:()=>({academyId:'m1',role:'admin'})},
  doc:(_db,c,id)=>({c,id}), db:{}, serverTimestamp:()=>({__ts:1}),
  setDoc:async(d,data)=>{w2.push([d.id,data]);},
  updateDoc:async()=>{throw new Error('مايستدعيش updateDoc');},
  UI:{toast:()=>{}}, acActive:()=>true
};
const names2=Object.keys(stub2);
new Function(...names2,admin)(...names2.map(n=>stub2[n]));
await stub2.window.acNewAdminInvite();
assert.deepEqual(w2.map(x=>x[0]),['ADM222']);

// 4) الرسالة مابقاش فيها «الكود القديم اتلغى»
assert.equal(src.includes('الكود القديم اتلغى'),false,'مفيش رسالة إلغاء تلقائي');

// 5) نسخة الكاش اتزودت
assert.ok(cacheVersion(sw)>=392,'لازم رفع نسخة الكاش');
