import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as S from './signup-codes.js';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const store = () => { const m = new Map(); return {getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k)}; };
const adm = {signupCodes: {TOZIF: {label: 'صفحة توظيف مصر', active: true}}};

test('الافتراضي: Tm101 بحروف كبيرة أو صغيرة بيرجّع اسم المصدر', () => {
  assert.deepEqual(S.lookup({}, 'Tm101'), {code: 'TM101', label: 'صفحة توظيف مصر'});
  assert.deepEqual(S.lookup({}, ' tm101 '), {code: 'TM101', label: 'صفحة توظيف مصر'});
  assert.equal(S.linkFor('tm101'), 'https://3alababk.com/?code=TM101');
});
test('كود غلط أو قصير أو فيه مسافة = مرفوض', () => {
  for (const bad of ['', 'ab', 'TM 101', 'TM101!', null, undefined]) assert.equal(S.lookup({}, bad), null);
});
test('أكواد الأدمن بتحل محل الافتراضي', () => {
  assert.deepEqual(S.lookup(adm, 'tozif'), {code: 'TOZIF', label: 'صفحة توظيف مصر'});
  assert.equal(S.lookup(adm, 'TM101'), null, 'الافتراضي بيقف لوحده لما الأدمن يحفظ أكواده');
});
test('قفل الكود بيوقفه', () => {
  assert.equal(S.lookup({signupCodes: {TOZIF: {label: 'حملة', active: false}}}, 'TOZIF'), null);
  assert.deepEqual(S.lookup({signupCodes: {TOZIF: {label: 'حملة'}}}, 'TOZIF'), {code: 'TOZIF', label: 'حملة'});
});
test('مدخلات غلط في الإعدادات بتتشال من غير ما تكسر', () => {
  assert.deepEqual(S.configured({signupCodes: {ab: {label: 'قصير'}, OK1: 'x', 'OK-2': {label: 'سليم'}}}), {'OK-2': {label: 'سليم', active: true}});
  assert.deepEqual(S.configured({signupCodes: [1, 2]}), {});
});
test('الكود بيتخزن على الجهاز ويفضل لحد التسجيل', () => {
  const st = store();
  assert.equal(S.remembered(st), '');
  assert.equal(S.remember(st, 'tm101'), true);
  assert.equal(S.remembered(st), 'TM101');
  assert.equal(S.remember(st, 'ab'), false);
  assert.equal(S.remembered(st), 'TM101');
  S.forget(st);
  assert.equal(S.remembered(st), '');
});
test('العدّ والقايمة بالأحدث الأول', () => {
  const users = [
    {signupCode: 'TM101', firstName: 'أحمد', createdAt: 100},
    {signupCode: 'tm101', firstName: 'منى', createdAt: 300},
    {signupCode: 'OTHER', firstName: 'سامي', createdAt: 200},
    {signupCode: '', firstName: 'بلا كود', createdAt: 400}
  ];
  assert.equal(S.countOf(users, 'TM101'), 2);
  assert.deepEqual(S.usersOf(users, 'TM101').map(u => u.firstName), ['منى', 'أحمد']);
});
test('كارت الأدمن: اللينك والعدّاد وزرار الأسماء', () => {
  const html = S.cardHTML({}, [{signupCode: 'TM101', firstName: 'أحمد', createdAt: 1}], esc);
  assert.ok(html.includes('https://3alababk.com/?code=TM101'));
  assert.ok(html.includes('سجّلوا بالكود: <b>1</b>'));
  assert.ok(html.includes("showSignupCodeList('TM101')"));
  assert.ok(html.includes("copySignupCodeLink('TM101')"));
  assert.ok(html.includes('saveSignupCode()'));
  assert.ok(html.includes('صفحة توظيف مصر'));
});
test('قايمة الأسماء والتواريخ', () => {
  const html = S.listHTML([{signupCode: 'TM101', firstName: 'أحمد', lastName: 'محمد', phone: '0100', email: 'a@b.c', createdAt: Date.parse('2026-12-13T12:00:00Z')}], 'TM101', esc);
  assert.ok(html.includes('أحمد محمد'));
  assert.ok(html.includes('اللي سجلوا بكود TM101 (1)'));
  assert.ok(html.includes('0100'));
  assert.ok(/2026|٢٠٢٦/.test(html), html);
  assert.ok(S.listHTML([], 'TM101', esc).includes('مفيش حد سجل بالكود ده'));
});
test('مفيش حقن HTML في الأسماء', () => {
  const html = S.listHTML([{signupCode: 'TM101', firstName: '<script>x</script>', createdAt: 1}], 'TM101', esc);
  assert.ok(!html.includes('<script>x'));
});
test('خانة الكود في التسجيل: resolve بيفرّق بين معروف ومش معروف ومقفول وغلط وفاضي', () => {
  assert.deepEqual(S.resolve(adm, ''), {status: 'empty', code: '', label: ''});
  assert.deepEqual(S.resolve(adm, ' tozif '), {status: 'known', code: 'TOZIF', label: 'صفحة توظيف مصر'});
  assert.deepEqual(S.resolve(adm, 'NOPE1'), {status: 'unknown', code: 'NOPE1', label: ''});
  assert.deepEqual(S.resolve({signupCodes: {OFF1: {label: 'حملة قديمة', active: false}}}, 'OFF1'), {status: 'off', code: 'OFF1', label: 'حملة قديمة'});
  assert.deepEqual(S.resolve(adm, 'a b'), {status: 'invalid', code: 'A B', label: ''});
});
test('الكود المعروف بس هو اللي بيفعّل الحساب على طول', () => {
  assert.equal(S.activates(S.resolve(adm, 'TOZIF')), true);
  for (const raw of ['', 'NOPE1', 'a b']) assert.equal(S.activates(S.resolve(adm, raw)), false, raw);
  assert.equal(S.activates(S.resolve({signupCodes: {OFF1: {label: 'x', active: false}}}, 'OFF1')), false);
});
test('الكود المش معروف بيتسجل عشان يبان للإدارة، والفاضي والغلط لأ', () => {
  assert.equal(S.recordable(S.resolve(adm, 'TOZIF')), true);
  assert.equal(S.recordable(S.resolve(adm, 'NOPE1')), true);
  assert.equal(S.recordable(S.resolve(adm, '')), false);
  assert.equal(S.recordable(S.resolve(adm, 'a b')), false);
});
test('أكواد اتكتبت ومش معرّفة: العدّ والترتيب وبلوك في كارت الأدمن', () => {
  const users = [{signupCode: 'NOPE1'}, {signupCode: 'nope1'}, {signupCode: 'TOZIF'}, {signupCode: 'ZZZ9'}, {signupCode: ''}, null];
  assert.deepEqual(S.unknownUsed(adm, users), [{code: 'NOPE1', count: 2}, {code: 'ZZZ9', count: 1}]);
  const html = S.cardHTML(adm, users, esc);
  assert.ok(html.includes('أكواد اتكتبت في التسجيل ومش معرّفة هنا'));
  assert.ok(html.includes('NOPE1'));
  assert.ok(!S.cardHTML(adm, [{signupCode: 'TOZIF'}], esc).includes('أكواد اتكتبت في التسجيل'), 'مفيش بلوك فاضي');
});
