// آخر قايمة متاجر ظاهرة: بنخزنها محليًا عشان الرئيسية تفتح فورًا، وبعدها بنستبدلها بالبيانات الطازة.
// القايمة دي مؤقتة: عمرها محدود، وبنسقط أي متجر اتشال أو اتخفي أول ما التحديث يوصل.
const KEY = 'alababak:stores:v1';
export const MAX_AGE_MS = 12 * 60 * 60 * 1000; // ١٢ ساعة
export const MAX_STORES = 40;
// الحقول اللي الكارد محتاجها بس — مش بنخزن أي بيانات شغل.
const KEEP = ['id','businessName','activityType','logoUrl','coverUrl','coverMobileUrl','address','status','platformStore','isTest','openTime','closeTime','rating','prepMinutes','isServiceProvider','autoReply'];

export function slim(list){
  return (Array.isArray(list) ? list : []).filter(m => m && m.id).slice(0, MAX_STORES).map(m => {
    const o = {};
    for (const k of KEEP) if (m[k] !== undefined) o[k] = m[k];
    return o;
  });
}

export function saveStores(list, store){
  try{
    if(!store || !store.setItem) return false;
    const rows = slim(list);
    if(!rows.length){ store.removeItem(KEY); return false; }
    store.setItem(KEY, JSON.stringify({at: Date.now(), rows}));
    return true;
  }catch(e){ return false; }
}

export function loadStores(store, now = Date.now(), maxAge = MAX_AGE_MS){
  try{
    if(!store || !store.getItem) return [];
    const raw = store.getItem(KEY);
    if(!raw) return [];
    const parsed = JSON.parse(raw) || {};
    const at = Number(parsed.at) || 0;
    if(!at || now - at > maxAge || now < at) return [];
    return slim(parsed.rows);
  }catch(e){ return []; }
}

export function clearStores(store){
  try{ if(store && store.removeItem) store.removeItem(KEY); }catch(e){}
}
