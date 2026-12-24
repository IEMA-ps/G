// «الموافقات»: العدادات، الترتيب، الصلاحيات، التحقق، وتهريب النص.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {counts, sortItems, canEdit, canSubmit, validateDraft, itemPayload, itemHTML, typeLabel, statusLabel, isImageType} from './team-work.js';

test('العدادات بتعدّ كل حالة في خانتها', () => {
  const c = counts([{status:'DRAFT'},{status:'PENDING'},{status:'PENDING'},{status:'APPROVED'},{status:'PUBLISHED'},{status:'REJECTED'}]);
  assert.deepEqual(c, {draft:1, pending:2, approved:1, published:1});
  assert.deepEqual(counts([]), {draft:0, pending:0, approved:0, published:0});
});

test('الترتيب: مستني الموافقة الأول وبعدها الأحدث', () => {
  const r = sortItems([{status:'PUBLISHED', createdAt:9},{status:'PENDING', createdAt:1},{status:'PENDING', createdAt:5}]);
  assert.deepEqual(r.map(x=>x.createdAt), [5,1,9]);
});

test('الصلاحيات: صاحب الشغل بس، والإدارة دايمًا', () => {
  const mine = {ownerUid:'u1', status:'DRAFT'};
  assert.equal(canEdit(mine,'u1',false), true);
  assert.equal(canEdit(mine,'u2',false), false);
  assert.equal(canEdit(mine,'u2',true), true);
  assert.equal(canEdit({ownerUid:'u1',status:'PUBLISHED'},'u1',false), false);
  assert.equal(canEdit({ownerUid:'u1',status:'REJECTED'},'u1',false), true);
  assert.equal(canSubmit({ownerUid:'u1',status:'REJECTED'},'u1'), true);
  assert.equal(canSubmit({ownerUid:'u1',status:'PENDING'},'u1'), false);
  assert.equal(canSubmit({ownerUid:'u2',status:'DRAFT'},'u1'), false);
});

test('التحقق: النوع والعنوان مطلوبين، والرابط مطلوب لنواع الصور', () => {
  assert.equal(validateDraft({type:'DESIGN', title:'تصميم', body:''}).ok, false);
  assert.equal(validateDraft({type:'DESIGN', title:'تصميم', body:'https://x.test/a.png'}).ok, true);
  assert.equal(validateDraft({type:'TEXT', title:'عنوان نص', body:'كلام كتير'}).ok, true);
  assert.equal(validateDraft({type:'NOPE', title:'x', body:'y'}).ok, false);
  assert.equal(validateDraft({type:'TEXT', title:'أ', body:'y'}).ok, false);
  assert.equal(isImageType('reel'), true);
  assert.equal(isImageType('text'), false);
});

test('البيانات بتتحفظ بنفس الشكل وبتنضف', () => {
  const p = itemPayload({type:'reel', title:'  ريل  ', body:' https://x.test/v.mp4 ', ownerUid:'u1', ownerName:' صالح ', status:'pending', now:123});
  assert.equal(p.type, 'REEL');
  assert.equal(p.title, 'ريل');
  assert.equal(p.status, 'PENDING');
  assert.equal(p.ownerName, 'صالح');
  assert.equal(p.createdAt, 123);
  assert.equal(typeLabel('REEL'), 'ريل');
  assert.equal(statusLabel('PUBLISHED'), 'منشور');
});

test('العرض بيهرّب النص وبيحط أزرار الإدارة', () => {
  const html = itemHTML({id:'a1', type:'TEXT', title:'<b>x</b>', body:'<script>', status:'PENDING', ownerName:'صالح', createdAt:1}, {admin:true});
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;'));
  assert.equal(html.includes('<script>'), false);
  assert.ok(html.includes('twApprove'));
  assert.ok(html.includes('twReject'));
  const pub = itemHTML({id:'a2', type:'TEXT', title:'تي', body:'ب', status:'APPROVED'}, {admin:true});
  assert.ok(pub.includes('twPublish'));
  const mine = itemHTML({id:'a3', type:'TEXT', title:'تي', body:'ب', status:'REJECTED', ownerUid:'u1', rejectNote:'عدّل'}, {admin:false, uid:'u1'});
  assert.ok(mine.includes('ملاحظة الرفض'));
  assert.ok(mine.includes('twEdit'));
  const draft = itemHTML({id:'a4', type:'TEXT', title:'تي', body:'ب', status:'DRAFT', ownerUid:'u1'}, {admin:false, uid:'u1'});
  assert.ok(draft.includes('twSubmit'));
});

// ===== الحملة الإعلانية (الميديا باير) =====
import {isCampaign, goalLabel, campaignTotal, cleanImages, money, GOALS} from './team-work.js';

const campDraft = {type:'CAMPAIGN', title:'حملة رمضان', body:'اطلب دلوقتي من على بابك', goal:'SALES', targeting:'الجيزة · ٢٥–٤٥', budgetDaily:300, durationDays:7, images:['https://x.test/a.jpg']};

test('الحملة: المسودة الكاملة بتعدي وبتطلع حقولها', () => {
  const v = validateDraft(campDraft);
  assert.equal(v.ok, true);
  assert.equal(v.goal, 'SALES');
  assert.equal(v.budgetDaily, 300);
  assert.equal(v.durationDays, 7);
  assert.deepEqual(v.images, ['https://x.test/a.jpg']);
});

test('الحملة: الهدف والاستهداف والميزانية والمدة ونص الإعلان مطلوبين', () => {
  assert.equal(validateDraft({...campDraft, goal:''}).ok, false);
  assert.equal(validateDraft({...campDraft, goal:'X'}).ok, false);
  assert.equal(validateDraft({...campDraft, targeting:''}).ok, false);
  assert.equal(validateDraft({...campDraft, budgetDaily:10}).ok, false);
  assert.equal(validateDraft({...campDraft, budgetDaily:200000}).ok, false);
  assert.equal(validateDraft({...campDraft, durationDays:0}).ok, false);
  assert.equal(validateDraft({...campDraft, durationDays:120}).ok, false);
  assert.equal(validateDraft({...campDraft, body:''}).ok, false);
});

test('الحملة: لينكات الصور بتتنضف (فاضي/مكرر/مش لينك) و٥ بالكتير', () => {
  assert.deepEqual(cleanImages(['https://a.test/1.jpg','','https://a.test/1.jpg','نص مش لينك']), ['https://a.test/1.jpg']);
  assert.equal(cleanImages(['https://a.test/1.jpg','https://a.test/2.jpg','https://a.test/3.jpg','https://a.test/4.jpg','https://a.test/5.jpg','https://a.test/6.jpg']).length, 5);
  assert.deepEqual(cleanImages(null), []);
});

test('الحمولة: حقول الحملة بتتكتب للحملات بس', () => {
  const c = itemPayload({...campDraft, ownerUid:'u1', status:'DRAFT', now:5});
  assert.equal(c.type, 'CAMPAIGN');
  assert.equal(c.budgetDaily, 300);
  assert.deepEqual(c.images, ['https://x.test/a.jpg']);
  const p = itemPayload({type:'POST', title:'بوست', body:'https://a.test/x.jpg', ownerUid:'u1', now:5, budgetDaily:300});
  assert.equal('budgetDaily' in p, false);
  assert.equal('images' in p, false);
});

test('كارت الحملة: تفاصيل + سطر إن الصرف من ميتا مش من الموقع', () => {
  const html = itemHTML({id:'c1', ...campDraft, status:'APPROVED', ownerName:'صالح', createdAt:5}, {admin:true});
  assert.match(html, /حملة إعلانية/);
  assert.match(html, /مبيعات/);
  assert.match(html, /300/);
  assert.match(html, /2,100/);
  assert.match(html, /الصرف بيتدفع من ميتا/);
  assert.match(html, /اتنشرت على ميتا/);
  assert.match(html, /class="tw-imgs"/);
});

test('حسابات الحملة واللافتات', () => {
  assert.equal(campaignTotal({budgetDaily:300, durationDays:7}), 2100);
  assert.equal(campaignTotal({}), 0);
  assert.equal(goalLabel('leads'), GOALS.LEADS);
  assert.equal(goalLabel('zzz'), '—');
  assert.equal(isCampaign('campaign'), true);
  assert.equal(isCampaign('POST'), false);
  assert.equal(money(2100), '2,100');
});

test('المرفوض: صاحبه بيشوف «عدّل وابعت تاني» اللي بيفتح الفورم مش يبعت زي ما هو', () => {
  const it = {id:'r1', type:'TEXT', title:'نص', body:'كلام', status:'REJECTED', ownerUid:'u1', rejectNote:'طويل'};
  const html = itemHTML(it, {admin:false, uid:'u1'});
  assert.match(html, /عدّل وابعت تاني/);
  assert.match(html, /twEdit\('r1'\)/);
  assert.doesNotMatch(html, /twSubmit/);
  const other = itemHTML(it, {admin:false, uid:'u2'});
  assert.doesNotMatch(other, /tw-actions/);
});

// حماية من غلطة هيكلية: دوال «الموافقات» لازم تكون على مستوى الموديول، مش جوه renderMain
// (لو اتحطت جوه renderMain، استدعاؤها من openAppShell بيرمي ReferenceError وبيفشل فتح الحساب).
test('دوال «الموافقات» بره renderMain', async () => {
  const {readFileSync} = await import('node:fs');
  const src = readFileSync(new URL('./app.js', import.meta.url), 'utf8');
  for (const name of ['subscribeTeamWork','twOpenForm','twErrBox','renderAdminApprovals','renderMarketerWork']) {
    assert.ok(src.includes('\nfunction ' + name + '('), name + ' لازم تكون دالة على مستوى الموديول');
  }
  const iMain = src.indexOf('window.renderMain = renderMain;');
  const iTw = src.indexOf('function subscribeTeamWork(');
  assert.ok(iMain > 0 && iTw > iMain, 'بلوك «الموافقات» لازم يكون بعد نهاية renderMain');
});
