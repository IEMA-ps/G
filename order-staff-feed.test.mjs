// فحص ربط: نسخة الطلب للموظف لازم تتكتب على طول بعد تطبيق طلب تغيير الحالة،
// مش بس لما قايمة طلبات التاجر تتغيّر (كانت بتتأخر لحد أول فتحة جديدة للتطبيق).
import {readFileSync} from 'node:fs';
import assert from 'node:assert';
const src=readFileSync(new URL('./index.html',import.meta.url),'utf8');

assert.ok(/function osWriteFeed\(sub\)\{/.test(src),'لازم تكون فيه دالة واحدة لكتابة النسخة');
assert.ok(/for\(const sub of \(S\.mySubOrders\|\|\[\]\)\) osWriteFeed\(sub\);/.test(src),'المزامنة بتستخدم نفس الدالة');
assert.ok(/if\(applied\) osWriteFeed\(\{\.\.\.\(sub\|\|\{\}\),_id:a\._id,id:a\._id,status:a\.to\}\);/.test(src),'بعد التطبيق بنكتب الحالة الجديدة فورًا');
const applyAt=src.indexOf('async function osApplyActions()');
const writeAt=src.indexOf('if(applied) osWriteFeed');
const delAt=src.indexOf("deleteDoc(doc(db,'orderStaffActions',a._id))");
assert.ok(applyAt>0 && writeAt>applyAt,'الكتابة جوه تطبيق الطلبات');
assert.ok(writeAt<delAt,'الكتابة بتحصل قبل ما نمسح طلب التغيير');
// النسخة نفسها من غير مبالغ
const {feedDoc}=await import('./order-staff.js');
const f=feedDoc({id:'S1',merchantId:'m1',parentOrderId:'ORD-1',status:'SENT_TO_MERCHANT',subtotal:260,
  customerPhone:'01012345678',deliveryAddress:'شارع',items:[{productTitle:'بيتزا',price:120,quantity:2}]});
const j=JSON.stringify(f);
for(const bad of ['260','120','01012345678','شارع']) assert.equal(j.includes(bad),false,'مسرّب: '+bad);
console.log('PASS نسخة الموظف بتتحدّث فورًا بعد تطبيق طلب التغيير، ومن غير أي مبالغ');
