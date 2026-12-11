// /s/<اسم>~<توكن>: صفحة المتجر العامة مع وسوم المعاينة (og/twitter) بتاعة المحل نفسه،
// عشان اللينك لما يتبعت على واتساب أو فيسبوك يظهر بشعار المتجر واسمه مش بشعار على بابك.
// الصفحة نفسها هي store.html زي ما هي — بنضيف الوسوم في الهيد بس.
import { tokenToId } from '../../store-manifest.js';

const PROJECT='ala-babk';
const KEY='AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE';
const BASE=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const CACHE='public, max-age=300';

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cut=(s,n)=>{ const t=String(s||'').replace(/\s+/g,' ').trim(); return t.length>n?t.slice(0,n-1).trim()+'…':t; };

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

function previewTags(m, token, pageUrl){
  const name=String(m.businessName||'متجر').trim();
  const desc=cut(m.description||m.address||('صفحة '+name+' على على بابك'), 150);
  const img=new URL('/store-icon/'+encodeURIComponent(token), pageUrl).href;
  const url=pageUrl.href;
  return '<title>'+esc(name)+' | على بابك</title>'
    +'<meta name="description" content="'+esc(desc)+'">'
    +'<meta property="og:type" content="website">'
    +'<meta property="og:site_name" content="على بابك">'
    +'<meta property="og:title" content="'+esc(name)+'">'
    +'<meta property="og:description" content="'+esc(desc)+'">'
    +'<meta property="og:image" content="'+esc(img)+'">'
    +'<meta property="og:image:secure_url" content="'+esc(img)+'">'
    +'<meta property="og:url" content="'+esc(url)+'">'
    +'<meta name="twitter:card" content="summary">'
    +'<meta name="twitter:title" content="'+esc(name)+'">'
    +'<meta name="twitter:description" content="'+esc(desc)+'">'
    +'<meta name="twitter:image" content="'+esc(img)+'">';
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
  if(!id) return new Response(html,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':CACHE}});

  let m=null;
  try{
    const r=await fetch(`${BASE}/publicMerchantProfiles/${encodeURIComponent(id)}?key=${KEY}`);
    if(r.ok){ const d=await r.json(); const f=d.fields||{}; m={businessName:(f.businessName||{}).stringValue||'',description:(f.description||{}).stringValue||'',address:(f.address||{}).stringValue||'',logoUrl:(f.logoUrl||{}).stringValue||''}; }
  }catch(e){ m=null; }
  // مفيش بروفايل عام أو مفيش شعار: بنسيب الصفحة زي ما هي (المتصفح بيعرضها عادي)
  if(!m || !String(m.logoUrl||'').trim()){
    return new Response(html,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':CACHE}});
  }

  const tags=previewTags(m, token, url);
  const out=html.replace(/<title>[^<]*<\/title>/, tags);
  return new Response(out,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':CACHE}});
}
