import assert from 'node:assert/strict';
import {lockedState,releasedTotal,lockedTotal,releaseError,cancelError,paidStoreIds,marketerCardHtml,adminRowHtml,LOCKED_DAYS,DAY_MS} from './marketer-locked.js';
const U='m1',T0=1000000;
const rec=(o={})=>({id:U,marketerId:U,amount:250,status:'LOCKED',target:10,createdAt:T0,...o});
const subs=n=>Array.from({length:n},(_,i)=>({status:'APPROVED',marketerId:U,merchantId:'s'+i}));
// locked is never in the total
assert.equal(releasedTotal([rec()],U),0);
assert.equal(lockedTotal([rec()],U),250);
// released adds exactly 250, once (one doc per marketer)
assert.equal(releasedTotal([rec({status:'RELEASED'})],U),250);
assert.equal(releasedTotal([rec({status:'RELEASED'})],'other'),0);
// cancelled adds nothing
assert.equal(releasedTotal([rec({status:'CANCELLED'})],U),0);
assert.equal(lockedTotal([rec({status:'CANCELLED'})],U),0);
// count: distinct, approved, own only
const mixed=[...subs(3),{status:'APPROVED',marketerId:U,merchantId:'s0'},{status:'PENDING',marketerId:U,merchantId:'x'},{status:'APPROVED',marketerId:'z',merchantId:'y'},{status:'APPROVED',marketerId:U}];
assert.deepEqual(paidStoreIds(mixed,U),['s0','s1','s2']);
// states
assert.equal(lockedState(rec(),subs(9),U,T0+1).state,'LOCKED');
assert.equal(lockedState(rec(),subs(10),U,T0+1).state,'READY');
assert.equal(lockedState(rec(),subs(4),U,T0+LOCKED_DAYS*DAY_MS+1).state,'OVERDUE');
assert.equal(lockedState(rec(),subs(4),U,T0+LOCKED_DAYS*DAY_MS).state,'LOCKED');
assert.equal(lockedState(rec(),subs(4),U,T0+DAY_MS).daysLeft,29);
assert.equal(lockedState(null,subs(4),U).state,'NONE');
assert.equal(lockedState(rec(),subs(4),'other').state,'NONE');
assert.equal(lockedState(rec({createdAt:{toMillis:()=>T0}}),[],U,T0).deadline,T0+30*DAY_MS);
// release rules
assert.ok(releaseError(rec(),subs(9),U,T0));
assert.equal(releaseError(rec(),subs(10),U,T0),'');
assert.equal(releaseError(rec(),subs(12),U,T0+40*DAY_MS),'');
assert.ok(releaseError(rec({status:'RELEASED'}),subs(10),U,T0));
assert.ok(releaseError(rec({status:'CANCELLED'}),subs(10),U,T0));
assert.equal(cancelError(rec()),'');
assert.ok(cancelError(rec({status:'RELEASED'})));
// html
assert.match(marketerCardHtml(lockedState(rec(),subs(4),U,T0)),/250 جنيه غير مفعّلة/);
assert.match(marketerCardHtml(lockedState(rec(),subs(4),U,T0)),/4\/10/);
assert.equal(marketerCardHtml(lockedState(rec({status:'CANCELLED'}),[],U,T0)),'');
assert.match(adminRowHtml(lockedState(rec(),subs(4),U,T0+31*DAY_MS),U),/الموعد انتهى/);
assert.match(adminRowHtml(lockedState(rec(),subs(4),U,T0),U),/disabled/);
assert.doesNotMatch(adminRowHtml(lockedState(rec(),subs(10),U,T0),U),/disabled/);
console.log('marketer-locked: all passed');
