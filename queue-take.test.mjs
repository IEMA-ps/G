import assert from 'node:assert/strict';
import * as Q from './queue.js';
// phone في التذكرة لما يكون موجود
const t1=Q.newTicket({chairId:'c1',shopId:'s1',customerId:'u1',serviceName:'قص',minutes:30,number:1,date:'2026-12-08',now:5,phone:'201012345678'});
assert.equal(t1.phone,'201012345678');assert.equal(t1.status,'waiting');assert.equal(t1.number,1);
const t2=Q.newTicket({chairId:'c1',shopId:'s1',customerId:'u1',serviceName:'قص',minutes:30,number:1,date:'2026-12-08',now:5});
assert.ok(!('phone' in t2));
// دور واحد نشط لكل زبون/رقم في نفس المحل في اليوم
const list=[
 {shopId:'s1',date:'2026-12-08',status:'waiting',customerId:'u1',number:1,phone:'201012345678'},
 {shopId:'s2',date:'2026-12-08',status:'waiting',customerId:'u2',number:1},
 {shopId:'s1',date:'2026-12-07',status:'waiting',customerId:'u3',number:1},
 {shopId:'s1',date:'2026-12-08',status:'done',customerId:'u4',number:2}
];
assert.equal(Q.activeInShop(list,'s1','2026-12-08',{customerId:'u1'}).number,1);
assert.equal(Q.activeInShop(list,'s1','2026-12-08',{phone:'201012345678'}).number,1);
assert.equal(Q.activeInShop(list,'s1','2026-12-08',{customerId:'u4'}),null);
assert.equal(Q.activeInShop(list,'s2','2026-12-08',{customerId:'u1'}),null);
assert.equal(Q.activeInShop(list,'s1','2026-12-09',{customerId:'u1'}),null);
console.log('queue take tests passed');
