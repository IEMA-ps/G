import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
const src=html.slice(html.indexOf('window.payWithdrawal = async'),html.indexOf('function renderAdminWithdrawals()'));
assert.ok(!/callFn\(/.test(src),'withdrawals must not depend on cloud functions');
function run(status,isSuper=true){
  const store={w:{marketerId:'m1',amount:100,method:'فودافون كاش',account:'010',status}};const writes=[];const toasts=[];
  const c={window:{},uiConfirm:()=>true,adminServerCall:async()=>({}),S:{allWithdrawals:[{_id:'w1',marketerId:'m1',amount:100,method:'x',account:'1',status:'PENDING'}],allUsers:[{_id:'m1'}],user:{uid:'adm'}},
   Program:{creditsReady:()=>true},isSuperAdmin:()=>isSuper,mkBalanceOf:()=>({balance:500}),fmtMoney:x=>x,confirm:()=>true,prompt:()=>'سبب',nowMs:()=>1,db:{},
   doc:(db,col,id)=>({col,id}),UI:{toast:t=>toasts.push(t)},logAudit:async()=>{},
   runTransaction:async(db,fn)=>fn({get:async()=>({exists:()=>true,data:()=>store.w}),set:(r,d)=>writes.push(['set',r,d]),update:(r,d)=>writes.push(['update',r,d])})};
  vm.createContext(c);vm.runInContext(src,c);return {c,writes,toasts};
}
let t=run('PENDING');await t.c.window.payWithdrawal('w1');
assert.equal(t.writes.length,2);assert.equal(t.writes[0][1].id,'mkpay_w1','payout id is fixed per withdrawal');assert.equal(t.writes[1][2].status,'PAID');
t=run('PAID');await t.c.window.payWithdrawal('w1');assert.equal(t.writes.length,0,'already processed on the server: no second payout');assert.ok(!t.toasts.some(x=>/تم تسجيل الصرف/.test(x)),'مفيش رسالة نجاح لطلب اتصرف قبل كده');
t=run('PENDING',false);await t.c.window.payWithdrawal('w1');assert.equal(t.writes.length,0,'non super admin');
t=run('PENDING');await t.c.window.rejectWithdrawal('w1');assert.equal(t.writes.length,1);assert.equal(t.writes[0][2].status,'REJECTED');
t=run('REJECTED');await t.c.window.rejectWithdrawal('w1');assert.equal(t.writes.length,0);
console.log('PASS withdrawal pay/reject: browser transaction, one payout per request, super admin only');
