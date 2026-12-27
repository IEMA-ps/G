// لوحة المندوب بقت موديول بيتحمّل عند الحاجة، مش جزء من أول تحميل الموقع، والسلوك زي ما هو.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync('./app.js','utf8');
const mod=readFileSync('./delivery-panel.js','utf8');

// 1) كود اللوحة نفسه مش في app.js
assert.ok(!app.includes('DeliveryBatch.courierTrip'), 'كود لوحة المندوب مابقاش جوه app.js');
assert.ok(mod.includes('DeliveryBatch.courierTrip'), 'كود الرحلة اتنقل للموديول');

// 2) الموديول بيصدّر الدوال التلاتة + init للسياق
assert.ok(/export function init\(/.test(mod), 'الموديول بياخد السياق من app.js');
for(const n of ['renderDeliveryDashboard','renderDeliveryHistory','renderDeliveryProfile'])
  assert.ok(mod.includes('export function '+n+'('), n+' متصدّر من الموديول');

// 3) مفيش استيراد ثابت — التحميل بالطلب وبنسخة واضحة
assert.ok(!/^import .*delivery-panel/m.test(app), 'مفيش استيراد ثابت للوحة المندوب');
assert.ok(app.includes("import('/delivery-panel.js?v="), 'التحميل بـimport ديناميكي');
assert.ok(app.includes('_deliveryPanelLoading'), 'التحميل بيتخزّن (مش بيعيد كل مرة)');

// 4) المندوب بس هو اللي بيحمّلها، وأول ما يفتح لوحته
assert.ok(app.includes("S.role!=='delivery'"), 'التحميل للمندوب بس');

// 5) الدوال في app.js بقت بتفوّض للموديول بعد التحميل
for(const n of ['renderDeliveryDashboard','renderDeliveryHistory','renderDeliveryProfile'])
  assert.ok(app.includes('return _deliveryPanel.'+n+'()'), n+' بيفوّض للموديول');

// 6) الحالة الافتراضية: سطر تحميل قصير بدل شاشة فاضية
assert.ok(app.includes('جاري تحميل لوحتك'), 'فيه سطر تحميل مؤقت');
console.log('delivery-panel-split: ok');
