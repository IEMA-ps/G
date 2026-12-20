// صورة إعلان الشغل: التحقق من الصورة، ظهورها في الكارت وصفحة الوظيفة، وصورة المشاركة على فيسبوك.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, statSync} from 'node:fs';
import {IMAGE, REPO_IMAGES, REPO_THUMBS, safeImageUrl, imageOf, thumbOf, hasImage, ogImageOf} from './job-image.js';
import {cleanJob} from './jobs.js';
import {jobPage, listPage, OG_IMAGE} from './jobs-public.js';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==';
const now = Date.parse('2026-12-19T12:00:00Z');
const job = (o = {}) => ({id: 'j1', status: 'APPROVED', type: 'HIRING', title: 'موظف استقبال', area: 'الجيزة', description: 'دوام كامل', createdAt: now - 86400000, approvedAt: now - 86400000, ...o});

test('safeImageUrl: https أو صورة مرفوعة بس', () => {
  assert.equal(safeImageUrl('https://cdn.example.com/poster.jpg'), 'https://cdn.example.com/poster.jpg');
  assert.equal(safeImageUrl(PNG), PNG);
  assert.equal(safeImageUrl('http://example.com/p.jpg'), '', 'http مرفوض');
  assert.equal(safeImageUrl('javascript:alert(1)'), '');
  assert.equal(safeImageUrl('/img/jobs/x.png'), '', 'المسار النسبي مش صورة من الإدارة');
  assert.equal(safeImageUrl('data:image/gif;base64,R0lGOD'), '', 'الأنواع المسموحة jpeg/png/webp بس');
  assert.equal(safeImageUrl('data:image/png;base64,' + 'A'.repeat(IMAGE.chars)), '', 'الصورة أكبر من الحد');
  assert.equal(safeImageUrl(''), '');
});

test('imageOf: اللي في قاعدة البيانات الأول، وبعده صورة الريبو', () => {
  assert.equal(imageOf({id: 'x'}), '');
  assert.equal(hasImage({id: 'x'}), false);
  const seeded = Object.keys(REPO_IMAGES)[0];
  assert.equal(imageOf({id: seeded}), REPO_IMAGES[seeded]);
  assert.equal(imageOf({id: seeded, imageUrl: 'https://cdn.example.com/new.jpg'}), 'https://cdn.example.com/new.jpg');
  assert.equal(imageOf({id: seeded, imageUrl: 'ftp://bad'}), REPO_IMAGES[seeded], 'صورة بايظة بتتشال ويرجع لصورة الريبو');
});

test('ogImageOf: لينك مطلق لفيسبوك، والـdata URL بيرجع للصورة الافتراضية', () => {
  assert.deepEqual(ogImageOf(job({id: 'x'}), OG_IMAGE), {image: OG_IMAGE});
  assert.deepEqual(ogImageOf(job({id: 'x', imageUrl: PNG}), OG_IMAGE), {image: OG_IMAGE});
  const seeded = Object.keys(REPO_IMAGES)[0];
  assert.deepEqual(ogImageOf(job({id: seeded}), OG_IMAGE), {image: 'https://3alababk.com' + REPO_IMAGES[seeded], width: 1080, height: 1350});
  assert.deepEqual(ogImageOf(job({id: 'x', imageUrl: 'https://cdn.example.com/p.jpg'}), OG_IMAGE).image, 'https://cdn.example.com/p.jpg');
});

test('cleanJob: الأدمن بس بيحط الصورة، والصورة الغلط بترجع خطأ', () => {
  const base = {type: 'HIRING', title: 'كاشير', area: 'الشيخ زايد', description: 'دوام كامل خبرة سنة'};
  assert.equal(cleanJob({...base, imageUrl: 'https://cdn.example.com/p.jpg'}, {admin: true}).data.imageUrl, 'https://cdn.example.com/p.jpg');
  assert.equal(cleanJob({...base, imageUrl: PNG}, {admin: true}).data.imageUrl, PNG);
  assert.equal(cleanJob({...base, imageUrl: 'ftp://x'}, {admin: true}).ok, false);
  assert.equal(cleanJob({...base, imageUrl: 'ftp://x'}, {admin: true}).error.includes('لينك https'), true);
  assert.equal(cleanJob({...base, imageUrl: 'https://cdn.example.com/p.jpg'}).data.imageUrl, undefined, 'صاحب الإعلان مايحطش صورة');
  assert.equal(cleanJob({...base}, {admin: true}).data.imageUrl, undefined);
});

test('jobPage: الصورة بتظهر فوق العنوان ولينك المشاركة بيشاور عليها', () => {
  const seeded = Object.keys(REPO_IMAGES)[0];
  const html = jobPage(job({id: seeded}), now);
  assert.ok(html.includes('<img class="poster" src="' + REPO_IMAGES[seeded] + '"'), 'صورة الإعلان في الصفحة');
  assert.ok(html.includes('<meta property="og:image" content="https://3alababk.com' + REPO_IMAGES[seeded] + '">'), 'og:image مطلق');
  const plain = jobPage(job({id: 'nope'}), now);
  assert.ok(!plain.includes('class="poster"'), 'إعلان من غير صورة مايعرضش صورة');
  assert.ok(plain.includes('content="' + OG_IMAGE + '"'), 'الصورة الافتراضية لما مفيش صورة');
});

test('listPage: صورة صغيرة في كارت القايمة', () => {
  const seeded = Object.keys(REPO_IMAGES)[0];
  const html = listPage([job({id: seeded})], {}, now);
  assert.ok(html.includes('<img class="thumb" src="' + REPO_THUMBS[seeded] + '"'), 'thumb صغير في القايمة');
  assert.ok(!html.includes('src="' + REPO_IMAGES[seeded] + '"'), 'القايمة مابتجيبش الصورة الكبيرة');
  assert.ok(!listPage([job({id: 'nope'})], {}, now).includes('class="thumb"'));
});

test('thumbOf: النسخة الصغيرة للكارت، وترجع للصورة الأصلية لو مفيش نسخة صغيرة', () => {
  const seeded = Object.keys(REPO_IMAGES)[0];
  assert.equal(thumbOf({id: seeded}), REPO_THUMBS[seeded]);
  assert.equal(thumbOf({id: 'nope'}), '');
  assert.equal(thumbOf({id: 'nope', imageUrl: 'https://cdn.example.com/p.jpg'}), 'https://cdn.example.com/p.jpg');
  assert.equal(thumbOf({id: seeded, imageUrl: PNG}), PNG, 'صورة الإدارة بتبان زي ما هي');
});

test('صور الوظايف في الريبو: الملفات موجودة، وخفيفة زي حد إسلام', () => {
  const dir = new URL('./img/jobs/', import.meta.url);
  const files = readdirSync(dir);
  assert.equal(Object.keys(REPO_IMAGES).length, 29, '٢٩ وظيفة ليها صورة');
  assert.deepEqual(Object.keys(REPO_THUMBS).sort(), Object.keys(REPO_IMAGES).sort(), 'كل صورة ليها نسخة صغيرة');
  for (const [id, p] of Object.entries(REPO_IMAGES)) {
    assert.match(p, /^\/img\/jobs\/[\w-]+\.jpg$/, 'مسار الصورة ' + id);
    const b = statSync(new URL('./' + p.replace(/^\//, ''), import.meta.url));
    assert.ok(b.size > 0 && b.size <= 120000, `${id}: الصورة ${Math.round(b.size / 1024)} كيلو — لازم أقل من ١٢٠`);
  }
  for (const [id, p] of Object.entries(REPO_THUMBS)) {
    assert.match(p, /^\/img\/jobs\/[\w-]+-t\.webp$/, 'مسار النسخة الصغيرة ' + id);
    const b = statSync(new URL('./' + p.replace(/^\//, ''), import.meta.url));
    assert.ok(b.size > 0 && b.size <= 20000, `${id}: النسخة الصغيرة ${Math.round(b.size / 1024)} كيلو`);
  }
  assert.ok(files.length >= 58, 'ملفات الصور في الريبو');
});

console.log('job-image ok');
