// يبني مجلد النشر من ملفات git: بيستبعد ملفات القواعد والتوثيق والاختبارات وأدوات التطوير عشان ماتتقدمش للعامة.
// الاستخدام: node make-dist.mjs <المجلد> [ref]   (ref افتراضي: HEAD، النشر العادي بيستخدم origin/main)
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {dirname,join} from 'node:path';
export const PRIVATE=[
  /^(worker|server|tests|tools|docs|designs|functions-marketing|secrets)\//,
  /\.mjs$/,/\.md$/,/\.csv$/,/\.sh$/,/\.fragment$/,
  /(^|\/)[^/]*\.rules(\.|$)/,
  /(^|\/)firebase[^/]*\.json$/,/emulator[^/]*\.json$/,/(^|\/)package[^/]*\.json$/,/indexes[^/]*\.json$/,
  /-(review|preview)\.html$/,/\.test\./,/(^|\/)\.gitleaks\.toml$/,
];
export const isPrivate=f=>PRIVATE.some(r=>r.test(f));
export function publicFiles(ref='HEAD',cwd='.'){
  return execFileSync('git',['ls-tree','-r','--name-only',ref],{cwd,encoding:'utf8',maxBuffer:1<<28}).split('\n').filter(Boolean).filter(f=>!isPrivate(f));
}
if(process.argv[1]&&process.argv[1].endsWith('make-dist.mjs')&&process.argv[2]){
  const out=process.argv[2],ref=process.argv[3]||'HEAD';
  // بوابة التنظيف الأول: TODO قديمة، دوال ميتة، console.log، بيانات تجربة — لو فيها حاجة البناء بيقف هنا.
  console.log('بوابة التنظيف قبل بناء dist...');
  execFileSync(process.execPath,[fileURLToPath(new URL('./tools/cleanup-gate.mjs',import.meta.url)),'--ref',ref],{stdio:'inherit'});
  // بوابة الصياغة: ملف جافاسكريبت مش قابل للتحليل يوقف البناء قبل ما يوصل بريفيو أو لايف.
  console.log('بوابة الصياغة قبل بناء dist...');
  execFileSync(process.execPath,[fileURLToPath(new URL('./tools/syntax-gate.mjs',import.meta.url)),ref],{stdio:'inherit'});
  // --bundle: دمج موديولات app.js الثابتة في ملف واحد (esbuild) — بيقلل عدد الطلبات من غير تغيير الكود.
  const wantBundle=process.argv.includes('--bundle');
  rmSync(out,{recursive:true,force:true});
  for(const f of publicFiles(ref)){
    mkdirSync(join(out,dirname(f)),{recursive:true});
    // نقرا المحتوى من الـref نفسه مش من المجلد الشغال
    const buf=execFileSync('git',['show',`${ref}:${f}`],{maxBuffer:1<<28});
    writeFileSync(join(out,f),buf);
  }
  if(wantBundle){
    console.log('دمج موديولات app.js (esbuild)...');
    execFileSync(process.execPath,[fileURLToPath(new URL('./tools/bundle.mjs',import.meta.url)),out],{stdio:'inherit'});
  }
}
