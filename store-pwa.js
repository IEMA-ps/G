// «ضيف المتجر على شاشتك» في صفحة المتجر العامة: للموبايل بس، وبيختفي بعد التثبيت أو لما الزائر يقفله.
// الدوال النقية هنا بتتفحص بـ node --test؛ اللي بيلمس الصفحة بيشتغل من store.html بس.
export const DISMISS_DAYS=30;
const DAY=86400000;

export function installHintState(s){
  const o=s||{};
  if(o.standalone===true||o.installed===true) return 'hidden';
  if(o.mobile!==true) return 'hidden';
  const t=Number(o.dismissedAt)||0;
  const now=Number(o.now)||Date.now();
  if(t&&now-t<DISMISS_DAYS*DAY) return 'hidden';
  return 'show';
}

export function isMobileDevice(ua,maxTouchPoints){
  const s=String(ua||'');
  if(/Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(s)) return true;
  return /Macintosh/.test(s)&&Number(maxTouchPoints||0)>1;
}

export function isIOSDevice(ua){ return /iPad|iPhone|iPod/.test(String(ua||'')); }

export function standaloneNow(win){
  const w=win||globalThis;
  try{
    if(w.navigator&&w.navigator.standalone===true) return true;
    return !!(w.matchMedia&&w.matchMedia('(display-mode: standalone)').matches);
  }catch(e){ return false; }
}

// بيرجّع {refresh, destroy} — التلميح بيظهر جوه العنصر اللي بيتاخد.
export function mountStoreInstall(o){
  const opts=o||{},doc=opts.document||document,win=opts.window||window;
  const box=typeof opts.container==='string'?doc.getElementById(opts.container):opts.container;
  if(!box) return {refresh(){},destroy(){}};
  const key='alababk.storeInstall.'+String(opts.storeId||'store');
  const readDismissed=()=>{ try{ return Number(win.localStorage.getItem(key)||0); }catch(e){ return 0; } };
  const writeDismissed=()=>{ try{ win.localStorage.setItem(key,String(Date.now())); }catch(e){} };
  let deferred=null,installed=false;
  const ua=win.navigator?win.navigator.userAgent:'';
  const mobile=isMobileDevice(ua,win.navigator?win.navigator.maxTouchPoints:0);
  box.innerHTML='';
  const wrap=doc.createElement('div');
  wrap.className='install-hint';
  const btn=doc.createElement('button');
  btn.type='button';
  btn.className='install-btn';
  btn.textContent='ضيف المتجر على شاشتك';
  const close=doc.createElement('button');
  close.type='button';
  close.className='install-close';
  close.setAttribute('aria-label','إخفاء التلميح');
  close.textContent='×';
  wrap.append(btn,close);
  box.append(wrap);
  const refresh=()=>{
    const state=installHintState({standalone:standaloneNow(win),mobile,installed,dismissedAt:readDismissed()});
    box.classList.toggle('hidden',state==='hidden');
  };
  const instructions=()=>{
    const dialog=doc.createElement('dialog');
    dialog.dir='rtl';
    dialog.className='install-dialog';
    const h=doc.createElement('h3'); h.textContent='ضيف '+String(opts.title||'المتجر')+' على شاشتك';
    const p=doc.createElement('p');
    p.textContent=(isIOSDevice(ua)||(/Macintosh/.test(ua)&&Number((win.navigator||{}).maxTouchPoints||0)>1))
      ? 'افتح الصفحة في Safari، اضغط زرار المشاركة، وبعدها «إضافة إلى الشاشة الرئيسية»، وبعدها «إضافة».'
      : 'من قائمة المتصفح (النقط التلاتة) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';
    const note=doc.createElement('p');
    note.className='muted';
    note.textContent='ده اختصار للصفحة على موبايلك، مش تحميل من متجر تطبيقات.';
    const ok=doc.createElement('button');
    ok.type='button'; ok.className='btn primary'; ok.textContent='تمام';
    ok.onclick=()=>dialog.close();
    dialog.append(h,p,note,ok);
    dialog.addEventListener('close',()=>dialog.remove());
    doc.body.append(dialog);
    dialog.showModal();
  };
  btn.onclick=async()=>{
    if(deferred){
      const ev=deferred; deferred=null;
      try{ ev.prompt(); await ev.userChoice; }catch(e){}
      refresh();
      return;
    }
    instructions();
  };
  close.onclick=()=>{ writeDismissed(); refresh(); };
  const onPrompt=e=>{ e.preventDefault(); deferred=e; refresh(); };
  const onInstalled=()=>{ installed=true; writeDismissed(); refresh(); };
  win.addEventListener('beforeinstallprompt',onPrompt);
  win.addEventListener('appinstalled',onInstalled);
  refresh();
  return {refresh,destroy(){ win.removeEventListener('beforeinstallprompt',onPrompt); win.removeEventListener('appinstalled',onInstalled); wrap.remove(); }};
}
