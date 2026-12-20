import { GOVERNORATES } from './egypt-locations-data.js?v=eg-1';
export { GOVERNORATES };
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export const normalize=s=>String(s||'').normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064B-\u065F\u0670]/g,'').toLowerCase().trim();
// مراكز المحافظات التقريبية (خطوط الطول والعرض لمركز المحافظة) — بتستخدم في زرار «استخدم موقعي»
// بس لتحديد أقرب محافظة، وبعدها العميل بيختار منطقته من الليستة. مفيش أي خدمة تحديد موقع خارجية.
export const GOV_CENTERS=[
 {name:'القاهرة',lat:30.0444,lng:31.2357},{name:'الجيزة',lat:30.0131,lng:31.2089},
 {name:'الإسكندرية',lat:31.2001,lng:29.9187},{name:'الدقهلية',lat:31.0409,lng:31.3785},
 {name:'البحر الأحمر',lat:27.2579,lng:33.8116},{name:'البحيرة',lat:31.0341,lng:30.4682},
 {name:'الفيوم',lat:29.3084,lng:30.8428},{name:'الغربية',lat:30.7865,lng:31.0004},
 {name:'الإسماعيلية',lat:30.5965,lng:32.2715},{name:'المنوفية',lat:30.5540,lng:31.0100},
 {name:'المنيا',lat:28.0871,lng:30.7618},{name:'القليوبية',lat:30.4596,lng:31.1837},
 {name:'الوادي الجديد',lat:25.4390,lng:30.5586},{name:'السويس',lat:29.9668,lng:32.5498},
 {name:'أسوان',lat:24.0889,lng:32.8998},{name:'أسيوط',lat:27.1809,lng:31.1837},
 {name:'بني سويف',lat:29.0661,lng:31.0994},{name:'بورسعيد',lat:31.2653,lng:32.3019},
 {name:'دمياط',lat:31.4165,lng:31.8133},{name:'الشرقية',lat:30.5877,lng:31.5020},
 {name:'جنوب سيناء',lat:28.2410,lng:33.6222},{name:'كفر الشيخ',lat:31.1107,lng:30.9388},
 {name:'مطروح',lat:31.3543,lng:27.2373},{name:'الأقصر',lat:25.6872,lng:32.6396},
 {name:'قنا',lat:26.1551,lng:32.7160},{name:'شمال سيناء',lat:31.1316,lng:33.7984},
 {name:'سوهاج',lat:26.5591,lng:31.6957}
];
// أقرب محافظة لإحداثيات: مسافة تقريبية بالميل (كافية للمقارنة بين محافظات).
export function nearestGovernorate(lat,lng){
 const y=Number(lat),x=Number(lng);
 if(!isFinite(y)||!isFinite(x)||Math.abs(y)>90||Math.abs(x)>180) return '';
 let best='',bestD=Infinity;
 for(const g of GOV_CENTERS){
  const dy=(g.lat-y)*111, dx=(g.lng-x)*111*Math.cos(y*Math.PI/180), d=dy*dy+dx*dx;
  if(d<bestD){bestD=d;best=g.name;}
 }
 return best;
}
export function findAreas(governorate,query=''){
 const gov=GOVERNORATES.find(g=>g.name===governorate),q=normalize(query);
 return (gov?.areas||[]).filter(a=>!q||[a.name,...a.aliases].some(n=>normalize(n).includes(q)));
}
export function areaOptions(gov,query='',selected=''){
 return '<option value="">اختار المدينة أو المنطقة</option>'+findAreas(gov,query).map(a=>`<option value="${esc(a.name)}" ${a.name===selected?'selected':''}>${esc(a.name)}</option>`).join('')+'<option value="__other__">منطقة أخرى، اكتبها</option>';
}
// Lists help enter an address. They do not promise service, delivery or coverage.
// Pickers rendered with {hood:true} also ask for the neighborhood. It is mandatory whenever a location is chosen.
const HOOD=new Set();
export function locationPicker(prefix,{required=false,hood=false}={}){
 if(!/^[A-Za-z][A-Za-z0-9]*$/.test(prefix))throw Error('invalid-location-prefix');
 if(hood)HOOD.add(prefix);else HOOD.delete(prefix);
 return `<fieldset class="location-picker" data-location="${prefix}"><legend>${hood?'المحافظة والمنطقة والحي':'المحافظة والمنطقة'}${required?'':' (اختياري)'}</legend><div class="field"><label for="${prefix}Gov">المحافظة</label><select id="${prefix}Gov" ${required?'required':''} onchange="EgyptLocations.changeGovernorate('${prefix}')"><option value="">اختار المحافظة</option>${GOVERNORATES.map(g=>`<option value="${esc(g.name)}">${esc(g.name)}</option>`).join('')}</select></div><div class="field"><label for="${prefix}Search">ابحث عن مدينة أو منطقة</label><input id="${prefix}Search" type="search" disabled oninput="EgyptLocations.search('${prefix}')" placeholder="اكتب جزءًا من اسم المنطقة" autocomplete="off"></div><div class="field"><label for="${prefix}Area">المدينة / المنطقة</label><select id="${prefix}Area" disabled ${required?'required':''} onchange="EgyptLocations.changeArea('${prefix}')">${areaOptions('')}</select><p id="${prefix}Count" class="location-note" role="status">اختار المحافظة أولًا.</p></div><div class="field" id="${prefix}OtherField" hidden><label for="${prefix}Other">اسم المنطقة غير الموجودة</label><input id="${prefix}Other" maxlength="120" disabled></div>${hood?`<div class="field"><label for="${prefix}Hood">الحي (إجباري)</label><input id="${prefix}Hood" maxlength="60" placeholder="مثال: الحي السابع" autocomplete="off"></div>`:''}<p class="location-note">هتلاقي المدن والأحياء الرئيسية هنا، بس ممكن بعض القرى والنجوع ما تكونش موجودة. اختيار المنطقة مش تأكيد إن التوصيل متاح فيها.</p><p id="${prefix}Error" class="password-error" role="alert"></p></fieldset>`;
}
export function installLocations(target=window,doc=document){
 const el=id=>doc.getElementById(id);
 const api={
 changeGovernorate(p){const gov=el(p+'Gov').value;el(p+'Search').value='';el(p+'Search').disabled=!gov;el(p+'Area').disabled=!gov;el(p+'Area').innerHTML=areaOptions(gov);el(p+'Count').textContent=gov?`${findAreas(gov).length} مدينة ومنطقة متاحة. تقدر تختار «منطقة أخرى» لو مش موجودة.`:'اختار المحافظة أولًا.';api.changeArea(p);},
 search(p){const gov=el(p+'Gov').value,q=el(p+'Search').value,current=el(p+'Area').value;el(p+'Area').innerHTML=areaOptions(gov,q,current);el(p+'Count').textContent=`${findAreas(gov,q).length} نتيجة. لو مش موجودة، اختار «منطقة أخرى، اكتبها».`;api.changeArea(p);},
 changeArea(p){const other=el(p+'Area').value==='__other__';el(p+'OtherField').hidden=!other;el(p+'Other').disabled=!other;el(p+'Error').textContent='';},
 read(p,{required=false}={}){const gov=el(p+'Gov')?.value||'',selected=el(p+'Area')?.value||'',other=el(p+'Other')?.value.trim()||'';let area=selected==='__other__'?other:selected;let error='';if(/[|\r\n]/.test(area))error='اكتب اسم المنطقة بدون فواصل رأسية أو أسطر جديدة.';if(required||gov||selected){if(error){}else if(!GOVERNORATES.some(g=>g.name===gov))error='اختار المحافظة.';else if(!area)error=selected==='__other__'?'اكتب اسم المنطقة.':'اختار المدينة أو المنطقة.';else if(selected!=='__other__'&&!findAreas(gov).some(a=>a.name===selected))error='راجع المنطقة التابعة للمحافظة.';}let neighborhood='';if(HOOD.has(p)){neighborhood=(el(p+'Hood')?.value||'').replace(/\s+/g,' ').trim();if(!error&&(required||gov||selected)){if(neighborhood.length<2)error='اكتب الحي.';else if(neighborhood.length>60||/[|\r\n]/.test(neighborhood))error='اكتب اسم الحي بدون فواصل رأسية، حتى ٦٠ حرف.';}}if(el(p+'Error'))el(p+'Error').textContent=error;if(error)throw Error(error);return HOOD.has(p)?{governorate:gov,area,neighborhood}:{governorate:gov,area};},
 address(p,details=''){const loc=api.read(p);const original=String(details||'').trim();const text=loc.governorate?original.replace(/^المحافظة: [^|\r\n]+ \| المنطقة: [^|\r\n]+(?: \| الحي: [^|\r\n]+)?(?: \| |$)/,''):original;return loc.governorate?`المحافظة: ${loc.governorate} | المنطقة: ${loc.area}${loc.neighborhood?' | الحي: '+loc.neighborhood:''}${text?' | '+text:''}`:text;}
 };
 target.EgyptLocations=api;return api;
}
