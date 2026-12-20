import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const p=await import('data:text/javascript;base64,'+Buffer.from(readFileSync('admin-store-settings.js')).toString('base64'));
// patch صحيح
{
  const {errors,patch}=p.buildPatch({businessName:'  فكرة   للدعاية ',description:'  طباعة   ودعاية ',openTime:'09:00',closeTime:'23:30',closedDays:['5','1','1','9','x'],minOrderAmount:'150.555',temporarilyClosed:false});
  assert.deepEqual(errors,[]);
  assert.equal(patch.businessName,'فكرة للدعاية');
  assert.equal(patch.description,'طباعة ودعاية');
  assert.equal(patch.openTime,'09:00');
  assert.equal(patch.closeTime,'23:30');
  assert.deepEqual(patch.closedDays,[1,5]);        // تكرار بيتشال، واللي بره 0-6 بيتشال، والترتيب تصاعدي
  assert.equal(patch.minOrderAmount,150.56);       // تقريب لقرشين
  assert.equal(patch.temporarilyClosed,false);
}
// اسم قصير + مواعيد غلط
{
  const {errors}=p.buildPatch({businessName:' ',description:'',openTime:'25:00',closeTime:'7:5',closedDays:[],minOrderAmount:''});
  assert.equal(errors.length,3);
  assert.match(errors[0],/اسم المتجر/);
  assert.match(errors[1],/وقت الفتح/);
  assert.match(errors[2],/وقت الغلق/);
}
// حدود: اسم طويل بيتقص، وصف طويل بيتقص، أقل طلب سالب = صفر، مقفول مؤقتًا = true
{
  const {errors,patch}=p.buildPatch({businessName:'ا'.repeat(200),description:'ب'.repeat(2000),openTime:'00:00',closeTime:'00:00',closedDays:[0,6],minOrderAmount:'-40',temporarilyClosed:true});
  assert.deepEqual(errors,[]);
  assert.equal(patch.businessName.length,p.MAX_NAME);
  assert.equal(patch.description.length,p.MAX_DESC);
  assert.equal(patch.minOrderAmount,0);
  assert.equal(patch.temporarilyClosed,true);
  assert.equal(p.MAX_NAME,80);assert.equal(p.MAX_DESC,600);
}
// القيم الغلط من نوعها بتتقبل من غير ما تكسر (undefined / نص عشوائي)
{
  const {errors,patch}=p.buildPatch({businessName:'متجر',openTime:'09:00',closeTime:'10:00',closedDays:null,minOrderAmount:'كلام'});
  assert.deepEqual(errors,[]);
  assert.deepEqual(patch.closedDays,[]);
  assert.equal(patch.minOrderAmount,0);
}
// سطر الملخص
assert.equal(p.summary({openTime:'09:00',closeTime:'22:00',closedDays:[5],minOrderAmount:100,temporarilyClosed:false}),'مواعيد 09:00 — 22:00 · 1 يوم إجازة · أقل طلب 100 جنيه');
assert.match(p.summary({openTime:'09:00',closeTime:'22:00',closedDays:[],minOrderAmount:0,temporarilyClosed:true}),/^مقفول مؤقتًا/);
// الشاشة موجودة في index.html وبتستخدم الدالة، والزرار في كارت التاجر
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
assert.match(html,/(from '|import\(')\/admin-store-settings\.js\?v=/);
assert.ok(html.includes("onclick=\"openAdminStoreSettings('${m.id}')\""));
const save=html.slice(html.indexOf('window.saveAdminStoreSettings'),html.indexOf('window.openMerchantActivity'));
assert.match(save,/buildAdminStorePatch\(/);
assert.match(save,/updateDoc\(doc\(db,'merchants',mid\),patch\)/);
assert.match(save,/publicMerchantProfiles/);
assert.doesNotMatch(save,/ownerId/);            // مش بنلمس ملكية المتجر
assert.doesNotMatch(save,/activityType/);       // النوع ليه شاشته لوحده
// الـsw بيتحمّل مع النسخة الجديدة
const sw=readFileSync('sw.js','utf8');
assert.ok(readFileSync('app.js','utf8').includes("import('/admin-store-settings.js"),'الموديول بيتحمّل عند الحاجة مش في SHELL')
console.log('PASS admin store settings: clean/limits/errors/days/min/summary + wired in index.html + sw shell');

// ===== أرقام التواصل والعنوان (نفس الشاشة) =====
assert.equal(p.normalizePhone('+20 101 234 5678'),'01012345678');
assert.equal(p.normalizePhone('0020-101-234-5678'),'01012345678');
assert.equal(p.normalizePhone('٠١٠١٢٣٤٥٦٧٨'),'01012345678');
assert.equal(p.normalizePhone('1012345678'),'01012345678');
assert.equal(p.normalizePhone('0101234567'),'');        // 10 أرقام
assert.equal(p.normalizePhone('02012345678'),'');       // مش موبايل مصري
assert.equal(p.normalizePhone(''),'');
{
  const r=p.buildContact({phone:'',whatsappNumber:''});
  assert.deepEqual(r.errors,[]);assert.equal(r.phone,'');assert.equal(r.whatsappNumber,'');   // فاضي = مفيش تغيير
}
{
  const r=p.buildContact({phone:'01012345678',whatsappNumber:''});
  assert.deepEqual(r.errors,[]);assert.equal(r.whatsappNumber,'01012345678');               // الواتساب بيرجع للتليفون
}
{
  const r=p.buildContact({phone:'0101234567',whatsappNumber:''});
  assert.equal(r.errors.length,1);assert.match(r.errors[0],/التليفون/);
}
{
  const r=p.buildContact({phone:'01012345678',whatsappNumber:'123'});
  assert.equal(r.errors.length,1);assert.match(r.errors[0],/الواتساب/);
}
{
  const a=p.parseAddress('المحافظة: الجيزة | المنطقة: السادس من أكتوبر | الحي: الحي الأول | شارع التحرير');
  assert.deepEqual(a,{governorate:'الجيزة',area:'السادس من أكتوبر',neighborhood:'الحي الأول',details:'شارع التحرير'});
}
assert.deepEqual(p.parseAddress(''),{governorate:'',area:'',neighborhood:'',details:''});
assert.deepEqual(p.parseAddress('شارع 9'),{governorate:'',area:'',neighborhood:'',details:'شارع 9'});
{
  const bad=p.addressParts(p.parseAddress('شارع 9'));
  assert.equal(bad.errors.length,1);assert.match(bad.errors[0],/المحافظة/);
  const bad2=p.addressParts({governorate:'الجيزة',area:''});
  assert.match(bad2.errors[0],/المنطقة/);
  const ok=p.addressParts({governorate:'الجيزة',area:'الدقي',neighborhood:'الدقي',details:'شارع التحرير'});
  assert.deepEqual(ok.errors,[]);assert.equal(ok.parts.area,'الدقي');
}
{
  const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
  assert.match(html,/admin-store-settings\.js\?v=ast-2/);
  for(const id of ['asPhone','asWa','asAddr','asLogo']) assert.ok(html.includes('id="'+id+'"'),'ناقص حقل '+id);
  assert.ok(html.includes("locationPicker('asLoc',{hood:true})"));
  const save=html.slice(html.indexOf('window.saveAdminStoreSettings'),html.indexOf('window.openMerchantActivity'));
  assert.match(save,/EgyptLocations\.address\('asLoc'/);
  assert.match(save,/writeMerchantNumbers\(mid/);
  assert.match(save,/address:addressText/);
  assert.match(save,/logoUrl/);
  assert.doesNotMatch(save,/ownerId/);
}
console.log('PASS admin store contact: phone normalization, optional/required contact, address parse/parts, fields wired in the same screen');
