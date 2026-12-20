// /store-manifest/<توكن المتجر>: مانيفست الصفحة العامة للمتجر (اسمه وشعاره ولونه) عشان تتحفظ كأيقونة على موبايل الزائر.
// المصدر نسخة البروفايل العام بس (publicMerchantProfiles) — مفيش أي بيانات شغل هنا.
import { tokenToId, storeManifest } from '../../store-manifest.js';

const PROJECT='ala-babk';
const KEY='AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

function val(v){
  if(!v) return null;
  if('stringValue' in v) return v.stringValue;
  if('integerValue' in v) return Number(v.integerValue);
  if('doubleValue' in v) return Number(v.doubleValue);
  if('booleanValue' in v) return v.booleanValue;
  if('nullValue' in v) return null;
  return null;
}
async function loadProfile(id){
  const r=await fetch(`${BASE}/publicMerchantProfiles/${encodeURIComponent(id)}?key=${KEY}`);
  if(!r.ok) return null;
  const d=await r.json();
  const f=d.fields||{},o={id};
  for(const k of Object.keys(f)) o[k]=val(f[k]);
  // الصور بقت في مستند منفصل (publicStoreMedia) — نكمّل اللوجو لو مش موجود في البروفايل
  if(!o.logoUrl){
    try{
      const r2=await fetch(`${BASE}/publicStoreMedia/${encodeURIComponent(id)}?key=${KEY}`);
      if(r2.ok){ const d2=await r2.json(); const f2=d2.fields||{}; if(f2.logoUrl) o.logoUrl=val(f2.logoUrl); }
    }catch(e){}
  }
  return o;
}
const json=body=>new Response(JSON.stringify(body),{headers:{'content-type':'application/manifest+json; charset=utf-8','cache-control':'public, max-age=300'}});

export async function onRequest(context){
  const url=new URL(context.request.url);
  const token=(url.pathname.replace(/^\/store-manifest\/?/,'').split('/').filter(Boolean)[0])||'';
  const id=tokenToId(token);
  let profile=null;
  if(id){ try{ profile=await loadProfile(id); }catch(e){ profile=null; } }
  // لو المتجر مش موجود أو القراءة فشلت: مانيفست عام صالح بدل إيرور، عشان الصفحة تفضل تشتغل.
  return json(storeManifest(profile||{businessName:'على بابك',description:'محلات ومنتجات منطقتك على على بابك'},{token,iconBase:'/store-icon/'}));
}
