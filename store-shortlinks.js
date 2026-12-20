// لينكات /s/ القصيرة القديمة (زي /s/basma) اللي بتتحوّل للينك المتجر الكامل بالتوكن.
// المصدر الرسمي لسه _redirects — الملف ده نسخة للكود، والاختبار store-404.test.mjs بيتأكد إن الاتنين متطابقين،
// فأي لينك قصير جديد لازم يتضاف في الاتنين مع بعض.
export const STORE_SHORT_LINKS = {
  '/s/aswaq-fresh': '/s/aswaq-fresh~uA-Y3QYioQwCNgz5cZDr5xQ',
  '/s/basma': '/s/basma~ibWVyY2hfYmFzbWE'
};

// بيرجّع اللينك الكامل للينك قصير معروف، أو null لو المسار مش لينك قصير.
export function shortLinkTarget(pathname){
  const p = String(pathname || '').replace(/\/+$/, '') || '/';
  return Object.prototype.hasOwnProperty.call(STORE_SHORT_LINKS, p) ? STORE_SHORT_LINKS[p] : null;
}
