// تدفق «الدخول بجوجل»: Auth.googleLogin بيفتح البوب-أب، بيسلّم المستخدم لـbootAuthUser،
// وبينضّف أي كود معلّق في كل الحالات. كود الدعوة/المسوّق بقى من اللينك (?marketer= أو ?ref=)
// وبيتقرا جوه bootAuthUser — مش من خانة التسجيل.
import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
import * as SignupCodes from './signup-codes.js';

const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
const authCode=html.slice(html.indexOf('const Auth = {'),html.indexOf('window.Auth = Auth;')+'window.Auth = Auth;'.length);

// 1) المصدر: كود اللينك هو اللي بيتقرا في bootAuthUser، والخانة المكتوبة مش مصدر للكود
assert.ok(html.includes("new URLSearchParams(location.search).get('marketer')"),'كود المسوّق لازم يتقري من لينك ?marketer=');
assert.ok(/get\('ref'\)/.test(html),'كود الدعوة ?ref= لازم يتقري كمان');
assert.ok(html.includes("Auth.googleReferralCode=''; // كود الدعوة/المسوّق من اللينك"),'الدالة بتبدأ بكود فاضي (مفيش كود قديم بيسرّب)');

const button={disabled:false},errors=[];
const user={uid:'new',email:'new@example.test',providerData:[{providerId:'google.com'}]};
const booted=[];
let cancel=false;
const context={
  window:{},
  S:{settings:{}},
  auth:{currentUser:null},
  googleError:c=>'خطأ: '+String(c||''),
  SignupCodes,
  localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
  document:{getElementById:id=>id==='googleLoginBtn'?button:{classList:{add(){},remove(){}},disabled:false,value:''}},
  // bootAuthUser هو اللي بيقرا اللينك ويعمل الحساب — هنا بنتأكد إنه اتنادى بالمستخدم الصح
  bootAuthUser:async u=>{booted.push(u&&u.uid);},
  signInWithPopup:async()=>{if(cancel)throw {code:'cancelled'};return {user};},
  GoogleAuthProvider:class{constructor(){this.providerId='google.com';}},
  URLSearchParams,location:{pathname:'/register',search:'?marketer=MK-LINK'},
  Date,Math,console,
};
vm.createContext(context);
vm.runInContext(authCode,context);
context.Auth=context.window.Auth;
context.Auth.showError=m=>errors.push(m);

// 2) دخول ناجح: المستخدم بيسلّم لـbootAuthUser مرة واحدة، والحالة بتترجع زي ما كانت
await context.Auth.googleLogin();
assert.deepEqual(booted,['new'],'المستخدم الجديد لازم يروح لـbootAuthUser');
assert.equal(context.Auth.googleReferralCode,'','الكود المعلّق بيتنضف بعد الدخول');
assert.equal(context.Auth.googleBusy,false,'الحالة رجعت بعد الدخول');
assert.equal(button.disabled,false,'الزرار اشتغل تاني');

// 3) دخول تاني: بيسلّم تاني (ترقيم/تحديث الحساب مسؤولية bootAuthUser)
await context.Auth.googleLogin();
assert.deepEqual(booted,['new','new'],'كل محاولة بتسلّم المستخدم');
assert.equal(errors.length,0,'مفيش رسالة خطأ في المسار الناجح');

// 4) إلغاء البوب-أب: مفيش تسليم، الحالة بتترجع، وفيه رسالة خطأ واحدة
cancel=true;
await context.Auth.googleLogin();
assert.deepEqual(booted,['new','new'],'الإلغاء مابيسلّمش مستخدم');
assert.equal(context.Auth.googleReferralCode,'','الإلغاء بينضّف الكود المعلّق');
assert.equal(context.Auth.googleBusy,false,'الإلغاء مابيسيبش الحالة معلّقة');
assert.equal(button.disabled,false,'الإلغاء بيرجّع الزرار');
assert.equal(errors.length,1,'الإلغاء بيوري رسالة واحدة');

console.log('PASS google login: user handed to bootAuthUser every attempt, no pending-code leak, cancel restores state, link code read in bootAuthUser. Mocked services only.');
