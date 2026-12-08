import test from 'node:test';
import assert from 'node:assert/strict';
import {normPhone,normName,validate,walkInDoc,phoneFor,waNumber,KEYS,WA_TEMPLATE,waLink,inviteState,canInvite,invitePatch,INVITE_FIELDS} from './walkin.js';

test('normPhone يقبل الصيغ المصرية المعتادة', ()=>{
  assert.equal(normPhone('01012345678'),'201012345678');
  assert.equal(normPhone('+201012345678'),'201012345678');
  assert.equal(normPhone('201012345678'),'201012345678');
  assert.equal(normPhone('00201012345678'),'201012345678');
  assert.equal(normPhone('0101 234 5678'),'201012345678');
  assert.equal(normPhone('01112345678'),'201112345678');
  assert.equal(normPhone('01212345678'),'201212345678');
  assert.equal(normPhone('01512345678'),'201512345678');
});

test('normPhone يرفض الأرقام الغلط', ()=>{
  assert.equal(normPhone(''),'');
  assert.equal(normPhone('0101234567'),'');
  assert.equal(normPhone('01312345678'),'');
  assert.equal(normPhone('hello'),'');
  assert.equal(normPhone(null),'');
});

test('normName ينضف المسافات ويقصّ الطول', ()=>{
  assert.equal(normName('  أحمد   محمد  '),'أحمد محمد');
  assert.equal(normName('ا'.repeat(80)).length,60);
});

test('validate محتاج اسم وتليفون', ()=>{
  assert.equal(validate({name:'أ',phone:'01012345678'}).ok,false);
  assert.equal(validate({name:'أحمد',phone:'123'}).ok,false);
  assert.equal(validate({name:'أحمد',phone:'123'}).field,'phone');
  const ok=validate({name:' أحمد محمد ',phone:'01012345678'});
  assert.deepEqual(ok,{ok:true,name:'أحمد محمد',phone:'201012345678'});
});

test('walkInDoc مفاتيحه محدودة ومفيهوش أي حاجة زيادة', ()=>{
  const d=walkInDoc({shopId:'s1',chairId:'c1',name:' أحمد ',phone:'01012345678',by:'u1',now:123});
  assert.deepEqual(Object.keys(d).sort(),[...KEYS].sort());
  assert.equal(d.phone,'201012345678');
  assert.equal(d.name,'أحمد');
});

test('الرقم بيظهر لصاحب المحل والمدير بس', ()=>{
  const rec={phone:'201012345678'};
  assert.equal(phoneFor(true,rec),'01012345678');
  assert.equal(phoneFor(false,rec),'');
  assert.equal(phoneFor(true,null),'');
  assert.equal(waNumber(rec),'201012345678');
});

test('رسالة الواتساب في مكان واحد وبتحط الاسم والمحل والحلاق', ()=>{
  const a=WA_TEMPLATE({name:'محمود',shop:'صالون حلاقه',barber:'سامي'});
  assert.ok(a.includes('أهلاً يا محمود'));
  assert.ok(a.includes('دورك قرب في صالون حلاقه مع سامي'));
  assert.ok(a.includes('https://3alababk.com'));
  assert.ok(!WA_TEMPLATE({name:'محمود',shop:'صالون حلاقه'}).includes(' مع '));
});

test('waLink بيرجّع لينك واتساب بالرقم المتطبع والرسالة متشفّرة', ()=>{
  const l=waLink({phone:'01012345678',name:'محمود',shop:'صالون'});
  assert.ok(l.startsWith('https://wa.me/201012345678?text='));
  assert.ok(decodeURIComponent(l.split('text=')[1]).includes('محمود'));
  assert.equal(waLink({phone:'123',name:'x',shop:'y'}),'');
});

test('دعوة واحدة لكل رقم: مفيش دعوة تانية بعد ما اتبعتت', ()=>{
  const rec={};
  assert.equal(inviteState(rec),'new');
  assert.equal(canInvite(rec),true);
  const patch=invitePatch('admin1',1700000000000);
  assert.deepEqual(Object.keys(patch).sort(),['lastInviteAt','lastInviteBy','updatedAt']);
  const after={...rec,...patch};
  assert.equal(inviteState(after),'sent');
  assert.equal(canInvite(after),false);
  assert.equal(inviteState(null),'new');
  assert.deepEqual(INVITE_FIELDS,['lastInviteAt','lastInviteBy']);
});
