import assert from 'node:assert/strict';
import fs from 'node:fs';
const h = fs.readFileSync('./index.html', 'utf8');
const reg = h.slice(h.indexOf('<form id="registerForm"'), h.indexOf('</form>', h.indexOf('<form id="registerForm"')));

// ١) خانة «كود» في خطوة البيانات التانية، بعد كلمة المرور وقبل الشروط، واختيارية
assert.ok(reg.includes('id="regSignupCode"'), 'خانة الكود في فورم التسجيل');
assert.ok(!/id="regSignupCode"[^>]*required/.test(reg), 'خانة الكود مش إجبارية');
const pass = reg.indexOf('id="regPassword"'), code = reg.indexOf('id="regSignupCode"'), terms = reg.indexOf('id="regTerms"');
assert.ok(pass > 0 && code > pass && terms > code, 'مكان الخانة بعد كلمة المرور وقبل الشروط');
assert.ok(reg.includes('id="regSignupCodeHint"'), 'فيها سطر توضيح هادي');
assert.ok(reg.includes('oninput="Auth.signupCodeHint()"'), 'التوضيح بيتحدّث وانت بتكتب');

// ٢) التسجيل بالإيميل بيقرأ الخانة
assert.ok(h.includes('signupCodeValue(){ return SignupCodes.clean('), 'قراءة الخانة');
assert.ok(h.includes('const signupCode = SignupCodes.resolve(S.settings, Auth.signupCodeValue());'), 'الكود من الخانة');
assert.ok(h.includes('let waitlisted = inviteOnly && !SignupCodes.activates(signupCode);'), 'الكود المعروف بس بيمنع الانتظار');
assert.ok(h.includes("signupCode:signupCode.code, signupSource:signupCode.label||'', signupCodeAt:nowMs()"), 'الكود ووقته بيتسجلوا على الحساب');

// ٣) جوجل: الكود بيتقرأ قبل البوب أب، والخانة هي المصدر، ويتثبت بعد الرجوع
const gl = h.slice(h.indexOf('async googleLogin(){'), h.indexOf('switchTab(t){'));
assert.ok(gl.includes("Auth.googleSignupCode=SignupCodes.recordable(typed)?typed.code:'';"), 'الكود بيتقرأ قبل فتح جوجل');
assert.ok(gl.includes('Auth.googleSignupCaptured=true;'), 'الخانة هي المصدر حتى لو فاضية');
assert.ok(gl.includes("if(typed.status==='invalid')"), 'كود بصيغة غلط بيوقف قبل البوب أب');
const boot = h.slice(h.indexOf('async function bootAuthUser'), h.indexOf("bootStage='profile-read-back'"));
assert.ok(boot.includes('Auth.googleSignupCaptured ? Auth.googleSignupCode : SignupCodes.remembered(localStorage)'), 'جوجل بيستخدم كود الخانة');
assert.ok(boot.includes("signupCode:gSignup.code, signupSource:gSignup.label||'', signupCodeAt:nowMs()"), 'الكود بيتثبت على حساب جوجل');
assert.ok(boot.includes('!SignupCodes.activates(gSignup)) gWaitlisted=true'), 'الكود المعروف بيمنع الانتظار في جوجل');

// ٤) لينك ?code= بيعبّي الخانة لوحده، والأدمن بيقرا الكارت
assert.ok(h.includes("const _si=document.getElementById('regSignupCode');if(_sc&&_si&&!_si.value){_si.value=_sc;}"), 'الخانة بتتعبى من لينك ?code=');
assert.ok(h.includes("${sec==='signup'?SignupCodes.cardHTML(S.settings, S.allUsers, esc):''}"), 'كارت الأكواد في الأدمن');
assert.ok(h.includes("if(r.status==='known'){ text='✓ كود '"), 'التوضيح بيقول الكود معروف');
