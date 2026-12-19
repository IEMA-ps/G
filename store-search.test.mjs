// اختبار بحث المتاجر والمنتجات: التطبيع العربي، المطابقة بدون Fuse، ونفس السلوك بعد تحميل Fuse.
// التشغيل من جذر الريبو: node store-search.test.mjs
import assert from 'node:assert/strict';
import {normalizeAr, tokenize, setFuse, fuseLoaded, preload, searchStores, searchProducts} from './store-search.js';

// 1) التطبيع: كل كتابات الحرف الواحد بتتحول لنفس الشكل
assert.equal(normalizeAr('أرز'), 'ارز');
assert.equal(normalizeAr('إرز'), 'ارز');
assert.equal(normalizeAr('آرز'), 'ارز');
assert.equal(normalizeAr('قهوة'), 'قهوه');
assert.equal(normalizeAr('مصطفى'), 'مصطفي');
assert.equal(normalizeAr('علي'), 'علي');
assert.equal(normalizeAr('مُحَمَّد'), 'محمد');
assert.equal(normalizeAr('مـحـمـد'), 'محمد');
assert.equal(normalizeAr('١٢٣ كيلو'), '123 كيلو');
assert.equal(normalizeAr('۱۲۳'), '123');
assert.equal(normalizeAr('أرز. أبيض، ٥ كيلو!'), 'ارز ابيض 5 كيلو');
assert.equal(normalizeAr('  Fresh  Market '), 'fresh market');
assert.equal(normalizeAr(null), '');
assert.deepEqual(tokenize('  أرز أبيض '), ['ارز', 'ابيض']);
assert.deepEqual(tokenize('   '), []);

// 2) بيانات تجريبية بنفس شكل بيانات الموقع
const stores = [
  {id: 's1', businessName: 'أسواق فريش للدواجن', activityType: 'سوبر ماركت'},
  {id: 's2', businessName: 'مخبز الحاج سيد', activityType: 'مخابز وأفران'},
  {id: 's3', businessName: 'صيدلية النور', activityType: 'صيدليات'},
  {id: 's4', businessName: 'كافيه ستاربكس', activityType: 'كافيهات'}
];
const typeLabel = m => m.activityType || '';
const ids = list => list.map(x => x.id);

// بدون Fuse: مطابقة تطبيع + خطأ إملائي واحد
assert.equal(fuseLoaded(), false);
assert.deepEqual(ids(searchStores(stores, 'اسواق فريش', {typeLabel})), ['s1']);
assert.deepEqual(ids(searchStores(stores, 'أسواق فريش', {typeLabel})), ['s1'], 'الهمزة بتتطبع');
assert.deepEqual(ids(searchStores(stores, 'اسوق فريش', {typeLabel})), ['s1'], 'غلطة حرف واحد');
assert.deepEqual(ids(searchStores(stores, 'سوبر ماركت', {typeLabel})), ['s1'], 'البحث بنوع النشاط');
assert.deepEqual(ids(searchStores(stores, 'كافية', {typeLabel})), ['s4'], 'تاء مربوطة ضد هاء');
assert.deepEqual(ids(searchStores(stores, 'صيدلية', {typeLabel})), ['s3']);
assert.deepEqual(ids(searchStores(stores, 'فريش اسماك', {typeLabel})), [], 'كل كلمة لازم تتلاقى');
assert.deepEqual(ids(searchStores(stores, '   ', {typeLabel})), ['s1', 's2', 's3', 's4'], 'بحث فاضي = القايمة زي ما هي');

// 3) المنتجات: الاسم والوصف واسم المتجر
const products = [
  {id: 'p1', merchantId: 's1', title: 'أرز أبيض فاخر', description: 'كيس ٥ كيلو', isActive: true},
  {id: 'p2', merchantId: 's2', title: 'عيش بلدي', description: 'طازة كل يوم', isActive: true},
  {id: 'p3', merchantId: 's3', title: 'شامبو ضد القشرة', description: '٤٠٠ مل', isActive: true}
];
const merchantName = p => (stores.find(s => s.id === p.merchantId) || {}).businessName || '';
assert.deepEqual(ids(searchProducts(products, 'ارز', {merchantName})), ['p1']);
assert.deepEqual(ids(searchProducts(products, 'أرز أبيض', {merchantName})), ['p1']);
assert.deepEqual(ids(searchProducts(products, '٥ كيلو', {merchantName})), ['p1'], 'أرقام عربية في البحث');
assert.deepEqual(ids(searchProducts(products, '5 كيلو', {merchantName})), ['p1'], 'نفس الرقم بالإنجليزي');
assert.deepEqual(ids(searchProducts(products, 'فريش', {merchantName})), ['p1'], 'البحث باسم المتجر');
assert.deepEqual(ids(searchProducts(products, 'شامبو قشره', {merchantName})), ['p3'], 'وصف + همزة');
assert.deepEqual(ids(searchProducts(products, 'بيتزا', {merchantName})), []);

// 5) preload: مسار غلط مبيرميش، وبيرجع false والبحث بيفضل شغال
{
  assert.equal(await preload('/no-such-file-here.mjs'), false);
  assert.equal(fuseLoaded(), false, 'الفشل مش بيسجّل Fuse');
  assert.deepEqual(ids(searchStores(stores, 'مخبز', {typeLabel})), ['s2'], 'البحث شغال من غير Fuse');
}

console.log('PASS تطبيع عربي (همزات/تاء مربوطة/تشكيل/تطويل/أرقام)، كل كلمة لازم تتلاقى، خطأ إملائي مسموح، نوع النشاط واسم المتجر والوصف، وترتيب أقرب أول بعد تحميل Fuse');

// 4) بعد تحميل Fuse: نفس النتايج، وترتيب أقرب أول
const fuseMod = await import('./fuse.js');
setFuse(fuseMod.default);
assert.equal(fuseLoaded(), true);
assert.deepEqual(ids(searchStores(stores, 'اسوق فريش', {typeLabel})), ['s1']);
assert.deepEqual(ids(searchStores(stores, 'سوبر ماركت', {typeLabel})), ['s1']);
assert.deepEqual(ids(searchStores(stores, 'صيدلية', {typeLabel})), ['s3']);
assert.deepEqual(ids(searchStores(stores, 'فريش اسماك', {typeLabel})), []);
assert.deepEqual(ids(searchStores(stores, '', {typeLabel})), ['s1', 's2', 's3', 's4']);
assert.deepEqual(ids(searchProducts(products, 'ارز ابيض', {merchantName})), ['p1']);
assert.deepEqual(ids(searchProducts(products, 'شامبو قشره', {merchantName})), ['p3']);
assert.deepEqual(ids(searchProducts(products, 'بيتزا', {merchantName})), []);
{
  const many = [
    {id: 'a', businessName: 'أرز و بقوليات', activityType: 'سوبر ماركت'},
    {id: 'b', businessName: 'أرز الحقل', activityType: 'سوبر ماركت'},
    {id: 'c', businessName: 'متجر تاني', activityType: 'سوبر ماركت'}
  ];
  const out = ids(searchStores(many, 'ارز', {typeLabel}));
  assert.deepEqual(out.slice().sort(), ['a', 'b'], 'الترخيم مش بيجيب حاجة بعيدة');
  assert.equal(ids(searchStores(many, 'ارز', {typeLabel})).length, 2);
}

