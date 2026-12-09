import {test} from 'node:test';import assert from 'node:assert/strict';
import {SORTS,FILTERS,sortList,filterList,hasSoldData,hasDiscount,pageCount,pageSlice,pageNumbers,clampPage,PAGE_SIZE} from './browse-tools.js';

const price=p=>Number(p.price)||0;
const list=[
  {id:'a',price:100,oldPrice:0,stock:5,isActive:true,createdAt:0,soldCount:0},
  {id:'b',price:50,oldPrice:100,stock:0,isActive:true,createdAt:2000,soldCount:0},
  {id:'c',price:300,oldPrice:0,stock:2,isActive:true,createdAt:1000,soldCount:0}
];

test('sorts: cheapest, priciest, newest by real creation date',()=>{
  assert.deepEqual(sortList(list,'PRICE_ASC',price).map(p=>p.id),['b','a','c']);
  assert.deepEqual(sortList(list,'PRICE_DESC',price).map(p=>p.id),['c','a','b']);
  assert.deepEqual(sortList(list,'NEWEST',price).map(p=>p.id),['b','c','a']);
  assert.deepEqual(sortList(list,'DEFAULT',price).map(p=>p.id),['a','b','c']);
});
test('most ordered only exists when the counter has real values',()=>{
  assert.equal(hasSoldData(list),false);
  const sold=[{id:'a',soldCount:3},{id:'b',soldCount:9}];
  assert.equal(hasSoldData(sold),true);
  assert.deepEqual(sortList(sold,'SOLD',price).map(p=>p.id),['b','a']);
  // لو مفيش أرقام، الخيار مش بيتعرض في الواجهة أصلًا
  assert.ok(SORTS.some(s=>s.key==='SOLD'));
});
test('filters: real discount and availability',()=>{
  assert.deepEqual(filterList(list,'ALL',price).map(p=>p.id),['a','b','c']);
  assert.deepEqual(filterList(list,'DISCOUNT',price).map(p=>p.id),['b']);
  assert.deepEqual(filterList(list,'AVAILABLE',price).map(p=>p.id),['a','c']);
  assert.ok(FILTERS.some(f=>f.key==='AVAILABLE'));
});
test('discount needs an old price above the real current price',()=>{
  assert.equal(hasDiscount({price:100,oldPrice:0},price),false);
  assert.equal(hasDiscount({price:100,oldPrice:120},price),true);
  assert.equal(hasDiscount({price:100,oldPrice:100},price),false);
});
test('pagination: pages, slice and clamping',()=>{
  const rows=Array.from({length:30},(_,i)=>({id:String(i)}));
  assert.equal(pageCount(30,PAGE_SIZE),3);
  assert.equal(pageCount(0,PAGE_SIZE),1);
  const p1=pageSlice(rows,1,PAGE_SIZE);
  assert.equal(p1.rows.length,12);assert.equal(p1.pages,3);assert.equal(p1.total,30);
  assert.equal(pageSlice(rows,3,PAGE_SIZE).rows.length,6);
  assert.equal(pageSlice(rows,9,PAGE_SIZE).page,3);
  assert.equal(clampPage(0,3),1);
  assert.equal(clampPage(99,3),3);
});
test('page numbers keep the first, last and current neighbourhood',()=>{
  assert.deepEqual(pageNumbers(1,1,1),[1]);
  assert.deepEqual(pageNumbers(1,3,1),[1,2,3]);
  assert.deepEqual(pageNumbers(5,9,1),[1,'…',4,5,6,'…',9]);
  assert.deepEqual(pageNumbers(2,9,1),[1,2,3,'…',9]);
  assert.deepEqual(pageNumbers(9,9,1),[1,'…',8,9]);
});
