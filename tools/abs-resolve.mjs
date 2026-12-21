// المتصفح بيحل '/' على جذر الموقع، لكن Node بيحل '/' على جذر الجهاز.
// الهوك ده بيرد الاستيرادات اللي بتبدأ بـ'/' على جذر الريبو، عشان ملفات الموقع
// اللي بتستورد '/services.js' تشتغل زي ما هي في التستات من غير ما نلمس كود الموقع.
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

export async function resolve(specifier, context, next) {
  if (specifier.startsWith('/') && !specifier.startsWith('//')) {
    const clean = specifier.split('?')[0].split('#')[0];
    return next(pathToFileURL(root + clean.slice(1)).href, context);
  }
  return next(specifier, context);
}
