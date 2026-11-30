// فحص ساكن لمسودة v44: الفرق عن v42 سطرين — شيل acInWin من فرع الإداري في coachRecords بس.
import assert from 'node:assert/strict';import fs from 'node:fs';
const v42=fs.readFileSync('./firestore.v42.full.rules','utf8'),v44=fs.readFileSync('./firestore.v44.draft.full.rules','utf8');
const body=s=>s.split('\n').filter(l=>!l.trim().startsWith('//')&&l.trim());
const a=body(v42),b=body(v44);
assert.equal(b.length,a.length,'عدد السطور زي v42');
const changed=[];
for(let i=0;i<a.length;i++) if(a[i]!==b[i]) changed.push([a[i],b[i]]);
assert.equal(changed.length,2,'v44 بيغيّر سطرين بس');
for(const pair of changed){
  assert.ok(/acInWin\(/.test(pair[0]),'السطر الأصلي فيه شرط النافذة');
  assert.ok(!/acInWin\(/.test(pair[1]),'v44 شال شرط النافذة');
}
const blk=s=>{const i=s.indexOf('match /coachRecords/{rid}');const j=s.indexOf('\n      match /',i+10);return s.slice(i,j<0?undefined:j);};
const c44=blk(v44);
const blk42=blk(v42);
assert.equal((blk42.match(/acInWin\(/g)||[]).length,5,'v42: نافذة في الكابتن (2) والإداري (2) والمالك (1)');
assert.equal((c44.match(/acInWin\(/g)||[]).length,3,'v44: النافذة باقية في الكابتن (2) والمالك (1) بس');
assert.ok(/acCoach\(resource\.data\.academyId\)[\s\S]{0,400}?acInWin\(/.test(c44),'الكابتن لسه جوه النافذة');
assert.ok(!/acAdmin\(resource\.data\.academyId\)[\s\S]{0,300}?acInWin\(/.test(c44),'فرع الإداري مفيهوش نافذة');
assert.ok(/ownsMerchant\(resource\.data\.academyId\)[\s\S]{0,600}acInWin\(resource\.data\) \|\| request\.resource\.data\.ownerEdited == true/.test(c44),'المالك زي ما هو');
assert.ok(/acDayOk\(request\.resource\.data\.date\)/.test(c44),'acDayOk لسه شرط');
