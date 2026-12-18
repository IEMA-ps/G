import assert from 'node:assert/strict';
import * as R from './referral-codes.js';
const store=new Map();
const api={doc:(db,c,id)=>c+'/'+id,getDoc:async r=>({exists:()=>store.has(r),data:()=>store.get(r)}),setDoc:async(r,d)=>store.set(r,d),
  writeBatch:()=>{const ops=[];return {set:(r,d)=>ops.push([r,d]),commit:async()=>ops.forEach(([r,d])=>store.set(r,d))};}};
assert.equal(R.codeFor('abC1'),'MK-ABC1');assert.equal(R.validCode(' mk-abc1 '),true);assert.equal(R.validCode('a b'),false);assert.equal(R.validCode(''),false);
assert.equal(await R.lookup(api,null,'mk-x1'),null);
assert.equal(await R.ensureMine(api,null,'x1',{referralCode:'MK-X1'}),true);
assert.equal(await R.lookup(api,null,' mk-x1 '),'x1');
assert.equal(await R.ensureMine(api,null,'x1',{referralCode:'MK-X1'}),false,'already there, no write');
assert.equal(await R.ensureMine(api,null,'x2',{referralCode:'CUSTOM1'}),false,'custom codes are not self-mirrored');
assert.equal(await R.lookup(api,null,'../x'),null);
// v307: الكود الجديد قصير (٦ حروف/أرقام) ومش متكرر، والقديم الطويل لسه شغال.
assert.equal(R.SHORT_LEN,6);
assert.equal(R.isShort('a7k2p9'),true);assert.equal(R.isShort('MK-ABC1'),false);assert.equal(R.isShort('A7K2P'),false);
assert.equal(R.isLegacy('mk-abc1'),true);assert.equal(R.isLegacy('A7K2P9'),false);
const fixed=v=>()=>v;
const short=R.newShort(fixed(0));assert.equal(short,'AAAAAA');
assert.equal(R.newShort(fixed(0.999999)).length,6);
assert.ok(R.newShort().split('').every(ch=>R.SHORT_ALPHABET.includes(ch)),'حروف الكود من الأبجدية المتفق عليها');
// pick بيتخطى أي كود مستخدم في referralCodes أو في inviteCodes
const store2=new Map([['referralCodes/AAAAAA',{uid:'old'}],['inviteCodes/BBBBBB',{uid:'friend'}]]);
const api2={doc:(db,c,id)=>c+'/'+id,getDoc:async r=>({exists:()=>store2.has(r),data:()=>store2.get(r)}),setDoc:async(r,d)=>store2.set(r,d)};
const seq=[0,0.1,0.2];
let i=0;const rand=()=>seq[Math.min(i++,seq.length-1)];
const picked=await R.pick(api2,null,{rand,tries:3});
assert.notEqual(picked,'AAAAAA','مش بياخد كود referralCodes مستخدم');
assert.notEqual(picked,'BBBBBB','مش بياخد كود دعوة مستخدم');
assert.equal(await R.pick(api2,null,{rand:fixed(0),tries:1}),'','لو كله مستخدم بيرجع فاضي');
// mirror + assign
assert.equal(await R.mirror(api2,null,'u1','A7K2P9'),true);assert.equal(await R.mirror(api2,null,'u1','A7K2P9'),false,'مش بيكتب مرتين');
assert.equal(await R.lookup(api2,null,'a7k2p9'),'u1');
const assigned=await R.assign(api2,null,'u2',{rand:fixed(0.5),tries:3});
assert.equal(assigned.length,6);assert.equal(await R.lookup(api2,null,assigned),'u2');
// المستخدم بيعمل نسخة كوده القصير بنفسه، والكود القديم لسه شغال
assert.equal(await R.ensureMine(api2,null,'x3',{referralCode:'c7sweb'}),true);
assert.equal(await R.lookup(api2,null,'C7SWEB'),'x3');
assert.equal(await R.ensureMine(api2,null,'x3',{referralCode:'c7sweb'}),false);
const n=await R.backfill(api,null,[{_id:'a',referralCode:'MK-A'},{_id:'x1',referralCode:'MK-X1'},{_id:'c',referralCode:'CUSTOM1'},{_id:'d'}],['MK-X1']);
assert.equal(n,2);assert.equal(await R.lookup(api,null,'CUSTOM1'),'c');
console.log('referral-codes ok');
