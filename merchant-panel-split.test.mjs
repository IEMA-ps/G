// لوحة التاجر بقت موديول بيتحمّل عند الحاجة، وبتمشي على كائن سياق فيه getters.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync('./app.js','utf8');
const mod=readFileSync('./merchant-panel.js','utf8');
assert.ok(/function renderMerchantProducts\(\)\{ if\(!_merchantPanel\)/.test(app), 'دوال app.js بقت هيكل تفويض بس');
assert.ok(mod.includes('StorePhoto.'), 'كود اللوحة نفسه اتنقل للموديول');
for(const n of ['renderMerchantDashboard','renderMerchantProducts','renderMerchantOrders','renderKitchen','renderToday','renderMerchantProfile','renderMerchantReports','renderMerchantRatings'])
  assert.ok(mod.includes('export function '+n+'('), n+' متصدّر من الموديول');
assert.ok(!/^import .*merchant-panel/m.test(app), 'مفيش استيراد ثابت');
assert.ok(app.includes("import('/merchant-panel.js?v="), 'التحميل بالطلب');
assert.ok(app.includes('_merchantPanelLoading'), 'التحميل بيتخزّن');
assert.ok(app.includes('merchantPanelCtx'), 'السياق بيتبني بـgetters');
const renders=mod.match(/export function render[A-Za-z]+\(\)\{ sync\(\);/g)||[];
assert.equal(renders.length, 8, 'كل دوال الرسم بتعمل sync للسياق');
assert.ok(app.includes('return _merchantPanel.renderMerchantDashboard()'), 'app.js بيفوّض للموديول');
console.log('merchant-panel-split: ok');
