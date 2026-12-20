// v290: مزامنة النسخة العامة للمتجر من مكان واحد + الإخفاء المتعمد عن الزوار مايتلغيش من مسار جانبي.
// بنشغّل الدالتين نفسهم من index.html على Firestore مستعار ونشوف النداءات.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as P from './public-profiles.js';
const src=readFileSync('index.html','utf8')+readFileSync('app.js','utf8'), sw=readFileSync('sw.js','utf8');

const cut=(a,b)=>{ const i=src.indexOf(a); assert.ok(i>0,'مفيش '+a); const j=src.indexOf(b,i); assert.ok(j>i,'مفيش نهاية '+a); return src.slice(i,j); };
const code=cut('async function guestHiddenStoreState(mid){','function merchantContactCard(m){');

// harness: بيحاكي مستند المتجر، وجود البروفايل، وإعدادات الإخفاء
function run({merchant, profileExists=false, hidden=[], settingsThrows=false, profileThrows=false}={}){
  const calls=[];
  const doc=(_db,col,id)=>({col,id});
  const docs={
    merchants:{exists:()=>true,data:()=>({businessName:'متجر',status:'ACTIVE',...merchant})},
    publicMerchantProfiles:{exists:()=>profileExists,data:()=>({})},
    settings:{exists:()=>true,data:()=>({guestHiddenStores:hidden})},
  };
  const stubs={
    db:{}, doc,
    getDoc:async d=>{ if(d.col==='settings'&&settingsThrows) throw new Error('denied'); if(d.col==='publicMerchantProfiles'&&profileThrows) throw new Error('denied'); return docs[d.col]; },
    setDoc:async(d,data)=>{ calls.push(['set',d.col,d.id,data]); },
    deleteDoc:async d=>{ calls.push(['delete',d.col,d.id]); },
    publicMerchantData:m=>({id:m.id,businessName:m.businessName,status:m.status,activityType:m.activityType}),
    console:{warn:()=>{}},
  };
  const names=Object.keys(stubs);
  const api=new Function(...names, code+'\nreturn {syncPublicProfile,guestHiddenStoreState};')(...names.map(n=>stubs[n]));
  return {api, calls};
}

// 1) متجر مخفي عن الزوار ومفيش له نسخة عامة → مايتنشرش بروفايل جديد (ده الخطر اللي بنحميه)
{
  const {api,calls}=run({merchant:{status:'ACTIVE'},profileExists:false,hidden:['m1']});
  assert.equal(await api.syncPublicProfile('m1'),true);
  assert.equal(calls.filter(c=>c[0]==='set').length,0,'مفيش نشر لبروفايل متجر مخفي');
  assert.equal(calls.filter(c=>c[0]==='delete').length,0,'مايمسحش حاجة');
}
// 2) متجر ظاهر ومفيش له نسخة → بيتنشر
{
  const {api,calls}=run({merchant:{status:'ACTIVE'},profileExists:false,hidden:['other']});
  await api.syncPublicProfile('m1');
  const sets=calls.filter(c=>c[0]==='set'&&c[1]==='publicMerchantProfiles'&&c[2]==='m1');
  assert.equal(sets.length,1,'المتجر الظاهر لازم ينشر نسخته العامة');
  assert.equal(sets[0][3].status,'ACTIVE');
}
// 3) متجر مخفي عنده نسخة عامة موجودة → النسخة بتتحدث زي الأول (مايتقفلش على اللي شغال)
{
  const {api,calls}=run({merchant:{status:'ACTIVE',activityType:'مدرسين'},profileExists:true,hidden:['m1']});
  await api.syncPublicProfile('m1');
  const sets=calls.filter(c=>c[0]==='set');
  assert.equal(sets.length,1,'النسخة الموجودة لازم تتزامن مع التعديل');
  assert.equal(sets[0][3].activityType,'مدرسين');
}
// 4) مش مفعّل → النسخة بتتشال ومفيش نشر
{
  const {api,calls}=run({merchant:{status:'SUSPENDED'},profileExists:true});
  await api.syncPublicProfile('m1');
  assert.equal(calls.filter(c=>c[0]==='delete'&&c[1]==='publicMerchantProfiles').length,1);
  assert.equal(calls.filter(c=>c[0]==='set').length,0);
}
// 5) لو قراءة الإعدادات فشلت ومفيش نسخة عامة → ممنوع إنشاء نسخة جديدة (بنفشل مقفولين)
{
  const {api,calls}=run({merchant:{status:'ACTIVE'},profileExists:false,settingsThrows:true});
  assert.equal(await api.syncPublicProfile('m1'),false,'لازم ترجّع فشل عشان التاجر يشوف رسالة');
  assert.equal(calls.filter(c=>c[0]==='set').length,0,'فشل قراءة الإخفاء مايعملش بروفايل جديد');
  assert.equal(calls.filter(c=>c[0]==='delete').length,0,'مايمسحش حاجة');
}
// 5ب) لو قراءة الإعدادات فشلت والنسخة العامة موجودة → بتتحدث عادي (مفيش إنشاء، فمفيش خطر)
{
  const {api,calls}=run({merchant:{status:'ACTIVE',activityType:'مدرسين'},profileExists:true,settingsThrows:true});
  assert.equal(await api.syncPublicProfile('m1'),true);
  const sets=calls.filter(c=>c[0]==='set');
  assert.equal(sets.length,1,'النسخة الموجودة لازم تتزامن حتى لو قراءة الإخفاء فشلت');
  assert.equal(sets[0][3].activityType,'مدرسين');
}
// 5ج) لو مش عارفين إن كانت النسخة العامة موجودة → مانكتبش أي حاجة
{
  const {api,calls}=run({merchant:{status:'ACTIVE'},profileThrows:true});
  assert.equal(await api.syncPublicProfile('m1'),false);
  assert.equal(calls.length,0,'من غير ما نعرف وجود النسخة مفيش أي كتابة');
}
// 6) القفل موجود في الكود، ومفيش بوابة «نظام الباقات الجديد» حوالين النشر
assert.match(src,/if\(!hadProfile\)\{\s*const vis=await guestHiddenStoreState\(mid\);\s*if\(!vis\.known\) return false;/,'إنشاء النسخة لازم يعدي على فحص الإخفاء اللي بيفشل مقفول');
assert.doesNotMatch(src,/if\(MerchantPlans\.isNewMerchant\(S\.myMerchant\)\)\{\s*try\{const d=await getDoc\(doc\(db,'merchants',S\.myMerchant\.id\)\)/);
// 7) كل المسارات الجديدة بتتنادى
assert.match(src,/if\(!await syncPublicProfile\(S\.myMerchant\.id\)\)\{/);
assert.match(src,/await updateDoc\(doc\(db,'merchants',id\),\{activityType\}\);[\s\S]{0,220}const actPubOk=await syncPublicProfile\(id\);/);
assert.match(src,/const newPubOk=await syncPublicProfile\(merchantId\);/);
// 8) النسخة العامة بعد تعديل الاسم بتطابق المستند (نفس اللي القواعد بتقارنه)
const before={id:'x',businessName:'قديم',status:'ACTIVE',address:'الجيزة'};
const after={...before,businessName:'جديد'};
assert.equal(P.publicProfile(before,1).businessName,'قديم');
const pa=P.publicProfile(after,2);
assert.equal(pa.businessName,'جديد');
assert.deepEqual(Object.keys(pa),Object.keys(P.publicProfile(before,1)));
// 9) الكاش اتحرك
assert.ok(Number(/CACHE='alababak-services-v(\d+)'/.exec(sw)[1])>=290,'لازم كاش جديد');
console.log('public-profile sync tests passed');
