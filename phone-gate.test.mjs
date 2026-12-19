import assert from 'node:assert/strict';
import * as P from './phone-gate.js';

// التحويل للصيغة القياسية 01xxxxxxxxx
assert.equal(P.normalizeEgPhone('01012345678'), '01012345678');
assert.equal(P.normalizeEgPhone('1012345678'), '01012345678');
assert.equal(P.normalizeEgPhone('+201012345678'), '01012345678');
assert.equal(P.normalizeEgPhone('00201012345678'), '01012345678');
assert.equal(P.normalizeEgPhone('201012345678'), '01012345678'); // كود البلد من غير +
assert.equal(P.normalizeEgPhone('٠١٠١٢٣٤٥٦٧٨'), '01012345678');
assert.equal(P.normalizeEgPhone(' 010 1234 5678 '), '01012345678');
assert.equal(P.normalizeEgPhone('01146363371'), '01146363371');
assert.equal(P.normalizeEgPhone('01500000000'), '01500000000');

// أرقام مرفوضة: ناقصة، بادئة غلط، أرضي، فاضي، حروف
for (const bad of ['0101234567', '01312345678', '02012345678', 'abc', '', null, undefined, '966501234567']) {
  assert.equal(P.normalizeEgPhone(bad), '', 'المفروض يترفض: ' + String(bad));
}

// رسالة الخطأ
assert.match(P.phoneError(''), /مطلوب/);
assert.match(P.phoneError('0101234567'), /موبايل مصري/);
assert.equal(P.phoneError('01012345678'), '');

// محتاج رقم؟
assert.equal(P.needsPhone({phone: ''}), true);
assert.equal(P.needsPhone({phone: '01012345678'}), false);
assert.equal(P.needsPhone(null), true);

// حسابات الاختبار ليها «بعدين»
assert.equal(P.isTestAccount('qa.admin01@3alababk-test.com'), true);
assert.equal(P.isTestAccount('m96703963@gmail.com'), false);

// الواجهة: خطوة الرقم والتنبيه
const esc = x => String(x ?? '');
assert.match(P.phoneStepHTML({esc, value: '01012345678'}), /id="pgPhone"/);
assert.match(P.phoneStepHTML({esc, allowSkip: true}), /PhoneGateUI\.later\(\)/);
assert.ok(!P.phoneStepHTML({esc, allowSkip: false}).includes('PhoneGateUI.later()'));
assert.match(P.phoneNoticeHTML({esc}), /PhoneGateUI\.open\(\)/);
assert.match(P.missingPhoneNote(['محمد']), /محمد/);
assert.equal(P.missingPhoneNote([]), '');

console.log('phone-gate tests passed');
