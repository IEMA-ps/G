// المالك يرقّي كابتن موجود لإداري ويرجّعه، والقواعد بتسمح بتغيير role بس.
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const rules=fs.readFileSync('./firestore.v43.full.rules','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
assert.ok(/window\.acSetStaffRole=async \(id,role\)=>/.test(src),'دالة تغيير الدور موجودة');
assert.ok(/updateDoc\(doc\(db,'academyStaff',id\),\{role:to\}\)/.test(src),'بتكتب role بس');
assert.ok(/AcOwner\.normInviteRole\(x\.role\)==='coach'[\s\S]{0,200}خليه إداري/.test(src),'زرار الترقية للكابتن');
assert.ok(/خليه كابتن/.test(src),'زرار الرجوع لكابتن');
assert.equal((src.match(/onclick="acSetStaffRole\('\$\{esc\(x\.id\)\}','admin'\)"/g)||[]).length,2,'زرار الترقية في قايمتين الطاقم');
const blk=rules.slice(rules.indexOf('match /academyStaff/{sid}'), rules.indexOf('match /academyStaff/{sid}')+2600);
assert.ok(/hasOnly\(\['active','teamIds','role'\]\)/.test(blk),'القواعد بتسمح بـrole');
assert.ok(/request\.resource\.data\.role in \['coach','admin'\]/.test(blk),'الدور في الحدود');
assert.ok(/ownsMerchant\(resource\.data\.academyId\)/.test(blk),'المالك بس');
assert.ok(cacheVersion(sw)>=392,'نسخة الكاش');
