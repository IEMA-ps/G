// فحص ساكن لمسودة v42: الفرق عن v41 هو بلوك academyNotes + دالة acStaffTeamOk بس.
import assert from 'node:assert/strict';import fs from 'node:fs';
const v41=fs.readFileSync('./firestore.v41.full.rules','utf8'),v42=fs.readFileSync('./firestore.v42.draft.full.rules','utf8');
const strip=(s,k)=>{const i=s.indexOf(k);return s.slice(0,i)};
const body=s=>s.split('\n').filter(l=>!l.startsWith('//')).join('\n');
const cut=s=>{const i=s.indexOf('    // v42: coach scope');const k=i>=0?i:s.indexOf('    match /academyNotes/{nid}');const e=s.indexOf('\n    }\n',s.indexOf('match /academyNotes/{nid}'))+7;return s.slice(0,k)+s.slice(e);};
assert.equal(body(cut(v42)),body(cut(v41)),'v42 لازم يطابق v41 برا بلوك الملاحظات');
const ni=v42.indexOf('match /academyNotes/{nid}');const n=v42.slice(ni,v42.indexOf('\n    }\n',ni));
assert.ok(n.includes('.data.teamId == request.resource.data.teamId'),'teamId مطابق للاعب');
assert.ok(n.includes('acStaffTeamOk(request.resource.data.academyId'),'الكوتش مقيّد بفرقه');
assert.ok(!/allow create: if signedIn\(\) && acOwnerOrStaff/.test(n),'مفيش كتابة مفتوحة لكل الطاقم');
assert.ok(n.includes('resource.data.createdBy == request.auth.uid'),'الكوتش يمسح ملاحظاته بس');
assert.ok(v42.includes("hasAny(['teamIds'])"),'teamIds اختياري');
// teamIds مايتكتبش من الكوتش: create بتاع academyStaff لسه hasOnly من غير teamIds
assert.ok(!/match \/academyStaff[\s\S]{0,900}'teamIds'[\s\S]*?allow update/.test(v42.slice(v42.indexOf('match /academyStaff'),v42.indexOf('match /teamInvites'))),'الكوتش مايحددش teamIds لنفسه');
