import assert from 'node:assert/strict';
import * as Q from './queue.js';
// التذكرة من غير أي بيانات شخصية (لا اسم ولا رقم)
const t=Q.newTicket({chairId:'c1',shopId:'s1',customerId:'u1',serviceName:'قص',minutes:30,number:1,date:'2026-12-08',now:5});
assert.deepEqual(Object.keys(t).sort(),['chairId','createdAt','customerId','date','minutes','number','serviceName','shopId','status','updatedAt']);
assert.ok(!('phone' in t));
assert.ok(!('name' in t));
// دور واحد نشط لكل زبون في نفس المحل في اليوم
const list=[
 {shopId:'s1',date:'2026-12-08',status:'waiting',customerId:'u1',number:1},
 {shopId:'s2',date:'2026-12-08',status:'waiting',customerId:'u2',number:1},
 {shopId:'s1',date:'2026-12-07',status:'waiting',customerId:'u3',number:1},
 {shopId:'s1',date:'2026-12-08',status:'done',customerId:'u4',number:2}
];
assert.equal(Q.activeInShop(list,'s1','2026-12-08',{customerId:'u1'}).number,1);
assert.equal(Q.activeInShop(list,'s1','2026-12-08',{customerId:'u4'}),null);
assert.equal(Q.activeInShop(list,'s2','2026-12-08',{customerId:'u1'}),null);
assert.equal(Q.activeInShop(list,'s1','2026-12-09',{customerId:'u1'}),null);
assert.equal(Q.activeInShop(list,'s1','2026-12-08',{}),null);
console.log('queue take tests passed');
