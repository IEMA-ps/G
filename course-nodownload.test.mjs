// كورس: زرار التحميل مخفي، وعلامة مائية باسم المشترك ورقمه فوق الفيديو، وملء الشاشة على الغلاف.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {playerHTML, markLabel, CSS} from './course-page.js';

const page = readFileSync(new URL('./course.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');

test('المشغل بيمنع التحميل والـpicture-in-picture', () => {
  const h = playerHTML('https://e/x.mp4', 2, 3, {name: 'إسلام محي', phone: '01012345678'});
  assert.match(h, /controlslist="nodownload /);
  assert.match(h, /noplaybackrate/);
  assert.match(h, /noremoteplayback/);
  assert.match(h, /disablepictureinpicture/);
  assert.doesNotMatch(h, /controlslist="[^"]*\bdownload\b(?!\w)/, 'مفيش توكن تحميل مسموح');
});

test('العلامة المائية فيها الاسم والرقم', () => {
  const h = playerHTML('https://e/x.mp4', 2, 3, {name: 'إسلام محي', phone: '01012345678'});
  assert.match(h, /<div class="vmark">إسلام محي · 01012345678<\/div>/);
});

test('العلامة المائية بتهرب الاسم', () => {
  const h = playerHTML('https://e/x.mp4', 1, 3, {name: '<b>x</b>', phone: ''});
  assert.match(h, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.doesNotMatch(h, /<b>x<\/b>/);
});

test('markLabel بيرجّع اسم أو رقم أو الافتراضي', () => {
  assert.equal(markLabel({name: 'سارة'}), 'سارة');
  assert.equal(markLabel({phone: '01012345678'}), '01012345678');
  assert.equal(markLabel({name: 'سارة', phone: '01012345678'}), 'سارة · 01012345678');
  assert.equal(markLabel({}), 'مشترك على بابك');
  assert.equal(markLabel(), 'مشترك على بابك');
  assert.equal(markLabel({name: '  '}), 'مشترك على بابك');
});

test('الغلاف بيمسك ملء الشاشة عشان العلامة تفضل ظاهرة', () => {
  assert.match(CSS, /\.vwrap\{position:relative/);
  assert.match(CSS, /\.vmark\{position:absolute/);
  assert.match(CSS, /pointer-events:none/);
  assert.match(CSS, /\.vwrap:fullscreen/);
  const h = playerHTML('https://e/x.mp4', 1, 3, {});
  assert.match(h, /class="vfull"/);
  assert.match(h, /<div class="vwrap">/);
});

test('الصفحة بتبعت اسم المشترك ورقمه للمشغل وبتقفل الكليك اليمين', () => {
  assert.match(page, /playerHTML\(data\.url,[\s\S]*?\{name: \(curProfile && curProfile\.name\)/);
  assert.match(page, /curProfile\.phone/);
  assert.match(page, /bindVideoGuards\(box\)/);
  assert.match(page, /addEventListener\('contextmenu'/);
  assert.match(page, /requestFullscreen/);
  assert.match(page, /course-page\.js\?v=course-5/);
});

test('نسخة الكاش اتزودت لـv414 وملف الكورس لسه في الـshell', () => {
  assert.match(sw, /alababak-services-v414/);
  assert.match(sw, /'\/course-page\.js'/);
});
