// صفحات الأحياء: تجميع المتاجر الظاهرة للزائر حسب «المحافظة + المنطقة» اللي في عنوان المتجر.
// كل الأرقام هنا محسوبة من بيانات المتاجر نفسها (مفيش أرقام ثابتة ولا تقديرات)، والقواعد نفسها
// اللي تصفح الزوار بيستخدمها (store-visibility.js) عشان الصفحة تطابق اللي الزائر شايفه في الموقع.
import {storedLocation} from './nearby-stores.js';
import {visibleStores, openState, storeTypeLabel, storeLogo, isTestStore, hiddenStoreIds} from './store-visibility.js';
import {idToToken} from './store-manifest.js';
import {nameSlug} from './store-slug.js';

// أقل عدد متاجر عشان الحي ياخد صفحة: حي بمتجر واحد صفحة فاضية ومكررة، وجوجل بيعاقب عليها.
export const MIN_STORES = 2;

// المحافظات بأسماء إنجليزي ثابتة في الرابط (القايمة نفسها اللي في صفحات الوظايف).
export const GOV_SLUGS = {
  'القاهرة':'cairo','الجيزة':'giza','الإسكندرية':'alexandria','الدقهلية':'daqahliya','الشرقية':'sharqia',
  'المنوفية':'menoufia','القليوبية':'qalyubia','البحيرة':'beheira','الغربية':'gharbia','بورسعيد':'portsaid',
  'دمياط':'damietta','الإسماعيلية':'ismailia','السويس':'suez','كفر الشيخ':'kafrelsheikh','الفيوم':'fayoum',
  'بني سويف':'benisuef','المنيا':'minya','أسيوط':'asyut','سوهاج':'sohag','قنا':'qena','الأقصر':'luxor',
  'أسوان':'aswan','البحر الأحمر':'redsea','الوادي الجديد':'newvalley','مطروح':'matrouh',
  'شمال سيناء':'northsinai','جنوب سيناء':'southsinai'
};
const norm = s => String(s||'').normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
export function govSlug(gov){
  const key = norm(gov);
  if(GOV_SLUGS[key]) return GOV_SLUGS[key];
  const byNorm = Object.keys(GOV_SLUGS).find(k => norm(k) === key);
  return byNorm ? GOV_SLUGS[byNorm] : (nameSlug(gov) || 'gov');
}
export function areaSlug(area){ return nameSlug(area) || 'area'; }
export function areaPath(gov, area){ return '/area/' + govSlug(gov) + '/' + areaSlug(area); }

// رابط المتجر العام: نفس شكل روابط التطبيق (/s/<الاسم>~<توكن>) عشان الصفحة والموقع يتكلموا نفس اللغة.
export function storeHref(store){
  try{
    const id = String((store&&(store.id||store._id))||'');
    if(!id) return '';
    const name = nameSlug(store.businessName) || 'store';
    return '/s/' + name + '~' + idToToken(id);
  }catch(e){ return ''; }
}

const typeCounts = stores => {
  const map = new Map();
  for(const s of stores){ const t = String(s.type||'').trim(); if(t) map.set(t, (map.get(t)||0)+1); }
  return [...map.entries()].map(([name,count])=>({name,count}))
    .sort((a,b)=> b.count - a.count || a.name.localeCompare(b.name,'ar'));
};

// كل الأحياء اللي فيها متاجر ظاهرة للزائر، مرتّبة بالأكثر متاجر.
export function groupAreas(profiles, settings, now = Date.now()){
  const stores = visibleStores(profiles, settings);
  const map = new Map();
  for(const s of stores){
    const loc = storedLocation(s.address);
    if(!loc || !loc.governorate || !loc.area) continue; // عنوان مش بصيغة «المحافظة | المنطقة» مالوش حي ننسبه له
    const key = norm(loc.governorate) + '|' + norm(loc.area);
    if(!map.has(key)) map.set(key, {governorate:loc.governorate, area:loc.area, stores:[]});
    const href = storeHref(s);
    if(!href) continue;
    const token = href.split('~').pop();
    map.get(key).stores.push({
      id:String(s.id),
      name:String(s.businessName||'').trim(),
      type:String(storeTypeLabel(s)||'').trim(),
      neighborhood:String(loc.neighborhood||'').trim(),
      open:openState(s, now),
      publishedAt:Number(s.publishedAt)||0,
      logo:storeLogo(s) ? '/store-icon/' + encodeURIComponent(token) : '',
      href
    });
  }
  const areas = [...map.values()].map(a=>{
    a.stores.sort((x,y)=> x.name.localeCompare(y.name,'ar'));
    a.path = areaPath(a.governorate, a.area);
    a.openNow = a.stores.filter(s=>s.open==='open').length;
    a.hoursKnown = a.stores.filter(s=>s.open).length;
    a.types = typeCounts(a.stores);
    a.lastUpdated = a.stores.reduce((m,s)=> Math.max(m, s.publishedAt), 0);
    return a;
  });
  areas.sort((x,y)=> y.stores.length - x.stores.length || x.area.localeCompare(y.area,'ar'));
  // مسار مكرر (حيين بنفس الاسم في نفس المحافظة) مش بنعمل له صفحتين: الأول بالترتيب بس.
  const seen = new Set();
  for(const a of areas){ if(seen.has(a.path)) a.path = a.path + '-' + govSlug(a.governorate) + '-' + seen.size; seen.add(a.path); }
  return areas;
}

// المتجر اللي مسموح إن صفحته تتفهرس في جوجل (وتظهر في خريطة الموقع).
// شرط أشد من «ظاهر للزائر»: لازم يكون منشور بحق — مش تجريبي، مش مخفي، مش مقفول مؤقتًا،
// وليه باقة متسجلة (أو متجر تابع للموقع) واشتراكه مش منتهي. المتجر اللي لسه مش محسوم (مسودة/من غير باقة)
// بيفضل ظاهر للمستخدم لو الأدمن سايبه ظاهر، بس صفحته تفضل noindex لحد ما وضعه يتحدد.
export function indexableStore(profile, settings, now = Date.now()){
  if(!profile || !profile.id) return false;
  if(String(profile.status || '').toUpperCase() !== 'ACTIVE') return false;
  if(isTestStore(profile)) return false;
  if(hiddenStoreIds(settings).has(String(profile.id))) return false;
  if(profile.temporarilyClosed === true) return false;
  const platform = profile.platformStore === true;
  if(!platform && !String(profile.subPlanType || '').trim()) return false;
  const ends = Number(profile.subEndsAt) || 0;
  if(!platform && ends > 0 && ends < now) return false;
  return true;
}

// خريطة الموقع: صفحات الأحياء + صفحات كل المتاجر المسموح بفهرستها (مش المتاجر اللي حيها فيه متجرين بس).
// مخفي/تجريبي/مسودة/مقفول مؤقتًا أو اشتراكه منتهي: مش بيتحط في الخريطة خالص.
export function sitemapEntries(profiles, settings, now = Date.now()){
  const pages = areaPages(groupAreas(profiles, settings, now));
  const areaEntries = pages.map(a=>({path:a.path, lastmod:a.lastUpdated}));
  const seen = new Set();
  const storeEntries = [];
  for(const profile of (profiles||[])){
    const id = String((profile && profile.id) || '');
    if(!id || seen.has(id)) continue;
    seen.add(id);
    if(!indexableStore(profile, settings, now)) continue;
    const href = storeHref(profile);
    if(!href) continue;
    storeEntries.push({path:href, lastmod:Number(profile.publishedAt) || Number(profile.updatedAt) || 0});
  }
  return {areas:areaEntries, stores:storeEntries};
}

// الأحياء اللي ليها صفحة فعلًا.
export function areaPages(areas){ return (areas||[]).filter(a=> a && a.stores.length >= MIN_STORES && a.path); }

// إيجاد الحي من أجزاء الرابط: /area/<gov>/<area>
export function findArea(areas, segments){
  const seg = (segments||[]).map(x=>String(x||'')).filter(Boolean);
  if(seg.length < 2) return null;
  const g = seg[0].toLowerCase(), a = seg[1].toLowerCase();
  return (areas||[]).find(x=> x.path === '/area/' + g + '/' + a) || null;
}

// للمتصفح: هل المنطقة المختارة ليها صفحة؟ (بترجّع مسارها أو '') — بتستخدم نفس قاعدة الحد الأدنى.
export function areaPageLink(stores, location){
  const loc = location || {};
  const gov = norm(loc.governorate), ar = norm(loc.area);
  if(!gov || !ar) return '';
  const inArea = (stores||[]).filter(s=>{
    const l = storedLocation(s.address);
    return l && norm(l.governorate) === gov && norm(l.area) === ar && storeHref(s);
  });
  return inArea.length >= MIN_STORES ? areaPath(loc.governorate, loc.area) : '';
}
