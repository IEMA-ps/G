// لينكات المتجر القديمة /s/<اسم المتجر> من غير توكن.
// بنبني خريطة «الاسم المقروء → معرّف المتجر» من نسخ البروفايل العامة، فالسيرفر يقدر يحوّل
// أي لينك قديم للينك الكامل بالتوكن بدل ما يرجّع «المتجر مش موجود».
// ملف نقي: بيشتغل في الدالة وفي التست.
import { nameSlug } from './store-slug.js';

export function cleanSegment(segment){
  let s = String(segment || '');
  try { s = decodeURIComponent(s); } catch(e) {}
  return s.trim().toLowerCase().replace(/^\/+/, '').replace(/\/+$/, '');
}

// profs: [{id, businessName, status}] — بترجّع { slug: id } لأول متجر نشط لكل اسم.
export function slugIndex(profs){
  const out = {};
  (profs || []).forEach(p => {
    const id = String((p && p.id) || '');
    const slug = nameSlug(p && p.businessName);
    if(!id || !slug) return;
    const active = String((p && p.status) || '').toUpperCase() === 'ACTIVE';
    if(out[slug] && !active) return;   // النشط بيكسب
    if(out[slug] && out[slug] !== id && !active) return;
    out[slug] = id;
  });
  return out;
}

function lev(a, b){
  if(a === b) return 0;
  if(!a) return b.length;
  if(!b) return a.length;
  let prev = [];
  for(let j = 0; j <= b.length; j++) prev.push(j);
  for(let i = 1; i <= a.length; i++){
    const cur = [i];
    for(let j = 1; j <= b.length; j++){
      cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    }
    prev = cur;
  }
  return prev[b.length];
}

// مطابقة الاسم: الأول بالظبط، وبعدين أقرب اسم واحد بس (مسافة حرفين على الأكتر).
// لو فيه أكتر من متجر قريب بنرجّع null — ماينفعش نودّي الزائر لمتجر غلط.
export function resolveSlug(index, segment){
  const s = cleanSegment(segment);
  if(!s || !index || typeof index !== 'object') return null;
  const hit = index[s];
  if(typeof hit === 'string' && hit) return hit;
  if(s.length < 5) return null;
  const near = Object.keys(index).filter(k => typeof index[k] === 'string' && index[k] && Math.abs(k.length - s.length) <= 4 && lev(s, k) <= 2);
  return near.length === 1 ? index[near[0]] : null;
}
