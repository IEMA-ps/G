// موديولات التاجر/المسوّق/الأدمن بقت تتحمّل عند الطلب، والسلوك زي ما هو.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync('./index.html','utf8')+readFileSync('./app.js','utf8')+readFileSync('./marketer-panel.js','utf8')+readFileSync('./delivery-panel.js','utf8')+readFileSync('./merchant-panel.js','utf8');
const sw=readFileSync('./sw.js','utf8');
const lead=readFileSync('./lead-list.js','utf8');

// 1) مفيش استيراد ثابت
for (const f of ['shared-catalog-ui.js','marketer-tools.js','lead-list.js'])
  assert.ok(!new RegExp("^import[^\\n]*'\\/"+f.replace('.','\\.')+"'",'m').test(src), f+' لسه متستورد ثابت');

// 2) لودر واحد لكل واحد وبيتحفظ بعد أول مرة
assert.ok(/let SharedCatalog=null, _catalogLoading=null;/.test(src) && /function ensureCatalog\(\)\{/.test(src), 'لودر الكتالوج');
assert.ok(/let MarketerToolsMod=null, MarketerTools=null, _mkToolsLoading=null;/.test(src) && /function ensureMarketerTools\(\)\{/.test(src), 'لودر أدوات المسوّق');
assert.ok(/let LeadList=null, _leadsLoading=null;/.test(src) && /function ensureLeadList\(\)\{/.test(src), 'لودر الليدز');
assert.ok(/if\(SharedCatalog\) return Promise\.resolve\(SharedCatalog\);/.test(src), 'الكتالوج مش بيتحمّل مرتين');
assert.ok(/if\(MarketerToolsMod\) return Promise\.resolve\(MarketerToolsMod\);/.test(src), 'أدوات المسوّق مش بتتحمّل مرتين');
assert.ok(/if\(LeadList\) return Promise\.resolve\(LeadList\);/.test(src), 'الليدز مش بيتحمّل مرتين');

// 3) ثابت مجموعة الليدز مطابق للموديول (بدل تحميله عشان قيمة واحدة)
{
  const exported=lead.match(/export const LEADS_COLLECTION = '([^']+)'/)[1];
  assert.ok(src.includes(`const LEADS_COLLECTION='${exported}';`), 'اسم مجموعة الليدز متطابق');
  assert.ok(/collection\(db,LEADS_COLLECTION\)/.test(src), 'الاشتراك بيستخدم الثابت المحلي');
}

// 4) كل استخدام محروس
assert.ok(/SharedCatalog\? `/.test(src), 'الكتالوج محروس في شاشة التاجر');
assert.ok(/if\(!LeadList\) return `/.test(src), 'تاب الليدز محروس');
assert.ok(/if\(!LeadList\)\{ ensureLeadList\(\)\.then\(\(\)=>AdminLeads\.paint\(\)\); return; \}/.test(src), 'إعادة رسم الليدز بعد التحميل');
assert.ok(/MarketerToolsMod&&MarketerToolsMod\.renderMarketerGrowth\?MarketerToolsMod\.renderMarketerGrowth/.test(src), 'أدوات المسوّق محروسة في لوحة المسوّق');

// 5) التريجر على التابات الصح
assert.ok(/\(S\.tab==='m_products'\|\|S\.tab==='a_products'\) && !SharedCatalog\) ensureCatalog\(\)/.test(src), 'الكتالوج بيتحمّل مع تاب المنتجات');
assert.ok(/\(S\.tab==='mk_dashboard'\|\|S\.tab==='mk_tools'\) && !MarketerToolsMod\) ensureMarketerTools\(\)/.test(src), 'أدوات المسوّق مع تاباته');
assert.ok(/S\.tab==='a_mk_all_leads' && !LeadList\) ensureLeadList\(\)/.test(src), 'الليدز مع تابها');

// 6) مش في التحميل المسبق، ونسخة الكاش مرفوعة
for (const f of ['/shared-catalog-ui.js','/marketer-tools.js','/lead-list.js'])
  assert.ok(!sw.includes("'"+f+"'"), f+' لسه في SHELL');
assert.ok(/const CACHE='alababak-services-v[3-9][0-9][0-9]'/.test(sw), 'نسخة الكاش مرفوعة');
console.log('PASS الكتالوج المشترك وأدوات المسوّق وليدز المسوقين بيتحملوا عند الطلب، ثابت الليدز متطابق، ومش في الكاش المسبق');
