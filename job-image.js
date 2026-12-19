// صورة إعلان الشغل (اختياري): صورة البوست اللي بتظهر على كارت الوظيفة وصفحة الوظيفة.
// بتتخزّن في مستند الإعلان نفسه (imageUrl) — نفس طريقة صور التصميمات وصور المتاجر: مفيش Firebase Storage،
// فالصورة بتتصغّر في المتصفح وبتتحفظ كـ data URL. أو لينك https لو الصورة على النت.
// حد الحجم صغير عن قصد: الإعلانات بتتقرا كلها مع بعض في قايمة الشغل جوه التطبيق، فصورة كبيرة بتتقل الصفحة.
export const IMAGE = {chars: 160000, link: 400, side: 900, quality: 0.82};
// صور إعلانات بتنزل مع الكود نفسه (صورة بوست جاهزة من إسلام مثلًا). مسارها في الريبو ومابتتخزّنش في قاعدة
// البيانات، فمستند الإعلان يفضل خفيف. لو الإدارة رفعت صورة على نفس الإعلان، اللي في قاعدة البيانات هي اللي تظهر.
export const REPO_IMAGES = {vJ7MRtsLncnmsyY4FvQh: '/img/jobs/vJ7MRtsLncnmsyY4FvQh.png'};
const DATA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const LINK = /^https:\/\/[^\s"'<>]+$/i;
// الصورة المقبولة: data URL لصورة jpeg/png/webp في حدود الحجم، أو لينك https قصير. أي حاجة تانية = فاضي.
export function safeImageUrl(u) {
  const s = String(u == null ? '' : u).trim();
  if (!s) return '';
  if (DATA.test(s)) return s.length <= IMAGE.chars ? s : '';
  return s.length <= IMAGE.link && LINK.test(s) ? s : '';
}
export const imageOf = job => safeImageUrl(job && job.imageUrl) || REPO_IMAGES[String((job && job.id) || '')] || '';
export const hasImage = job => !!imageOf(job);
// og:image لازم يكون لينك https مطلق — فيسبوك مش بيقرا data URL، وفي الحالة دي بنرجع الصورة الافتراضية.
export function ogImageOf(job, fallback) {
  const img = imageOf(job);
  if (!img || img.startsWith('data:')) return {image: fallback};
  const abs = /^https:/i.test(img) ? img : 'https://3alababk.com' + (img.startsWith('/') ? img : '/' + img);
  return {image: abs, width: 1200, height: 1200};
}
