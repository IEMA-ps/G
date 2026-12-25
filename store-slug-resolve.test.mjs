import assert from 'node:assert/strict';
import {slugIndex, resolveSlug, cleanSegment} from './store-slug-resolve.js';
let n = 0;
const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };

eq(cleanSegment('/lema-stor/'), 'lema-stor');
eq(cleanSegment('LEMA-Stor'), 'lema-stor');
eq(cleanSegment(encodeURIComponent('فكرة')), 'فكرة');
eq(cleanSegment(''), '');

const idx = slugIndex([
  {id: 'm1', businessName: 'IEMA Stor', status: 'ACTIVE'},
  {id: 'm2', businessName: 'فكرة', status: 'ACTIVE'},
  {id: 'm3', businessName: 'بصمة', status: 'ACTIVE'},
  {id: 'm4', businessName: 'IEMA Stor', status: 'HIDDEN'}
]);
eq(idx['iema-stor'], 'm1');
eq(idx['fkrh'], 'm2');
eq(idx['bsmh'], 'm3');
eq(resolveSlug(idx, 'iema-stor'), 'm1');
eq(resolveSlug(idx, '/iema-stor/'), 'm1');
eq(resolveSlug(idx, 'unknown'), null);
// أسماء قديمة مكتوبة بشكل مختلف شوية: بترجع للمتجر الصح لو المطابقة واحدة بس
eq(resolveSlug(idx, 'lema-stor'), 'm1');
eq(resolveSlug(idx, 'iema'), null);
// اسم قصير مش بندور له على أقرب حاجة (عشان مايودّيناش لمتجر غلط)
eq(resolveSlug({a: 'x', 'ab-cd': 'y'}, 'ab'), null);
eq(resolveSlug(idx, ''), null);
eq(resolveSlug(null, 'iema-stor'), null);
// النشط بيكسب لو الاسم متكرر
const idx2 = slugIndex([
  {id: 'a', businessName: 'Test Store', status: 'HIDDEN'},
  {id: 'b', businessName: 'Test Store', status: 'ACTIVE'}
]);
eq(idx2['test-store'], 'b');
// أسماء فاضية أو رموز بس مش بتتحول
eq(slugIndex([{id: 'x', businessName: '!!!'}]), {});
eq(slugIndex([]), {});
console.log('store-slug-resolve: ' + n + ' assertions ok');
