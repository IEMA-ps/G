// متجر بصمة: مستند المتجر، النسخة العامة، والتصميمات بشكل منتجات.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BASMA, BASMA_ALIAS, isBasmaStore, basmaStoreDoc, basmaPublicProfile, basmaItems, basmaStoreProducts, basmaHoodieId, basmaTeeId} from './basma-store.js';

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
