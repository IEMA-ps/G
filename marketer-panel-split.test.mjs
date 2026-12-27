// لوحة المسوّق بقت موديول بيتحمّل عند الحاجة، وبتمشي على كائن سياق فيه getters عشان الأسماء اللي بتتغيّر وقت التشغيل.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync('./app.js','utf8');
const mod=readFileSync('./marketer-panel.js','utf8');

assert.ok(!app.includes('MkPubMod.publisherHTML'), 'كود لوحة المسوّق مابقاش جوه app.js');
assert.ok(mod.includes('MkPubMod.publisherHTML'), 'كود اللوحة اتنقل للموديول');

for(const n of ['renderMarketerDashboard','renderMarketerLeads','renderMarketerMerchants','renderMarketerEarnings','renderMarketerInsights','renderMarketerContestCard','renderMarketerWork'])
  assert.ok(mod.includes('export function '+n+'('), n+' متصدّر من الموديول');

assert.ok(!/^import .*marketer-panel/m.test(app), 'مفيش استيراد ثابت للوحة المسوّق');
assert.ok(app.includes("import('/marketer-panel.js?v="), 'التحميل بـimport ديناميكي');
assert.ok(app.includes('_marketerPanelLoading'), 'التحميل بيتخزّن');
assert.ok(app.includes('marketerPanelCtx'), 'السياق بيتبني بـgetters');

// كل دالة رسم بتاخد القيم الحالية قبل ما ترسم
const renders=mod.match(/export function render[A-Za-z]+\(\)\{ sync\(\);/g)||[];
assert.equal(renders.length, 7, 'كل دوال الرسم بتعمل sync للسياق');

for(const n of ['renderMarketerDashboard','renderMarketerLeads'])
  assert.ok(app.includes('return _marketerPanel.'+n+'()'), n+' بيفوّض للموديول');
console.log('marketer-panel-split: ok');
