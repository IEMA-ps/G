import test from 'node:test';
import assert from 'node:assert/strict';
import {normPhone,normName,validate,walkInDoc,phoneFor,waNumber,KEYS} from './walkin.js';

test('normPhone يقبل الصيغ المصرية المعتادة', ()=>{
  assert.equal(normPhone('01012345678'),'201012345678');
  assert.equal(normPhone('+201012345678'),'201012345678');
  assert.equal(normPhone('201012345678'),'201012345678');
  assert.equal(normPhone('00201012345678'),'201012345678');
  assert.equal(normPhone('0101 234 5678'),'201012345678');
  assert.equal(normPhone('01112345678'),'201112345678');
  assert.equal(normPhone('01212345678'),'201212345678');
  assert.equal(normPhone('01512345678'),'201512345678');
});

test('normPhone يرفض الأرقام الغلط', ()=>{
  assert.equal(normPhone(''),'');
  assert.equal(normPhone('0101234567'),'');
  assert.equal(normPhone('01312345678'),'');
  assert.equal(normPhone('hello'),'');
  assert.equal(normPhone(null),'');
});

test('normName ينضف المسافات ويقصّ الطول', ()=>{
  assert.equal(normName('  أحمد   محمد  '),'أحمد محمد');
  assert.equal(normName('ا'.repeat(80)).length,60);
});

test('validate محتاج اسم وتليفون', ()=>{
  assert.equal(validate({name:'أ',phone:'01012345678'}).ok,false);
  assert.equal(validate({name:'أحمد',phone:'123'}).ok,false);
  assert.equal(validate({name:'أحمد',phone:'123'}).field,'phone');
  const ok=validate({name:' أحمد محمد ',phone:'01012345678'});
  assert.deepEqual(ok,{ok:true,name:'أحمد محمد',phone:'201012345678'});
});

test('walkInDoc مفاتيحه محدودة ومفيهوش أي حاجة زيادة', ()=>{
  const d=walkInDoc({shopId:'s1',chairId:'c1',name:' أحمد ',phone:'01012345678',by:'u1',now:123});
  assert.deepEqual(Object.keys(d).sort(),[...KEYS].sort());
  assert.equal(d.phone,'201012345678');
  assert.equal(d.name,'أحمد');
});

test('الرقم بيظهر لصاحب المحل والمدير بس', ()=>{
  const rec={phone:'201012345678'};
  assert.equal(phoneFor(true,rec),'01012345678');
  assert.equal(phoneFor(false,rec),'');
  assert.equal(phoneFor(true,null),'');
  assert.equal(waNumber(rec),'201012345678');
});
