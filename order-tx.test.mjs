import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// order-tx.js بيستورد order-money.js بمسار مطلق، وNode مايعرفوش.
// فبنقرا الاتنين ونستبدل المسار بـdata URL قبل الاستيراد.
const moneyUrl = 'data:text/javascript;base64,' + Buffer.from(await readFile(new URL('./order-money.js', import.meta.url), 'utf8')).toString('base64');
const txSource = (await readFile(new URL('./order-tx.js', import.meta.url), 'utf8'))
  .replace("'/order-money.js?v=money-1'", JSON.stringify(moneyUrl));
const Tx = await import('data:text/javascript;base64,' + Buffer.from(txSource).toString('base64'));

// ===== Firestore مزيّف: مستخدم، كوبون، ومجموعة طلبات =====
function fakeApi({user, coupon, priorOrders = 0, withQuery = true, failQuery = false}){
  const ref = (kind, path) => ({kind, path: [kind, ...path].join('/')});
  const api = {
    doc: (_db, ...path) => ref(path[0], path.slice(1)),
    increment: n => n,
  };
  if(withQuery){
    api.collection = (_db, name) => ({kind: 'collection', name});
    api.where = (field, op, value) => ({kind: 'where', field, op, value});
    api.limit = n => ({kind: 'limit', n});
    api.query = (col, ...parts) => ({kind: 'query', col: col.name, parts});
    // القراءة بقت بره الـtransaction (getDocs) لأن tx.get مش بيقبل query في نسخة الـSDK المستخدمة.
    api.getDocs = async (target) => {
      assert.equal(target && target.kind, 'query');
      assert.equal(target.col, 'orders');
      const w = target.parts.find(p => p.kind === 'where');
      assert.equal(w.field, 'customerId');
      if(failQuery) throw new Error('Cannot read properties of undefined (reading \'path\')');
      return priorOrders > 0 ? {empty: false, size: priorOrders} : {empty: true, size: 0};
    };
  }
  const snap = (data) => ({exists: () => data != null, data: () => data});
  const tx = {
    get: async (target) => {
      if(target && target.kind === 'query'){
        // لازم مايحصلش: قراءة الاستعلام جوه الـtransaction هي الباج الأصلي.
        throw new Error('tx.get(query) مش مسموح — لازم getDocs بره الـtransaction');
      }
      const path = target && target.path || '';
      if(path.startsWith('users/')) return snap(user);
      if(path.startsWith('coupons/')) return snap(coupon);
      throw new Error('read مش متوقع: ' + path);
    },
  };
  return {api, tx, db: {}};
}

const order = (extra = {}) => ({
  coupon: null, wantedPoints: 0, uid: 'u1', subtotal: 1000, fee: 20, rate: 0.05,
  now: 1_700_000_000_000, firstOrderPercent: 15, ...extra,
});

test('أول طلب: العدّاد صفر ومفيش طلبات قديمة → الخصم بيتطبق', async () => {
  const {api, tx, db} = fakeApi({user: {ordersCount: 0}, priorOrders: 0});
  const r = await Tx.priceInTx(api, db, tx, order());
  assert.equal(r.ordersBefore, 0);
  assert.equal(r.firstOrderApplied, true);
  assert.equal(r.firstOrderDiscount, 150);
  assert.equal(r.total, 870);
});

test('تاني طلب: العدّاد أكبر من صفر → مفيش خصم', async () => {
  const {api, tx, db} = fakeApi({user: {ordersCount: 2}, priorOrders: 2});
  const r = await Tx.priceInTx(api, db, tx, order());
  assert.equal(r.ordersBefore, 2);
  assert.equal(r.firstOrderApplied, false);
  assert.equal(r.firstOrderDiscount, 0);
  assert.equal(r.total, 1020);
});

test('عدّاد ناقص مع طلبات قديمة → مش أول طلب (الثغرة اللي كانت بتخصم غلط)', async () => {
  const {api, tx, db} = fakeApi({user: {loyaltyPoints: 0}, priorOrders: 1});
  const r = await Tx.priceInTx(api, db, tx, order());
  assert.equal(r.ordersBefore, 1);
  assert.equal(r.firstOrderApplied, false);
  assert.equal(r.firstOrderDiscount, 0);
});

test('عدّاد ناقص ومفيش أي طلب قديم → أول طلب وياخد الخصم', async () => {
  const {api, tx, db} = fakeApi({user: {}, priorOrders: 0});
  const r = await Tx.priceInTx(api, db, tx, order());
  assert.equal(r.ordersBefore, 0);
  assert.equal(r.firstOrderApplied, true);
  assert.equal(r.firstOrderDiscount, 150);
});

test('عدّاد ناقص ومفيش أدوات استعلام → بنعتبره مش أول طلب (مش بنخصم بالشك)', async () => {
  const {api, tx, db} = fakeApi({user: {}, priorOrders: 0, withQuery: false});
  const r = await Tx.priceInTx(api, db, tx, order());
  assert.equal(r.ordersBefore, 1);
  assert.equal(r.firstOrderApplied, false);
});

test('firstOrderUsedAt متسجل → مفيش خصم حتى لو العدّاد صفر', async () => {
  const {api, tx, db} = fakeApi({user: {ordersCount: 0, firstOrderUsedAt: 123}, priorOrders: 0});
  const r = await Tx.priceInTx(api, db, tx, order());
  assert.equal(r.firstOrderApplied, false);
});

test('الكوبون أكبر من خصم أول طلب → الكوبون هو اللي بيتطبق', async () => {
  const coupon = {isActive: true, type: 'PERCENT', value: 20};
  const {api, tx, db} = fakeApi({user: {ordersCount: 0}, coupon, priorOrders: 0});
  const r = await Tx.priceInTx(api, db, tx, order({coupon: {code: 'SAVE20'}}));
  assert.equal(r.winner, 'coupon');
  assert.equal(r.couponDiscount, 200);
  assert.equal(r.firstOrderDiscount, 0);
  assert.equal(r.total, 820);
});

test('خصم أول طلب أكبر من الكوبون → خصم أول طلب هو اللي بيتطبق', async () => {
  const coupon = {isActive: true, type: 'PERCENT', value: 5};
  const {api, tx, db} = fakeApi({user: {ordersCount: 0}, coupon, priorOrders: 0});
  const r = await Tx.priceInTx(api, db, tx, order({coupon: {code: 'SAVE5'}}));
  assert.equal(r.winner, 'firstOrder');
  assert.equal(r.firstOrderDiscount, 150);
  assert.equal(r.couponDiscount, 0);
  assert.equal(r.total, 870);
});

test('عدّاد ناقص مع طلبات قديمة وكوبون → الكوبون بس، مفيش خصم أول طلب', async () => {
  const coupon = {isActive: true, type: 'PERCENT', value: 5};
  const {api, tx, db} = fakeApi({user: {}, coupon, priorOrders: 3});
  const r = await Tx.priceInTx(api, db, tx, order({coupon: {code: 'SAVE5'}}));
  assert.equal(r.winner, 'coupon');
  assert.equal(r.firstOrderApplied, false);
  assert.equal(r.couponDiscount, 50);
});

test('قراءة الطلبات القديمة فشلت (نفس خطأ tx.get(query)) → الطلب بيكمل ومش أول طلب', async () => {
  const {api, tx, db} = fakeApi({user: {}, priorOrders: 0, failQuery: true});
  const r = await Tx.priceInTx(api, db, tx, order());
  assert.equal(r.ordersBefore, 1);
  assert.equal(r.firstOrderApplied, false);
  assert.equal(r.total, 1020);
});
