// متجر بصمة: مستند المتجر، النسخة العامة، والتصميمات بشكل منتجات.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BASMA, BASMA_ALIAS, isBasmaStore, basmaStoreDoc, basmaPublicProfile, basmaItems, basmaStoreProducts, basmaHoodieId, basmaTeeId, designImage, basmaItem} from './basma-store.js';

test('المتجر تابع للموقع وباشتراك دائم', () => {
  const d = basmaStoreDoc(1700000000000);
  assert.equal(d.platformStore, true);
  assert.equal(d.designsStore, true);
  assert.equal(d.status, 'ACTIVE');
  assert.equal(d.businessName, 'بصمة');
  assert.equal(d.subWaived, true, 'اشتراك دائم مرفوع');
  assert.equal(d.subPlanType, 'ORDERING');
});

test('النسخة العامة مطابقة للمتجر وفي حدود حقول القواعد', () => {
  const d = basmaStoreDoc(1700000000000);
  const p = basmaPublicProfile(d);
  assert.equal(p.id, BASMA.id);
  assert.equal(p.businessName, d.businessName);
  assert.equal(p.description, d.description);
  assert.equal(p.address, d.address);
  assert.equal(p.status, d.status);
  assert.equal(p.subEndsAt, d.subEndsAt);
  assert.equal(p.subPlanType, d.subPlanType);
  const allowed = ['id', 'businessName', 'description', 'address', 'phone', 'whatsappNumber', 'latitude', 'longitude', 'googleMapsUrl', 'logoUrl', 'coverUrl', 'coverMobileUrl', 'platformStore', 'activityType', 'openTime', 'closeTime', 'status', 'subEndsAt', 'subPlanType', 'temporarilyClosed', 'autoReply', 'publishedAt'];
  assert.deepEqual(Object.keys(p).filter(k => !allowed.includes(k)), [], 'مفيش حقل بره المسموح');
});

test('التعرف على متجر بصمة', () => {
  assert.equal(isBasmaStore({businessName: 'بصمة'}), true);
  assert.equal(isBasmaStore({businessName: ' بصمة '}), true);
  assert.equal(isBasmaStore({businessName: 'اسم تاني', designsStore: true}), true);
  assert.equal(isBasmaStore({businessName: 'فكرة'}), false);
  assert.equal(isBasmaStore(null), false);
  assert.equal(BASMA_ALIAS.basma, 'بصمة');
  assert.equal(BASMA.link, '/s/basma');
});

test('التصميمات: المعتمد بس اللي له سعر، والمنتج بيتفتح على معرّفات فكرة', () => {
  const list = [
    {id: 'd1', status: 'APPROVED', title: 'نسر', designerName: 'IEMA', hoodiePrice: 700, price: 600},
    {id: 'd2', status: 'APPROVED', title: 'من غير سعر', designerName: 'X'},
    {id: 'd3', status: 'PENDING', title: 'مستني', hoodiePrice: 500},
    {id: 'd4', status: 'APPROVED', title: 'تيشيرت بس', price: 450},
  ];
  const items = basmaItems(list);
  assert.deepEqual(items.map(i => i.title), ['نسر', 'تيشيرت بس']);
  assert.equal(items[0].price, 700);
  assert.equal(items[0].productId, 'design_d1_hoodie');
  assert.equal(items[1].price, 450);
  assert.equal(basmaHoodieId({id: 'd1'}), 'design_d1_hoodie');
  assert.equal(basmaTeeId({id: 'd1'}), 'design_d1');
  assert.equal(basmaHoodieId({id: 'bad id!'}), 'design_badid_hoodie', 'المعرّف بيتنضف');
});

test('منتجات صفحة المتجر العامة بنفس شكل منتجات المتاجر', () => {
  const rows = basmaStoreProducts([{id: 'd1', status: 'APPROVED', title: 'نسر', hoodiePrice: 700, imageUrl: 'data:image/jpeg;base64,AAAA'}]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, 'design_d1_hoodie');
  assert.equal(rows[0].price, 700);
  assert.equal(rows[0].imageUrl, 'data:image/jpeg;base64,AAAA');
  assert.equal(rows[0].soldCount, 0);
  assert.deepEqual(basmaStoreProducts([]), []);
});

// مطابقة متجر «فكرة» بالحرف: نفس الحقول ونفس نوع المتجر (متجر تابع للموقع، اشتراك دائم).
// القايمة دي مأخوذة من مستند متجر فكرة على السيرفر (merch_3e1d2a0d-…)، والفرق الوحيد المسموح
// هو علامة designsStore اللي بتخلي صفحة المتجر تعرض تصميمات المصممين.
const FIKRA_KEYS = ['activityType','address','businessName','categoryIds','closeTime','closedDays','commissionPercent','coverUrl','description','email','googleMapsUrl','logoUrl','managerName','minOrderAmount','openTime','ownerId','platformStore','rating','registeredAt','status','subEndsAt','subOrderCommissionPercent','subPlanId','subPlanName','subPlanType','subTermsVersion','subWaived','subWaivedAt','subWaivedBy','subWaivedUntil','subscriptionModel','temporarilyClosed','totalOrdersCount'];

test('مستند المتجر مطابق لفكرة في كل حقل', () => {
  const d = basmaStoreDoc(1700000000000, 'UID-SUPER');
  const missing = FIKRA_KEYS.filter(k => !(k in d));
  assert.deepEqual(missing, [], 'حقول ناقصة عن مستند فكرة: ' + missing.join(', '));
  const extra = Object.keys(d).filter(k => !FIKRA_KEYS.includes(k));
  assert.deepEqual(extra, ['designsStore'], 'مفيش حقول زيادة غير علامة designsStore');
  assert.deepEqual(d.closedDays, [5], 'إجازة الجمعة زي فكرة');
  assert.equal(d.subWaivedBy, 'UID-SUPER', 'مين رفع الاشتراك');
  assert.equal(d.subscriptionModel, 'MERCHANT_V2');
  assert.equal(d.subPlanId, 'ordering_12m_v2');
  assert.equal(d.managerName, 'إدارة على بابك');
  assert.equal(typeof d.registeredAt, 'number');
});

test('النسخة العامة فيها نفس حقول نسخة فكرة العامة', () => {
  const p = basmaPublicProfile(basmaStoreDoc(1700000000000, 'UID-SUPER'), 1700000000000);
  const fikraPublic = ['address','activityType','businessName','closeTime','coverUrl','description','googleMapsUrl','id','logoUrl','openTime','platformStore','publishedAt','status','subEndsAt','subPlanType'];
  assert.deepEqual(fikraPublic.filter(k => !(k in p)), [], 'حقول ناقصة');
  assert.equal(p.publishedAt, 1700000000000);
  assert.equal(typeof p.publishedAt, 'number');
});

test('لوجو بصمة محفوظ في المتجر وفي نسخته العامة بنفس القيمة', () => {
  const d = basmaStoreDoc(1700000000000, 'UID');
  assert.equal(d.logoUrl, BASMA.logo);
  assert.match(d.logoUrl, /^https:\/\/3alababk\.com\/img\/basma-logo\.png$/);
  assert.equal(basmaPublicProfile(d).logoUrl, d.logoUrl, 'لازم يطابق مستند المتجر (شرط القواعد)');
});

// التصميم بيتباع على هودي: صورة العرض هي الموك أب على الهودي، والهودي هو الافتراضي.
const NASR = 'z6VbeX0KZxgUg9ncXcHl';
test('designImage: موك أب الهودي الأول وبعده الصورة المسطحة', () => {
  assert.equal(designImage({id: NASR, imageUrl: 'data:image/jpeg;base64,AAAA'}), '/img/mockups/nasr-hoodie.jpg');
  assert.equal(designImage({id: NASR, imageUrl: 'data:image/jpeg;base64,AAAA'}, 'tshirt'), '/img/mockups/nasr-tee.jpg');
  assert.equal(designImage({id: 'other', imageUrl: 'data:image/jpeg;base64,AAAA'}), 'data:image/jpeg;base64,AAAA', 'مفيش موك أب → الصورة المسطحة');
  assert.equal(designImage(null), '');
});

test('منتج التصميم في متجر بصمة بياخد صورة الهودي', () => {
  const rows = basmaStoreProducts([{id: NASR, status: 'APPROVED', title: 'نسر', hoodiePrice: 700, imageUrl: 'data:image/jpeg;base64,AAAA'}]);
  assert.equal(rows[0].imageUrl, '/img/mockups/nasr-hoodie.jpg');
  assert.equal(basmaItem({id: NASR, status: 'APPROVED', title: 'نسر', hoodiePrice: 700}).productId, 'design_' + NASR + '_hoodie', 'الهودي هو الافتراضي');
});

test('مستند متجر بصمة: اشتراك دائم بتاريخ مستقبلي واللوجو متسجل', () => {
  const d = basmaStoreDoc(1797690000000, 'uid1');
  assert.ok(Number(d.subEndsAt) > Date.now(), 'subEndsAt لازم يكون في المستقبل');
  assert.equal(d.subWaived, true);
  assert.equal(d.platformStore, true);
  assert.equal(d.designsStore, true);
  assert.ok(String(d.logoUrl).includes('basma-logo'), 'اللوجو متسجل في المستند');
});

