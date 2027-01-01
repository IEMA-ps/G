// /store-data/<توكن المتجر>: المنتجات والتصنيفات والإعدادات اللي صفحة المتجر العامة بتعرضها للزائر.
// كل حاجة من مصادر حقيقية: المنتجات المتاحة بس (نفس شرط القواعد للزائر)، التصنيفات باسمها، والإعدادات العامة.
import { tokenToId } from '../../store-manifest.js';
import { orderableProfile } from '../../storefront.js';
import { isBasmaStore, basmaStoreProducts, storeVisibleProducts } from '../../basma-store.js';
import { productImageUrl } from '../../store-images.js';

const PROJECT='ala-babk';
const KEY='AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const MAX_PRODUCTS=60;

const json=(body,status)=>new Response(JSON.stringify(body),{status:status||200,headers:{'content-type':'application/json; charset=utf-8','cache-control':'public, max-age=60'}});

function val(v){
  if(!v) return null;
  if('stringValue' in v) return v.stringValue;
  if('integerValue' in v) return Number(v.integerValue);
  if('doubleValue' in v) return Number(v.doubleValue);
  if('booleanValue' in v) return v.booleanValue;
  if('nullValue' in v) return null;
  if('arrayValue' in v) return (v.arrayValue.values||[]).map(val);
  if('mapValue' in v) return map(v.mapValue.fields||{});
  return null;
}
function map(fields){ const o={}; for(const k of Object.keys(fields)) o[k]=val(fields[k]); return o; }
// بصمة قصيرة للصورة (djb2) عشان لينك الصورة يتغير لو الصورة اتغيرت، والكاش يفضل آمن سنة كاملة.
function hash8(str){
  let h=5381;
  for(let i=0;i<str.length;i++){ h=((h<<5)+h+str.charCodeAt(i))|0; }
  return (h>>>0).toString(36);
}

async function getDoc(path){
  const r=await fetch(`${BASE}/${path}?key=${KEY}`);
  if(!r.ok) return null;
  const d=await r.json();
  return map(d.fields||{});
}

async function listDocs(path,pageSize){
  const r=await fetch(`${BASE}/${path}?key=${KEY}&pageSize=${pageSize||100}`);
  if(!r.ok) return [];
  const d=await r.json();
  return (d.documents||[]).map(x=>({...map(x.fields||{}),id:String(x.name||'').split('/').pop()}));
}

async function productsOf(mid){
  const q={structuredQuery:{from:[{collectionId:'products'}],where:{compositeFilter:{op:'AND',filters:[
    {fieldFilter:{field:{fieldPath:'merchantId'},op:'EQUAL',value:{stringValue:mid}}},
    {fieldFilter:{field:{fieldPath:'isActive'},op:'EQUAL',value:{booleanValue:true}}}]}},limit:MAX_PRODUCTS}};
  const r=await fetch(`${BASE}:runQuery?key=${KEY}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(q)});
  if(!r.ok) return [];
  const rows=await r.json();
  if(!Array.isArray(rows)) return [];
  return rows.filter(x=>x&&x.document).map(x=>{
    const p=map(x.document.fields||{});
    const img=String(p.imageUrl||'');
    const pid=String(x.document.name||'').split('/').pop();
    return {
      id:pid,
      title:String(p.title||''),
      price:Number(p.price)||0,
      oldPrice:Number(p.oldPrice)||0,
      flashPrice:Number(p.flashPrice)||0,
      flashEndsAt:Number(p.flashEndsAt)||0,
      categoryId:String(p.categoryId||''),
      // designId لازم يفضل في الرد: storeVisibleProducts بتشيل منتجات التصميمات (design_*) من أي متجر
      // غير بصمة. من غير الحقل ده الفلتر مكان بيشتغل، فكانت هوديهات وتيشيرتات بصمة بتظهر في متجر فكرة.
      designId:String(p.designId||''),
      garmentType:String(p.garmentType||''),
      // الصور بقت ملف مستقل (/store-image) بدل base64 جوه الرد: الرد خفيف، والصورة بتتكاش سنة
      // وبتتحمّل بس للكروت الظاهرة (loading=lazy). البصمة في اللينك بتتغير لو التاجر غيّر الصورة.
      // /store-image بيغطي data URL من نوع png/jpeg/webp؛ أي صيغة تانية بترجع لملف مضغوط لو موجود.
      imageUrl:img.startsWith('https://')?img:(/^data:image\/(png|jpeg|webp);base64,/.test(img)?`/store-image/${pid}?v=${hash8(img)}`:productImageUrl(img,pid)),
      soldCount:Number(p.soldCount)||0,
      // الخيارات (أحجام/أوزان): بنبعت الاسم والسعر بس — الزائر بيشوف «من كام».
      options:(Array.isArray(p.options)?p.options:[])
        .filter(o=>o&&String(o.label||'').trim()!==''&&Number(o.price)>0)
        .map(o=>({label:String(o.label).slice(0,28), price:Number(o.price)||0})),
      createdAt:Date.parse(x.document.createTime||'')||0
    };
  });
}

// متجر «بصمة»: منتجاته هي تصميمات المصممين المعتمدة (مجموعة designs) مش منتجات عادية.
// القواعد بتسمح للزائر يقرا التصميم المعتمد، فبنقراه هنا بنفس مفتاح الموقع.
async function approvedDesigns(){
  const q={structuredQuery:{from:[{collectionId:'designs'}],where:{fieldFilter:{field:{fieldPath:'status'},op:'EQUAL',value:{stringValue:'APPROVED'}}},limit:MAX_PRODUCTS}};
  const r=await fetch(`${BASE}:runQuery?key=${KEY}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(q)});
  if(!r.ok) return [];
  const rows=await r.json();
  if(!Array.isArray(rows)) return [];
  return rows.filter(x=>x&&x.document).map(x=>({...map(x.document.fields||{}),id:String(x.document.name||'').split('/').pop()}));
}

export async function onRequest(context){
  const url=new URL(context.request.url);
  const token=(url.pathname.replace(/^\/store-data\/?/,'').split('/').filter(Boolean)[0])||'';
  const id=tokenToId(token);
  if(!id) return json({ok:false,orderable:false,reason:'bad-token',products:[],categories:[],settings:{}});
  try{
    const profile=await getDoc(`publicMerchantProfiles/${encodeURIComponent(id)}`);
    // بوابة الطلب: صفحة تعريفية أو محل موقوف مؤقتًا مش بتستقبل طلبات، فمش بنجيب لها منتجات
    // ولا إعدادات دفع ولا أقسام. كده الصفحة مستحيل توعد بطلب مش هيتنفّذ.
    const orderable=orderableProfile(profile,Date.now());
    // متجر بصمة: منتجاته = تصميمات المصممين المعتمدة
    const basma = orderable && isBasmaStore(profile);
    const [products,categories,settings]=orderable
      ? await Promise.all([
          basma ? approvedDesigns().then(list=>basmaStoreProducts(list).map(p=>({...p, imageUrl:(String(p.imageUrl||'').length<=20000?String(p.imageUrl||''):'')}))) : productsOf(id),
          // التصنيفات بقت مقروءة للزائر في v69؛ قبل كده بترجع 403 وبنسيبها فاضية
          listDocs('categories',200),
          getDoc('settings/app')
        ])
      : [[],[],{}];
    // منتجات التصميمات بتظهر في متجر بصمة بس — فكرة بتعرض منتجاتها العادية بس
    const shownProducts = basma ? products : storeVisibleProducts(products, {basma:false});
    // أقسام التصميمات (هودي/تيشيرتات) مكانها متجر بصمة: مش بنبعتهم لمتجر تاني عشان مايظهرش قسم فاضي.
    const DESIGN_CATS=new Set(['cat_designs_hoodie','cat_designs_tshirt']);
    const cats=(categories||[]).filter(c=>c&&c.isActive!==false&&(basma||!DESIGN_CATS.has(String(c.id||'')))).map(c=>({id:String(c.id||''),name:String(c.name||''),emoji:String(c.iconEmoji||c.emoji||'')}));
    return json({
      ok:true,
      orderable,
      profile:profile?{businessName:profile.businessName||'',activityType:profile.activityType||'',temporarilyClosed:profile.temporarilyClosed===true,description:profile.description||'',openTime:profile.openTime||'',closeTime:profile.closeTime||''}:null,
      products:orderable?shownProducts:[],
      categories:orderable?cats:[],
      settings:orderable?{defaultDeliveryFee:Number((settings||{}).defaultDeliveryFee)||0,multiStoreDeliveryDiscountPercent:Number((settings||{}).multiStoreDeliveryDiscountPercent)||0}:{},
      serverTime:Date.now()
    });
  }catch(e){
    // لو قراءة الداتا فشلت، الصفحة تفضل شغالة من غير واجهة المنتجات
    return json({ok:false,orderable:false,reason:'read-failed',products:[],categories:[],settings:{}});
  }
}
