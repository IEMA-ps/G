// صفحات الأحياء: التجميع من بيانات المتاجر الحقيقية، الحد الأدنى، الروابط، والمحتوى المولّد.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {groupAreas, areaPages, findArea, areaPageLink, areaPath, storeHref, MIN_STORES, govSlug, indexableStore, sitemapEntries} from './area-pages.js';
import {areaPage, notFoundPage, injectStoreHead, storeHead, hoursLine, pageTitle, storeSummaryHtml, injectStoreSummary, cleanDescription} from './area-public.js';

const store=(id,name,address,extra={})=>({id,businessName:name,status:'ACTIVE',activityType:'مطاعم',address,...extra});
const P=(area,gov='الجيزة',hood='')=>`المحافظة: ${gov} | المنطقة: ${area}${hood?' | الحي: '+hood:''} | شارع تجربة`;
const profiles=[
  store('merch_aaaa1111-1111-1111-1111-111111111111','متجر ألف',P('الدقي','الجيزة','أول'),{openTime:'09:00',closeTime:'23:00'}),
  store('merch_bbbb2222-2222-2222-2222-222222222222','متجر باء',P('الدقي','الجيزة','تاني')),
  store('merch_cccc3333-3333-3333-3333-333333333333','متجر جيم',P('فيصل','الجيزة')),
  store('merch_dddd4444-4444-4444-4444-444444444444','متجر دال',P('مدينة نصر','القاهرة'),{activityType:'سوبر ماركت'}),
  store('merch_eeee5555-5555-5555-5555-555555555555','متجر تجريبي (TEST)',P('الدقي')),
  store('merch_ffff6666-6666-6666-6666-666666666666','متجر مخفي',P('الدقي')),
  store('merch_gggg7777-7777-7777-7777-777777777777','متجر بلا حي','الجيزة، مصر'),
  {...store('merch_hhhh8888-8888-8888-8888-888888888888','متجر موقوف',P('الدقي')),status:'SUSPENDED'}
];
const settings={guestHiddenStores:['merch_ffff6666-6666-6666-6666-666666666666']};

test('التجميع: الحي بياخد المتاجر الظاهرة بس (مش تجريبي/مخفي/موقوف/عنوانه مش مقروء)', ()=>{
  const areas=groupAreas(profiles,settings,Date.parse('2026-12-17T12:00:00+02:00'));
  const daqqi=areas.find(a=>a.area==='الدقي');
  assert.deepEqual(daqqi.stores.map(s=>s.name),['متجر ألف','متجر باء']);
  assert.equal(daqqi.governorate,'الجيزة');
  assert.equal(daqqi.path,'/area/giza/aldqy');
  assert.equal(areas.some(a=>/تجريبي|مخفي|موقوف|بلا حي/.test(a.stores.map(s=>s.name).join(' '))),false);
  assert.equal(areas.find(a=>a.area==='فيصل').stores.length,1);
});

test('الحد الأدنى: صفحة للحي اللي فيه متجرين أو أكتر بس', ()=>{
  const pages=areaPages(groupAreas(profiles,settings));
  assert.equal(MIN_STORES,2);
  assert.deepEqual(pages.map(a=>a.area),['الدقي']);
  assert.equal(pages[0].stores.length,2);
});

test('المواعيد: مفتوح دلوقتي بيتحسب من مواعيد المتجر، واللي مش كاتب مواعيده بيتحسب لوحده', ()=>{
  const at=Date.parse('2026-12-17T12:00:00+02:00');
  const area=areaPages(groupAreas(profiles,settings,at))[0];
  assert.equal(area.openNow,1);
  assert.equal(area.hoursKnown,1);
  assert.equal(hoursLine(area),'مفتوح دلوقتي: 1 · 1 متجر مش كاتب مواعيده');
});

test('الأنواع: العدد جاي من المتاجر نفسها', ()=>{
  const area=areaPages(groupAreas(profiles,settings))[0];
  assert.deepEqual(area.types,[{name:'مطاعم',count:2}]);
});

test('الرابط: محافظة لاتينية + حي لاتيني، والمتجر بنفس شكل روابط التطبيق', ()=>{
  assert.equal(areaPath('الجيزة','الشيخ زايد'),'/area/giza/alshykh-zayd');
  assert.equal(govSlug('القاهرة'),'cairo');
  const href=storeHref({id:'merch_aaaa1111-1111-1111-1111-111111111111',businessName:'أسواق فريش للدواجن'});
  assert.match(href,/^\/s\/aswaq-frysh-lldwagn~u[A-Za-z0-9_-]{20,}$/,'الاسم في أول الرابط + توكن المتجر');
  assert.equal(storeHref({id:'merch_aaaa1111-1111-1111-1111-111111111111',businessName:'أسواق فريش للدواجن'}),href,'نفس الرابط في كل مرة');
  assert.equal(storeHref({id:'bad id!',businessName:'x'}),'','معرّف غلط مالهوش رابط');
});

test('إيجاد الحي من الرابط + رابط المنطقة في المتصفح', ()=>{
  const areas=groupAreas(profiles,settings), pages=areaPages(areas);
  assert.ok(findArea(pages,['giza','aldqy']));
  assert.equal(findArea(pages,['giza','fysl']),null,'حي بمتجر واحد مالهوش صفحة');
  assert.equal(areaPageLink(profiles.slice(0,2),{governorate:'الجيزة',area:'الدقي'}),'/area/giza/aldqy');
  assert.equal(areaPageLink(profiles.slice(2,3),{governorate:'الجيزة',area:'فيصل'}),'');
});

test('الصفحة: عنوان ووصف وكانونيكال وItemList بعدد المتاجر الحقيقي', ()=>{
  const area=areaPages(groupAreas(profiles,settings))[0];
  const html=areaPage(area,{otherAreas:[]});
  assert.match(html,/^<!DOCTYPE html>/);
  assert.match(html,new RegExp('<title>'+pageTitle(area).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</title>'));
  assert.match(html,/<h1>محلات الدقي<\/h1>/);
  assert.match(html,/href="https:\/\/3alababk\.com\/area\/giza\/aldqy"/);
  assert.match(html,/content="index,follow"/);
  const ld=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(ld['@type'],'ItemList');
  assert.equal(ld.numberOfItems,2);
  assert.deepEqual(ld.itemListElement.map(x=>x.item.name),['متجر ألف','متجر باء']);
  assert.match(ld.itemListElement[0].item.url,/^https:\/\/3alababk\.com\/s\/mtgr-alf~/);
  // مفيش أرقام مش من البيانات
  assert.doesNotMatch(html,/\d+ تقييم|نجوم|خصم/);
});

test('صفحة مش موجودة: 404 من غير محتوى مخترع', ()=>{
  const html=notFoundPage();
  assert.match(html,/الصفحة مش موجودة/);
  assert.match(html,/content="noindex,follow"/,'صفحة 404 مش بتتفهرس');
});

test('راس صفحة المتجر: بيشيل noindex ويضيف عنوان ووصف وكانونيكال وStore', ()=>{
  const page='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">\n<meta name="robots" content="noindex,follow">\n<title>صفحة المتجر | على بابك</title>\n<style>x{}</style></head><body><h1 id="name"></h1></body></html>';
  const profile={businessName:'أسواق فريش للدواجن',activityType:'لحوم ودواجن وأسماك',description:'دواجن طازة ومصنعات.',address:'المحافظة: الجيزة | المنطقة: الشيخ زايد | الحي: الحي ١٣',openTime:'09:00',closeTime:'21:00',logoUrl:'https://x.test/logo.png',status:'ACTIVE'};
  const out=injectStoreHead(page,profile,{path:'/s/aswaq-frysh-lldwagn~abc',area:'الشيخ زايد',governorate:'الجيزة'});
  assert.doesNotMatch(out,/noindex/);
  assert.match(out,/content="index,follow"/);
  assert.match(out,/<title>أسواق فريش للدواجن — لحوم ودواجن وأسماك — في الشيخ زايد، الجيزة \| على بابك<\/title>/);
  assert.match(out,/<link rel="canonical" href="https:\/\/3alababk\.com\/s\/aswaq-frysh-lldwagn~abc">/);
  assert.match(out,/دواجن طازة/);
  const ld=JSON.parse(out.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(ld['@type'],'Store');
  assert.equal(ld.name,'أسواق فريش للدواجن');
  assert.equal(ld.openingHours,'Mo-Su 09:00-21:00');
  assert.equal(ld.address.addressLocality,'الشيخ زايد');
  assert.match(out,/<\/style><title>|<\/style><meta name="description"/,'الراس القديم فضل زي ما هو');
  assert.match(out,/<h1 id="name"><\/h1>/,'المحتوى نفسه ماتغيّرش');
  const noLogo=storeHead({businessName:'متجر بسيط'},{path:'/s/x~y'});
  assert.doesNotMatch(noLogo.tags.join(''),/og:image/,'مفيش صورة مخترعة');
});

test('الحد الأدنى محسوب على المتاجر الظاهرة بس', ()=>{
  const onlyHidden=[store('merch_aaaa1111-1111-1111-1111-111111111111','أ',P('الدقي')),store('merch_ffff6666-6666-6666-6666-666666666666','ب',P('الدقي'))];
  assert.equal(areaPages(groupAreas(onlyHidden,settings)).length,0);
});

// ---- مراجعة: المخفي والمسودة مش بيتفهرسوا ولا بيتحطوا في خريطة الموقع ----
const NOW=Date.parse('2026-12-17T12:00:00+02:00');
const planned=(id,name,address,extra={})=>({id,businessName:name,status:'ACTIVE',activityType:'مطاعم',address,subPlanType:'ORDERING',subEndsAt:NOW+30*86400000,...extra});

test('الفهرسة: مخفي/تجريبي/مقفول مؤقتًا/من غير باقة/اشتراك منتهي = مش بيفهرس', ()=>{
  const base=planned('merch_aaaa1111-1111-1111-1111-111111111111','أ',P('الدقي'));
  assert.equal(indexableStore(base,{},NOW),true,'متجر منشور وباقة سارية');
  assert.equal(indexableStore({...base,id:'merch_ffff6666-6666-6666-6666-666666666666'},settings,NOW),false,'مخفي عن الزوار');
  assert.equal(indexableStore({...base,businessName:'متجر تجريبي (TEST)'},{},NOW),false,'تجريبي');
  assert.equal(indexableStore({...base,temporarilyClosed:true},{},NOW),false,'مقفول مؤقتًا');
  assert.equal(indexableStore({...base,subPlanType:''},{},NOW),false,'لسه من غير باقة (مسودة/غير محسوم)');
  assert.equal(indexableStore({...base,subEndsAt:NOW-1000},{},NOW),false,'اشتراك منتهي');
  assert.equal(indexableStore({...base,subEndsAt:0},{},NOW),true,'باقة من غير تاريخ انتهاء');
  assert.equal(indexableStore({...base,platformStore:true,subPlanType:'',subEndsAt:0},{},NOW),true,'متجر تابع للموقع');
  assert.equal(indexableStore({...base,status:'SUSPENDED'},{},NOW),false,'موقوف');
});

test('خريطة الموقع: الأحياء بس + المتاجر اللي مسموح بفهرستها (مفيش مخفي ولا مسودة)', ()=>{
  const list=[
    planned('merch_aaaa1111-1111-1111-1111-111111111111','متجر ألف',P('الدقي')),
    planned('merch_bbbb2222-2222-2222-2222-222222222222','متجر باء',P('الدقي')),
    planned('merch_ffff6666-6666-6666-6666-666666666666','متجر مخفي',P('الدقي')),
    planned('merch_cccc3333-3333-3333-3333-333333333333','متجر جيم',P('فيصل'),{subPlanType:'',subEndsAt:0}),
    planned('merch_dddd4444-4444-4444-4444-444444444444','متجر دال',P('فيصل'),{subPlanType:'',subEndsAt:0}),
    planned('merch_eeee5555-5555-5555-5555-555555555555','متجر تجريبي (TEST)',P('الدقي'))
  ];
  const {areas,stores}=sitemapEntries(list,settings,NOW);
  assert.deepEqual(areas.map(a=>a.path).sort(),['/area/giza/aldqy','/area/giza/fysl'],'صفحات الأحياء (فيصل فيها متجرين ظاهرين)');
  const paths=stores.map(s=>s.path);
  assert.equal(paths.some(p=>p.includes('mtgr-mkhfy')),false,'المخفي مش في الخريطة');
  assert.equal(paths.some(p=>p.includes('tjbry')),false,'التجريبي مش في الخريطة');
  assert.equal(paths.length,2,'متجرين الدقي بس اللي ليهم باقة');
});

test('صفحة الحي بتعرض الظاهر للزائر، وخريطة الموقع بتشيل اللي مش مسموح بفهرسته', ()=>{
  const list=[
    planned('merch_aaaa1111-1111-1111-1111-111111111111','متجر ألف',P('فيصل')),
    planned('merch_cccc3333-3333-3333-3333-333333333333','متجر جيم',P('فيصل'),{subPlanType:'',subEndsAt:0}),
    planned('merch_ffff6666-6666-6666-6666-666666666666','متجر مخفي',P('فيصل'))
  ];
  const page=areaPages(groupAreas(list,settings,NOW))[0];
  assert.deepEqual(page.stores.map(s=>s.name).sort(),['متجر ألف','متجر جيم'],'المخفي مش في الصفحة');
  const {stores}=sitemapEntries(list,settings,NOW);
  assert.deepEqual(stores.map(s=>s.path).length,1,'المتجر اللي ليه باقة بس في الخريطة');
  assert.match(stores[0].path,/^\/s\/mtgr-alf~/);
});

test('صفحة المتجر: مفيش تليفون ولا إحداثيات ولا حقول داخلية في الراس', ()=>{
  const profile={businessName:'أسواق فريش',activityType:'لحوم',status:'ACTIVE',address:'المحافظة: الجيزة | المنطقة: الشيخ زايد',openTime:'09:00',closeTime:'21:00',
    description:'دواجن طازة للحجز 01117764999 ومصنعات',phone:'01067666047',whatsappNumber:'01141523151',autoReply:'رد تلقائي',latitude:30.0123,longitude:31.4321,subPlanType:'ORDERING',subEndsAt:0,platformStore:true};
  const {tags,title,description}=storeHead(profile,{path:'/s/x~y',area:'الشيخ زايد',governorate:'الجيزة'});
  const all=tags.join('\n');
  for(const secret of ['01067666047','01141523151','01117764999','30.0123','31.4321','رد تلقائي'])
    assert.equal(all.includes(secret),false,'مش المفروض يظهر: '+secret);
  assert.equal(title.includes('01067666047'),false);
  assert.equal(description.includes('01117764999'),false);
  assert.match(description,/دواجن طازة/,'الوصف المفيد فضل');
});

// ---- مراجعة: صفحة المتجر بقت فيها محتوى من السيرفر مش «جاري التحميل» بس ----
test('الوصف: لافتة فاضية بعد شيل الأرقام بتتشال معاه', ()=>{
  const d=cleanDescription('دواجن طازة ومصنعات. للحجز والطلبات: 01117764999 - 01034697949 - 0111769794');
  assert.match(d,/دواجن طازة/);
  assert.doesNotMatch(d,/للحجز والطلبات/,'اللافتة الفاضية مش بتفضل في الوصف');
  assert.doesNotMatch(d,/\d{8,}/);
  assert.doesNotMatch(d,/\s{2,}|\s[.,]/);
});

test('محتوى المتجر من السيرفر: اسم ونوع ومنطقة ومواعيد وعنوان وأول منتجات', ()=>{
  const profile={businessName:'أسواق فريش للدواجن',activityType:'لحوم ودواجن',address:'المحافظة: الجيزة | المنطقة: الشيخ زايد | الحي: الحي ١٣ | سنتر الوجيه - بجوار هاير',openTime:'09:00',closeTime:'21:00',description:'دواجن طازة. للحجز والطلبات: 01117764999'};
  const html=storeSummaryHtml(profile,{path:'/s/aswaq-frysh~abc',area:'الشيخ زايد',governorate:'الجيزة',products:[{title:'فراخ بلدي',price:120},{title:'بيض',price:85}]});
  assert.match(html,/<h1>أسواق فريش للدواجن<\/h1>/);
  assert.match(html,/لحوم ودواجن · الشيخ زايد، الجيزة/);
  assert.match(html,/المواعيد: من 09:00 لـ 21:00/);
  assert.match(html,/العنوان: سنتر الوجيه - بجوار هاير/,'الشارع بس من غير لافتات المحافظة/المنطقة');
  assert.match(html,/فراخ بلدي — ١٢٠ ج\.م/);
  assert.match(html,/https:\/\/3alababk\.com\/s\/aswaq-frysh~abc/,'لينك الصفحة نفسها');
  assert.doesNotMatch(html,/01117764999/,'مفيش أرقام في المحتوى');
  const bare=storeSummaryHtml({businessName:'متجر'},{path:'/s/x~y'});
  assert.match(bare,/<h1>متجر<\/h1>/);
  assert.doesNotMatch(bare,/منتجات من/,'من غير منتجات مفيش قسم فاضي');
});

test('البلوك بيحل مكان «جاري تحميل صفحة المتجر» فمفيش تكرار للزائر', ()=>{
  const page='<body><div id="message" class="hero" role="status">جاري تحميل صفحة المتجر...</div><article id="store" class="hidden"></article></body>';
  const out=injectStoreSummary(page,'<h1>متجر ألف</h1>');
  assert.doesNotMatch(out,/جاري تحميل صفحة المتجر/);
  assert.match(out,/<div id="message" class="hero" role="status"><h1>متجر ألف<\/h1><\/div>/);
  assert.equal(injectStoreSummary('<body></body>','<h1>x</h1>'),'<body></body>','صفحة من غير العنصر ماتتغيرش');
});

test('og:image: اللوجو المدمج (data:) بيتقدم من /store-icon بالتوكن مش كـ data', ()=>{
  const profile={businessName:'فكرة',status:'ACTIVE',logoUrl:'data:image/png;base64,iVBORw0KGgo='};
  const {tags}=storeHead(profile,{path:'/s/fkrh~uPh0qDQNIQCKHLsU_Mcx70A'});
  assert.match(tags.join(''),/og:image" content="https:\/\/3alababk\.com\/store-icon\/uPh0qDQNIQCKHLsU_Mcx70A"/);
  assert.doesNotMatch(tags.join(''),/og:image" content="data:/,'data: مش مقبول في og:image');
  const noToken=storeHead(profile,{path:'/s/fkrh'});
  assert.doesNotMatch(noToken.tags.join(''),/og:image/,'من غير توكن مفيش صورة مخترعة');
  const httpsLogo=storeHead({businessName:'x',logoUrl:'https://cdn.test/a.png'},{path:'/s/x~uAAAA'});
  assert.match(httpsLogo.tags.join(''),/og:image" content="https:\/\/cdn\.test\/a\.png"/);
});
