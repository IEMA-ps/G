// v316: التاجر ميقدرش يكتب أرقامه (phone/whatsappNumber) في مستند المتجر — مكانها merchantPrivate/merchantWa.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const v315=readFileSync('./firestore.v315.full.rules','utf8');
const v316=readFileSync('./firestore.v316.full.rules','utf8');
assert.ok(v316.includes("request.resource.data.get('phone',null) == null"), 'منع كتابة phone في تعديل التاجر');
assert.ok(v316.includes("request.resource.data.get('whatsappNumber',null) == null"), 'منع كتابة whatsappNumber');
// deleteField بيمسح الحقل فبيعدي (الحقل مش موجود = null) — التاجر لسه يقدر ينقل أرقامه لـmerchantPrivate
assert.ok(/get\('phone',null\) == null\n&& request\.resource\.data\.get\('whatsappNumber'/.test(v316), 'الشرطين على نفس المسار');
// مفيش أي فرق تاني غير السطرين والكومنت
const a=v315.split('\n'), b=v316.split('\n');
assert.equal(b.length, a.length+1, 'التغيير سطرين بس + كومنت');
console.log('rules-v316: ok');
