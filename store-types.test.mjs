import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const p=await import('data:text/javascript;base64,'+Buffer.from(readFileSync('store-types.js')).toString('base64'));
assert.ok(p.STORE_TYPES.includes('عطور'));assert.ok(p.STORE_TYPES.includes('مخابز وأفران')&&p.STORE_TYPES.includes('مغاسل ومكوجى'));assert.equal(p.STORE_TYPES.length,20);assert.ok(p.STORE_TYPES.includes('ملابس')&&p.STORE_TYPES.includes('دعاية وإعلان ومطبوعات'));assert.equal(new Set(p.STORE_TYPES).size,p.STORE_TYPES.length);
assert.equal(p.typeLabel({}),'غير محدد');assert.equal(p.typeValue('سوبر ماركت'),'سوبر ماركت');assert.equal(p.typeValue('__other__','مخبز بلدي'),'مخبز بلدي');assert.equal(p.typeValue('','',false),'');assert.throws(()=>p.typeValue('__other__',''));assert.throws(()=>p.typeValue('a'.repeat(121)));
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');const custom=p.typePicker('test','<متجر خاص>',esc);assert.match(custom,/__other__" selected/);assert.ok(custom.includes('&lt;متجر خاص>'));assert.equal(p.filterStoresByType([{activityType:'عطور'},{}, {activityType:'مطاعم'}],'عطور').length,1);assert.equal(p.filterStoresByType([{}],'غير محدد').length,1);
const els={test:{value:'__other__'},testOther:{value:'نشاط قديم'},testOtherWrap:{classList:{toggle(){}}}};globalThis.window={};globalThis.document={getElementById:id=>els[id]};p.installStoreTypes();assert.equal(window.StoreTypes.read('test'),'نشاط قديم');window.StoreTypes.set('test','عطور');assert.equal(els.test.value,'عطور');window.StoreTypes.set('test','متجر قديم');assert.equal(els.test.value,'__other__');assert.equal(els.testOther.value,'متجر قديم');
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');for(const id of ['mkActivity','amActivityType','memberRecordActivity','rqActivity'])assert.ok(html.includes("typePicker('"+id+"'"));assert.ok(html.includes('meActivityReadOnly'));const save=html.slice(html.indexOf('window.saveMerchantEdit ='),html.indexOf('/* ================= DELIVERY AGENT'));assert.doesNotMatch(save,/activityType|StoreTypes/);assert.doesNotMatch(html,/typePicker\('meActivity'/);assert.doesNotMatch(html,/storeTypeFilter/);assert.doesNotMatch(html,/filterStoresByType\(result.stores/);
console.log('PASS types list+other, required choice, optional legacy blank, custom preservation/escaping, filter including missing type, four registration entry points, owner edit is read-only with no activity write');

import {typePicker as __tp,SERVICE_TYPES as __ST} from './store-types.js';
{const h=__tp('x','',s=>s,true,__ST);assert.match(h,/عيادات/);assert.doesNotMatch(h,/مطاعم|__other__/);assert.match(h,/نوع الخدمة/);}

// الأكاديميات: النوع المخفي مش بيظهر في الاختيار، إلا لو هو القيمة الحالية
{
  const {typePicker,SERVICE_TYPES}=await import('./store-types.js');
  const A='أكاديميات رياضية',e=x=>String(x);
  assert.ok(SERVICE_TYPES.includes(A));
  assert.ok(typePicker('x','',e,true).includes(A),'default still lists it');
  assert.ok(!typePicker('x','',e,true,null,[A]).includes(A));
  assert.ok(!typePicker('x','',e,true,SERVICE_TYPES,[A]).includes(A));
  assert.ok(typePicker('x',A,e,true,null,[A]).includes('selected'),'current value stays');
  assert.ok(typePicker('x',A,e,true,null,[A]).includes(A));
}
