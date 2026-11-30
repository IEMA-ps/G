import test from 'node:test';
import assert from 'node:assert/strict';
import * as Q from './att-quick.js';

test('unmarkedIds: بيرجّع اللي لسه من غير تسجيل بس', () => {
  assert.deepEqual(Q.unmarkedIds({a:true,b:false},['a','b','c']),['c']);
  assert.deepEqual(Q.unmarkedIds({a:'PRESENT',b:'ABSENT'},['a','b','c']),['c']);
  assert.deepEqual(Q.unmarkedIds({},['a','b']),['a','b']);
  assert.deepEqual(Q.unmarkedIds(null,['a']),['a']);
});

test('unmarkedIds: القيمة الفاضية أو null بتتحسب من غير تسجيل', () => {
  assert.deepEqual(Q.unmarkedIds({a:'',b:null,c:undefined},['a','b','c']),['a','b','c']);
  assert.deepEqual(Q.unmarkedIds({a:false},['a']),[]); // غايب مش فاضي
});

test('unmarkedIds: بيتجاهل الأسماء الفاضية في القائمة', () => {
  assert.deepEqual(Q.unmarkedIds({},['a','','b']),['a','b']);
});

test('fillUnmarked: بيملا الفاضي بس ومش بيغيّر المتسجل', () => {
  const rec={a:false,b:'ABSENT'};
  const out=Q.fillUnmarked(rec,['a','b','c','d'],'PRESENT');
  assert.deepEqual(out,{a:false,b:'ABSENT',c:'PRESENT',d:'PRESENT'});
});

test('fillUnmarked: مبيغيّرش الأصل (نسخة جديدة)', () => {
  const rec={};
  const out=Q.fillUnmarked(rec,['x']);
  assert.deepEqual(rec,{});
  assert.notEqual(out,rec);
});

test('fillUnmarked: الأكاديمية true', () => {
  assert.deepEqual(Q.fillUnmarked({a:false},['a','b'],true),{a:false,b:true});
});

test('fillUnmarked: لو كله متسجل مفيش تغيير', () => {
  const rec={a:true,b:false};
  assert.deepEqual(Q.fillUnmarked(rec,['a','b'],true),{a:true,b:false});
});

test('markedCount: بيعد المتسجل بس', () => {
  assert.equal(Q.markedCount({a:true,b:false},['a','b','c']),2);
  assert.equal(Q.markedCount({a:'',b:'LATE'},['a','b']),1);
  assert.equal(Q.markedCount(null,['a']),0);
});

test('chunk: بيقسّم لمجموعات', () => {
  assert.deepEqual(Q.chunk([1,2,3,4,5],2),[[1,2],[3,4],[5]]);
  assert.deepEqual(Q.chunk([],10),[]);
  assert.deepEqual(Q.chunk(null),[]);
  assert.equal(Q.chunk(Array.from({length:900},(_,i)=>i),400).length,3);
});

test('quickLabel و markedText', () => {
  assert.equal(Q.quickLabel(5),'حضر الكل (5 فاضل)');
  assert.equal(Q.quickLabel(0),'حضر الكل');
  assert.equal(Q.markedText(3),'اتعلّم 3 حاضر');
  assert.equal(Q.markedText(0),'كله متسجل');
});

test('isBlank', () => {
  assert.equal(Q.isBlank(undefined),true);
  assert.equal(Q.isBlank(''),true);
  assert.equal(Q.isBlank(null),true);
  assert.equal(Q.isBlank(false),false);
  assert.equal(Q.isBlank('PRESENT'),false);
});
