// فحص سريع قبل أي نشر: يفتح الموقع (محلي أو معاينة أو الحي) زي زائر ويتأكد إنه فتح من غير أخطاء.
// تشغيل: node tools/smoke.mjs https://3alababk.com   (أو رابط المعاينة)
// بيفحص: الصفحة بتفتح، مفيش أخطاء JS، كل ملفات JS/CSS بترجع 200، وواجهة التطبيق ظاهرة (شاشة الدخول أو تصفح الزائر بالمتاجر)، ومفيش طلبات فاشلة لملفات الموقع.
// مش بيعمل طلب ولا بيدخل بحساب. فحص الطلب بحساب تجريبي بيتعمل بعده لو اتطلب.
import {chromium} from 'playwright';
const url=process.argv[2]||'https://3alababk.com';
const origin=new URL(url).origin;
const errors=[], badFiles=[];
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:400,height:900}});
p.on('pageerror',e=>errors.push('js: '+String(e.message).slice(0,160)));
p.on('response',r=>{ const u=r.url(); if(u.startsWith(origin)&&r.status()>=400&&!u.endsWith('favicon.ico')) badFiles.push(r.status()+' '+u.replace(origin,'')); });
await p.goto(url,{waitUntil:'load',timeout:45000});
await p.waitForTimeout(6000);
// الواجهة بقت بتفتح للزائر بالمتاجر مش بشاشة دخول، فبنقبل أي واجهة جاهزة: دخول، تصفح زائر، أو محتوى رئيسي.
const shell=await p.evaluate(()=>{
  const shown=id=>{const el=document.getElementById(id);return !!el&&!el.classList.contains('hidden')};
  const main=document.getElementById('mainContent');
  return {
    auth:shown('authScreen'),
    guest:shown('guestScreen'),
    stores:document.querySelectorAll('.g-card').length,
    mainText:(main?main.innerText:'').trim().length,
    loading:shown('loadingScreen')
  };
});
const sw=await p.evaluate(async()=>{ try{ const t=await (await fetch('/sw.js',{cache:'no-store'})).text(); return (t.match(/alababak-services-v\d+/)||[''])[0]; }catch(e){ return ''; } });
await b.close();
const fails=[];
if(errors.length) fails.push('أخطاء JS: '+errors.join(' | '));
if(badFiles.length) fails.push('ملفات فاشلة: '+badFiles.join(', '));
if(!(shell.auth||shell.guest||shell.mainText>200)) fails.push('واجهة الموقع مش ظاهرة: لا شاشة دخول ولا تصفح زائر ولا محتوى'+(shell.loading?' (لسه بيحمّل)':''));
if(!sw) fails.push('sw.js مش بيرد بنسخة كاش');
console.log(JSON.stringify({url,cache:sw,shell,errors:errors.length,badFiles:badFiles.length}));
if(fails.length){ console.error('FAIL\n'+fails.join('\n')); process.exit(1); }
console.log('smoke: ok');
