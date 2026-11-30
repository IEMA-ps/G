// فحص ساكن لمسودة v44: الفرق عن v42 سطرين — شيل acInWin من فرع الإداري في coachRecords بس.
import assert from 'node:assert/strict';import fs from 'node:fs';
const v42=fs.readFileSync('./firestore.v42.full.rules','utf8'),v44=fs.readFileSync('./firestore.v44.draft.full.rules','utf8');
const body=s=>s.split('\n').filter(l=>!l.trim().startsWith('//')&&l.trim());
const a=body(v42),b=body(v44);
assert.equal(b.length,a.length+2,'v44 = v42 + سطرين صلاحية الدور للطاقم');
assert.ok(/resource\.data\.registeredAt \+ 3600000/.test(v42)===false,'v42 مفيهوش تفعيل تلقائي');
const blk=s2=>{const i=s2.indexOf('match /academyStaff/{sid}');return s2.slice(i,i+2600);};
assert.ok(/hasOnly\(\['active','teamIds','role'\]\)/.test(blk(v44)),'v44 بيسمح بتغيير الدور');
assert.ok(/hasOnly\(\['active','teamIds'\]\)/.test(blk(v42)),'v42 ماكانش بيسمح');
