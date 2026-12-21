// أدوات لقطّع كود الموقع في التستات — من أي ملف، مش من app.js بس.
// السبب: التستات القديمة كانت بتقطّع index.html+app.js بالاسم (indexOf('function X(')),
// وأول ما دالة تتنقل لموديول الشريحة بترجع فاضي والتست يفشل. الدالة هنا بتدوّر على
// الاسم في كل ملفات الموقع العامة بترتيب ثابت، فالتست بيفضل شغال بعد التقسيم.
//
// الاستخدام في تست (متزامن، زي readFileSync):
//   import {sliceFn, sliceBetween, findIn, siteSources} from './tools/src-slice.mjs';
//   const card = sliceFn('shopBarbersHTML');              // نص الدالة كامل بالأقواس
//   const block = sliceBetween('const Auth = {', 'window.Auth = Auth;');
//   const where = findIn('tjTeamCard');                   // {file, index} أو null
import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));

// ملفات الموقع العامة اللي التستات بتقطّع منها: index.html الأول (فيه الماركب والسكربت المضمّن)،
// وبعده كل ملفات .js في جذر الريبو بترتيب أبجدي — عشان النتيجة تبقى ثابتة بين التشغيلات.
export function siteFiles({includeHtml = true} = {}) {
  const js = readdirSync(root).filter(f => f.endsWith('.js')).sort();
  return includeHtml ? ['index.html', ...js] : js;
}

const cache = new Map();
export function readSource(file) {
  if (!cache.has(file)) cache.set(file, readFileSync(join(root, file), 'utf8'));
  return cache.get(file);
}
// لو عدّلت ملف في نفس التشغيل (نادر)، نادِ clearSourceCache()
export function clearSourceCache() { cache.clear(); }

// كل الملفات مضمومة في نص واحد — للبحث عن نص بيتكرر عبر الملفات (وضع الاستيراد/الربط)
export function siteSources() {
  return siteFiles().map(f => ({file: f, text: readSource(f)}));
}

// فين الاسم ده؟ بيرجع {file, index} لأول ظهور، أو null
export function findIn(name, {files} = {}) {
  for (const file of files || siteFiles()) {
    const text = readSource(file);
    const index = text.indexOf(name);
    if (index >= 0) return {file, index};
  }
  return null;
}

// نص من marker لـmarker (نفس فكرة slice القديمة بس بيدوّر في كل الملفات)
export function sliceBetween(startMarker, endMarker, {files, includeEnd = false} = {}) {
  for (const file of files || siteFiles()) {
    const text = readSource(file);
    const i = text.indexOf(startMarker);
    if (i < 0) continue;
    const j = text.indexOf(endMarker, i + startMarker.length);
    if (j < 0) continue;
    return text.slice(i, includeEnd ? j + endMarker.length : j);
  }
  return '';
}

// نص دالة كاملة: function/async function/const arrow/export const — بيرجع من أول الاسم لآخر الجسم.
// sliceFn('shopBarbersHTML') أو sliceFn('isDesignProduct') أو sliceFn('Auth.login', {kind:'method'})
export function sliceFn(name, {files, kind = 'function'} = {}) {
  const needles = kind === 'method'
    ? [`${name}(`]
    : [`function ${name}(`, `function ${name} (`, `async function ${name}(`, `export function ${name}(`,
       `export async function ${name}(`, `const ${name}=`, `const ${name} =`, `export const ${name}=`, `export const ${name} =`];
  for (const file of files || siteFiles()) {
    const text = readSource(file);
    for (const needle of needles) {
      const i = text.indexOf(needle);
      if (i < 0) continue;
      const brace = text.indexOf('{', i + needle.length);
      const semi = text.indexOf(';', i + needle.length);
      const arrowBody = brace >= 0 && (semi < 0 || brace < semi);
      if (arrowBody) {
        let depth = 0;
        for (let j = brace; j < text.length; j++) {
          if (text[j] === '{') depth++;
          else if (text[j] === '}') { depth--; if (depth === 0) return text.slice(i, j + 1); }
        }
      }
      // تعبير سطري (arrow من غير أقواس): بناخد لحد نهاية السطر
      const lineEnd = text.indexOf('\n', i + needle.length);
      if (lineEnd > 0) return text.slice(i, lineEnd);
    }
  }
  return '';
}

// لازم يكون موجود — رسالة الخطأ بتقول الاسم والملفات اللي اتفتشت (بدل slice فاضي يفشل بعده)
export function requireFn(name, opts) {
  const code = sliceFn(name, opts);
  if (!code) {
    const files = (opts && opts.files) || siteFiles();
    throw new Error(`مفيش دالة اسمها ${name} في أي من: ${files.join(', ')}`);
  }
  return code;
}
