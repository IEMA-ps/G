// صفحة الوظايف العامة: زرار «ضيف وظيفة» لصاحب العمل + المحل والمرتب في الكارت.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listPage, jobPage} from './jobs-public.js';
const now = Date.parse('2026-12-13T12:00:00Z');
const j = (o = {}) => ({id: 'a', status: 'APPROVED', type: 'HIRING', title: 'كاشير', area: 'الجيزة', description: 'دوام كامل', createdAt: now - 86400000, ...o});

test('صفحة القايمة فيها زرار «ضيف وظيفة» بيوصل للفورم بعد الدخول', () => {
  const html = listPage([j()], {}, now);
  assert.ok(html.includes('href="/?newjob=1"'));
  assert.ok(html.includes('عندك وظيفة فاضية؟'));
  assert.ok(html.includes('href="/?support=1"'));
});
test('صفحة القايمة بتعرض المحل والمرتب', () => {
  const html = listPage([j({company: 'سوبر ماركت النور', salary: '6000 جنيه'})], {}, now);
  assert.ok(html.includes('سوبر ماركت النور'));
  assert.ok(html.includes('المرتب: 6000 جنيه'));
});
test('صفحة الوظيفة بتعرض المحل والمرتب وزرار الإضافة', () => {
  const html = jobPage(j({company: 'النور', salary: '6000'}), now);
  assert.ok(html.includes('النور'));
  assert.ok(html.includes('المرتب: <b>6000</b>'));
  assert.ok(html.includes('href="/?newjob=1"'));
});
test('الوصف الكامل لسه مخفي عن الزائر', () => {
  const long = 'مطلوب كاشير خبرة سنة على الأقل للعمل في فرع المهندسين دوام كامل من عشرة الصبح لسبعة بالليل';
  const html = jobPage(j({description: long}), now);
  assert.ok(!html.includes(long));
  assert.ok(html.includes('سجّل دخولك عشان تشوف التفاصيل'));
});
