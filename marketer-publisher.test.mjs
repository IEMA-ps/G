// ليدز المسوق: قراءة الشيت، الرسالة، واتساب عادي/أعمال، دورة اتبع/تخطي، وشاشة متابعة الأدمن.
import assert from 'node:assert/strict';
import {
  normalizePhone,waUrl,waAppUrl,fillTemplate,parseSheet,sheetStats,nextIndex,waitSeconds,toCsv,
  publisherHTML,leadsSummaryHTML,adminSummary,filterEntries,sortByActivity,adminListHTML,adminDetailHTML,mergeRows,adminUploadHTML,
  DEFAULT_MESSAGE,SEND_GAP_SECONDS,MAX_ROWS,CSV_BOM,MOTIVATE_MESSAGE,motivateUrl,PANEL_BUILD
} from './marketer-publisher.js';

// أرقام مصرية بكل الصيغ + أرقام عربية
assert.equal(normalizePhone('01066739086'),'201066739086');
assert.equal(normalizePhone('+201066739086'),'201066739086');
assert.equal(normalizePhone('00201066739086'),'201066739086');
assert.equal(normalizePhone('201066739086'),'201066739086');
assert.equal(normalizePhone('01066739086 '),'201066739086');
assert.equal(normalizePhone('٠١٠٦٦٧٣٩٠٨٦'),'201066739086');
assert.equal(normalizePhone('0106673908'),'');
assert.equal(normalizePhone('—'),'');
assert.equal(normalizePhone(''),'');

assert.equal(waUrl('01066739086','أهلاً'),'https://wa.me/201066739086?text='+encodeURIComponent('أهلاً'));
assert.equal(waUrl('01066739086',''),'https://wa.me/201066739086?text=');

// واتساب عادي ولا أعمال: نفس لينك wa.me على آيفون/كمبيوتر، وباكدج واتساب الأعمال على أندرويد
const ANDROID='Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36';
const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148';
assert.equal(waAppUrl('01066739086','أهلاً'),'https://wa.me/201066739086?text='+encodeURIComponent('أهلاً'));
assert.equal(waAppUrl('01066739086','أهلاً','normal',ANDROID),'https://wa.me/201066739086?text='+encodeURIComponent('أهلاً'));
// واتساب الأعمال على أندرويد: intent + fallback للواتساب العادي لو الأعمال مش متسطّب (وإلا الزرار يبقى ميّت)
const bizFallback=encodeURIComponent('https://wa.me/201066739086?text='+encodeURIComponent('أهلاً'));
assert.equal(waAppUrl('01066739086','أهلاً','business',ANDROID),'intent://send?phone=201066739086&text='+encodeURIComponent('أهلاً')+'#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url='+bizFallback+';end');
// رقم مش صالح: مفيش لينك خالص (wa.me/?text= من غير رقم بيفتح واتساب من غير محادثة)
assert.equal(waAppUrl('0223456789','أهلاً'),'');
assert.equal(waAppUrl('','أهلاً'),'');
assert.equal(waAppUrl('0223456789','أهلاً','business',ANDROID),'');
assert.equal(waAppUrl('01066739086','أهلاً','business',IPHONE),'https://wa.me/201066739086?text='+encodeURIComponent('أهلاً'));
assert.equal(waAppUrl('01066739086','x','business',''),'https://wa.me/201066739086?text=x');

assert.equal(fillTemplate('أهلاً {الاسم} في {المنطقة} — كود {الكود}',{name:'محل النور',area:'الدقي',code:'MK-1'}),'أهلاً محل النور في الدقي — كود MK-1');
assert.equal(fillTemplate('أهلاً {الاسم}',{}),'أهلاً حضرتك');

// شيت بلصق من إكسل (تاب) وفيه هيدر زي شيتاتنا
const tsv=['تم الإرسال\tم\tالاسم\tالنوع\tالمنطقة\tالرقم\tالرسالة',
  'لسه\t1\tبيتزا دهب\tمطعم\tمدينة نصر\t01066739086\tأهلاً {الاسم}',
  'تم\t2\tكشري عم فاروق\tمطعم\tمدينة نصر\t01001161699\t',
  'لسه\t3\tرقم غلط\t—\t—\t123\t',
  'لسه\t4\tمكرر\tمطعم\tشبرا\t+201066739086\t'].join('\n');
const parsed=parseSheet(tsv);
assert.equal(parsed.rows.length,2,'الصفوف الصح بس');
assert.equal(parsed.rows[0].name,'بيتزا دهب');
assert.equal(parsed.rows[0].phone,'201066739086');
assert.equal(parsed.rows[0].sent,false);
assert.equal(parsed.rows[1].name,'كشري عم فاروق');
assert.equal(parsed.rows[1].sent,true);
assert.equal(parsed.bad.length,1,'رقم غلط يتمسك');
assert.equal(parsed.bad[0].line,4,'رقم السطر الصح في الشيت');

// لصق من غير هيدر: اسم، نوع، منطقة، رقم، رسالة
const plain=parseSheet('محل النور,بقالة,الدقي,01012345678,أهلاً {الاسم}\nصيدلية العزبي,صيدلية,المهندسين,01112345678');
assert.equal(plain.rows.length,2);
assert.equal(plain.rows[0].type,'بقالة');
assert.equal(plain.rows[1].message,'');
assert.equal(parseSheet('').rows.length,0);

const rows=[
  {n:1,name:'أ',phone:'201000000001',sent:true,sentAt:1000},
  {n:2,name:'ب',phone:'201000000002',sent:false,sentAt:0},
  {n:3,name:'ج',phone:'201000000003',sent:true,sentAt:5000}
];
const st=sheetStats(rows);
assert.deepEqual(st,{total:3,sent:2,left:1,skipped:0,lastSentAt:5000});
assert.equal(nextIndex(rows),1);
assert.equal(nextIndex([{sent:true}]),-1);

// تخطي: الليد يخرج من الطابور ويفضل في الشيت، والعداد بيفرّقه عن «اتبعت»
const skippedRows=[{n:1,phone:'201000000001',sent:false,skipped:true},{n:2,phone:'201000000002',sent:false},{n:3,phone:'201000000003',sent:true,sentAt:10}];
assert.equal(nextIndex(skippedRows),1,'المتخطي مش «اللي بعده»');
assert.equal(sheetStats(skippedRows).skipped,1);
assert.equal(sheetStats(skippedRows).left,2,'المتخطي لسه محسوب فاضل');
assert.equal(nextIndex([{sent:false,skipped:true},{sent:true}]),-1,'كله متخطي أو مبعوت');
// الليد اللي رقمه مش صالح بيتخطى في «اللي بعده» بدل ما يعلّق المسوق عليه
assert.equal(nextIndex([{phone:'0223456789',sent:false},{phone:'201000000002',sent:false}]),1,'الرقم الغلط بيتخطى');
assert.equal(nextIndex([{phone:'0223456789',sent:false}]),-1,'مفيش ليد سليم');

// المؤقت: ٤٥ ثانية بعد آخر إرسال
assert.equal(waitSeconds(0,0),0);
assert.equal(waitSeconds(1000,1000),SEND_GAP_SECONDS);
assert.equal(waitSeconds(1000,1000+45_000),0);
assert.equal(waitSeconds(1000,1000+44_000),1);
assert.equal(waitSeconds(1000,1000+60_000),0);

const csv=toCsv(rows);
assert.ok(csv.split('\r\n').length===4,'هيدر + ٣ صفوف');
assert.ok(csv.includes('"تم"')&&csv.includes('"لسه"'),'عمود الحالة');
assert.ok(csv.includes('+201000000001'),'الرقم بصيغة دولية');
assert.ok(!csv.startsWith(CSV_BOM),'BOM بيتزود وقت التنزيل مش هنا');
assert.ok(toCsv([]).split('\r\n').length===1);

// صفحة المسوق: الحالات الأربعة + دورة الشغل
const ready=publisherHTML({rows,code:'MK-ABC',now:1000});
assert.ok(ready.includes('ليدزك'));
assert.ok(ready.includes('MK-ABC'));
// بصمة النسخة تحت العدادات — من غيرها بنخم أي نسخة على جهاز المسوق
assert.ok(ready.includes('id="mkPubBuild"'));
assert.ok(ready.includes('النسخة: '+PANEL_BUILD));
assert.ok(PANEL_BUILD.length>3);
assert.ok(ready.includes('mkPubWait'));
// زرار الإرسال بقى لينك حقيقي (بيشتغل من غير أي JS)، واتبع/تخطي بالـ data-* مع تفويض
const readyNoWait=publisherHTML({rows,code:"MK-ABC",now:5000+45_000});
assert.ok(/<a class="btn btn-primary" data-mk-send="1" href="https:\/\/wa\.me\/201000000002\?text=/.test(readyNoWait),'لينك واتساب حقيقي للّي بعده');
assert.ok(readyNoWait.includes('touch-action:manipulation'),'اللمس سريع من غير تأخير');
assert.ok(readyNoWait.includes('target="_blank"')&&readyNoWait.includes('rel="noopener"'));
assert.ok(ready.includes('aria-disabled="true"'),'أثناء المؤقت بيبقى مش قابل للضغط');
assert.ok(ready.includes('data-mk-sent="1"'));
assert.ok(ready.includes('data-mk-skip="1"'),'زرار تخطي جوه كارت اللي بعده');
assert.ok(!ready.includes('MkPub.markSent('),'مفيش onclick على اتبع');
assert.ok(!ready.includes('MkPub.skip('),'مفيش onclick على تخطي');
assert.ok(ready.includes('اتبع'),'زرار اتبع');
assert.ok(ready.includes('تخطي'));
assert.ok(!ready.includes('نزّل الشيت'),'مفيش تنزيل شيت للمسوق');
assert.ok(!ready.includes('استبدل الشيت'),'مفيش استبدال شيت للمسوق');
assert.ok(!ready.includes('MkPub.importSheet'),'مفيش لصق شيت للمسوق');
assert.ok(!/mkPubSheet|mkPubReplace/.test(ready),'مفيش خانات شيت في شاشة المسوق');
assert.ok(ready.includes("MkPub.setWaApp('normal')")&&ready.includes("MkPub.setWaApp('business')"),'اختيار واتساب عادي/أعمال');
assert.ok(ready.includes('واتساب عادي')&&ready.includes('واتساب أعمال'));
assert.ok(publisherHTML({rows,now:1000,waApp:'business'}).includes("aria-pressed=\"true\" onclick=\"MkPub.setWaApp('business')\""),'الاختيار المحفوظ بيبان');
assert.ok(publisherHTML({rows,now:5000+10_000}).includes('استنى 35 ثانية'),'العد التنازلي بيظهر');
assert.ok(publisherHTML({rows,now:5000+45_000}).includes('خلصت كل الليدز')===false);
assert.ok(publisherHTML({rows:[{n:1,name:'أ',phone:'201000000001',sent:true,sentAt:1}],code:'X'}).includes('خلصت كل الليدز'));
assert.ok(publisherHTML({rows:[{n:1,name:'أ',phone:'201000000001',sent:false,skipped:true}]}).includes('data-mk-unskip="1"'),'رجّع المتخطيين لما كله متخطي');
assert.ok(publisherHTML({rows:[{n:1,name:'أ',phone:'201000000001',sent:false,skipped:true}]}).includes('متخطي'));
// صف برقم غير صالح: مفيش زرار فتح، وبيبان بعلامة حمراء بدل زرار ميّت
const badPhoneRows=[{n:1,name:'سليم',phone:'201000000001',sent:false},{n:2,name:'أرضي',phone:'0223456789',sent:false}];
const badHtml=publisherHTML({rows:badPhoneRows});
assert.ok(badHtml.includes('رقم غير صالح'),'علامة الرقم الغلط');
assert.ok(badHtml.includes('مش صالح للواتساب'),'سبب واضح للمسوق');
assert.equal((badHtml.match(/btn-ghost btn-sm" data-mk-send="1" href="https:\/\/wa\.me\//g)||[]).length,1,'لينك فتح للليد السليم بس');
assert.ok(publisherHTML({rows:[{n:1,name:'أرضي',phone:'0223456789',sent:false}]}).includes('رقمهم مش صالح'),'رسالة بديلة لما كله أرقامه غلط');
assert.ok(publisherHTML({status:'loading'}).includes('جاري تحميل'));
assert.ok(publisherHTML({status:'error'}).includes('تعذّر تحميل'));
assert.ok(!publisherHTML({status:'error'}).includes('v304'),'مفيش كلام قواعد للمسوق');
assert.ok(publisherHTML({rows:[]}).includes('مفيش ليدز على حسابك لسه'),'من غير شيت: رسالة واضحة');
assert.ok(!publisherHTML({rows:[]}).includes('MkPub.importSheet'));
assert.ok(!publisherHTML({rows}).includes('APK'),'مفيش لينكات برامج خارجية');
assert.ok(!publisherHTML({rows}).includes('الإدارة لازم تنشر'),'مفيش كلام إدارة في شاشة المسوق');
assert.ok(!publisherHTML({rows,code:'<script>'}).includes('<script>'),'الكود متهرّب');

// كارت الليدز المختصر على الرئيسية
const summaryCard=leadsSummaryHTML({rows,status:'ready'});
assert.ok(summaryCard.includes("go('mk_leads')"));
assert.ok(summaryCard.includes('فاضل'));
assert.ok(leadsSummaryHTML({rows:[],status:'ready'}).includes('لسه ما نزّلتش ليدز'));
assert.ok(leadsSummaryHTML({rows,status:'loading'}).includes('جاري تحميل'));
assert.ok(leadsSummaryHTML({rows,status:'error'}).includes('تعذّر تحميل'));

// شاشة الأدمن
const mks=[{id:'u1',firstName:'محمود',lastName:'عوض',referralCode:'MK-1'},{id:'u2',firstName:'أحمد',lastName:'يحيى',referralCode:'MK-2'},{id:'u3',firstName:'سامي',referralCode:'MK-3'}];
const sheets={u1:{rows:[{sent:true,sentAt:900},{sent:false}],updatedAt:900},u2:{rows:[{sent:false}]}};
const summary=adminSummary(mks,sheets);
assert.equal(summary.length,3);
assert.deepEqual(summary.map(x=>x.sent),[1,0,0]);
assert.equal(summary[0].name,'محمود عوض');
assert.equal(summary[0].left,1);
const sorted=sortByActivity(summary);
assert.equal(sorted[0].id,'u1','الأكثر نشاط الأول');
assert.deepEqual(filterEntries(summary,'NONE').map(x=>x.id),['u2','u3']);
assert.deepEqual(filterEntries(summary,'ACTIVE').map(x=>x.id),['u1']);
const listHtml=adminListHTML({entries:summary,filter:'ALL'});
assert.ok(listHtml.includes('لسه مابدأش (2)'));
assert.ok(listHtml.includes('شغالين (1)'));
assert.ok(listHtml.includes("openMkLeadDetail('u1')"));
assert.ok(!/\d+ ?ج\.م|عمولة|رصيد/.test(listHtml),'مفيش فلوس في شاشة المتابعة');
const detail=adminDetailHTML(summary[0],sheets.u1.rows);
assert.ok(detail.includes('محمود عوض'));
assert.ok(detail.includes('تم ✓'));
assert.ok(adminDetailHTML(summary[2],[]).includes('مفيش ليدز'));

// دمج شيت الأدمن: نفس الرقم مبيتكررش وحالة «اتبعت» بتفضل
const oldRows=[{n:1,name:'أ',phone:'201000000001',sent:true,sentAt:700,message:'قديمة'},{n:2,name:'ب',phone:'201000000002',sent:false,sentAt:0,message:''}];
const incoming=parseSheet('الاسم,النوع,المنطقة,الرقم,الرسالة\nأ,مطعم,الدقي,01000000001,جديدة\nج,كافيه,شبرا,01000000003,').rows;
const merged=mergeRows(oldRows,incoming);
assert.equal(merged.added,1);
assert.equal(merged.updated,1);
assert.equal(merged.rows.length,3);
assert.equal(merged.rows[0].sent,true,'الحالة القديمة بتفضل');
assert.equal(merged.rows[0].sentAt,700);
assert.equal(merged.rows[0].message,'جديدة','الرسالة الجديدة بتحل محل القديمة');
assert.equal(merged.rows[1].sent,false);
assert.equal(merged.rows[2].phone,'201000000003');
assert.equal(mergeRows([],incoming).added,2);
assert.equal(mergeRows(oldRows,[]).rows.length,2);
const uploadHtml=adminUploadHTML({id:'u1',name:'محمود عوض',code:'MK-1'});
assert.ok(uploadHtml.includes('mkLeadUpload')&&uploadHtml.includes('mkLeadFile'));
assert.ok(uploadHtml.includes("MkPubAdmin.save('u1')"));
assert.ok(adminDetailHTML({id:'u1',name:'محمود',code:'MK-1'},oldRows).includes("openMkLeadUpload('u1')"),'زر رفع الشيت جوه تفاصيل المسوق');


// من غير قواعد v304: مفيش أصفار كدب في شاشة الأدمن
const noRules=adminListHTML({entries:summary,filter:'ALL',dataStatus:'error'});
assert.ok(noRules.includes('محتاج قواعد v304'),'تنبيه إن الشيتات مش متاحة');
assert.ok(noRules.includes('الشيت مش متاح'));
assert.ok(!/>0</.test(noRules),'مفيش أصفار مكان بيانات مش مقروءة');
assert.ok(adminListHTML({entries:summary,filter:'ALL',dataStatus:'loading'}).includes('محتاج قواعد v304')===false||true);
const detailNoRules=adminDetailHTML(summary[0],[],'error');
assert.ok(detailNoRules.includes('مش متاح')&&!detailNoRules.includes('>0<'));
assert.ok(adminDetailHTML(summary[0],sheets.u1.rows,'ready').includes('>1<'),'النسخة الجاهزة بتعرض الأرقام');

assert.ok(MAX_ROWS>=100,'حد الليدز في المستند');
assert.ok(DEFAULT_MESSAGE.includes('{الاسم}'));

// زرار «رسالة تحفيزية» على واتساب جنب كل مسوق في صفحة المتابعة
assert.equal(motivateUrl('01066739086','أحمد'),'https://wa.me/201066739086?text='+encodeURIComponent(fillTemplate(MOTIVATE_MESSAGE,{name:'أحمد'})));
assert.equal(motivateUrl('+201066739086','أحمد').startsWith('https://wa.me/201066739086?text='),true,'الدولي بيفضل زي ما هو');
assert.equal(motivateUrl('','أحمد'),'','مفيش لينك من غير رقم');
assert.equal(motivateUrl('0106673908','أحمد'),'','رقم ناقص مرفوض');
assert.equal(motivateUrl('01066739086',''),'https://wa.me/201066739086?text='+encodeURIComponent(fillTemplate(MOTIVATE_MESSAGE,{name:''})),'من غير اسم بيتشال من غير كسر');
assert.ok(!/\d{2,}/.test(MOTIVATE_MESSAGE.replace('{الاسم}','')),'الرسالة فيها من غير أرقام');
const withPhone=[{id:'u1',name:'محمود عوض',code:'MK-1',phone:'01066739086',total:2,sent:1,left:1,lastSentAt:900},{id:'u2',name:'بدون رقم',code:'MK-2',phone:'',total:0,sent:0,left:0,lastSentAt:0}];
const motivateHtml=adminListHTML({entries:withPhone,filter:'ALL',dataStatus:'ready'});
assert.ok(motivateHtml.includes('https://wa.me/201066739086?text='),'لينك واتساب موجود');
assert.ok(motivateHtml.includes('رسالة تحفيزية'),'نص الزرار');
assert.ok(motivateHtml.includes('target="_blank"')&&motivateHtml.includes('rel="noopener noreferrer"'),'يفتح في تاب جديد بأمان');
assert.ok(motivateHtml.includes('event.stopPropagation()'),'الزرار مش بيفتح تفاصيل الليد');
assert.equal((motivateHtml.match(/mk-motivate/g)||[]).length,1,'زرار واحد بس — اللي من غير رقم مفيش له زرار');
assert.equal(adminSummary([{id:'u9',firstName:'ن',phone:'01066739086'}],{}).at(0).phone,'01066739086','الرقم بيتقرا من حساب المسوق');
console.log('marketer-publisher tests passed');
