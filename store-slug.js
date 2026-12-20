// تحويل الاسم العربي لشكل لاتيني مقروء في الروابط (اسم المتجر في /s/ واسم الحي في /area/).
// ملف نقي من غير أي استيراد: بيشتغل في المتصفح وفي دالة Cloudflare Pages.
const AR_LATIN={'ا':'a','أ':'a','إ':'a','آ':'a','ب':'b','ت':'t','ث':'th','ج':'g','ح':'h','خ':'kh','د':'d','ذ':'z','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'a','غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','ة':'h','و':'w','ي':'y','ى':'a','ئ':'e','ؤ':'o','ء':'','ـ':''};
export function nameSlug(name){
  const raw=String(name||'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670]/g,'');
  let out='';
  for(const ch of raw){ if(ch>='\u0660'&&ch<='\u0669') out+=String(ch.charCodeAt(0)-0x0660); else if(ch>='\u06f0'&&ch<='\u06f9') out+=String(ch.charCodeAt(0)-0x06f0); else out += (ch in AR_LATIN) ? AR_LATIN[ch] : (/[a-z0-9]/.test(ch) ? ch : '-'); }
  return out.replace(/-+/g,'-').replace(/^-+|-+$/g,'').slice(0,40).replace(/-+$/,'');
}
