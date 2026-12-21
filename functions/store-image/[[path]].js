// /store-image/<معرّف المنتج>?v=<بصمة>: صورة المنتج كملف مستقل بكاش طويل.
// قبل كده كانت الصورة بتتبعت base64 جوه /store-data، فكل فتحة متجر كانت بتنزّل الكتالوج كله بصوره.
import { tokenToId } from '../../store-manifest.js';

const PROJECT='ala-babk';
const KEY='AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const miss=()=>new Response('',{status:404,headers:{'cache-control':'no-store'}});
// ملاحظة: مفيش content-type هنا — لو حطيناه فاضي وهو متكرر بعدين في الـspread بيمسح نوع الصورة.
const CACHE={'cache-control':'public, max-age=31536000, immutable'};

export async function onRequest(context){
  const url=new URL(context.request.url);
  const raw=(url.pathname.replace(/^\/store-image\/?/,'').split('/').filter(Boolean)[0])||'';
  if(!raw) return miss();
  // نقبل معرّف المنتج زي ما هو، أو توكن المتجر لو الحاجة اتغيرت بعدين
  const id=/^[A-Za-z0-9_-]{1,100}$/.test(raw)?raw:tokenToId(raw);
  if(!id) return miss();
  let img='';
  try{
    const r=await fetch(`${BASE}/products/${encodeURIComponent(id)}?key=${KEY}`);
    if(!r.ok) return miss();
    const d=await r.json();
    img=String((((d.fields||{}).imageUrl||{}).stringValue)||'');
  }catch(e){ return miss(); }
  const data=/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(img);
  if(data){
    try{
      const bytes=Uint8Array.from(atob(data[2]),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{...CACHE,'content-type':data[1]}});
    }catch(e){ return miss(); }
  }
  if(/^https:\/\//.test(img)) return Response.redirect(img,302);
  return miss();
}
