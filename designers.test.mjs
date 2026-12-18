import assert from 'node:assert/strict';
import {
  SIZES, LIMITS, STATUS, statusLabel, codeFrom, validCode, publicPath,
  normalizePhone, validPhone, validateProfile, validateDesign,
  shareOf, validateShare, designProductIds, piecesOf, summaryOf,
  publicDesign, publicDoc, introHTML, statusCardHTML, profileCardHTML, statsHTML,
  designCardHTML, designsListHTML, uploadFormHTML,
} from './designers.js';

// ===== كود الصفحة العامة =====
assert.equal(codeFrom('Ahmed Samir', 'uid1'), 'ahmed-samir');
assert.equal(codeFrom('أحمد سمير', 'uid-ABC123xyz'), 'd-bc123xyz');
assert.equal(codeFrom('', ''), '');
assert.ok(validCode('ahmed-samir'));
assert.ok(validCode('d-abc123xy'));
assert.ok(!validCode('ab'));
assert.ok(!validCode('-ahmed'));
assert.ok(!validCode('ahmed--samir'));
assert.equal(publicPath('ahmed'), '/d/ahmed');

// ===== التليفون =====
assert.equal(normalizePhone('01012345678'), '01012345678');
assert.equal(normalizePhone('+20 101 234 5678'), '01012345678');
assert.equal(normalizePhone('00201012345678'), '01012345678');
assert.equal(normalizePhone('1012345678'), '01012345678');
assert.ok(validPhone('01198765432'));
assert.ok(!validPhone('0201234567'));
assert.ok(!validPhone('0101234567'));

// ===== تسجيل المصمم =====
const base = {name: 'أحمد سمير', phone: '01012345678', city: 'الجيزة', bio: 'بصمم تيشيرتات', code: 'ahmed-samir'};
const p1 = validateProfile(base);
assert.ok(p1.ok);
assert.equal(p1.data.phone, '01012345678');
assert.equal(p1.data.code, 'ahmed-samir');
assert.equal(validateProfile({...base, name: ''}).error, 'اكتب اسمك');
assert.equal(validateProfile({...base, phone: '12345'}).error, 'اكتب رقم موبايل مصري صح (01xxxxxxxxx)');
assert.equal(validateProfile({...base, code: 'AB'}).error, 'لينك صفحتك: حروف إنجليزي وأرقام وشرطة بس (٣ حروف على الأقل)');
assert.equal(validateProfile({...base, photoUrl: 'http://x/y.png'}).error, 'الصورة لازم تكون JPG أو PNG');
assert.ok(validateProfile({...base, code: ''}).ok);
assert.equal(validateProfile({...base, bio: 'x'.repeat(400)}).data.bio.length, LIMITS.bio);

// ===== رفع التصميم =====
const img = 'data:image/png;base64,' + 'A'.repeat(64);
const d1 = validateDesign({title: 'قطة على السطوح', description: 'تصميم قطة بتقعد على سطوح القاهرة', imageUrl: img, sizes: ['M', 'L', 'M']});
assert.ok(d1.ok);
assert.deepEqual(d1.data.sizes, ['M', 'L']);
assert.equal(validateDesign({title: '', description: 'وصف كفاية للتصميم', imageUrl: img, sizes: ['M']}).error, 'اكتب اسم التصميم');
assert.equal(validateDesign({title: 'قطة', description: 'قصير', imageUrl: img, sizes: ['M']}).error, 'اكتب وصف قصير للتصميم (١٠ حروف على الأقل)');
assert.equal(validateDesign({title: 'قطة', description: 'وصف كفاية للتصميم', imageUrl: '', sizes: ['M']}).error, 'ارفع صورة التصميم (JPG أو PNG)');
assert.equal(validateDesign({title: 'قطة', description: 'وصف كفاية للتصميم', imageUrl: img, sizes: ['3XL']}).error, 'اختار مقاس واحد على الأقل');
assert.deepEqual(SIZES, ['S', 'M', 'L', 'XL', '2XL']);

// ===== الحصة والمبيعات =====
assert.equal(shareOf({designerShare: 50}), 50);
assert.equal(shareOf({}), 0);
assert.equal(shareOf({designerShare: -5}), 0);
assert.deepEqual(validateShare('50'), {ok: true, share: 50});
assert.equal(validateShare('').ok, false);
assert.equal(validateShare('0').ok, false);
assert.deepEqual(designProductIds('abc123'), ['design_abc123', 'design_abc123_hoodie']);
assert.deepEqual(designProductIds(''), []);
const sold = {'design_a': 3, 'design_a_hoodie': 2, 'design_b': 7};
assert.equal(piecesOf({id: 'a'}, sold), 5);
assert.equal(piecesOf({id: 'b'}, sold), 7);
const designs = [
  {id: 'a', status: STATUS.APPROVED, designerShare: 50, price: 450},
  {id: 'b', status: STATUS.PENDING},
  {id: 'c', status: STATUS.REJECTED},
];
const sum = summaryOf(designs, sold);
assert.deepEqual({total: sum.total, approved: sum.approved, pending: sum.pending, rejected: sum.rejected, pieces: sum.pieces, share: sum.share, soldValue: sum.soldValue},
  {total: 3, approved: 1, pending: 1, rejected: 1, pieces: 12, share: 250, soldValue: 2250});
assert.equal(statusLabel('PENDING'), 'قيد المراجعة');
assert.equal(statusLabel('APPROVED'), 'معتمد');
assert.equal(statusLabel('REJECTED'), 'مرفوض');

// ===== الصفحة العامة =====
assert.equal(publicDesign({status: STATUS.PENDING, price: 100}), null);
assert.equal(publicDesign({status: STATUS.APPROVED, price: 0}), null);
const pd = publicDesign({id: 'a', status: STATUS.APPROVED, price: '450', title: 'قطة', description: 'وصف', imageUrl: img, sizesWanted: ['L', 'M']});
assert.deepEqual(pd, {id: 'a', title: 'قطة', description: 'وصف', imageUrl: img, price: 450, sizes: ['L', 'M']});
const profile = {uid: 'u1', name: 'أحمد', code: 'ahmed', phone: '01012345678', bio: 'نبذة', city: 'الجيزة'};
const pub = publicDoc(profile, [...designs, {id: 'a', status: STATUS.APPROVED, price: 450, title: 'قطة', description: 'وصف', imageUrl: img, sizesWanted: ['M']}], {storePath: '/s/fekra'});
assert.equal(pub.uid, 'u1');
assert.equal(pub.phone, undefined);
assert.equal(pub.designs.length, 1);
assert.equal(pub.storePath, '/s/fekra');
assert.equal(publicDoc(profile, [], {storePath: 'javascript:alert(1)'}).storePath, undefined);
const many = Array.from({length: 20}, (_, i) => ({id: 'x' + i, status: STATUS.APPROVED, price: 100, title: 't' + i, description: 'd', imageUrl: img, sizesWanted: ['M']}));
assert.equal(publicDoc(profile, many).designs.length, LIMITS.publicDesigns);

// ===== الشاشات =====
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const money = n => String(n) + ' ج.م';
const intro = introHTML({esc, money});
assert.match(intro, /قسم المصممين/);
assert.match(intro, /سجّل كمصمم/);
assert.match(statusCardHTML({esc, profile: {status: STATUS.PENDING, name: 'أحمد'}}), /مستني موافقة الإدارة/);
assert.match(statusCardHTML({esc, profile: {status: STATUS.REJECTED, note: '<b>ناقص</b>'}}), /&lt;b&gt;ناقص/);
const pc = profileCardHTML({esc, profile, share: 'ملاحظة'});
assert.match(pc, /\/d\/ahmed/);
assert.match(pc, /designerSharePage/);
assert.match(statsHTML({esc, money, stats: sum}), /250 ج.م/);
const card = designCardHTML({esc, money, design: designs[0], pieces: 5});
assert.match(card, /5 قطعة اتباعت/);
assert.match(card, /250 ج.م/);
assert.match(card, /معتمد/);
assert.match(designsListHTML({esc, money, designs: [], soldById: {}}), /لسه مرفعتش تصميم/);
const form = uploadFormHTML({esc});
assert.match(form, /id="dzs_M"/);
assert.match(form, /designerSubmit|designerDesignSubmit/);
console.log('PASS designers logic + screens');
