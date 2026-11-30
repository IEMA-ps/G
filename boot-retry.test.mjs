import test from 'node:test';import assert from 'node:assert/strict';
import {bootWithRetry,isTransientBootError,BOOT_RETRY_DELAYS} from './auth-policy.js';
const err=code=>Object.assign(new Error(code),{code});
test('بيعيد المحاولة وينجح في التالتة',async()=>{
  let n=0;const waits=[];
  const r=await bootWithRetry(async()=>{n++;if(n<3)throw err('permission-denied');return 'ok';},{sleep:async ms=>waits.push(ms)});
  assert.equal(r,'ok');assert.equal(n,3);assert.deepEqual(waits,[400,900]);
});
test('بيرمي الخطأ بعد آخر محاولة',async()=>{
  let n=0;
  await assert.rejects(bootWithRetry(async()=>{n++;throw err('permission-denied');},{sleep:async()=>{}}),/permission-denied/);
  assert.equal(n,BOOT_RETRY_DELAYS.length+1);
});
test('الخطأ اللي مش مؤقت مايتعادش',async()=>{
  let n=0;
  await assert.rejects(bootWithRetry(async()=>{n++;throw new Error('profile-needs-admin-repair');},{sleep:async()=>{}}));
  assert.equal(n,1);assert.equal(isTransientBootError(err('firestore/unavailable')),true);assert.equal(isTransientBootError(err('failed-precondition')),false);
});
test('لو الحساب اتبدّل مابنعيدش',async()=>{
  let n=0;
  await assert.rejects(bootWithRetry(async()=>{n++;throw err('permission-denied');},{sleep:async()=>{},stillCurrent:()=>false}));
  assert.equal(n,1);
});
