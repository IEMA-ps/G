import {test} from 'node:test';
import assert from 'node:assert/strict';
import {todayCairo,daysUntil,subState,dueSoon,waNumber,phoneOk,reminderText,waLink,buildSubDoc,SUB_STATE_LABEL,SOON_DAYS} from './academy-subs.js';
const NOW=Date.UTC(2026,10,30,10,0); // 30 نوفمبر 2026، القاهرة

test('تاريخ اليوم بتوقيت القاهرة', ()=>{
  assert.equal(todayCairo(NOW),'2026-11-30');
});
test('عدد الأيام للتاريخ', ()=>{
  assert.equal(daysUntil('2026-12-02',NOW),2);
  assert.equal(daysUntil('2026-11-28',NOW),-2);
  assert.equal(daysUntil('',NOW),null);
  assert.equal(daysUntil('02/12/2026',NOW),null);
});
test('حالة الاشتراك', ()=>{
  assert.equal(subState('',NOW),'NONE');
  assert.equal(subState('2026-11-29',NOW),'EXPIRED');
  assert.equal(subState('2026-11-30',NOW),'SOON');
  assert.equal(subState('2026-12-05',NOW),'SOON');
  assert.equal(subState('2026-12-30',NOW),'OK');
  assert.equal(SUB_STATE_LABEL.SOON,'قرب يخلص');
});
test('قايمة المتابعة: خلص الأول وبعده قرب يخلص وبعده اللي ملوش تاريخ', ()=>{
  const rows=[{id:'a',name:'ب',paidUntil:'2026-12-30'},{id:'b',name:'أ',paidUntil:'2026-11-20'},
    {id:'c',name:'ج',paidUntil:'2026-12-03'},{id:'d',name:'د',paidUntil:''}];
  assert.deepEqual(dueSoon(rows,NOW).map(r=>r.id),['b','c','d']);
  assert.deepEqual(dueSoon(rows,NOW,0).map(r=>r.id),['b','d']);
});
test('تليفون الواتساب بأشكاله', ()=>{
  assert.equal(waNumber('01012345678'),'201012345678');
  assert.equal(waNumber('+20 101 234 5678'),'201012345678');
  assert.equal(waNumber('1012345678'),'201012345678');
  assert.equal(waNumber('00201012345678'),'201012345678');
  assert.equal(waNumber('12345'),'');
  assert.equal(phoneOk('01012345678'),true);
  assert.equal(phoneOk(''),false);
});
test('نص التذكير فيه التاريخ بس من غير أي مبلغ', ()=>{
  const t=reminderText({playerName:'يوسف',academyName:'أكاديمية النجوم',paidUntil:'2026-12-05'});
  assert.ok(t.includes('يوسف'));
  assert.ok(t.includes('أكاديمية النجوم'));
  assert.ok(t.includes('05/12/2026'));
  assert.ok(!/جنيه|ج\.م|سعر|مبلغ|ادفع|دفع/.test(t),'no money wording');
  assert.equal(reminderText({playerName:'يوسف',academyName:'x',paidUntil:''}),'');
});
test('لينك الواتساب بيتكوّد صح', ()=>{
  const l=waLink('01012345678',reminderText({playerName:'يوسف',academyName:'أكاديمية النجوم',paidUntil:'2026-12-05'}));
  assert.ok(l.startsWith('https://wa.me/201012345678?text='));
  assert.ok(l.includes(encodeURIComponent('يوسف')));
  assert.equal(waLink('123',('x')),'');
});
test('مستند الاشتراك: تحقق الحقول', ()=>{
  const ok=buildSubDoc({academyId:'ac1',playerId:'p1',teamId:'t1',paidUntil:'2026-12-05',parentPhone:'01012345678'},'u1');
  assert.equal(ok.ok,true);
  assert.equal(ok.data.playerId,'p1');
  assert.equal(ok.data.updatedBy,'u1');
  assert.equal(buildSubDoc({academyId:'ac1',playerId:'p1',paidUntil:'5/12/2026'},'u1').ok,false);
  assert.equal(buildSubDoc({academyId:'ac1',playerId:'p1',parentPhone:'123'},'u1').ok,false);
  assert.equal(buildSubDoc({playerId:'p1'},'u1').ok,false);
  assert.equal(buildSubDoc({academyId:'ac1',playerId:'p1',paidUntil:'',parentPhone:''},'u1').ok,true);
});
