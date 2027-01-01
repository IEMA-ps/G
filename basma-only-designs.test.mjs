// التصميمات (design_*) بتظهر في متجر بصمة بس — مش في فكرة.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isDesignProduct, storeVisibleProducts} from './basma-store.js';
import {productsHTML, basmaPageHTML, storePageHTML} from './guest-browse.js';

const design = {id: 'design_z6', merchantId: 'merch_fikra', title: 'نسر', price: 600, isActive: true, designId: 'z6'};
const mug = {id: 'p1', merchantId: 'merch_fikra', title: 'مج دعائي', price: 108, isActive: true};
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

test('isDesignProduct بيميّز منتجات التصميمات', () => {
  assert.equal(isDesignProduct(design), true);
  assert.equal(isDesignProduct(mug), false);
  assert.equal(isDesignProduct(null), false);
});

test('storeVisibleProducts: فكرة من غير تصميمات، وبصمة معاها', () => {
  assert.deepEqual(storeVisibleProducts([design, mug]).map(p => p.id), ['p1']);
  assert.deepEqual(storeVisibleProducts([design, mug], {basma: true}).map(p => p.id), ['design_z6', 'p1']);
  assert.deepEqual(storeVisibleProducts([]), []);
});

test('صفحة منتجات الزائر ما بتعرضش تصميمات', () => {
  const html = productsHTML([design, mug], {esc, money: n => n + ' ج.م'});
  assert.ok(html.includes('مج دعائي'));
  assert.ok(!html.includes('نسر'), 'التصميم ظهر في قايمة منتجات المتجر');
});

test('صفحة فكرة للزائر: كارت بصمة موجود، والتصميمات مش في المنتجات', () => {
  const html = storePageHTML({businessName: 'فكرة'}, [design, mug], {esc, designsStore: true});
  assert.ok(html.includes('بصمة'), 'كارت بصمة بيفضل مدخل');
  assert.ok(html.includes('مج دعائي'));
  assert.ok(!html.includes('نسر'));
});

test('صفحة بصمة بتعرض التصميمات', () => {
  const html = basmaPageHTML([{...design, status: 'APPROVED', hoodiePrice: 700, designerName: 'IEMA'}], {esc, money: n => n + ' ج.م'});
  assert.ok(html.includes('نسر'));
  assert.ok(html.includes('700 ج.م'));
  // كارت بصمة بنفس حقول كارت فكرة بالظبط: صورة + اسم + سعر (+ وحدة). اسم المصمم بيظهر في صفحة التصميم.
  assert.ok(!html.includes('المصمم:'), 'مفيش سطر زيادة في الكارت');
});

test('index.html بيستبعد منتجات التصميمات من صفحة المتجر', () => {
  const html = readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
  assert.match(html, /S\.products\.filter\(p=>p\.merchantId===m\.id && p\.isActive && !p\.designId\)/, 'فلتر منتجات المتجر لازم يستبعد designId');
});

test('store-data بيستبعد منتجات التصميمات من المتاجر العادية', () => {
  const src = readFileSync('functions/store-data/[[path]].js', 'utf8');
  assert.match(src, /storeVisibleProducts\(products/, 'لازم يفلتر المنتجات');
  assert.match(src, /products:orderable\?shownProducts:\[\]/, 'لازم يرجّع المفلتر');
});

test('صفحة بصمة للزائر بتعرض موك أب الهودي لما يتبعتلها', () => {
  const d = {id: 'z6VbeX0KZxgUg9ncXcHl', status: 'APPROVED', title: 'نسر', hoodiePrice: 700, designerName: 'IEMA', imageUrl: 'data:image/jpeg;base64,AAAA'};
  const withMock = basmaPageHTML([d], {esc, money: n => n + ' ج.م', image: x => '/img/mockups/nasr-hoodie.jpg'});
  assert.ok(withMock.includes('/img/mockups/nasr-hoodie.jpg'), 'لازم يعرض صورة الهودي');
  assert.ok(!withMock.includes('data:image/jpeg'), 'مش الصورة المسطحة');
  const flat = basmaPageHTML([d], {esc, money: n => n + ' ج.م'});
  assert.ok(flat.includes('data:image/jpeg'), 'من غير resolver بيرجع للصورة المسطحة');
});

test('بطاقة بصمة بتعرض سعر الهودي والمقاسات لما يتبعت view', () => {
  const d = {id: 'z6VbeX0KZxgUg9ncXcHl', status: 'APPROVED', title: 'نسر', designerName: 'IEMA', price: 600, sizes: {S: 600, M: 600, L: 600, XL: 600, '2XL': 600}};
  const view = {image: '/img/mockups/nasr-hoodie.jpg', price: 700, sizes: ['S', 'M', 'L', 'XL', '2XL'], garment: 'هودي'};
  const html = basmaPageHTML([d], {esc, money: n => n + ' ج.م', view: () => view});
  assert.ok(html.includes('700 ج.م'), 'سعر الهودي');
  assert.ok(html.includes('المقاسات: S · M · L · XL · 2XL'), 'المقاسات');
  assert.ok(html.includes('/img/mockups/nasr-hoodie.jpg'));
});

test('صفحة بصمة زي فكرة بالظبط: هيدر واحد، وكروت بنفس بنية كارت المنتج', () => {
  const d = {id: 'z6VbeX0KZxgUg9ncXcHl', status: 'APPROVED', title: 'نسر', hoodiePrice: 700, designerName: 'IEMA'};
  const html = basmaPageHTML([d], {esc, money: n => n + ' ج.م'});
  // الهيدر وزرار الرجوع مسؤولية اللي بينادي — الصفحة نفسها مش بتحط هيدر تاني
  assert.ok(!html.includes('g-back'), 'مفيش زرار رجوع جوه الصفحة (هيدر واحد بس)');
  assert.ok(!html.includes('<h3>بصمة</h3>'), 'مفيش هيدر بصمة مكرر');
  // نفس ديكور صفحة المتجر في فكرة
  assert.ok(html.includes('g-store-meta'));
  assert.ok(html.includes('<h3>المنتجات</h3>'));
  assert.ok(html.includes('سجل دخولك علشان تطلب'));
  // ونفس بنية كارت المنتج: صورة + عنوان + سعر + زرار أضف
  assert.ok(html.includes('class="pl-open"'));
  assert.ok(html.includes('class="pl-add"'));
  assert.ok(html.includes('class="pl-shot"'));
  assert.ok(html.includes('class="pl-price"'));
});

test('صفحة المتجر لما تفتح بصمة: هيدر واحد بس', () => {
  const src = readFileSync('guest-browse.js', 'utf8');
  // openBasmaStore/basma بيعملوا الهيدر مرة واحدة وبينادوا basmaPageHTML من غير هيدر
  assert.match(src, /async function openBasmaStore\(head\)[\s\S]{0,400}basmaPageHTML\(rows/, 'بصمة جوه صفحة المتجر');
  const calls = src.match(/basmaPageHTML\(/g) || [];
  assert.ok(calls.length >= 2);
  assert.ok(!/basmaPageHTML\([^)]*\)[\s\S]{0,80}<div class="g-sec-head"><h3>بصمة/.test(src), 'مفيش هيدر مكرر');
});

// الحقل اللي الفلتر بيعتمد عليه لازم يفضل في رد /store-data، وإلا التصميمات ترجع تظهر في فكرة.
test('رد /store-data بيبعت designId (وإلا الفلتر مش بيشتغل)', ()=>{
  const src=readFileSync('./functions/store-data/[[path]].js','utf8');
  assert.match(src,/designId:String\(p\.designId\|\|''\)/,'designId متسقطش من رد المنتجات');
  assert.match(src,/DESIGN_CATS/,'أقسام التصميمات بتتشال من متجر غير بصمة');
});
