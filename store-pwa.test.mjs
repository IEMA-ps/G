// صفحة المتجر كتطبيق على موبايل الزبون: مانيفست لكل متجر + تلميح «ضيف على شاشتك» + وقف المتجر مؤقتًا.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as MF from './store-manifest.js';
import * as PW from './store-pwa.js';

// 1) التوكن: نفس نتيجة store-sharing بالظبط (كل اللينكات القديمة والجديدة تفضل شغالة)
const codesURL='data:text/javascript;base64,'+Buffer.from(fs.readFileSync('store-link-codes.js')).toString('base64');
const SS=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('store-sharing.js','utf8').replace(/\/store-link-codes\.js\?v=[\w.-]+/,()=>codesURL)).toString('base64'));
for(const id of ['merch_3e1d2a0d-0348-4022-872e-c53f31cc7bd0','merch_e98f7d82-e3f6-4a4f-8ca2-04000efc6e84','legacy_A-1','m'.repeat(100)]){
  const tok=MF.idToToken(id);
  assert.equal(tok,SS.storeToken(id),'التوكن لازم يطابق store-sharing: '+id);
  assert.equal(MF.tokenToId(tok),id,'رجوع التوكن لمعرّفه');
  assert.equal(SS.tokenStoreId(tok),id);
}
for(const bad of ['','u','x123','uAAAA','umerch_x','i'+Buffer.from('has space').toString('base64url'),'u'+Buffer.from('short').toString('base64url')])
  assert.equal(MF.tokenToId(bad),null,'توكن غلط لازم يترفض: '+bad);

// 2) المانيفست: اسم المتجر وشعاره ولونه، وبيوصل لأيقونة
const profile={businessName:'فكرة',description:'يافطات ومطبوعات',activityType:'دعاية وإعلان ومطبوعات',logoUrl:'data:image/jpeg;base64,AAAA'};
const man=MF.storeManifest(profile,{token:'uPh0qDQNIQCKHLsU_Mcx70A'});
assert.equal(man.name,'فكرة');
assert.equal(man.start_url,'/s/uPh0qDQNIQCKHLsU_Mcx70A');
assert.equal(man.id,man.start_url);
assert.equal(man.display,'standalone');
assert.equal(man.dir,'rtl');
assert.equal(man.lang,'ar');
assert.equal(man.theme_color,'#7A3B2E','لون النشاط');
assert.deepEqual(man.icons.map(i=>i.src),['/store-icon/uPh0qDQNIQCKHLsU_Mcx70A','/icon-512.png','/icon-192.png']);
assert.equal(man.icons[0].type,'image/jpeg');
assert.ok(man.icons.some(i=>i.sizes==='512x512')&&man.icons.some(i=>i.sizes==='192x192'),'أيقونة 512 و192 مطلوبين عشان التثبيت يشتغل');
assert.ok(man.short_name.length<=12);
const noLogo=MF.storeManifest({businessName:'صالون',activityType:'حلاقة رجالي'},{token:'umerch_x'});
assert.equal(noLogo.icons.length,2,'من غير شعار: أيقونات المنصة بس');
assert.equal(noLogo.theme_color,'#1F6F5C');
assert.equal(MF.storeManifest({},{token:''}).theme_color,MF.BRAND_COLOR);
assert.equal(MF.shortName('اسم طويل جدا لمتجر كبير',12).length,12);
assert.equal(MF.shortName('   '),'متجر على بابك');
assert.equal(MF.iconType('https://x/a.png'),'image/png');
assert.equal(MF.iconType('https://x/a.svg'),'image/svg+xml');
assert.equal(MF.iconType('https://x/logo'),'image/jpeg');
assert.equal(MF.iconType('data:image/png;base64,AA'),'image/png');
assert.equal(MF.iconType('javascript:alert(1)'),'');
assert.equal(MF.storeManifest({businessName:'x'},{token:'t'}).description.length<=140,true);

// 3) تلميح التثبيت: موبايل بس، وبيختفي بعد التثبيت أو القفل
const now=1700000000000,DAY=86400000;
assert.equal(PW.installHintState({mobile:true,now}),'show');
assert.equal(PW.installHintState({mobile:false,now}),'hidden','الديسكتوب من غير تلميح');
assert.equal(PW.installHintState({mobile:true,standalone:true,now}),'hidden','مثبّت خلاص');
assert.equal(PW.installHintState({mobile:true,installed:true,now}),'hidden');
assert.equal(PW.installHintState({mobile:true,dismissedAt:now-2*DAY,now}),'hidden','مقفول من الزائر');
assert.equal(PW.installHintState({mobile:true,dismissedAt:now-31*DAY,now}),'show','بيرجع بعد شهر');
assert.equal(PW.installHintState({mobile:true,dismissedAt:now+DAY,now}),'hidden','وقت مستقبلي مايكسرش');
assert.equal(PW.isMobileDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'),true);
assert.equal(PW.isMobileDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8)'),true);
assert.equal(PW.isMobileDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'),false);
assert.equal(PW.isMobileDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',5),true,'آيباد جديد بيقول Macintosh');
assert.equal(PW.isIOSDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'),true);
assert.equal(PW.isIOSDevice('Mozilla/5.0 (Linux; Android 14)'),false);

// 4) الربط: صفحة المتجر واللوحة ودوال Cloudflare والقواعد
const page=fs.readFileSync('store.html','utf8');
assert.match(page,/rel='manifest'/);
assert.match(page,/\/store-manifest\//);
assert.match(page,/apple-mobile-web-app-title/);
assert.match(page,/apple-touch-icon/);
assert.match(page,/temporarilyClosed===true/);
assert.match(page,/mountStoreInstall/);
assert.match(page,/storeToken\(id/);
const html=fs.readFileSync('index.html','utf8')+fs.readFileSync('app.js','utf8');
assert.ok(html.includes('window.printStoreQr=')&&html.includes('window.sendStoreLink='),'زراير التاجر مش موجودة');
assert.match(html,/function storePauseCard\(m\)/);
assert.match(html,/window\.setStorePause=async on=>/);
assert.match(html,/temporarilyClosedAt:serverTimestamp\(\)/);
assert.match(html,/publicMerchantProfiles',m\.id\),publicMerchantData\(next\)/);
const rules=fs.readFileSync('firestore.v68.full.rules','utf8');
assert.ok(rules.includes("'subPlanType','temporarilyClosed','autoReply'"),'الحقل مش مسموح في النسخة العامة');
assert.ok(rules.includes("'temporarilyClosedByName','storePoints'"),'مفاتيح المالك مش محدّثة');
assert.ok(rules.includes("d.get('subEndsAt',null) == m.get('subEndsAt',null)"),'إصلاح v67 مش موجود');
assert.ok(!/temporarilyClosedBy.*publicKeys/.test(rules),'سجل الوقف مايتنشرش للزائر');
assert.equal((rules.match(/\{/g)||[]).length,(rules.match(/\}/g)||[]).length,'الأقواس متوازنة');
assert.ok(fs.readFileSync('RULES.md','utf8').includes('`firestore.v68.full.rules`'),'v68 مش في الفهرس');
const sw=fs.readFileSync('sw.js','utf8');
assert.ok(sw.includes("'/store-manifest.js'")&&sw.includes("'/store-pwa.js'")&&/CACHE='alababak-services-v\d+'/.test(sw),'الكاش والـSHELL');
for(const f of ['functions/store-manifest/[[path]].js','functions/store-icon/[[path]].js']) assert.ok(fs.existsSync(f),'دالة ناقصة: '+f);
console.log('PASS صفحة المتجر كتطبيق: مانيفست لكل متجر + شعار + تلميح تثبيت موبايل + سويتش وقف مؤقت + قواعد v68');
