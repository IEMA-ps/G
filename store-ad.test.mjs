import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// نفس طريقة باقي الاختبارات: الموديول بيستورد /store-link-codes.js بمسار مطلق، فبنستبدله بموديول data:
const codesURL='data:text/javascript;base64,'+Buffer.from(readFileSync('store-link-codes.js')).toString('base64');
const SS=await import('data:text/javascript;base64,'+Buffer.from(readFileSync('store-sharing.js','utf8').replace(/\/store-link-codes\.js\?v=[\w.-]+/,()=>codesURL)).toString('base64'));
const {adCaption, adShareUrl, AD_DESC_MAX}=SS;

const store = {
  id: 'merch_11111111-2222-3333-4444-555555555555',
  businessName: 'سوبر ماركت الأمانة',
  description: 'بقالة وسوبر ماركت، توصيل سريع داخل المنطقة. '.repeat(8),
  address: 'المحافظة: الجيزة | المنطقة: الدقي | الحي: المساحة',
  logoUrl: 'data:image/png;base64,AAA'
};

const cap = adCaption(store, 'سوبر ماركت');
assert.ok(cap.startsWith('سوبر ماركت الأمانة — سوبر ماركت'), 'اسم المتجر ونوعه أول سطر');
assert.ok(cap.includes('اطلبه من على بابك'), 'سطر الدعوة للطلب');
assert.ok(cap.includes('https://3alababk.com/s/'), 'لينك صفحة المتجر على دومين الموقع');
assert.ok(cap.includes('#على_بابك'), 'هاشتاج الموقع');
assert.ok(cap.includes('#الدقي'), 'هاشتاج المنطقة');
// الوصف قصير ومفيهوش سطور جديدة، وبيتقفل عند الحد
const descLine = cap.split('\n')[1];
assert.ok(descLine.length <= AD_DESC_MAX + 1, 'الوصف مش أطول من الحد');
assert.ok(descLine.endsWith('…'), 'الوصف الطويل بيتقص بعلامة');
assert.equal(cap.split('\n').filter(l => l.includes('سوبر ماركت الأمانة')).length, 1, 'الاسم مرة واحدة');
assert.ok(!/\d+\s*جنيه/.test(cap), 'مفيش أسعار');

// من غير وصف ولا نوع: البوست يفضل سليم
const bare = adCaption({ id: 'store-1', businessName: 'متجر' });
assert.ok(bare.startsWith('متجر\n'), 'من غير نوع مفيش شرطة زيادة');
assert.ok(!bare.includes('undefined') && !bare.includes('null'), 'مفيش قيم فاضية ظاهرة');
assert.ok(bare.includes('https://3alababk.com/s/'), 'اللينك موجود دايمًا');

// لينك المشاركة: شير فيسبوك باللينك والنص، من غير توكن
const share = adShareUrl(store, 'سوبر ماركت');
assert.ok(share.startsWith('https://www.facebook.com/sharer/sharer.php?u='), 'شير فيسبوك');
assert.ok(share.includes('&quote=' + encodeURIComponent(cap)), 'النص جوه اللينك');
assert.ok(!/access_token|graph\.facebook/.test(share), 'مفيش توكن ولا Graph API');
console.log('store-ad: ok');
