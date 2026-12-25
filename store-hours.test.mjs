import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const src=await readFile(new URL('./store-hours.js',import.meta.url),'utf8');
const H=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
let n=0;const eq=(a,b,m)=>{assert.deepEqual(a,b,m);n++;};
// Cairo is UTC+2 in winter (Nov 2026). 2026-11-25 is a Wednesday (day 3).
const at=(iso)=>new Date(iso+'Z');   // given in UTC
const wed12=at('2026-11-25T10:00:00');          // 12:00 Cairo Wednesday
const wed23=at('2026-11-25T21:30:00');          // 23:30 Cairo Wednesday
const thu01=at('2026-11-25T23:30:00');          // 01:30 Cairo Thursday
eq(H.cairoNow(wed12),{day:3,mins:720},'cairo time');
eq(H.storeStatus({},wed12),{open:true,reason:null},'no config = open');
eq(H.storeStatus(null,wed12).open,true);
eq(H.storeStatus({openTime:'09:00',closeTime:'23:00'},wed12).open,true);
eq(H.storeStatus({openTime:'09:00',closeTime:'23:00'},wed23),{open:false,reason:'HOURS'});
eq(H.storeStatus({openTime:'09:00',closeTime:'09:00'},wed23).open,true,'same time = 24h');
eq(H.storeStatus({openTime:'18:00',closeTime:'02:00'},thu01).open,true,'overnight after midnight');
eq(H.storeStatus({temporarilyClosed:true,openTime:'09:00',closeTime:'23:00'},wed12),{open:false,reason:'TEMP'});
eq(H.storeStatus({closedDays:[3]},wed12),{open:false,reason:'DAY_OFF'});
eq(H.storeStatus({closedDays:[4]},wed12).open,true);
// Wednesday day off, overnight shift Wed 18:00 to Thu 02:00: Thursday 01:30 still counts as Wednesday
eq(H.storeStatus({closedDays:[3],openTime:'18:00',closeTime:'02:00'},thu01),{open:false,reason:'DAY_OFF'},'overnight shift keeps its start day');
eq(H.storeStatus({closedDays:[4],openTime:'18:00',closeTime:'02:00'},thu01).open,true,'Thursday off does not cut the Wednesday shift');
eq(H.storeStatus({closedDays:['3']},wed12).open,false,'string days tolerated');
eq(H.storeStatus({openTime:'bad',closeTime:'x'},wed12).open,true,'bad times = open');
// شارة فاتح/مقفول على الصفحة العامة
// ظهر ١٢ ظهرًا والأربع فيوم إجازة؟ الشارة بتقول «إجازة اليوم».
eq(H.openBadge({openTime:'09:00',closeTime:'23:00'},wed12),{text:'فاتح دلوقتي',tone:'open'},'شارة فاتح');
eq(H.openBadge({openTime:'09:00',closeTime:'23:00'},wed23),{text:'مقفول حاليًا · يفتح 09:00',tone:'closed'},'شارة مقفول بمواعيد');
eq(H.openBadge({closedDays:[3]},wed12),{text:'إجازة اليوم',tone:'closed'},'شارة يوم إجازة');
eq(H.openBadge({closedDays:[4]},wed12).tone,'open','مش يوم إجازته = فاتح');
eq(H.openBadge({},wed12),null,'مفيش مواعيد = مفيش شارة');
eq(H.openBadge(null,wed12),null);
eq(H.openBadge({temporarilyClosed:true,openTime:'09:00',closeTime:'23:00'},wed12),null,'الإغلاق المؤقت ليه صندوقه');
eq(H.openBadge({openTime:'09:00',closeTime:'09:00'},wed12),null,'٢٤ ساعة مش مواعيد = مفيش شارة');
console.log(`store-hours: ${n} checks passed`);
// المتجر المقفول بمواعيد أو يوم إجازة بيستقبل طلبات عادي، والإغلاق المؤقت بس هو اللي بيمنع
eq(H.acceptsOrdersWhileClosed({openTime:'09:00',closeTime:'23:00'},wed23),true,'مقفول بمواعيد = بيستقبل طلبات');
eq(H.acceptsOrdersWhileClosed({closedDays:[3]},wed12),true,'يوم إجازة = بيستقبل طلبات');
eq(H.acceptsOrdersWhileClosed({openTime:'09:00',closeTime:'23:00'},wed12),false,'مفتوح = مفيش رسالة');
eq(H.acceptsOrdersWhileClosed({temporarilyClosed:true},wed12),false,'الإغلاق المؤقت مش بيستقبل');
eq(H.CLOSED_ORDER_NOTE,'المتجر مغلق حاليًا — تقدر تطلب عادي، وأول ما يفتح هيتحضر طلبك.','نص الرسالة');
eq(H.toMillis({toMillis:()=>1234}),1234,'تحويل وقت الطلب');
eq(H.toMillis(99),99);
eq(H.toMillis(null),0);
eq(H.placedWhileClosed({openTime:'09:00',closeTime:'23:00'},wed23.getTime()),true,'طلب وقت الإغلاق');
eq(H.placedWhileClosed({openTime:'09:00',closeTime:'23:00'},wed12.getTime()),false,'طلب وقت الفتح');
eq(H.placedWhileClosed({temporarilyClosed:true},wed23.getTime()),false,'الطلب وقت إغلاق مؤقت مش بيتحسب إغلاق مواعيد');
eq(H.placedWhileClosed(null,wed23.getTime()),false);
console.log('PASS store-hours: '+n+' حالة');
// صفحة المتجر العامة بتحتوي على عنصر الشارة وبترسمها من نفس الحساب
const page=await readFile(new URL('./store.html',import.meta.url),'utf8');
eq(/id="openBadge"/.test(page),true,'الشارة موجودة في صفحة المتجر');
eq(/openBadge\(m\)/.test(page),true,'الصفحة بتحسب الشارة من بيانات المتجر');
eq(/openBadge\} from '\/store-hours\.js/.test(page),true,'الصفحة بتستورد حساب الشارة');
// قائمة انتظار الطلبات: الطلبات اللي اتعملت والمتجر كان مقفول، الأقدم الأول
const closedM={openTime:'09:00',closeTime:'23:00'};
const ords=[
  {id:'A',merchantId:'m1',createdAt:{toMillis:()=>wed23.getTime()}},
  {id:'B',merchantId:'m1',createdAt:{toMillis:()=>wed12.getTime()}},
  {id:'C',merchantId:'m2',createdAt:{toMillis:()=>wed23.getTime()}},
];
const mm={'m1':closedM,'m2':{openTime:'09:00',closeTime:'09:00'}};
eq(H.waitingForOpen(ords,o=>mm[o.merchantId]).map(o=>o.id),['A'],'المقفول بس، والأقدم الأول');
eq(H.waitingForOpen([...ords].reverse(),o=>mm[o.merchantId]).map(o=>o.id),['A'],'الترتيب مش معتمد على ترتيب الدخل');
eq(H.waitingForOpen(ords,o=>null),[],'من غير متجر = مفيش');
eq(H.waitingForOpen(null,()=>closedM),[],'فاضي');
eq(H.waitingForOpen(ords,()=>{throw new Error('x');}),[],'متجر بيرمي خطأ ميتكسرش');
console.log('PASS store-hours-queue: '+n+' حالة');
