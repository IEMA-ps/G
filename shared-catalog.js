// Shared catalog logic. No merchant prices or inventory belong in base records.
export const CATALOG_FIELDS=['sku','title','description','categoryId','unit','barcode','source','rightsConfirmed'];
export function safeKey(value){
 const key=String(value||'').trim();
 if(!/^[A-Za-z0-9_-]{1,64}$/.test(key)) throw Error('كود المنتج لازم يكون حروف إنجليزية أو أرقام أو - أو _، بحد أقصى 64 حرف');
 return key;
}
export function catalogEntry(row,categories){
 const d={};for(const k of CATALOG_FIELDS)d[k]=String(row[k]??'').trim();
 d.sku=safeKey(d.sku);
 if(!d.title||d.title.length>160||d.description.length>1200||!d.unit||d.unit.length>80||d.barcode.length>64||!d.source||d.source.length>300)throw Error('راجع الاسم والوحدة ومصدر البيانات وأطوال الحقول');
 if(!categories.some(c=>c.id===d.categoryId&&c.isActive!==false))throw Error('اختار قسم موجود ومفعّل');
 if(row.rightsConfirmed!==true)throw Error('لازم تأكد إن عندك حق استخدام بيانات المنتجات');
 d.rightsConfirmed=true;return d;
}
export function parseCSV(text){
 text=String(text).replace(/^\uFEFF/,'');
 if(text.length>500000)throw Error('الملف أكبر من الحد المسموح');
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else if(!cell||quoted){quoted=!quoted;}else throw Error('تنسيق CSV غير صحيح');}
  else if(c===','&&!quoted){row.push(cell);cell='';}
  else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}
  else cell+=c;
 }
 if(quoted)throw Error('علامة تنصيص غير مقفولة في الملف');
 row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
 const headers=rows.shift()||[];
 if(new Set(headers).size!==headers.length||headers.some(k=>!CATALOG_FIELDS.includes(k)||k==='rightsConfirmed')||!['title','categoryId','unit','source'].every(k=>headers.includes(k)))throw Error('عناوين الملف المطلوبة: title,categoryId,unit,source (واختياري: sku,description,barcode). من غير sku بيتولد كود تلقائي');
 if(!rows.length||rows.length>300)throw Error('كل دفعة من 1 إلى 300 منتج. الملف فيه '+rows.length+' منتج، قسّمه لملفين أو أكتر.');
 const seen=new Set();return rows.map(values=>{if(values.length!==headers.length)throw Error('عدد الأعمدة مش متساوي');const r=Object.fromEntries(headers.map((h,i)=>[h,values[i]]));r.sku=String(r.sku??'').trim()===''?'':safeKey(r.sku);if(r.sku){if(seen.has(r.sku))throw Error('كود مكرر داخل الملف: '+r.sku);seen.add(r.sku);}return r;});
}
export function offerId(mid,sku){return 'catalog_'+encodeURIComponent(mid)+'_'+safeKey(sku);}
export function offerData(base,mid,price,stock){
 if(!base||base.isActive!==true)throw Error('المنتج مش متاح للتفعيل');
 if(!mid)throw Error('المتجر غير مربوط بالحساب');
 if(String(price).trim()===''||!Number.isFinite(Number(price))||Number(price)<=0||Number(price)>1000000||Math.abs(Number(price)*100-Math.round(Number(price)*100))>0.00001)throw Error('اكتب سعر صحيح أكبر من صفر بحد أقصى منزلتين عشريتين');
 if(String(stock).trim()===''||!Number.isSafeInteger(Number(stock))||Number(stock)<0||Number(stock)>1000000)throw Error('اكتب كمية صحيحة من 0 إلى مليون');
 const id=offerId(mid,base.sku);
 return {id,catalogId:base.sku,catalogVersion:base.version,merchantId:mid,title:base.title,description:base.description,categoryId:base.categoryId,unit:base.unit,barcode:base.barcode,price:Number(price),stock:Number(stock),imageUrl:'',isActive:true,isPopular:false,isNew:true,rating:0,oldPrice:null,discountPercent:0,flashPrice:null,flashEndsAt:null,groupDiscountPercent:0,groupMinParticipants:3};
}
export const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Explicit preview-time mapping from CSV labels/tokens to current active category IDs.
export function mapCatalogRows(rows,mapping,categories){
 return rows.map(row=>{
  const id=mapping[row.categoryId];
  if(!id||!categories.some(c=>c.id===id&&c.isActive!==false))throw Error('اربط كل قسم في الملف بقسم مفعّل في البرنامج');
  const entry=catalogEntry({...row,sku:row.sku||'AUTO',categoryId:id,rightsConfirmed:true},categories);
  if(!row.sku)entry.sku='';
  return entry;
 });
}

// ===== Auto codes: category prefix (1-2 letters) + running number per category, e.g. G-000123 =====
export function normPrefix(v){
 const p=String(v??'').trim().toUpperCase();
 if(!/^[A-Z]{1,2}$/.test(p))throw Error('رمز القسم حرف أو حرفين إنجليزي بس');
 return p;
}
export function formatCode(prefix,n){
 if(!Number.isSafeInteger(n)||n<1||n>999999)throw Error('رقم الكود خرج عن الحد');
 return normPrefix(prefix)+'-'+String(n).padStart(6,'0');
}
// Reserve `count` codes from a category document. Returns the codes and the new counter value to save.
export function reserveCodes(cat,count){
 if(!cat)throw Error('القسم مش موجود');
 const prefix=normPrefix(cat.skuPrefix||'');
 const start=Number.isSafeInteger(cat.skuNext)&&cat.skuNext>=1?cat.skuNext:1;
 const codes=Array.from({length:count},(_,i)=>formatCode(prefix,start+i));
 return {codes,skuNext:start+count};
}
// Prefix map check: every prefix is 1-2 letters and unique (case-insensitive) across all categories.
export function checkPrefixes(map){
 const seen=new Map(),out={};
 for(const [id,v] of Object.entries(map)){
  if(String(v??'').trim()==='')continue;
  const p=normPrefix(v);
  if(seen.has(p))throw Error('الرمز '+p+' مستخدم في أكتر من قسم');
  seen.set(p,id);out[id]=p;
 }
 return out;
}
export const SUGGESTED_PREFIX={'مطاعم ومأكولات':'R','سوبر ماركت':'S','خضار وفاكهة':'V','لحوم ودواجن وأسماك':'M','حلويات ومخبوزات':'D','مشروبات ومياه':'W','صيدلية وعناية':'P','عناية وتجميل':'B','مستلزمات أطفال':'K','مستلزمات منزلية':'H','ورد وهدايا':'F','أدوات مكتبية':'O','مخابز وأفران':'A','مغاسل ومكوجى':'L','ملابس وأزياء':'C','عطور':'E','دعاية وإعلان ومطبوعات':'N','أحذية وحقائب':'Z','إلكترونيات وموبايلات':'T','ساعات ونظارات وإكسسوارات':'X','أجهزة كهربائية':'G','أثاث وديكور':'U'};
export function suggestPrefixes(categories){
 const used=new Set(categories.map(c=>String(c.skuPrefix||'').toUpperCase()).filter(Boolean)),out={};
 for(const c of categories){
  if(c.skuPrefix)continue;
  const p=SUGGESTED_PREFIX[String(c.name||'').trim()];
  if(p&&!used.has(p)){out[c.id]=p;used.add(p);}
 }
 return out;
}
// ===== Old products: plan numbering. Skips products that already have a code, and categories without a prefix or inactive. =====
export function planBackfill(products,categories){
 const cats=new Map(categories.map(c=>[c.id,c])),plan=new Map(),skipped={noPrefix:[],inactive:[]};
 for(const p of [...products].sort((a,b)=>String(a.sku).localeCompare(String(b.sku)))){
  if(p.displayCode)continue;
  const c=cats.get(p.categoryId);
  if(!c||c.isActive===false){skipped.inactive.push(p.sku);continue;}
  if(!c.skuPrefix){skipped.noPrefix.push(p.sku);continue;}
  if(!plan.has(c.id))plan.set(c.id,[]);
  plan.get(c.id).push(p.sku);
 }
 return {plan,skipped};
}
// ===== Demo products: 3 per category, name + unit only (no price) =====
export const DEMO_ITEMS={
 'مطاعم ومأكولات':[['وجبة فراخ مشوية','وجبة'],['ساندوتش كبدة','ساندوتش'],['بيتزا مارجريتا','حبة وسط']],
 'سوبر ماركت':[['أرز أبيض','كيس 1 كجم'],['سكر','كيس 1 كجم'],['زيت عباد الشمس','زجاجة 1 لتر']],
 'خضار وفاكهة':[['طماطم','كجم'],['موز','كجم'],['خيار','كجم']],
 'لحوم ودواجن وأسماك':[['فراخ بيضاء','كجم'],['لحمة مفرومة','كجم'],['سمك بلطي','كجم']],
 'حلويات ومخبوزات':[['كيكة شوكولاتة','قطعة'],['بسبوسة','علبة'],['كوكيز','علبة']],
 'مشروبات ومياه':[['مياه معدنية','زجاجة 1.5 لتر'],['عصير برتقال','علبة 1 لتر'],['شاي','علبة 100 كيس']],
 'صيدلية وعناية':[['فيتامين سي','علبة'],['شاش طبي','لفة'],['كمامات','علبة 50 قطعة']],
 'عناية وتجميل':[['شامبو','زجاجة 400 مل'],['كريم ترطيب','عبوة 100 مل'],['صابون','قطعة']],
 'مستلزمات أطفال':[['حفاضات','عبوة'],['مناديل مبللة','عبوة'],['زجاجة رضاعة','قطعة']],
 'مستلزمات منزلية':[['مكنسة','قطعة'],['منظف أرضيات','زجاجة 1 لتر'],['أكياس قمامة','لفة']],
 'ورد وهدايا':[['بوكيه ورد','بوكيه'],['دبدوب','قطعة'],['كارت إهداء','قطعة']],
 'أدوات مكتبية':[['كراسة','قطعة'],['قلم جاف','علبة 10 أقلام'],['ورق A4','دستة 500 ورقة']],
 'مخابز وأفران':[['عيش بلدي','12 رغيف'],['فطير مشلتت','قطعة'],['عيش توست','كيس']],
 'مغاسل ومكوجى':[['غسيل وكوي قميص','قطعة'],['غسيل بنطلون','قطعة'],['غسيل بطانية','قطعة']],
 'ملابس وأزياء':[['تيشيرت قطن','قطعة'],['بنطلون جينز','قطعة'],['جاكيت','قطعة']],
 'عطور':[['عطر رجالي','زجاجة 100 مل'],['عطر حريمي','زجاجة 100 مل'],['بخور','علبة']],
 'دعاية وإعلان ومطبوعات':[['كروت شخصية','علبة 100 كارت'],['بنر','متر'],['فلاير','100 ورقة']],
 'أحذية وحقائب':[['حذاء رياضي','جوز'],['شنطة ظهر','قطعة'],['شبشب','جوز']],
 'إلكترونيات وموبايلات':[['شاحن موبايل','قطعة'],['سماعة','قطعة'],['باور بانك','قطعة']],
 'ساعات ونظارات وإكسسوارات':[['ساعة يد','قطعة'],['نظارة شمس','قطعة'],['سلسلة','قطعة']],
 'أجهزة كهربائية':[['خلاط','قطعة'],['مكواة','قطعة'],['مروحة','قطعة']],
 'أثاث وديكور':[['كرسي','قطعة'],['ترابيزة صغيرة','قطعة'],['إطار صورة','قطعة']]
};
export function demoItemsFor(cat){
 const list=DEMO_ITEMS[String(cat?.name||'').trim()];
 if(list)return list.map(([title,unit])=>({title,unit}));
 return [1,2,3].map(i=>({title:'منتج تجريبي '+i+' - '+String(cat?.name||'').trim(),unit:'قطعة'}));
}
export function demoEntry(item,categoryId){
 return {title:item.title,unit:item.unit,description:'منتج تجريبي للاختبار',categoryId,barcode:'',source:'بيانات تجريبية للاختبار',rightsConfirmed:true};
}
// Which demo products a category still needs (idempotent): by title, among products flagged isDemo in that category.
export function demoNeeded(cat,products){
 const have=new Set(products.filter(p=>p.isDemo&&p.categoryId===cat.id).map(p=>p.title));
 return demoItemsFor(cat).filter(i=>!have.has(i.title));
}
