// صورة إعلان الشغل (اختياري): صورة البوست اللي بتظهر على كارت الوظيفة وصفحة الوظيفة.
// بتتخزّن في مستند الإعلان نفسه (imageUrl) — نفس طريقة صور التصميمات وصور المتاجر: مفيش Firebase Storage،
// فالصورة بتتصغّر في المتصفح وبتتحفظ كـ data URL. أو لينك https لو الصورة على النت.
// حد الحجم صغير عن قصد: الإعلانات بتتقرا كلها مع بعض في قايمة الشغل جوه التطبيق، فصورة كبيرة بتتقل الصفحة.
export const IMAGE = {chars: 160000, link: 400, side: 900, quality: 0.82};
// صور إعلانات بتنزل مع الكود نفسه (بوستات جاهزة من إسلام). مسارها في الريبو ومابتتخزّنش في قاعدة البيانات،
// فمستند الإعلان يفضل خفيف ومفيش قراءات زيادة على فايرستور. لو الإدارة رفعت صورة على نفس الإعلان،
// اللي في قاعدة البيانات هي اللي بتظهر.
// الكبيرة 1080×1350 جيه بى جى (أقل من ٦٠ كيلو): صفحة الوظيفة وog:image لفيسبوك.
// الصغيرة 270×338 ويب بى (أقل من ٦ كيلو): كارت القايمة، عشان /jobs يفضل خفيف على الموبايل.
export const REPO_IMAGES = {
  'vJ7MRtsLncnmsyY4FvQh': '/img/jobs/vJ7MRtsLncnmsyY4FvQh.jpg',
  'HzoadwCkMDkwXalzeTUO': '/img/jobs/HzoadwCkMDkwXalzeTUO.jpg',
  '2ghvZLfesEWvzV0ta3dh': '/img/jobs/2ghvZLfesEWvzV0ta3dh.jpg',
  'H6CkeZ5k3CpEbPNdXbR2': '/img/jobs/H6CkeZ5k3CpEbPNdXbR2.jpg',
  '3d2qXwOYSKYt2T1RBhZK': '/img/jobs/3d2qXwOYSKYt2T1RBhZK.jpg',
  'emyO7X1fSe97kHRQvUZi': '/img/jobs/emyO7X1fSe97kHRQvUZi.jpg',
  'fkQYzZrfI6BCPfnljhFe': '/img/jobs/fkQYzZrfI6BCPfnljhFe.jpg',
  'gv9VmSK7J1digEUFaMI5': '/img/jobs/gv9VmSK7J1digEUFaMI5.jpg',
  'WA6qegi7lel9znzfvd5x': '/img/jobs/WA6qegi7lel9znzfvd5x.jpg',
  'kJ4v5DlNSaSQmB3fFwh2': '/img/jobs/kJ4v5DlNSaSQmB3fFwh2.jpg',
  'M0ZcVJqhRaZizH0DqMQX': '/img/jobs/M0ZcVJqhRaZizH0DqMQX.jpg',
  'SSjnaUIg3ecS0eDSqLPA': '/img/jobs/SSjnaUIg3ecS0eDSqLPA.jpg',
  'FCCjMvoLopTCzbHNzXRO': '/img/jobs/FCCjMvoLopTCzbHNzXRO.jpg',
  'CxMoDCSRd4BTESk2lVDT': '/img/jobs/CxMoDCSRd4BTESk2lVDT.jpg',
  '4JJjswjAL5oDBCvT5QzM': '/img/jobs/4JJjswjAL5oDBCvT5QzM.jpg',
  'EEKILmIsH1kAxdNoJ3m3': '/img/jobs/EEKILmIsH1kAxdNoJ3m3.jpg',
  'vjH2MARJSwFvfoPx6S9K': '/img/jobs/vjH2MARJSwFvfoPx6S9K.jpg',
  'VPBNjiaohfaDvgoONDQe': '/img/jobs/VPBNjiaohfaDvgoONDQe.jpg',
  'KqJD5g4zQivUEC96qTqF': '/img/jobs/KqJD5g4zQivUEC96qTqF.jpg',
  'lMzyUBTY0NuSDGQsIJrE': '/img/jobs/lMzyUBTY0NuSDGQsIJrE.jpg',
  'eoCPXQm1AunrJkY2mDe3': '/img/jobs/eoCPXQm1AunrJkY2mDe3.jpg',
  'MK5ORS7VFxjiiSG0GTwQ': '/img/jobs/MK5ORS7VFxjiiSG0GTwQ.jpg',
  'LmE5au6s62G33fw8hPYA': '/img/jobs/LmE5au6s62G33fw8hPYA.jpg',
  'WEt0PCkuDRS2pyxjdviW': '/img/jobs/WEt0PCkuDRS2pyxjdviW.jpg',
  'TcoXa3OXsjLQlUXDQZgk': '/img/jobs/TcoXa3OXsjLQlUXDQZgk.jpg',
  '2ini4BGgn6tVazyPOS2y': '/img/jobs/2ini4BGgn6tVazyPOS2y.jpg',
  'DOKcYY7sA8fzUBKs620W': '/img/jobs/DOKcYY7sA8fzUBKs620W.jpg',
  'X09DaMhCHVUzzYmvvTn6': '/img/jobs/X09DaMhCHVUzzYmvvTn6.jpg',
  'JY6fKAio5zc8obNAxSYp': '/img/jobs/JY6fKAio5zc8obNAxSYp.jpg',
};
export const REPO_THUMBS = {
  'vJ7MRtsLncnmsyY4FvQh': '/img/jobs/vJ7MRtsLncnmsyY4FvQh-t.webp',
  'HzoadwCkMDkwXalzeTUO': '/img/jobs/HzoadwCkMDkwXalzeTUO-t.webp',
  '2ghvZLfesEWvzV0ta3dh': '/img/jobs/2ghvZLfesEWvzV0ta3dh-t.webp',
  'H6CkeZ5k3CpEbPNdXbR2': '/img/jobs/H6CkeZ5k3CpEbPNdXbR2-t.webp',
  '3d2qXwOYSKYt2T1RBhZK': '/img/jobs/3d2qXwOYSKYt2T1RBhZK-t.webp',
  'emyO7X1fSe97kHRQvUZi': '/img/jobs/emyO7X1fSe97kHRQvUZi-t.webp',
  'fkQYzZrfI6BCPfnljhFe': '/img/jobs/fkQYzZrfI6BCPfnljhFe-t.webp',
  'gv9VmSK7J1digEUFaMI5': '/img/jobs/gv9VmSK7J1digEUFaMI5-t.webp',
  'WA6qegi7lel9znzfvd5x': '/img/jobs/WA6qegi7lel9znzfvd5x-t.webp',
  'kJ4v5DlNSaSQmB3fFwh2': '/img/jobs/kJ4v5DlNSaSQmB3fFwh2-t.webp',
  'M0ZcVJqhRaZizH0DqMQX': '/img/jobs/M0ZcVJqhRaZizH0DqMQX-t.webp',
  'SSjnaUIg3ecS0eDSqLPA': '/img/jobs/SSjnaUIg3ecS0eDSqLPA-t.webp',
  'FCCjMvoLopTCzbHNzXRO': '/img/jobs/FCCjMvoLopTCzbHNzXRO-t.webp',
  'CxMoDCSRd4BTESk2lVDT': '/img/jobs/CxMoDCSRd4BTESk2lVDT-t.webp',
  '4JJjswjAL5oDBCvT5QzM': '/img/jobs/4JJjswjAL5oDBCvT5QzM-t.webp',
  'EEKILmIsH1kAxdNoJ3m3': '/img/jobs/EEKILmIsH1kAxdNoJ3m3-t.webp',
  'vjH2MARJSwFvfoPx6S9K': '/img/jobs/vjH2MARJSwFvfoPx6S9K-t.webp',
  'VPBNjiaohfaDvgoONDQe': '/img/jobs/VPBNjiaohfaDvgoONDQe-t.webp',
  'KqJD5g4zQivUEC96qTqF': '/img/jobs/KqJD5g4zQivUEC96qTqF-t.webp',
  'lMzyUBTY0NuSDGQsIJrE': '/img/jobs/lMzyUBTY0NuSDGQsIJrE-t.webp',
  'eoCPXQm1AunrJkY2mDe3': '/img/jobs/eoCPXQm1AunrJkY2mDe3-t.webp',
  'MK5ORS7VFxjiiSG0GTwQ': '/img/jobs/MK5ORS7VFxjiiSG0GTwQ-t.webp',
  'LmE5au6s62G33fw8hPYA': '/img/jobs/LmE5au6s62G33fw8hPYA-t.webp',
  'WEt0PCkuDRS2pyxjdviW': '/img/jobs/WEt0PCkuDRS2pyxjdviW-t.webp',
  'TcoXa3OXsjLQlUXDQZgk': '/img/jobs/TcoXa3OXsjLQlUXDQZgk-t.webp',
  '2ini4BGgn6tVazyPOS2y': '/img/jobs/2ini4BGgn6tVazyPOS2y-t.webp',
  'DOKcYY7sA8fzUBKs620W': '/img/jobs/DOKcYY7sA8fzUBKs620W-t.webp',
  'X09DaMhCHVUzzYmvvTn6': '/img/jobs/X09DaMhCHVUzzYmvvTn6-t.webp',
  'JY6fKAio5zc8obNAxSYp': '/img/jobs/JY6fKAio5zc8obNAxSYp-t.webp',
};
const DATA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const LINK = /^https:\/\/[^\s"'<>]+$/i;
// الصورة المقبولة: data URL لصورة jpeg/png/webp في حدود الحجم، أو لينك https قصير. أي حاجة تانية = فاضي.
export function safeImageUrl(u) {
  const s = String(u == null ? '' : u).trim();
  if (!s) return '';
  if (DATA.test(s)) return s.length <= IMAGE.chars ? s : '';
  return s.length <= IMAGE.link && LINK.test(s) ? s : '';
}
// الصور المرفوعة (data URL) بتتخدّم كملف مستقل على /job-image/<id> بدل ما تتحقن base64 جوه هتمل /jobs،
// لأن الصفحة كانت توصل 1 ميجا لهتمل واحد أغلبها صور. الهاش في اللينك بيمنع الكاش القديم لما الصورة تتغيّر.
const hashOf = s => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
};
const servedUrl = (id, data) => (id ? `/job-image/${encodeURIComponent(id)}?v=${hashOf(data)}` : data);
export const imageOf = job => {
  const own = safeImageUrl(job && job.imageUrl);
  const id = String((job && job.id) || '');
  if (own) return own.startsWith('data:') ? servedUrl(id, own) : own;
  return REPO_IMAGES[id] || '';
};
// نسخة صغيرة للكارت: نفس صورة الإعلان لكن بحجم الويب، وترجع للصورة الأصلية لو مفيش نسخة صغيرة.
export const thumbOf = job => {
  const own = safeImageUrl(job && job.imageUrl);
  const id = String((job && job.id) || '');
  if (own) return own.startsWith('data:') ? servedUrl(id, own) : own;
  return REPO_THUMBS[id] || REPO_IMAGES[id] || '';
};
export const hasImage = job => !!imageOf(job);
// og:image لازم يكون لينك https مطلق — فيسبوك مش بيقرا data URL، وفي الحالة دي بنرجع الصورة الافتراضية.
export function ogImageOf(job, fallback) {
  // زي الأول: صور data URL مش بتنفع og:image، فبترجع البنر الافتراضي. مسار /job-image بيتحسب في imageOf بس.
  const img = safeImageUrl(job && job.imageUrl) || REPO_IMAGES[String((job && job.id) || '')] || '';
  if (!img || img.startsWith('data:')) return {image: fallback};
  const abs = /^https:/i.test(img) ? img : 'https://3alababk.com' + (img.startsWith('/') ? img : '/' + img);
  return {image: abs, width: 1080, height: 1350};
}
