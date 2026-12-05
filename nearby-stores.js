// Only explicit location labels created by the picker are matched. No GPS or legacy-address guessing.
const normalize=s=>String(s||'').normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064B-\u065F\u0670]/g,'').trim().toLowerCase();
export function storedLocation(address){
 const m=String(address||'').match(/^المحافظة: ([^|\r\n]+) \| المنطقة: ([^|\r\n]+)(?: \| الحي: ([^|\r\n]+))?(?: \| |$)/);
 return m?{governorate:m[1].trim(),area:m[2].trim(),neighborhood:(m[3]||'').trim()}:null;
}
// متجر تابع للموقع (زي متجر الدعاية ومتجر العطور): بيظهر لكل العملاء في كل المحافظات.
export const isSiteStore=m=>!!m&&m.platformStore===true;
export function nearbyStores(stores,preference,showAll=false){
 const all=Array.isArray(stores)?stores:[],chosen=!!(preference?.governorate&&preference?.area);
 const site=all.filter(isSiteStore),local=all.filter(m=>!isSiteStore(m));
 const matches=chosen?local.filter(m=>{const loc=storedLocation(m.address);return loc&&normalize(loc.governorate)===normalize(preference.governorate)&&normalize(loc.area)===normalize(preference.area)}):[];
 // صارم على المتاجر العادية: العميل يشوف متاجر منطقته بس. متاجر الموقع بتتضاف دايمًا في الأول.
 const list=showAll?all:[...site,...matches];
 return {stores:list,matches:matches.length,site:site.length,mode:showAll?'all':!chosen?'unselected':matches.length?'nearby':'none'};
}
