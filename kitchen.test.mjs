import assert from 'node:assert/strict';
import {cacheVersion} from './tools/sw-cache.mjs';
import * as K from './kitchen.js';
assert.equal(K.bucket({status:'SENT_TO_MERCHANT'}),'NEW');
assert.equal(K.bucket({status:'ACCEPTED'}),'COOKING');
assert.equal(K.bucket({status:'PREPARING'}),'COOKING');
assert.equal(K.bucket({status:'OUT_FOR_DELIVERY'}),'READY');
assert.equal(K.bucket({status:'DELIVERED'}),'');
assert.equal(K.bucket({status:'REJECTED'}),'');
const g=K.group([{id:'a',status:'PREPARING',createdAt:3},{id:'b',status:'SENT_TO_MERCHANT',createdAt:2},{id:'c',status:'OUT_FOR_DELIVERY',createdAt:1},{id:'d',status:'DELIVERED',createdAt:0}]);
assert.deepEqual(g.NEW.map(x=>x.id),['b']);
assert.deepEqual(g.COOKING.map(x=>x.id),['a']);
assert.deepEqual(g.READY.map(x=>x.id),['c']);
assert.equal(K.nextAction({status:'SENT_TO_MERCHANT'}).status,'ACCEPTED');
assert.equal(K.nextAction({status:'PREPARING'}).status,'OUT_FOR_DELIVERY');
assert.equal(K.nextAction({status:'OUT_FOR_DELIVERY'}),null);
assert.equal(K.orderAge({createdAt:Date.now()-5*60000},Date.now()),5);
assert.equal(K.orderAge({},Date.now()),null);
assert.equal(K.ageLabel(0),'دلوقتي');
assert.equal(K.ageLabel(12),'12 دقيقة');
assert.equal(K.ageLabel(75),'1 ساعة و15 دقيقة');
assert.equal(K.columns().length,3);
import fs from 'node:fs';
const src=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8');
assert.ok(src.includes("import * as Kitchen from '/kitchen.js")||src.includes("lazyNS('/kitchen.js"),'الموديول متوصل');
assert.ok(src.includes("['m_kitchen','fa-fire-burner','المطبخ'"),'تاب المطبخ');
assert.ok(src.includes('m_kitchen: renderKitchen'),'الصفحة مربوطة بالمسار');
assert.ok(src.includes('function renderKitchen(){'),'دالة الشاشة');
assert.ok(cacheVersion(fs.readFileSync('./sw.js','utf8'))>=392,'رفع الكاش');
const dayOf=ms=>new Date(ms).toISOString().slice(0,10);
const T='2026-12-05', mk=(st,sub,items,at)=>({status:st,subtotal:sub,items,createdAt:Date.parse(at)});
const st=K.todayStats([
  mk('DELIVERED',100,[{productTitle:'كبدة',quantity:2}],T+'T09:00:00Z'),
  mk('PREPARING',50,[{productTitle:'كبدة',quantity:1}],T+'T10:00:00Z'),
  mk('REJECTED',30,[],T+'T11:00:00Z'),
  mk('DELIVERED',80,[{productTitle:'سجق',quantity:1}],'2026-12-04T09:00:00Z')
], T, dayOf);
assert.equal(st.count,3);
assert.equal(st.done,1);
assert.equal(st.bad,1);
assert.equal(st.open,1);
assert.equal(st.sales,100);
assert.equal(st.avg,100);
assert.deepEqual(st.top,{title:'كبدة',qty:3});
assert.ok(src.includes("['m_today','fa-sun','اليوم']"),'تاب اليوم');
assert.ok(src.includes('m_today: renderToday'),'الصفحة مربوطة');
console.log('kitchen ok');
