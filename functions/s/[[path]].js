// /s/<اسم>~<توكن>: صفحة المتجر العامة مع وسوم المعاينة (og/twitter) بتاعة المحل.
// مقيّدة بمتجر فريش دلوقتي (PREVIEW_STORES): أي متجر تاني بياخد الصفحة زي ما هي بالحرف.
import { tokenToId } from '../../store-manifest.js';

const PROJECT='ala-babk';
const KEY='AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const CACHE='public, max-age=300';

// المتاجر المسموح لها بمعاينة مخصّصة: صورة جاهزة ١٢٠٠×٦٣٠ فيها الشعار كامل في النص،
// ونبذة ثابتة من غير أي أرقام أو وصف حي (وصف المتجر فيه تليفونات).
const PREVIEW_STORES={
  'merch_03e63741-88a8-4300-8d83-3e5c643af9c5':{image:'/og/aswaq-fresh.png',blurb:'شوف الأصناف والأسعار والعنوان على «على بابك».'},
};

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// نفس الـ301 اللي في _redirects للاسم المقروء (/s/aswaq-fresh). بنعمله هنا كمان عشان الترتيب
// بين _redirects والدوال مش مضمون، فمهما كان الترتيب السلوك مايتغيّرش.
async function aliasTarget(env, origin, pathname){
  try{
    const r=await env.ASSETS.fetch(new URL('/_redirects',origin));
    if(!r.ok) return '';
    const line=(await r.text()).split('\n').map(x=>x.trim()).find(x=>x&&!x.startsWith('#')&&x.split(/\s+/)[0]===pathname);
    if(!line) return '';
    const parts=line.split(/\s+/);
    return parts[2]==='301'?parts[1]:'';
  }catch(e){ return ''; }
}

const plain=html=>new Response(html,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':CACHE}});

function previewTags(name, blurb, image, pageUrl){
  const tags='<title>'+esc(name)+' | على بابك</title>'
    +'<meta name="description" content="'+esc(blurb)+'">'
    +'<meta property="og:type" content="website">'
    +'<meta property="og:site_name" content="على بابك">'
    +'<meta property="og:title" content="'+esc(name)+'">'
    +'<meta property="og:description" content="'+esc(blurb)+'">'
    +'<meta property="og:image" content="'+esc(image)+'">'
    +'<meta property="og:image:width" content="1200">'
    +'<meta property="og:image:height" content="630">'
    +'<meta property="og:url" content="'+esc(pageUrl)+'">'
    +'<meta name="twitter:card" content="summary_large_image">'
    +'<meta name="twitter:title" content="'+esc(name)+'">'
    +'<meta name="twitter:description" content="'+esc(blurb)+'">'
    +'<meta name="twitter:image" content="'+esc(image)+'">';
  return tags;
}

export async function onRequest(context){
  try{
    return await render(context);
  }catch(e){
    // أي خلل في الوسوم مايوقفش صفحة المتجر: بنرجّع الصفحة زي ما هي
    const url=new URL(context.request.url);
    const page=await context.env.ASSETS.fetch(new URL('/store',url.origin));
    return new Response(await page.text(),{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':CACHE}});
  }
}

async function render(context){
  const {request, env}=context;
  const url=new URL(request.url);
  const path=url.pathname.replace(/^\/s\/?/,'').replace(/\/+$/,'');

  // /s/<اسم> من غير توكن: 301 لنفس اللينك بالتوكن (زي _redirects)
  if(path && !path.includes('~')){
    const target=await aliasTarget(env, url.origin, url.pathname);
    if(target) return new Response(null,{status:301,headers:{location:target,'cache-control':CACHE}});
  }

  const page=await env.ASSETS.fetch(new URL('/store',url.origin));
  if(!page.ok) return page;
  const html=await page.text();

  const token=path.includes('~')?path.split('~').pop():'';
  const id=tokenToId(token);
  const conf=id?PREVIEW_STORES[id]:null;
  if(!conf) return plain(html);   // أي متجر تاني: الصفحة زي ما هي

  let name='';
  try{
    const r=await fetch(`${BASE}/publicMerchantProfiles/${encodeURIComponent(id)}?key=${KEY}`);
    if(r.ok){ const d=await r.json(); name=String((((d.fields||{}).businessName||{}).stringValue)||'').trim(); }
  }catch(e){ name=''; }
  if(!name) return plain(html);

  const image=new URL(conf.image,url.origin).href;
  const out=html.replace(/<title>[^<]*<\/title>/, previewTags(name, conf.blurb, image, url.href));
  return new Response(out,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':CACHE}});
}
