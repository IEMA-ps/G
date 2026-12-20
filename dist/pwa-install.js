// Native browser install prompt where supported, manual iPhone instructions otherwise.
let deferred;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const button=document.createElement('button');button.id='pwaInstallBtn';button.type='button';button.textContent='ثبّت على بابك على موبايلك';button.style.cssText='position:fixed;bottom:150px;left:max(16px, calc((100vw - 480px)/2 + 16px));z-index:40;max-width:260px;border:1px solid #EAB94F;border-radius:16px;padding:12px 18px;background:#CC3D1B;color:white;font:700 13px "IBM Plex Sans Arabic",sans-serif;box-shadow:0 4px 16px #0003;cursor:pointer';
// صفحات الدخول والتسجيل وتأكيد البريد والتحميل: الفقاعة كانت بتغطي أزرار الدخول وجوجل على الموبايل
// وبتغطي ليبل في فورم التسجيل على الديسكتوب، فبتختفي عليهم وترجع تظهر بعد الدخول.
const coveredScreens=()=>['loadingScreen','authScreen','verifyScreen'].some(id=>{const el=document.getElementById(id);return el&&!el.classList.contains('hidden');});
// لوحات الأدوار (تاجر / مندوب / مسوق / أدمن): الفقاعة كانت بتقعد على نص كروت الأرباح والحضور والمواعيد،
// واللوحات دي فيها شريط سفلي ثابت فمفيش مكان ليها. بتختفي عليها وترجع في المتجر والسلة والحجوزات.
const dashRoute=()=>/^\/(merchant|delivery|marketer|admin)(\/|$)/.test(location.pathname||'');
// زرار «دعم فني» الأخضر والفقاعة دي بيغطوا المحتوى مع بعض على الموبايل: واحد بس يظهر. الفقاعة بتظهر ومعاها ×،
// ولما تتقفل بتختفي أسبوع وزرار الدعم يرجع.
const DISMISS_KEY='alababk.pwaDismissed',WEEK=7*86400000;
const dismissed=()=>{try{return Date.now()-Number(localStorage.getItem(DISMISS_KEY)||0)<WEEK;}catch(e){return false;}};
const close=document.createElement('span');close.textContent='×';close.setAttribute('role','button');close.setAttribute('aria-label','إخفاء');close.style.cssText='margin-inline-start:12px;padding:0 4px;font-size:18px;line-height:1;opacity:.85';
close.addEventListener('click',e=>{e.stopPropagation();try{localStorage.setItem(DISMISS_KEY,String(Date.now()));}catch(_){}refresh();});
button.append(close);
function refresh(){button.hidden=standalone()||coveredScreens()||dashRoute()||dismissed();document.body.classList.toggle('pwa-pill',!button.hidden);}
button.addEventListener('click',async()=>{
 if(deferred){const prompt=deferred;deferred=null;await prompt.prompt();await prompt.userChoice;refresh();return;}
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const panel=document.createElement('dialog');panel.dir='rtl';panel.style.cssText='border:1px solid #EDDFCF;border-radius:20px;padding:24px;max-width:340px;width:calc(100% - 40px);font-family:"IBM Plex Sans Arabic",sans-serif;color:#30251F;background:#FFF8EE';
 const title=document.createElement('h3');title.textContent='تثبيت على بابك';
 const text=document.createElement('p');text.style.cssText='line-height:2;font-size:14px';text.textContent=ios?'افتح الموقع في Safari، اضغط زر المشاركة، وبعدها «إضافة إلى الشاشة الرئيسية»، ثم «إضافة». التطبيق هيفتح من الأيقونة في نافذة مستقلة.':'من قائمة المتصفح اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». لو الخيار مش ظاهر، افتح الموقع في Chrome أو Edge وانتظر اكتمال التحميل. ظهور اختيار التثبيت بيعتمد على المتصفح اللي بتستخدمه.';
 const note=document.createElement('p');note.style.cssText='font-size:12px;line-height:1.8';note.textContent='ده تطبيق ويب، مش ملف APK ولا تنزيل من المتجر. الطلبات وتسجيل الدخول محتاجين إنترنت.';
 const okBtn=document.createElement('button');okBtn.type='button';okBtn.textContent='تمام';okBtn.className='btn btn-primary';okBtn.onclick=()=>panel.close();panel.append(title,text,note,okBtn);document.body.append(panel);panel.addEventListener('close',()=>panel.remove());panel.showModal();
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;refresh();});
window.addEventListener('appinstalled',()=>{deferred=null;button.hidden=true;document.body.classList.remove('pwa-pill');});
document.body.append(button);refresh();
['loadingScreen','authScreen','verifyScreen'].forEach(id=>{const el=document.getElementById(id);if(el)new MutationObserver(refresh).observe(el,{attributes:true,attributeFilter:['class']});});
// التنقل بين المسارات من غير تحميل صفحة جديدة (pushState/popstate) أو تغيّر الدور: الفقاعة تتحسب من جديد.
window.addEventListener('popstate',refresh);
new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['data-role']});
