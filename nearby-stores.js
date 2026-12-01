// Only explicit location labels created by the picker are matched. No GPS or legacy-address guessing.
const normalize=s=>String(s||'').normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064B-\u065F\u0670]/g,'').trim().toLowerCase();
export function storedLocation(address){
 const m=String(address||'').match(/^المحافظة: ([^|\r\n]+) \| المنطقة: ([^|\r\n]+)(?: \| الحي: ([^|\r\n]+))?(?: \| |$)/);
 return m?{governorate:m[1].trim(),area:m[2].trim(),neighborhood:(m[3]||'').trim()}:null;
}
export function nearbyStores(stores,preference,showAll=false){
 const all=Array.isArray(stores)?stores:[],chosen=!!(preference?.governorate&&preference?.area);
 const matches=chosen?all.filter(m=>{const loc=storedLocation(m.address);return loc&&normalize(loc.governorate)===normalize(preference.governorate)&&normalize(loc.area)===normalize(preference.area)}):[];
 // صارم: العميل يشوف متاجر منطقته بس. من غير منطقة أو من غير تطابق: قايمة فاضية (والصفحة بتوضّح السبب)
 return {stores:showAll?all:matches,matches:matches.length,mode:showAll?'all':!chosen?'unselected':matches.length?'nearby':'none'};
}
