// فحص ساكن لمسودة v42: الفرق عن v41 هو بلوك academyNotes + دالة acStaffTeamOk بس.
import assert from 'node:assert/strict';import fs from 'node:fs';
const v41=fs.readFileSync('./firestore.v41.full.rules','utf8'),v42=fs.readFileSync('./firestore.v42.full.rules','utf8');
const body=s=>s.split('\n').filter(l=>!l.trim().startsWith('//')&&l.trim());
const count=a=>{const m=new Map();for(const l of a)m.set(l,(m.get(l)||0)+1);return m;};
const A=count(body(v41)),B=count(body(v42));
const removed=[],added=[];
for(const [l,n] of A){const d=n-(B.get(l)||0);for(let i=0;i<d;i++)removed.push(l.trim());}
for(const [l,n] of B){const d=n-(A.get(l)||0);for(let i=0;i<d;i++)added.push(l.trim());}
// المحذوف من v41 لازم يكون من بلوك الملاحظات (create/delete) أو update بتاع academyStaff بس
const okRemoved=l=>/acOwnerOrStaff\(request\.resource\.data\.academyId\)$/.test(l)||/^allow create: if signedIn\(\) && acOwnerOrStaff/.test(l)||/ownsMerchant\(resource\.data\.academyId\) \|\| acOwnerOrStaff\(resource\.data\.academyId\)\);?$/.test(l)||/^allow delete: if signedIn\(\) && \(ownsMerchant/.test(l)||/affectedKeys\(\)\.hasOnly\(\['active'\]\)/.test(l);
assert.ok(removed.length<=4,'اتحذف أسطر كتير من v41: '+removed.join(' | '));
for(const l of removed)assert.ok(okRemoved(l),'سطر اتغيّر برا النطاق: '+l);
assert.ok(added.length<=30,'أضيف أسطر كتير: '+added.length);
const ni=v42.indexOf('match /academyNotes/{nid}');const n=v42.slice(ni,v42.indexOf('\n    }\n',ni));
assert.ok(n.includes('.data.teamId == request.resource.data.teamId'),'teamId مطابق للاعب');
assert.ok(n.includes('acStaffTeamOk(request.resource.data.academyId'),'الكوتش مقيّد بفرقه');
assert.ok(!/allow create: if signedIn\(\) && acOwnerOrStaff/.test(n),'مفيش كتابة مفتوحة لكل الطاقم');
assert.ok(n.includes('resource.data.createdBy == request.auth.uid'),'الكوتش يمسح ملاحظاته بس');
assert.ok(v42.includes("hasAny(['teamIds'])"),'teamIds اختياري');
// teamIds مايتكتبش من الكوتش: create بتاع academyStaff لسه hasOnly من غير teamIds
assert.ok(v42.includes("hasOnly(['active','teamIds'])"),'المالك بس يحدد teamIds');
assert.ok(!/match \/academyStaff[\s\S]{0,900}'teamIds'[\s\S]*?allow update/.test(v42.slice(v42.indexOf('match /academyStaff'),v42.indexOf('match /teamInvites'))),'الكوتش مايحددش teamIds لنفسه');
