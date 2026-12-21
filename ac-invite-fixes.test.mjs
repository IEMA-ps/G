// إصلاحات أكواد الدعوة: أكتر من كود شغال، قائمة نضيفة، رابط دعوة على لوحة الأكاديمية،
// فتح صندوق الكود بعد الدخول، مسح الكود المحفوظ بعد أي محاولة، وإدخال الكود بإيد العميل من «المزيد».
import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import fs from 'node:fs';
import * as MarketerRole from './marketer-role.js';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
const sw=fs.readFileSync('./sw.js','utf8');
const cut=(a,b)=>{const i=src.indexOf(a);assert.ok(i>0,'مفيش '+a);const j=src.indexOf(b,i);assert.ok(j>i);return src.slice(i,j);};

// (1) أكتر من كود شغال: مفيش إلغاء تلقائي
assert.equal(src.includes('window.acRevokeOldInvites'),false,'دالة الإلغاء التلقائي اتشالت');
assert.equal(/acRevokeOldInvites\(/.test(src),false,'ومفيش أي نداء ليها');

// (2) قائمة صاحب الأكاديمية: الشغال بس
const ownerCard=cut('function academyOwnerCard(){','function acSubsCard(){');
assert.ok(ownerCard.includes("filter(i=>AcOwner.inviteState(i,now)==='ACTIVE')"),'القائمة بتعرض الشغال بس');
assert.equal(ownerCard.includes("!=='USED'"),false,'مابقاش فيه فلتر «مش مستخدم» بس');
assert.ok(ownerCard.includes('كود قديم (مستخدم أو ملغي) متشال'),'فيه سطر بيقول فيه كام كود قديم متشال');

// (3) «رابط الدعوة» على لوحة الأكاديمية زي صفحة /merchant/team
assert.ok(ownerCard.includes("acCopyInviteLink('${esc(i.id)}')"),'زرار رابط الدعوة موجود في القائمة');
assert.ok(ownerCard.includes('رابط الدعوة'),'نص الزرار');
assert.ok(ownerCard.includes("acCopyCode('${esc(i.id)}')"),'وزرار نسخ الكود فضل موجود');

// (4) بعد الدخول: صندوق الكود بيفتح لوحده لو في كود محفوظ من الرابط
const main=cut('function renderMain(){','const prevCatScroll');
assert.ok(main.includes('pendingStaffCode()'),'بيتحقق من الكود المحفوظ');
assert.ok(main.includes("profileMoreOpen('staff')"),'وبيفتح صندوق التعيين');
assert.ok(main.includes('_staffBoxAuto'),'مرة واحدة بس في الجلسة');

// (5) الكود المحفوظ بيتمسح بعد أي محاولة تفعيل
const redeem=cut('window.acRedeemStaff=async()=>{','/* ===== أكاديمية: ولي الأمر');
const fails=(redeem.match(/clearPendingStaffCode\(\)/g)||[]).length;
assert.ok(fails>=4,'المسح في: كود غلط، مسجل بالفعل، بناء ناقص، واستثناء (+ النجاح)');
const rm=[];
const stub={
  window:{}, S:{user:{uid:'u1'},profile:{firstName:'أ',lastName:'ب'},acMyStaff:[],acBusy:false},
  document:{getElementById:()=>({value:'ABC123'})},
  localStorage:{removeItem:k=>rm.push(k),getItem:()=>null},
  MarketerRole,
  AcOwner:{normCode:x=>String(x||'').toUpperCase(),CODE_RE:/^[A-Z0-9]{6}$/,checkRedeem:()=>({ok:false,error:'الكود مش صح'}),
    STAFF_ROLE_LABEL:{coach:'كابتن'},normInviteRole:r=>r||'coach'},
  doc:(_db,c,id)=>({c,id}), db:{}, getDoc:async()=>({exists:()=>true,data:()=>({academyId:'m1',role:'coach'})}),
  UI:{toast:()=>{}}, writeBatch:()=>({update(){},set(){},commit:async()=>{}}), serverTimestamp:()=>({__ts:1})
};
const helper=cut('const clearPendingStaffCode=','try{const sc=String');
const names=Object.keys(stub);
new Function(...names,helper+'\n'+redeem)(...names.map(n=>stub[n]));
await stub.window.acRedeemStaff();
assert.deepEqual(rm,['alababk.staffCode'],'الكود المحفوظ اتمسح بعد الكود الغلط');

// (6) صف كود التعيين في «المزيد» بيظهر بس لو فيه كود محفوظ من لينك الدعوة (مش لأي عميل)
const more=cut('function profileMoreHTML(){','// صندوق كود التعيين');
assert.ok(!more.includes("S.role==='customer'&&")&&!more.includes("pendingStaffCode()||S.role==='customer'"),'الصف مايظهرش لأي عميل');
const rows=[];
const moreStub={MarketerRole,
  Services:{academiesEnabled:()=>true},
  S:{role:'customer'},
  pendingStaffCode:()=>'', pendingAcCode:()=>'', acActive:()=>false,
  profileMoreOpen:()=>{}, go:()=>{}
};
const n2=Object.keys(moreStub);
const html=new Function(...n2,more+'return profileMoreHTML();')(...n2.map(k=>moreStub[k]));
assert.ok(!html.includes('كود تعيين'),'سطر «عندك كود تعيين؟» مايظهرش للعميل من غير كود محفوظ');
moreStub.pendingStaffCode=()=>'ABCD';
assert.ok(new Function(...n2,more+'return profileMoreHTML();')(...n2.map(k=>moreStub[k])).includes('كود تعيين'),'السطر بيظهر لو فيه كود محفوظ');
moreStub.pendingStaffCode=()=>'';

// نسخة الكاش
assert.ok(cacheVersion(sw)>=392,'نسخة الكاش اتزودت');
