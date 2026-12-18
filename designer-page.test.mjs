import assert from 'node:assert/strict';
import {orderPath, shareText, metaTags, shareLinks, designCardHTML, bodyHTML, CSS} from './designer-page.js';

const img = 'data:image/png;base64,' + 'A'.repeat(64);
const doc = {
  code: 'ahmed',
  uid: 'u1',
  name: 'أحمد سمير',
  city: 'الجيزة',
  bio: 'بصمم تيشيرتات',
  designs: [
    {id: 'a', title: 'قطة على السطوح', description: 'قطة على سطوح القاهرة', imageUrl: img, price: 450, sizes: ['M', 'L']},
  ],
};

// بوابة الطلب: صفحة المتجر لو معروفة، وإلا التطبيق
assert.equal(orderPath({storePath: '/s/fekra'}), '/s/fekra');
assert.equal(orderPath({}), '/');
assert.equal(orderPath({storePath: 'javascript:alert(1)'}), '/');

assert.equal(shareText(doc), 'تصميمات أحمد سمير على على بابك — 1 تصميم');
assert.equal(shareText({}), 'تصميمات على على بابك');
const meta = metaTags(doc);
assert.equal(meta.title, 'تصميمات أحمد سمير | على بابك');
assert.equal(meta.desc, 'بصمم تيشيرتات');
assert.equal(metaTags({}).title, 'مصمم على على بابك');
// الصورة المرفوعة data: مش صالحة كمعاينة في فيسبوك، فبنستخدم صورة الموقع
assert.equal(metaTags({name: 'x', photoUrl: img}).img, '');

const links = shareLinks('ahmed');
assert.equal(links.url, 'https://3alababk.com/d/ahmed');
assert.match(links.whatsapp, /^https:\/\/wa\.me\/\?text=/);
assert.match(links.facebook, /sharer\.php\?u=/);

// كارت التصميم: السعر والمقاسات ولينك الطلب، والاسم متهرّب منه HTML
const card = designCardHTML({...doc.designs[0], title: '<b>قطة</b>'}, {href: '/s/fekra', money: n => String(n) + ' ج.م'});
assert.match(card, /&lt;b&gt;قطة&lt;\/b&gt;/);
assert.match(card, /450/);
assert.match(card, /M · L/);
assert.match(card, /href="\/s\/fekra"/);

// الصفحة كلها: الاسم والتصميمات وأزرار المشاركة، ومفيش تليفون
const page = bodyHTML({...doc, phone: '01012345678'});
assert.match(page, /أحمد سمير/);
assert.match(page, /قطة على السطوح/);
assert.match(page, /data-share="whatsapp"/);
assert.match(page, /data-share="copy"/);
assert.doesNotMatch(page, /01012345678/);
assert.match(bodyHTML({...doc, designs: []}), /لسه مفيش تصميمات معتمدة/);
assert.match(bodyHTML(null), /الصفحة مش موجودة/);
assert.match(CSS, /\.dcard/);
console.log('PASS designer public page');
