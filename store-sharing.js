import {linkCodes} from '/store-link-codes.js?v=codes-2';
// الاسم المقروء في الرابط: تحويل عربي→لاتيني بسيط (نفس منطق store-slug.js اللي دالة /area بتستخدمه).
const AR_LATIN={'ا':'a','أ':'a','إ':'a','آ':'a','ب':'b','ت':'t','ث':'th','ج':'g','ح':'h','خ':'kh','د':'d','ذ':'z','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'a','غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','ة':'h','و':'w','ي':'y','ى':'a','ئ':'e','ؤ':'o','ء':'','ـ':''};
export function nameSlug(name){
  const raw=String(name||'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670]/g,'');
  let out='';
  for(const ch of raw){ if(ch>='\u0660'&&ch<='\u0669') out+=String(ch.charCodeAt(0)-0x0660); else if(ch>='\u06f0'&&ch<='\u06f9') out+=String(ch.charCodeAt(0)-0x06f0); else out += (ch in AR_LATIN) ? AR_LATIN[ch] : (/[a-z0-9]/.test(ch) ? ch : '-'); }
  return out.replace(/-+/g,'-').replace(/^-+|-+$/g,'').slice(0,40).replace(/-+$/,'');
}
// Name is decorative; a reversible stable token resolves the exact existing public profile.
export function storeSlug(name){return Array.from(String(name||'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').replace(/-+$/,'')).slice(0,64).join('').replace(/-+$/,'')||'store';}
export function storeToken(id){if(!/^[A-Za-z0-9_-]{1,100}$/.test(id||''))throw Error('invalid-store-id');const uuid=/^merch_([a-f0-9]{8})-([a-f0-9]{4})-([a-f0-9]{4})-([a-f0-9]{4})-([a-f0-9]{12})$/.exec(id);return uuid?'u'+btoa(uuid.slice(1).join('').match(/../g).map(x=>String.fromCharCode(parseInt(x,16))).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''):'i'+btoa(id).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');}
export function tokenStoreId(token){try{if(!/^[ui][A-Za-z0-9_-]+$/.test(token||'')||token.length>140)return null;const raw=atob(token.slice(1).replaceAll('-','+').replaceAll('_','/'));let id;if(token[0]==='u'){if(raw.length!==16)return null;const h=Array.from(raw,c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('');id='merch_'+[h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');}else id=raw;return /^[A-Za-z0-9_-]{1,100}$/.test(id)&&storeToken(id)===token?id:null;}catch{return null;}}
export function publicStoreUrl(m,origin=location.origin){const c=linkCodes(m),readable=nameSlug(m.businessName)||(c.governorate+c.area+c.type);return new URL('/s/'+readable+'~'+storeToken(m.id||m._id),origin).href;}
// نص مشاركة جاهز: الاسم الأول، رمز واحد، والرابط في الآخر
export function shareText(m,url){
  const name=String(m.businessName||'متجر').trim();
  const type=String(m.activityType||'').trim();
  const addr=String(m.address||'');
  const gov=(/المحافظة:\s*([^|]+)/.exec(addr)||[])[1];
  const area=(/المنطقة:\s*([^|]+)/.exec(addr)||[])[1];
  const place=[area,gov].map(x=>String(x||'').trim()).filter(Boolean).join('، ');
  const link=decodeURI(String(url||publicStoreUrl(m))).replace(/^https?:\/\//,'');
  return [name+(type?' — '+type:''), '📍 '+(place||'على بابك'), link].join('\n');
}
// ---------- إعلان المتجر على صفحة فيسبوك (زرار في لوحة الإدارة) ----------
// بوست جاهز: اسم المتجر ونوعه، وصف قصير، ولينك صفحته العامة. الشير بيفتح شير فيسبوك بالنص واللينك —
// نفس أسلوب نشر الوظايف، من غير أي توكن صفحة ولا صلاحيات.
export const AD_DESC_MAX = 140;
const AD_BASE = 'https://3alababk.com';
function adStoreUrl(m){ try{ return publicStoreUrl(m, AD_BASE); }catch(e){ return publicStoreUrl(m); } }
export function adCaption(m, type){
  const name = String((m && m.businessName) || 'متجر').trim();
  const kind = String(type || '').trim();
  const desc = String((m && m.description) || '').replace(/\s+/g, ' ').trim();
  const short = desc.length > AD_DESC_MAX ? desc.slice(0, AD_DESC_MAX).replace(/\s+\S*$/, '') + '…' : desc;
  const addr = String((m && m.address) || '');
  const area = String(((/المنطقة:\s*([^|]+)/.exec(addr) || [])[1]) || '').trim();
  const lines = [name + (kind ? ' — ' + kind : '')];
  if (short) lines.push(short);
  lines.push('اطلبه من على بابك، والتوصيل لحد بابك:');
  lines.push(decodeURI(adStoreUrl(m)));
  lines.push('#على_بابك' + (area ? ' #' + area.replace(/\s+/g, '_') : ''));
  return lines.join('\n');
}
export function adShareUrl(m, type){
  return 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(adStoreUrl(m)) + '&quote=' + encodeURIComponent(adCaption(m, type));
}
export function adPanel(m, esc, type){
  const url = adStoreUrl(m), share = adShareUrl(m, type), text = adCaption(m, type);
  const img = String((m && m.logoUrl) || '').trim();
  const pic = img ? `<div style="text-align:center;margin:10px 0"><img src="${esc(img)}" alt="${esc(m.businessName || 'صورة المتجر')}" style="max-width:170px;max-height:170px;border-radius:16px;object-fit:cover;border:1px solid var(--line,#e5e5e5)"></div>` : '';
  return `<div class="modal-head"><h3><i class="fa-brands fa-facebook" style="color:#1877F2"></i> إعلان المتجر على صفحة فيسبوك</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <p style="font-size:12.5px;color:var(--ink-soft);line-height:1.8;margin:0 0 6px">البوست جاهز: صورة المتجر واسمه ووصفه ولينك صفحته. نزّل الصورة، وانسخ النص، وافتح فيسبوك.</p>
    ${pic}
    <div class="field"><label>نص البوست</label><textarea id="storeAdText" rows="7" style="line-height:1.9">${esc(text)}</textarea></div>
    <p style="font-size:11.5px;color:var(--ink-soft);word-break:break-all;margin:0 0 10px" dir="ltr">${esc(decodeURI(url))}</p>
    <button class="btn btn-primary" type="button" onclick="StoreShare.openFacebook()"><i class="fa-brands fa-facebook"></i> افتح فيسبوك وانشر</button>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <button class="btn btn-ghost btn-sm" style="width:auto;flex:1;min-width:130px" type="button" onclick="StoreShare.copyAd()"><i class="fa-solid fa-copy"></i> انسخ نص البوست</button>
      ${img ? '<button class="btn btn-ghost btn-sm" style="width:auto;flex:1;min-width:130px" type="button" onclick="StoreShare.downloadAdImage()"><i class="fa-solid fa-download"></i> حمّل صورة المتجر</button>' : ''}
      <a class="btn btn-ghost btn-sm" style="width:auto;flex:1;min-width:130px;text-decoration:none" href="${esc(url)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> صفحة المتجر</a>
    </div>
    <p id="storeAdStatus" role="status" style="font-size:12px;line-height:1.8"></p>`;
}
export function storeIdFromLocation(loc){const path=loc.pathname.match(/^\/(?:store|s)\/([^/]+)\/?$/);if(path){const seg=path[1],byTok=tokenStoreId(seg.includes('~')?seg.split('~').at(-1):seg);if(byTok)return byTok;if(!seg.includes('~')&&/^[A-Za-z0-9_-]{1,100}$/.test(seg))return seg;return null;}if(!/^\/store(?:\.html)?\/?$/.test(loc.pathname))return null;const id=new URLSearchParams(loc.search).get('id');return /^[A-Za-z0-9_-]{1,100}$/.test(id||'')?id:null;}
export function qrSvg(url,make=globalThis.qrcode){const qr=make(0,'M');qr.addData(url);qr.make();const n=qr.getModuleCount(),size=n+8;let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))d+=`M${x+4},${y+4}h1v1h-1z`;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="768" height="768" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="${d}" fill="black"/></svg>`;}
export function sharePanel(m,esc){const url=publicStoreUrl(m);return `<div class="modal-head"><h3>رابط المتجر وQR</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div><h3>${esc(m.businessName||'متجر')}</h3><a href="${esc(url)}" dir="ltr" style="display:block;overflow-wrap:anywhere;font-size:13px">${esc(decodeURI(url))}</a><div style="max-width:280px;margin:18px auto;background:white;padding:8px">${qrSvg(url).replace('<svg ','<svg role="img" aria-label="QR لرابط المتجر" style="width:100%;height:auto;display:block" ')}</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" onclick="StoreShare.copy()">نسخ الرابط</button><a class="btn btn-ghost" style="text-decoration:none;text-align:center" href="https://wa.me/?text=${encodeURIComponent(shareText(m))}" target="_blank" rel="noopener">مشاركة على واتساب</a><button class="btn btn-ghost" onclick="StoreShare.copyText()">نسخ نص المشاركة</button><button class="btn btn-ghost" onclick="StoreShare.download()">تحميل QR صورة PNG</button><button class="btn btn-ghost" onclick="StoreShare.print()">طباعة QR</button></div><p id="storeShareStatus" role="status" style="font-size:12px"></p>`;}
// لوحة كود المتجر لوحدها: طباعة أو حفظ صورة أو نسخ الرابط.
export function qrPanel(m,esc){
  const url=publicStoreUrl(m);
  return `<div class="modal-head"><h3>كود المتجر</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div><h3>${esc(m.businessName||'متجر')}</h3><p class="muted" style="font-size:12px">الكود بيفتح صفحة المتجر على موبايل الزبون. اطبعه وحطه في المحل.</p><div style="max-width:300px;margin:14px auto;background:white;padding:8px">${qrSvg(url).replace('<svg ','<svg role="img" aria-label="كود QR للمتجر" style="width:100%;height:auto;display:block" ')}</div><a href="${esc(url)}" dir="ltr" style="display:block;overflow-wrap:anywhere;font-size:12px;text-align:center">${esc(decodeURI(url))}</a><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn btn-primary" onclick="StoreShare.print()">اطبع الكود</button><button class="btn btn-ghost" onclick="StoreShare.download()">احفظه صورة PNG</button><button class="btn btn-ghost" onclick="StoreShare.copy()">انسخ الرابط</button></div><p id="storeShareStatus" role="status" style="font-size:12px"></p>`;
}
export function installStoreShare(){let current,adType='';const status=text=>{const el=document.getElementById('storeShareStatus');if(el)el.textContent=text;};const adStatus=text=>{const el=document.getElementById('storeAdStatus');if(el)el.textContent=text;};globalThis.StoreShare={openAd(m,esc,ui,type){current={...m};adType=type||'';ui.openModal(adPanel(current,esc,adType));},async openFacebook(){const box=document.getElementById('storeAdText');const text=box&&box.value?box.value:adCaption(current,adType);const url=adStoreUrl(current);const w=window.open('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)+'&quote='+encodeURIComponent(text),'_blank');if(!w){adStatus('المتصفح منع فتح النافذة. اسمح بالنوافذ المنبثقة، أو انسخ النص وافتح فيسبوك بنفسك.');return;}adStatus('لو البوست مش ظاهر جاهز، الصق النص المنسوخ في خانة الكتابة.');},async copyAd(){const box=document.getElementById('storeAdText');const text=box&&box.value?box.value:adCaption(current,adType);try{await navigator.clipboard.writeText(text);adStatus('اتنسخ نص البوست. الصقه في فيسبوك.');}catch(e){adStatus('تعذر النسخ التلقائي. حدد النص وانسخه يدويًا.');}},downloadAdImage(){const img=String((current&&current.logoUrl)||'').trim();if(!img){adStatus('المتجر مالوش صورة. ارفع صورة من «تعديل بيانات المتجر» الأول.');return;}const a=document.createElement('a');a.href=img;a.download=storeSlug(current.businessName)+'.png';a.rel='noopener';a.click();adStatus('لو الصورة فتحت في تاب جديد بدل ما تتحمل، اضغط عليها طويل واختار «حفظ الصورة».');},open(m,esc,ui){current={...m};ui.openModal(sharePanel(current,esc));},openQr(m,esc,ui){current={...m};ui.openModal(qrPanel(current,esc));},async send(m){if(m)current={...m};const url=publicStoreUrl(current),text=shareText(current,url);try{if(navigator.share){await navigator.share({title:current.businessName||'متجر',text,url});return 'shared';}}catch(e){if(e&&e.name==='AbortError')return '';}try{await navigator.clipboard.writeText(text);status('المتصفح مش بيدعم المشاركة المباشرة، فنسخنا نص المشاركة والرابط.');return 'copied';}catch(e){status('تعذر النسخ التلقائي. جرّب «اطبع كود المتجر» وانسخ الرابط من هناك.');return '';}},async copy(){try{await navigator.clipboard.writeText(publicStoreUrl(current));status('تم نسخ الرابط.');}catch{status('تعذر النسخ التلقائي. انسخ الرابط الظاهر بالأعلى.');}},async copyText(){try{await navigator.clipboard.writeText(shareText(current));status('تم نسخ نص المشاركة.');}catch{status('تعذر النسخ التلقائي. حدد النص وانسخه يدويًا.');}},async download(){try{const svg=qrSvg(publicStoreUrl(current)),src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const image=new Image();await new Promise((r,j)=>{image.onload=r;image.onerror=j;image.src=src;});const canvas=document.createElement('canvas');canvas.width=canvas.height=1200;canvas.getContext('2d').drawImage(image,0,0,1200,1200);URL.revokeObjectURL(src);const a=document.createElement('a');a.download=storeSlug(current.businessName)+'-qr.png';a.href=canvas.toDataURL('image/png');a.click();status('تم تجهيز صورة QR للتحميل.');}catch{status('تعذر تجهيز الصورة. جرّب الطباعة.');}},print(){const w=window.open('','_blank');if(!w){status('اسمح بفتح نافذة الطباعة ثم جرّب مرة أخرى.');return;}const doc=w.document;doc.title='QR المتجر';doc.documentElement.dir='rtl';const title=doc.createElement('h1');title.textContent=current.businessName||'متجر';const text=doc.createElement('p');text.textContent=decodeURI(publicStoreUrl(current));text.style.cssText='direction:ltr;overflow-wrap:anywhere';const box=doc.createElement('div');box.innerHTML=qrSvg(publicStoreUrl(current));box.style.cssText='width:90mm;max-width:100%;margin:20px auto';const style=doc.createElement('style');style.textContent='body{text-align:center;font:18px sans-serif;padding:12mm}svg{width:100%;height:auto}';doc.head.append(style);doc.body.append(title,box,text);w.focus();w.print();}};}
