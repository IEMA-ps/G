// «حسابك التاني» لحساب بصفتين: تاجر أو مندوب + مسوّق. البطاقة بتتولد من roleSwitchCard في index.html.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as MarketerRole from './marketer-role.js';
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
const start=html.indexOf('function roleSwitchCard(){'),end=html.indexOf('// «المزيد» في حسابي');
assert.ok(start>0&&end>start,'roleSwitchCard مش موجودة في index.html');
const ctx={S:{user:{uid:'u'}},esc:String,MarketerRole,
  Services:{isServiceProvider:m=>m?.activityType==='عيادات',isAcademy:m=>m?.activityType==='أكاديميات رياضية'},
  RoleMode:{canShop:r=>['merchant','delivery','marketer'].includes(r),ordersBadge:()=>0}};
vm.createContext(ctx);
vm.runInContext(html.slice(start,end),ctx);
const card=()=>ctx.roleSwitchCard();

// تاجر مسوق في وضع العميل: لوحة التاجر + لوحة المسوّق.
Object.assign(ctx.S,{shopping:true,realRole:'merchant',role:'customer',profile:{merchantId:'m1',marketer:true},_rawMerchants:[{id:'m1',businessName:'متجر'}],mySubOrders:[]});
let out=card();
assert.match(out,/حسابك التاني/);assert.match(out,/لوحة التاجر/);assert.match(out,/switchRoleMode\(false\)/);
assert.match(out,/لوحة المسوّق/);assert.match(out,/switchMarketerMode\(\)/);

// تاجر من غير صفة المسوق: بطاقة واحدة بس.
ctx.S.profile={merchantId:'m1'};
out=card();
assert.match(out,/لوحة التاجر/);assert.doesNotMatch(out,/لوحة المسوّق/);assert.doesNotMatch(out,/switchMarketerMode/);

// مقدم خدمة مسوق: نفس البطاقتين باسم لوحة مقدم الخدمة.
ctx.S.profile={merchantId:'m1',marketer:true};ctx.S._rawMerchants=[{id:'m1',activityType:'عيادات'}];
out=card();
assert.match(out,/لوحة مقدم الخدمة/);assert.match(out,/لوحة المسوّق/);

// مندوب مسوق.
ctx.S.realRole='delivery';ctx.S.profile={deliveryAgentId:'a1',marketer:true};ctx.S._rawMerchants=[];
out=card();
assert.match(out,/لوحة المندوب/);assert.match(out,/لوحة المسوّق/);

// جوّه لوحة المسوّق: رجوع لواجهة العميل ولوحة التاجر.
Object.assign(ctx.S,{shopping:false,role:'marketer',realRole:'merchant',profile:{merchantId:'m1',marketer:true},_rawMerchants:[{id:'m1',businessName:'متجر'}]});
out=card();
assert.match(out,/واجهة العميل/);assert.match(out,/switchRoleMode\(true\)/);assert.match(out,/لوحة التاجر/);

// مسوق قديم (role = MARKETER): بطاقة لوحة المسوّق زي الأول، ومن غير تكرار.
Object.assign(ctx.S,{shopping:true,role:'customer',realRole:'marketer',profile:{},_rawMerchants:[]});
out=card();
assert.equal((out.match(/لوحة المسوّق/g)||[]).length,1);
assert.doesNotMatch(out,/switchMarketerMode/);

// عميل عادي: مفيش بطاقة خالص.
Object.assign(ctx.S,{shopping:true,role:'customer',realRole:'customer',profile:{}});
assert.equal(card(),'');

// لينك لوحة المسوّق المباشر بيفتح اللوحة للحساب بصفتين بدل ما يحوّله لواجهة العميل.
assert.match(html,/S\.hasMarketer && S\.realRole!=='marketer' && \/\^\\\/marketer\(\\\/\|\$\)\/\.test\(location\.pathname\)/);
assert.match(html,/window\.switchMarketerMode = \(\)=>\{[\s\S]{0,400}go\('mk_dashboard'\)/);
console.log('marketer-dual-ui ok: second-role card, panel switch, deep link');
