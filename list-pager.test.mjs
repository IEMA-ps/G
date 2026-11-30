import test from 'node:test';import assert from 'node:assert/strict';
import {newestFirst,pageCount,clampPage,pageSlice,pageNumbers,pagerHTML,MEMBERS_PAGE_SIZE} from './list-pager.js';
test('الأحدث أولاً والبدون تاريخ آخر',()=>{
  const r=newestFirst([{firstName:'ب',createdAt:5},{firstName:'أ'},{firstName:'ج',createdAt:9}]);
  assert.deepEqual(r.map(u=>u.firstName),['ج','ب','أ']);
});
test('الصفحات',()=>{
  assert.equal(MEMBERS_PAGE_SIZE,10);
  assert.equal(pageCount(0),1);assert.equal(pageCount(10),1);assert.equal(pageCount(11),2);assert.equal(pageCount(25),3);
  assert.equal(clampPage(99,25),3);assert.equal(clampPage(0,25),1);assert.equal(clampPage('x',25),1);
  const l=Array.from({length:25},(_,i)=>i);
  assert.equal(pageSlice(l,3).length,5);assert.equal(pageSlice(l,2)[0],10);
});
test('أرقام الصفحات مع …',()=>{
  assert.deepEqual(pageNumbers(1,3),[1,2,3]);
  assert.deepEqual(pageNumbers(5,10),[1,'…',4,5,6,'…',10]);
});
test('HTML',()=>{
  assert.equal(pagerHTML({page:1,total:10,fn:'f'}),'');
  const h=pagerHTML({page:2,total:25,fn:'goUsersPage'});
  assert.ok(h.includes('goUsersPage(1)')&&h.includes('goUsersPage(3)')&&h.includes('aria-current="page"')&&h.includes('صفحة ٢ من ٣'));
});
