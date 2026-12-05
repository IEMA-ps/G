import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanAlert, matches, LIMITS} from './job-alerts.js';

const HIRING = {id: 'j1', type: 'HIRING', title: 'كاشير', area: 'الشيخ زايد', description: 'دوام مسائي'};
const SEEKING = {...HIRING, type: 'SEEKING'};

test('تنبيه فاضي = كل الشغل المطلوب', () => {
  assert.equal(matches({area: '', keyword: '', enabled: true}, HIRING), true);
});
test('مطابقة المنطقة الجزئية', () => {
  assert.equal(matches({area: 'زايد', enabled: true}, HIRING), true);
  assert.equal(matches({area: 'المعادي', enabled: true}, HIRING), false);
});
test('مطابقة الكلمة في العنوان أو الوصف', () => {
  assert.equal(matches({keyword: 'كاشير', enabled: true}, HIRING), true);
  assert.equal(matches({keyword: 'دوام مسائي', enabled: true}, HIRING), true);
  assert.equal(matches({keyword: 'محاسب', enabled: true}, HIRING), false);
});
test('التنبيه الموقوف مش بيبعت', () => {
  assert.equal(matches({area: '', keyword: '', enabled: false}, HIRING), false);
});
test('إعلان بدور على شغل مش بيتبعتله تنبيه', () => {
  assert.equal(matches({area: '', keyword: '', enabled: true}, SEEKING), false);
});
test('تنضيف المدخلات', () => {
  const r = cleanAlert({area: '  الشيخ   زايد ', keyword: ' كاشير '});
  assert.equal(r.ok, true);
  assert.equal(r.data.area, 'الشيخ زايد');
  assert.equal(r.data.keyword, 'كاشير');
  assert.equal(r.data.enabled, true);
  assert.equal(cleanAlert({area: 'ز'}).ok, false);
  assert.equal(cleanAlert({area: 'x'.repeat(200)}).data.area.length, LIMITS.area);
});

import { pushLine } from './job-alerts.js';
test('pushLine: null = مفيش حاجة، ready = زرار، on = شغالة', () => {
  assert.equal(pushLine(null), '');
  assert.match(pushLine('ready'), /enablePush/);
  assert.match(pushLine('on'), /شغالة/);
  assert.match(pushLine('needs-install'), /آيفون/);
});
