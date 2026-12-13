// اختبار ترحيل العطور: الأسعار، شيل سطر الأحجام، وتحديد اللي محتاج ترحيل.
import assert from 'node:assert/strict';
import {PERFUME_OPTIONS, stripSizesLine, needsMigration, migratedFields} from './migrate-perfume-options.mjs';

assert.deepEqual(PERFUME_OPTIONS.map(o => o.price), [50, 300, 500, 700], 'أسعار الأحجام');
assert.deepEqual(PERFUME_OPTIONS.map(o => o.stock), [50, 50, 50, 50], 'مخزون كل حجم');

const desc = 'عطر مضاوى\nنوتات العطر:\nالقاعدة: المسك\n\nالأحجام المتاحة: 30 مل, 50 مل, 100 مل';
assert.equal(stripSizesLine(desc), 'عطر مضاوى\nنوتات العطر:\nالقاعدة: المسك', 'سطر الأحجام بيتشال');
assert.equal(stripSizesLine('وصف من غير سطر أحجام'), 'وصف من غير سطر أحجام', 'الوصف العادي مايتغيرش');

assert.equal(needsMigration({price: 300}), true, 'منتج من غير خيارات محتاج ترحيل');
assert.equal(needsMigration({price: 50, options: [{label: 'تستر', price: 50}]}), false, 'منتج عنده خيارات خلاص');

const f = migratedFields({price: 300, stock: 50, description: desc});
assert.equal(f.price, 50, 'سعر المنتج = أرخص خيار');
assert.equal(f.stock, 200, 'المخزون = مجموع الخيارات');
assert.equal(f.options.length, 4);
assert.ok(!f.description.includes('الأحجام المتاحة'), 'الوصف نضيف');

console.log('PASS ترحيل العطور: أسعار ومخزون ووصف وتحديد المحتاج للترحيل');
