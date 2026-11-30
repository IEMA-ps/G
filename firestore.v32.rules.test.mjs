// فحص قواعد v32: v31 + قراءة المنتجات المتاحة للزائر بس.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const v31=fs.readFileSync('firestore.v31.full.rules','utf8');
const v32=fs.readFileSync('firestore.v32.full.rules','utf8');
const frag=fs.readFileSync('firestore.v32.guest-browse.fragment.rules','utf8');
assert.ok(v32.startsWith('// v32'),'ترويسة v32 ناقصة');
assert.ok(v32.includes('firestore.v31.full.rules'),'الرجوع لازم يقول v31');
const old=`    match /products/{pid} {
      allow read: if signedIn();`;
const neu=`    match /products/{pid} {
      // v32: المنتجات المتاحة (isActive) بتتقرا للزائر كمان — تصفح من غير حساب. الاستعلام لازم يبعت نفس الفلتر.
      allow read: if signedIn() || resource.data.get('isActive',false) == true;`;
assert.equal(v31.split(old).length,2,'سطر قراءة المنتجات القديم مش موجود مرة واحدة');
assert.equal(v32.split('\n').slice(4).join('\n'), v31.replace(old,neu),'v32 لازم يكون v31 + قراءة المنتجات بس');
assert.ok(v32.includes("allow list: if true; // v31"),'v31 list للبروفايلات العامة لازم تفضل');
const mer=v32.slice(v32.indexOf('match /merchants/{mid}'),v32.indexOf('match /merchants/{mid}')+900);
assert.ok(!/allow (get|list|read): if true;/.test(mer),'merchants مفتوحة للعامة — ممنوع');
assert.equal((v32.match(/allow read: if signedIn\(\) \|\|/g)||[]).length,1,'مفيش غير قراءة المنتجات اللي اتفتحت');
for(const c of ['users','orders','providerStudents','providerExams','examSubmissions']){
  const i=v32.indexOf(`match /${c}/`);
  if(i>0){ const blk=v32.slice(i,i+400); assert.ok(!/allow (read|list): if true;/.test(blk),c+' اتفتحت للعامة'); }
}
const noComments=v32.split('\n').filter(l=>!l.trim().startsWith('//')).join('\n');
assert.equal(noComments.split('{').length,noComments.split('}').length,'أقواس مش متوازنة');
assert.ok(frag.includes("resource.data.get('isActive',false) == true"));
console.log('firestore.v32.rules: ok');
