// فحص ساكن لمسودة v43: (1) publicMerchantProfiles.allow list من true لـ false، (2) فرع التفعيل التلقائي للمالك بعد 60 دقيقة.
import assert from 'node:assert/strict';import fs from 'node:fs';
const v42=fs.readFileSync('./firestore.v42.full.rules','utf8'),v43=fs.readFileSync('./firestore.v43.draft.full.rules','utf8');
const body=s=>s.split('\n').filter(l=>!l.trim().startsWith('//')&&l.trim());
const a=body(v42),b=body(v43);
assert.equal(b.length,a.length+6,'v43 بيضيف فرع التفعيل التلقائي (6 سطور) وبيغيّر سطر list');
const diff=[];for(let i=0;i<a.length;i++) if(a[i]!==b[i]) diff.push([a[i],b[i]]);
assert.ok(/resource\.data\.registeredAt \+ 3600000 <= request\.time\.toMillis\(\)/.test(b.join('\n')),'فرع التفعيل التلقائي موجود بشرط الستين دقيقة');
assert.ok(/allow list: if true;/.test(diff[0][0]),'المتغيّر لازم يكون سطر list في v42');
assert.ok(/allow list: if false;/.test(diff[0][1]),'v43 بيقفل list');
// باقي بلوك البروفايل زي ما هو
const blk=s=>{const i=s.indexOf('match /publicMerchantProfiles/{mid}');return s.slice(i,s.indexOf('\n    }\n',i));};
const v42b=blk(v42).split('\n').filter(l=>!l.includes('allow list')).join('\n');
const v43b=blk(v43).split('\n').filter(l=>!l.includes('allow list')).join('\n');
assert.equal(v43b,v42b,'باقي بلوك publicMerchantProfiles لازم يفضل زي v42');
assert.ok(/allow get: if isAdmin\(\) \|\| ownsMerchant\(mid\)/.test(v43),'get لسه شغال لصفحة المتجر');
assert.ok(/allow delete: if isSuper\(\);/.test(v43),'delete لسه للسوبر');
