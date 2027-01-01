// الوضع الليلي: بيحفظ اختيار الزائر على جهازه، وبيطبّقه على <html data-theme="dark">.
// الزرار بيتبني في هيدر التطبيق (index.html) وهيدر الزائر (guest-browse.js) بـ data-theme-toggle،
// والملف ده بيسمع الضغط من أي مكان في الصفحة — فأي هيدر بيتعاد رسمه مابيلزمهوش ربط جديد.
// الشكل (قمر في النهاري، شمس في الليلي) بيتظبط بالـCSS في dark-mode.css، مش بالجافاسكريبت.

export const STORAGE_KEY = 'alababk.theme';
export const DARK = 'dark';
export const LIGHT = 'light';
// نفس اللون المكتوب في <meta name="theme-color"> — بيتغير مع الثيم عشان شريط المتصفح يبقى نفس اللون.
export const LIGHT_THEME_COLOR = '#FFF8EE';
export const DARK_THEME_COLOR = '#16120F';

export function normalize(v){ return v === DARK ? DARK : LIGHT; }
// الاختيار المحفوظ بيكسب دايماً؛ لو مفيش اختيار، الموقع بيفضل نهاري زي هويته (مش بنقلب على الناس
// لمجرد إن موبايلهم على الوضع الليلي).
export function resolve(saved, prefersDark){ return saved === DARK || saved === LIGHT ? saved : (prefersDark ? DARK : LIGHT); }
export function next(t){ return normalize(t) === DARK ? LIGHT : DARK; }
export function themeColor(t){ return normalize(t) === DARK ? DARK_THEME_COLOR : LIGHT_THEME_COLOR; }
export function label(t){ return normalize(t) === DARK ? 'الوضع النهاري' : 'الوضع الليلي'; }

function storage(doc){
  try{ return doc.defaultView && doc.defaultView.localStorage ? doc.defaultView.localStorage : null; }catch(e){ return null; }
}
export function read(doc = document){
  const s = storage(doc);
  try{ return s ? normalize(s.getItem(STORAGE_KEY)) : LIGHT; }catch(e){ return LIGHT; }
}
export function isDark(doc = document){
  return !!doc.documentElement && doc.documentElement.getAttribute('data-theme') === DARK;
}
// بيطبّق الثيم على الصفحة: attribute على <html> + لون شريط المتصفح.
// ستايل الوضع الليلي بيتحمّل أول ما الثيم يتحوّل لليلي (مش في أول تحميل للموقع).
function ensureCss(doc){
  try{
    if(!doc || !doc.head || doc.querySelector('link[href^="/dark-mode.css"]')) return;
    const l=doc.createElement('link'); l.rel='stylesheet'; l.href='/dark-mode.css?v=dark-1';
    doc.head.appendChild(l);
  }catch(e){}
}
export function apply(t, doc = document){
  const theme = normalize(t);
  if(!doc || !doc.documentElement) return theme;
  if(theme === DARK){ doc.documentElement.setAttribute('data-theme', DARK); ensureCss(doc); }
  else doc.documentElement.removeAttribute('data-theme');
  const meta = doc.querySelector('meta[name="theme-color"]');
  if(meta) meta.setAttribute('content', themeColor(theme));
  // الزرار بيقول الوضع اللي هيحصل لما تضغطه، مش الوضع الحالي — وبيتغيّر مع كل تبديل.
  const act = label(theme);
  doc.querySelectorAll('[data-theme-toggle]').forEach(b=>{ b.setAttribute('title', act); b.setAttribute('aria-label', act); });
  return theme;
}
export function save(t, doc = document){
  const s = storage(doc);
  try{ if(s) s.setItem(STORAGE_KEY, normalize(t)); }catch(e){}
  return normalize(t);
}
export function toggle(doc = document){
  const theme = apply(next(isDark(doc) ? DARK : LIGHT), doc);
  save(theme, doc);
  return theme;
}

// بيربط الضغط على أي زرار عليه data-theme-toggle، وبيطبّق الاختيار المحفوظ عند التحميل.
export function install({doc = document} = {}){
  if(!doc || doc.__alababkThemeInstalled) return false;
  doc.__alababkThemeInstalled = true;
  doc.addEventListener('click', (ev)=>{
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-theme-toggle]') : null;
    if(!btn) return;
    ev.preventDefault();
    toggle(doc);
  });
  apply(read(doc), doc);
  return true;
}
