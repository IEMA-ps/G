// خريطة الموقع: كل صفحة عامة حقيقية بتيجي من البيانات — الوظايف الحية، المتاجر المنشورة، والمناطق.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sitemapUrls, sitemapXml, jobEntries, FIXED_PAGES} from './sitemap-pages.js';
import {areasIndexPage} from './area-public.js';

const NOW=Date.parse('2027-01-01T12:00:00+02:00');
const DAY=86400000;
const P=(area,gov='الجيزة')=>`المحافظة: ${gov} | المنطقة: ${area} | شارع تجربة`;
const store=(id,name,address,extra={})=>({id,businessName:name,status:'ACTIVE',activityType:'مطاعم',address,subPlanType:'ORDERING',subEndsAt:NOW+30*DAY,publishedAt:NOW-5*DAY,...extra});
const profiles=[
  store('merch_aaaa1111-1111-1111-1111-111111111111','متجر ألف',P('الدقي')),
  store('merch_bbbb2222-2222-2222-2222-222222222222','متجر باء',P('الدقي')),          // حي بمتجرين = صفحة حي
  store('merch_cccc3333-3333-3333-3333-333333333333','متجر جيم',P('فيصل')),           // حي بمتجر واحد: مفيش صفحة حي بس صفحة المتجر موجودة
  store('merch_ffff6666-6666-6666-6666-666666666666','متجر مخفي',P('الدقي'))
];
const settings={guestHiddenStores:['merch_ffff6666-6666-6666-6666-666666666666']};
const job=(id,gov,extra={})=>({id,status:'APPROVED',gov,title:'وظيفة '+id,approvedAt:NOW-2*DAY,...extra});

test('الوظايف: كل إعلان حي لوحده + صفحة لكل محافظة فيها وظايف + السعودية لما فيه وظايف', ()=>{
  const jobs=[job('a1','القاهرة'),job('a2','القاهرة'),job('b1','الجيزة'),job('s1','جدة'),job('x1','القاهرة',{status:'PENDING'})];
  const {entries,hasSA}=jobEntries(jobs,NOW);
  const paths=entries.map(e=>e.path);
  assert.deepEqual(paths,['/jobs/a1','/jobs/a2','/jobs/b1','/jobs/s1','/jobs/cairo','/jobs/giza']);
  assert.equal(hasSA,true);
  assert.equal(entries.find(e=>e.path==='/jobs/a1').lastmod,NOW-2*DAY,'تاريخ الاعتماد هو lastmod');
});

test('الوظيفة المنتهية مش في الخريطة', ()=>{
  const jobs=[job('old','القاهرة',{approvedAt:NOW-40*DAY,days:15})];
  assert.deepEqual(jobEntries(jobs,NOW).entries,[],'إعلان منتهي مالهوش صفحة فمالوش مكان');
});

test('خريطة الموقع: صفحات ثابتة + مناطق + كل متجر منشور (حتى اللي حييه متجر واحد) + وظايف', ()=>{
  const jobs=[job('a1','القاهرة')];
  const urls=sitemapUrls({profiles,settings,jobs,now:NOW}).map(u=>u.path);
  for(const p of FIXED_PAGES) assert.ok(urls.includes(p),'صفحة ثابتة: '+p);
  assert.ok(urls.includes('/area/giza/aldqy'),'صفحة الحي');
  assert.equal(urls.some(p=>p.includes('fysl')&&p.startsWith('/area/')),false,'حي بمتجر واحد مالهوش صفحة');
  assert.equal(urls.filter(p=>p.startsWith('/s/')).length,3,'المتاجر المنشورة بس (المخفي مش فيها)');
  assert.ok(urls.includes('/jobs/a1'));
  assert.ok(urls.includes('/jobs/cairo'));
  assert.equal(urls.includes('/jobs/sa'),false,'مفيش قسم سعودية من غير وظايف سعودية');
  assert.equal(new Set(urls).size,urls.length,'مفيش رابط مكرر');
});

test('الـXML: عناوين كاملة + lastmod + بادئة urlset', ()=>{
  const xml=sitemapXml({profiles,settings,jobs:[job('a1','القاهرة')],now:NOW});
  assert.match(xml,/^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml,/<loc>https:\/\/3alababk\.com\/<\/loc>/);
  assert.match(xml,/<loc>https:\/\/3alababk\.com\/area<\/loc>/);
  assert.match(xml,/<loc>https:\/\/3alababk\.com\/area\/giza\/aldqy<\/loc>/);
  assert.match(xml,/<lastmod>2026-12-27<\/lastmod>/,'آخر تعديل المتجر');
  assert.equal((xml.match(/<url>/g)||[]).length,sitemapUrls({profiles,settings,jobs:[job('a1','القاهرة')],now:NOW}).length);
});

test('صفحة كل المناطق: كل حي بلينك HTML حقيقي + عدّاد من البيانات', ()=>{
  const areas=[
    {governorate:'الجيزة',area:'الدقي',path:'/area/giza/aldqy',stores:[1,2]},
    {governorate:'القاهرة',area:'مدينة نصر',path:'/area/cairo/mdyn-nsr',stores:[1,2,3]}
  ];
  const html=areasIndexPage(areas);
  assert.match(html,/<h1>مناطق على بابك<\/h1>/);
  assert.match(html,/href="\/area\/giza\/aldqy"/);
  assert.match(html,/href="\/area\/cairo\/mdyn-nsr"/);
  assert.match(html,/محافظتين · حيين · 5 متاجر/,'عدّ عربي سليم مش أرقام قدام كلمة');
  assert.match(html,/content="index,follow"/);
  assert.match(html,/rel="canonical" href="https:\/\/3alababk\.com\/area"/);
  assert.equal(JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@type'],'CollectionPage');
  assert.match(areasIndexPage([]),/لسه مفيش مناطق/,'صفحة فاضية بتقول الحقيقة مش أرقام مخترعة');
});

// ملف تحقق Search Console لازم يفضل في جذر الموقع بالحرف — جوجل بتشيل الملكية لو اختفى.
test('ملف تحقق جوجل موجود في الجذر بمحتواه الأصلي', async ()=>{
  const {readFileSync, existsSync}=await import('node:fs');
  const name='googledf2ab6742d628e98.html';
  assert.ok(existsSync(name),'الملف لازم يفضل في الريبو');
  const txt=readFileSync(name,'utf8');
  assert.equal(txt,'google-site-verification: '+name,'محتواه سطر واحد بالحرف');
  const rules=readFileSync('_redirects','utf8');
  assert.doesNotMatch(rules,new RegExp('^/'+name.replace(/\./g,'\\.')),'مفيش تحويل يخفيه');
  // تحويل www مش بيشتغل من _redirects في Pages — بيتعمل في الـmiddleware.
  const mw=readFileSync('functions/_middleware.js','utf8');
  assert.match(mw,/www\.3alababk\.com/,'الـmiddleware بيحوّل www');
  const routes=JSON.parse(readFileSync('_routes.json','utf8'));
  assert.ok(routes.include.includes('/'),'الجذر داخل نطاق الدوال عشان التحويل يشتغل عليه');
  assert.ok(routes.include.includes('/'+name),'ملف التحقق داخل نطاق الدوال');
});
