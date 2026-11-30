// كود الكابتن: الكود الجديد بيلغي القديم اللي لسه مااتستخدمش، فمايبقاش فيه أكتر من كود شغال.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
const cut=(a,b)=>{const i=src.indexOf(a);assert.ok(i>0,'مفيش '+a);const j=src.indexOf(b,i);assert.ok(j>i);return src.slice(i,j);};
const code=cut('window.acRevokeOldInvites=async','window.acRevokeInvite=async');
const calls=[];
const stub={
  window:{}, S:{acInvites:[
    {id:'OLD1',role:'coach',expiresAt:Date.now()+86400000},
    {id:'OLD2',role:undefined,expiresAt:Date.now()+86400000},
    {id:'ADM1',role:'admin',expiresAt:Date.now()+86400000},
    {id:'USED',role:'coach',expiresAt:Date.now()+86400000,usedBy:'u1'},
    {id:'EXP',role:'coach',expiresAt:Date.now()-1000},
    {id:'REV',role:'coach',expiresAt:Date.now()+86400000,revoked:true}
  ]},
  AcOwner:{normInviteRole:r=>r==='admin'?'admin':'coach',
    inviteState:(i,now)=>{ if(i.revoked)return 'REVOKED'; if(i.usedBy)return 'USED'; if(!(Number(i.expiresAt)>now))return 'EXPIRED'; return 'ACTIVE'; }},
  doc:(_db,c,id)=>({c,id}), db:{}, updateDoc:async(d,data)=>{calls.push([d.id,data]);}
};
const names=Object.keys(stub);
new Function(...names,code)(...names.map(n=>stub[n]));
const n=await stub.window.acRevokeOldInvites('coach');
assert.equal(n,2,'بيلغي الكودين الشغالين بس (مع كود بدون role)');
assert.deepEqual(calls.map(c=>c[0]).sort(),['OLD1','OLD2'],'مابيلمسش كود الإداري ولا المستخدم ولا المنتهي ولا الملغي');
assert.ok(calls.every(c=>c[1].revoked===true),'الإلغاء بـrevoked');
const n2=await stub.window.acRevokeOldInvites('admin');
assert.equal(n2,1,'كود الإداري بيتلغي بكود إداري جديد بس');
assert.ok(src.includes("acRevokeOldInvites('coach')")&&src.includes("acRevokeOldInvites('admin')"),'الاتنين بيستخدموا نفس الدالة');
assert.ok(/CACHE='alababak-services-v1(5[7-9]|6[0-9])'/.test(sw),'لازم رفع نسخة الكاش بعد v156');
