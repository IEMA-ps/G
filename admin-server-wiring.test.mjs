// ربط المتصفح بسيرفر الإدارة: السيرفر أولاً لو متظبط، ورجوع للمسار القديم لو مش متظبط أو الشبكة وقعت.
// وكلمة السر: رابط استعادة على البريد بدل الدالة السحابية المش منشورة.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src = readFileSync('./index.html','utf8')+readFileSync('./app.js','utf8');
const sw = readFileSync('./sw.js','utf8');

// 1) دالة الاتصال بالسيرفر موجودة وبتستخدم توكن المستخدم، وبترجع skip بدل ما ترمي
assert.ok(/async function adminServerCall\(path, body\)\{/.test(src), 'adminServerCall موجودة');
assert.ok(/S\.user\.getIdToken\(\)/.test(src), 'بتبعت توكن Firebase للمستخدم');
assert.ok(/return \{skip:true\};/.test(src), 'الشبكة وقعت = رجوع للمسار القديم');
assert.ok(/adminServerUrl:''/.test(src), 'الرابط ليه قيمة افتراضية فاضية (السيرفر مقفول لحد ما يتظبط)');

// 2) الأربع عمليات بتحاول السيرفر الأول
for (const [name, path] of [
  ['approveSubscription', '/admin/subscriptions/'],
  ['rejectSubscription', '/admin/subscriptions/'],
  ['payWithdrawal', '/admin/withdrawals/'],
  ['rejectWithdrawal', '/admin/withdrawals/']
]){
  const at = src.indexOf('window.' + name + ' =');
  assert.ok(at > 0, name + ' موجودة');
  const body = src.slice(at, src.indexOf('\nwindow.', at + 10) > 0 ? src.indexOf('\nwindow.', at + 10) : at + 4000);
  assert.ok(body.includes('adminServerCall('), name + ' بتنادي السيرفر');
  assert.ok(body.includes(path), name + ' على المسار الصح');
}

// 3) الرفض من السيرفر مش بيرجع للمسار القديم (عشان مايتكتبش مرتين)
assert.ok(/if\(srv\.ok===false\)\{ UI\.toast\('⚠️ '\+\(srv\.message/.test(src), 'خطأ السيرفر بيوقف العملية');
{
  // كل حارس رفض من السيرفر لازم يوقف العملية (return) قبل أي كتابة في المتصفح
  const guards = src.split('if(srv.ok===false){').slice(1);
  assert.equal(guards.length, 4, 'أربع عمليات ليها حارس رفض');
  for (const g of guards) assert.ok(g.slice(0, 160).includes('return'), 'الحارس بيوقف العملية');
}

// 4) الإشعارات والمرايا بتفضل شغالة بعد الاعتماد من السيرفر
assert.ok(/if\(srv\.ok\)\{[\s\S]{0,300}TelegramNotify\.expirySync/.test(src), 'مرآة الانتهاء بتتحدث بعد الاعتماد من السيرفر');
assert.ok(/if\(srv\.ok\)\{[\s\S]{0,400}pushNotification\('MERCHANT'/.test(src), 'إشعار التاجر بيتبعت بعد الاعتماد من السيرفر');

// 5) تجربة الشهر بتفضل في المتصفح (محتاجة تأكيد إداري)
assert.ok(/sub\.trialOverride \? \{skip:true\} : await adminServerCall/.test(src), 'تجربة الشهر مش بتروح للسيرفر');

// 6) كلمة السر: رابط استعادة على البريد، ومفيش دالة سحابية
assert.ok(!/callFn\('setUserPassword'/.test(src), 'مفيش نداء لدالة سحابية مش منشورة');
assert.ok(/sendPasswordResetEmail\(auth, email\)/.test(src), 'بنبعت رابط الاستعادة على البريد');
assert.ok(/مالوش بريد إلكتروني/.test(src), 'رسالة واضحة للحساب اللي مالوش بريد');
assert.ok(!/m\.ownerId && useBackend\(\)/.test(src), 'زرار كلمة السر مش مربوط بإعداد اتشال');

// 7) السيرفر مش بيتنشر مع الموقع، وبايتاته في قايمة الكاش
assert.ok(!sw.includes('/server/'), 'ملفات السيرفر مش في كاش الموقع');
console.log('PASS السيرفر أولاً مع رجوع آمن، رفض السيرفر بيوقف، الإشعارات شغالة، تجربة الشهر في المتصفح، كلمة السر برابط بريد');
