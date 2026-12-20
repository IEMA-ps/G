// بوابة الصياغة: بتمنع أي ملف جافاسكريبت بيتنشر إنه يوصل للبريفيو أو اللايف وهو مش قابل للتحليل.
// حصل مرة (٢١ ديسمبر) إن قوس ناقص في app.js عدّى الاختبارات ووصل البريفيو، فالصفحة وقفت على السبلاش.
// التشغيل: node tools/syntax-gate.mjs [ref]   (افتراضي: HEAD)
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const MODULE_RE=/^\s*(import|export)[\s{*]/m;
const MODULE_ERR=/Unexpected token 'export'|Unexpected token 'import'|Cannot use import statement|await is only valid|Unexpected reserved word|import\.meta/;

export function isModule(src){
  // ملفات الريبو إما سكربت عادي أو موديول ESM؛ الموديول فيه import/export في أول العمود
  return MODULE_RE.test(src);
}

function runCheck(src,ext,dir){
  const p=join(dir,'f'+ext);
  writeFileSync(p,src);
  try{
    execFileSync(process.execPath,['--check',p],{stdio:'pipe'});
    return null;
  }catch(e){
    const out=(e.stderr||e.stdout||'').toString().trim().split('\n').filter(Boolean);
    return out.find(l=>/SyntaxError/.test(l))||out[0]||'فشل تحليل الملف';
  }
}

export function checkSource(file,src){
  const dir=mkdtempSync(join(tmpdir(),'syntax-'));
  try{
    let msg=runCheck(src,isModule(src)?'.mjs':'.cjs',dir);
    // لو النوع اتحدد غلط، بنجرب التاني قبل ما نحكم على الملف
    if(msg&&MODULE_ERR.test(msg)) msg=runCheck(src,/\.mjs/.test(msg)?'.cjs':'.mjs',dir);
    if(!msg) return null;
    return {file,message:msg.replace(/\s*\(.*syntax-[^)]*\)/,'')};
  } finally { rmSync(dir,{recursive:true,force:true}); }
}

export function checkRef(ref='HEAD',cwd='.'){
  const files=execFileSync('git',['ls-tree','-r','--name-only',ref],{cwd,encoding:'utf8',maxBuffer:1<<28})
    .split('\n').filter(f=>/\.js$/.test(f)&&!/^(tools|worker|server|tests)\//.test(f));
  const errors=[];
  for(const f of files){
    const src=execFileSync('git',['show',`${ref}:${f}`],{cwd,encoding:'utf8',maxBuffer:1<<28});
    const err=checkSource(f,src);
    if(err) errors.push(err);
  }
  return {checked:files.length,errors};
}

if(process.argv[1]&&process.argv[1].endsWith('syntax-gate.mjs')){
  const ref=process.argv[2]||'HEAD';
  const {checked,errors}=checkRef(ref,process.cwd());
  if(errors.length){
    console.error('بوابة الصياغة: '+errors.length+' ملف مش قابل للتحليل من '+checked+':');
    for(const e of errors) console.error(' - '+e.file+': '+e.message);
    process.exit(1);
  }
  console.log('بوابة الصياغة: '+checked+' ملف جافاسكريبت سليم.');
}
