// /store-icon/<توكن المتجر>: شعار المتجر زي ما هو (من data: أو رابط https) عشان يبقى أيقونة الصفحة على الموبايل.
import { tokenToId } from '../../store-manifest.js';

const PROJECT='ala-babk';
const KEY='AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const miss=()=>new Response('',{status:404,headers:{'cache-control':'no-store'}});

export async function onRequest(context){
  const url=new URL(context.request.url);
  const token=(url.pathname.replace(/^\/store-icon\/?/,'').split('/').filter(Boolean)[0])||'';
  const id=tokenToId(token);
  if(!id) return miss();
  let logo='';
  try{
    const r=await fetch(`${BASE}/publicMerchantProfiles/${encodeURIComponent(id)}?key=${KEY}`);
    if(r.ok){ const d=await r.json(); logo=String((((d.fields||{}).logoUrl||{}).stringValue)||''); }
    // الصور بقت في مستند منفصل (publicStoreMedia) — لو البروفايل مبقاش فيه لوجو نقراه من هناك
    if(!logo){
      const r2=await fetch(`${BASE}/publicStoreMedia/${encodeURIComponent(id)}?key=${KEY}`);
      if(r2.ok){ const d2=await r2.json(); logo=String((((d2.fields||{}).logoUrl||{}).stringValue)||''); }
    }
  }catch(e){ return miss(); }
  const data=/^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,([A-Za-z0-9+/=]+)$/.exec(logo);
  if(data){
    const bytes=Uint8Array.from(atob(data[2]),c=>c.charCodeAt(0));
    return new Response(bytes,{headers:{'content-type':data[1],'cache-control':'public, max-age=86400'}});
  }
  if(/^https:\/\//.test(logo)){
    try{
      const r=await fetch(logo);
      const ct=r.headers.get('content-type')||'';
      if(r.ok&&/^image\//.test(ct)) return new Response(r.body,{headers:{'content-type':ct,'cache-control':'public, max-age=86400'}});
    }catch(e){}
  }
  return miss();
}
