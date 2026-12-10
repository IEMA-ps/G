// مانيفست صفحة المتجر العامة (/s/<اسم>~<توكن>) + تحويل التوكن لمعرّف المتجر.
// ملف نقي من غير أي استيراد: بيشتغل في المتصفح (store.html) وفي دالة Cloudflare Pages.
// لازم يفضل متوافق مع storeToken/tokenStoreId في store-sharing.js، وفيه تست بيتأكد من كده.

function b64urlDecode(t){ return atob(t.replaceAll('-','+').replaceAll('_','/') + '='.repeat((4-(t.length%4))%4)); }
function b64urlEncode(s){ return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''); }

export function idToToken(id){
  if(!/^[A-Za-z0-9_-]{1,100}$/.test(id||'')) throw Error('invalid-store-id');
  const uuid=/^merch_([a-f0-9]{8})-([a-f0-9]{4})-([a-f0-9]{4})-([a-f0-9]{4})-([a-f0-9]{12})$/.exec(id);
  return uuid ? 'u'+b64urlEncode(uuid.slice(1).join('').match(/../g).map(x=>String.fromCharCode(parseInt(x,16))).join('')) : 'i'+b64urlEncode(id);
}

export function tokenToId(token){
  if(typeof token!=='string'||!/^[ui][A-Za-z0-9_-]{1,140}$/.test(token)) return null;
  try{
    const raw=b64urlDecode(token.slice(1));
    let id;
    if(token[0]==='u'){
      if(raw.length!==16) return null;
      const h=Array.from(raw,c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('');
      id='merch_'+[h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');
    } else id=raw;
    return /^[A-Za-z0-9_-]{1,100}$/.test(id)&&idToToken(id)===token ? id : null;
  }catch{ return null; }
}

// لون المتجر: لون ثابت لكل نشاط، وافتراضي لون على بابك. المتجر ملوش إعداد لون لحد دلوقتي.
export const BRAND_COLOR='#C9401D';
const TYPE_COLORS={
  'حلاقة رجالي':'#1F6F5C','صالون تجميل وميك أب':'#A93B6B','مدرسين':'#2C5FA8','عيادات':'#1B7FA6',
  'صيانة منزلية':'#B4622A','تدريب بدني شخصي':'#2F6B3A','تنظيف منازل':'#2A6E8F','غسيل سجاد وكنب':'#2A6E8F',
  'نقل أثاث وونش':'#6B4E2A','صيانة سيارات':'#3A4A5A','غسيل سيارات متنقل':'#1F5F73','تصوير':'#6A3F8F',
  'تنظيم حفلات':'#B5352E','رعاية أطفال وكبار':'#7A4E9E','بيطري وخدمات حيوانات':'#3F6B4A','أكاديميات رياضية':'#1F5E8C',
  'دعاية وإعلان ومطبوعات':'#7A3B2E','عطور':'#8A3B6B','سوبر ماركت':'#2F6B3A','مطاعم':'#B5352E'
};
export function storeColor(activityType){ return TYPE_COLORS[String(activityType||'').trim()]||BRAND_COLOR; }

export function shortName(name,max=12){
  const s=String(name||'').replace(/\s+/g,' ').trim();
  if(!s) return 'متجر على بابك';
  return s.length>max ? s.slice(0,max).trim() : s;
}

// نوع صورة الشعار اللي دالة /store-icon بترجّعه (المانيفست لازم يقول النوع الصح).
export function iconType(logoUrl){
  const u=String(logoUrl||'');
  const d=/^data:(image\/(?:png|jpeg|webp|svg\+xml));/.exec(u);
  if(d) return d[1];
  if(!/^https:\/\//.test(u)) return '';
  if(/\.svg(\?|#|$)/i.test(u)) return 'image/svg+xml';
  if(/\.webp(\?|#|$)/i.test(u)) return 'image/webp';
  if(/\.png(\?|#|$)/i.test(u)) return 'image/png';
  return 'image/jpeg';
}

// المانيفست اللي بيتخدم من /store-manifest/<توكن>. نفس الحقول اللي الزائر بيشوفها في الصفحة.
export function storeManifest(profile,opts){
  const p=profile||{},o=opts||{};
  const token=String(o.token||'');
  const iconBase=o.iconBase||'/store-icon/';
  const name=shortName(p.businessName,60);
  const icons=[];
  const type=iconType(p.logoUrl);
  if(token&&type) icons.push({src:iconBase+encodeURIComponent(token),sizes:'any',type,purpose:'any'});
  icons.push({src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'});
  icons.push({src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'});
  return {
    id:'/s/'+token,
    name,
    short_name:shortName(name,12),
    description:String(p.description||'').replace(/\s+/g,' ').trim().slice(0,140)||(name+' على على بابك'),
    lang:'ar',
    dir:'rtl',
    start_url:'/s/'+token,
    scope:'/s/',
    display:'standalone',
    orientation:'portrait',
    background_color:'#FFF8EE',
    theme_color:storeColor(p.activityType),
    icons
  };
}
