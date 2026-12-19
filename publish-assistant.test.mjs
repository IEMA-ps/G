import assert from 'node:assert/strict';
import * as P from './publish-assistant.js';

const esc = x => String(x ?? '');
const mk = (id, name, code) => ({id, name, code, phone: '01000000000', total: 0});
const marketers = [mk('u1', 'محمود عوض', 'MK-1'), mk('u2', 'سالم', 'MK-2')];

// صفحة مساعد النشر فيها المسوقين بس — قسم الليدز بقى تاب لوحده
const page = P.pageHTML({state: P.emptyDay(), marketers, esc});
assert.match(page, /المسوقين/);
assert.ok(!page.includes('ليدز الإرسال'), 'ليدز الإرسال مش جوه مساعد النشر');
assert.ok(!page.includes('ليدز المسوقين'), 'قسم الليدز القديم اتشال');

// مفيش دوال ليدز قديمة في الموديول
assert.equal(P.leadsSectionHTML, undefined);
assert.equal(P.leadFilter, undefined);

console.log('publish-assistant tests passed');
