// محادثات الدعم: تنضيف النص، الترتيب، والفلترة، وتهريب HTML في الفقاعات.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tgBadgeHTML, threadRowHTML, adminListHTML, needsAckFor, ACK_TEXT, cleanMsg, msgOk, sortMsgs, lastMsgOf, hasAdminMsg, previewOf, sortThreads, filterThreads, roleLabel, msgsHTML, pickerHTML, MAX_MSG} from './support-thread.js';

test('cleanMsg بيشيل المحارف المتحكم فيها ويقصّر', ()=>{
  assert.equal(cleanMsg('  مرحبا\u0000 بيك \n'), 'مرحبا بيك');
  assert.equal(cleanMsg(null), '');
  assert.equal(cleanMsg('ا'.repeat(MAX_MSG + 50)).length, MAX_MSG);
});

test('msgOk بيرفض الفاضي بس', ()=>{
  assert.equal(msgOk('   '), false);
  assert.equal(msgOk('سؤال'), true);
});

test('sortMsgs بيرتّب بالوقت', ()=>{
  const r = sortMsgs([{at: 5, text: 'b'}, {at: 1, text: 'a'}]);
  assert.deepEqual(r.map(m => m.text), ['a', 'b']);
  assert.equal(lastMsgOf([{at: 1}, {at: 9}]).at, 9);
});

test('hasAdminMsg بيفرّق بين رد الإدارة ورسالة المستخدم', ()=>{
  assert.equal(hasAdminMsg([{from: 'user'}]), false);
  assert.equal(hasAdminMsg([{from: 'user'}, {from: 'admin'}]), true);
  assert.equal(hasAdminMsg([]), false);
});

test('previewOf بيقصّي الطويل', ()=>{
  assert.equal(previewOf('abc', 10), 'abc');
  assert.equal(previewOf('a'.repeat(20), 5), 'aaaaa…');
});

test('sortThreads: الأحدث فوق', ()=>{
  const r = sortThreads([{uid: 'a', lastAt: 1}, {uid: 'b', lastAt: 9}]);
  assert.deepEqual(r.map(t => t.uid), ['b', 'a']);
});

test('filterThreads بالاسم والدور', ()=>{
  const list = [{uid: 'u1', name: 'أحمد', role: 'MARKETER'}, {uid: 'u2', name: 'منى', role: 'MERCHANT'}];
  assert.equal(filterThreads(list, 'أحمد').length, 1);
  assert.equal(filterThreads(list, 'مسوق')[0].uid, 'u1');
  assert.equal(filterThreads(list, '').length, 2);
});

test('roleLabel بالعربي', ()=>{
  assert.equal(roleLabel('MARKETER'), 'مسوق');
  assert.equal(roleLabel('unknown'), 'مستخدم');
});

test('msgsHTML بيفرّق بين التحميل والفراغ والفشل', ()=>{
  assert.ok(msgsHTML([], 'admin', {loading: true}).includes('بنحمّل الرسائل'), 'وقت التحميل مابيقولش مفيش رسائل');
  assert.ok(!msgsHTML([], 'admin', {loading: true}).includes('لسه مفيش رسائل'));
  assert.ok(msgsHTML([], 'admin', {error: true}).includes('مش قادرين نحمّل'), 'الفشل بيبان كخطأ مش كفراغ');
  assert.ok(msgsHTML([], 'admin', {}).includes('لسه مفيش رسائل'), 'الفراغ الحقيقي بس هو اللي بيقول مفيش رسائل');
  // لو فيه رسائل، التحميل أو الخطأ مايمنعوش عرضها
  const withMsgs = msgsHTML([{from: 'user', text: 'أهلاً', at: 1}], 'admin', {loading: true, error: true});
  assert.ok(withMsgs.includes('أهلاً'));
  assert.ok(!withMsgs.includes('بنحمّل الرسائل'));
});

test('msgsHTML بيهرّب النص ويميّز رسالة المستخدم', ()=>{
  const html = msgsHTML([{from: 'user', text: '<b>x</b>', at: 1}], 'user');
  assert.ok(html.includes('&lt;b&gt;'));
  assert.ok(html.includes('st-mine'));
  const admin = msgsHTML([{from: 'admin', text: 'رد', at: 1}], 'user');
  assert.ok(admin.includes('st-theirs'));
  assert.ok(admin.includes('الإدارة'));
});

test('threadRowHTML بيوضّح الدور وغير المقروء', ()=>{
  const html = threadRowHTML({uid: 'u1', name: 'أحمد', role: 'MARKETER', lastMsg: 'سؤال', lastAt: 1, unreadAdmin: 2});
  assert.ok(html.includes('أحمد') && html.includes('مسوق') && html.includes('2 جديد'));
  assert.ok(html.includes("openSupportThread('u1')"));
});

test('pickerHTML بيفلتر ويقصّي لـ40', ()=>{
  const users = Array.from({length: 60}, (_, i) => ({id: 'u' + i, firstName: 'مستخدم' + i, role: 'CUSTOMER'}));
  assert.equal((pickerHTML({users}).match(/startSupportThread\(/g) || []).length, 40);
  assert.ok(pickerHTML({users, q: 'مستخدم7'}).includes("startSupportThread('u7')"));
});

test('رسالة التأكيد: مرة واحدة في كل جولة', ()=>{
  assert.ok(ACK_TEXT.includes('هنرد عليك'));
  // محادثة جديدة: أول رسالة محتاجة تأكيد
  assert.equal(needsAckFor([]), true);
  assert.equal(needsAckFor([{from:'user', at:10}]), true);
  // اتأكدنا خلاص ومفيش رد إدارة بعده
  assert.equal(needsAckFor([{from:'user', at:10},{from:'admin', at:11, ack:true}]), false);
  // المستخدم كتب تاني قبل ما الإدارة ترد: مفيش تأكيد جديد (مفيش سبام)
  assert.equal(needsAckFor([{from:'user', at:10},{from:'admin', at:11, ack:true},{from:'user', at:12}]), false);
  // الإدارة ردت بعد التأكيد: الجولة الجديدة محتاجة تأكيد
  assert.equal(needsAckFor([{from:'admin', at:11, ack:true},{from:'user', at:12},{from:'admin', at:13}]), true);
  // رد الإدارة وبعدها رسالة مستخدم من غير تأكيد لسه
  assert.equal(needsAckFor([{from:'user', at:10},{from:'admin', at:11},{from:'user', at:12}]), true);
  // التأكيد مش بيتحسب رد إدارة حقيقي
  assert.equal(needsAckFor([{from:'admin', at:5, ack:true},{from:'admin', at:6},{from:'user', at:7},{from:'admin', at:8, ack:true}]), false);
});

test('بادج ربط تليجرام في قايمة محادثات الدعم', ()=>{
  assert.ok(tgBadgeHTML(true).includes('تليجرام'));
  assert.ok(tgBadgeHTML(false).includes('مش مربوط'));
  assert.ok(tgBadgeHTML(undefined).includes('مش مربوط'));
  const row = threadRowHTML({uid:'u1', name:'صالح', role:'MARKETER', lastMsg:'أهلا', lastAt: 1}, true);
  assert.ok(row.includes('تليجرام'));
  const list = adminListHTML({threads:[{uid:'u1', name:'صالح', role:'MARKETER', lastMsg:'أهلا', lastAt:1}], q:'', tg:{u1:false}});
  assert.ok(list.includes('مش مربوط'));
});
