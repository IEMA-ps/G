// Writes docs/split-core-list.md: what the main module defines at top level, what it puts on window,
// and which inline HTML handlers (onclick="fn(...)") call something that is NOT on window. Read-only on the app.
import fs from 'fs';
import { loadAcorn, mainModule, patternNames } from './split-lib.mjs';
const L=await loadAcorn(); if(!L){ console.error('acorn not found (set ACORN_DIR)'); process.exit(2); }
const {acorn,walk}=L; const {html,code}=mainModule('index.html');
const ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'module'});
const top={fn:[],val:[],imp:[]};
for(const n of ast.body){
  if(n.type==='FunctionDeclaration') top.fn.push(n.id.name);
  else if(n.type==='VariableDeclaration'){ const s=new Set(); n.declarations.forEach(d=>patternNames(d.id,s)); top.val.push(...s); }
  else if(n.type==='ImportDeclaration') n.specifiers.forEach(s=>top.imp.push(s.local.name));
}
const win=new Set();
walk.full(ast,n=>{
  if(n.type==='AssignmentExpression'&&n.left.type==='MemberExpression'&&n.left.object.type==='Identifier'&&n.left.object.name==='window'&&!n.left.computed&&n.left.property.type==='Identifier') win.add(n.left.property.name);
});
const handlers=new Set(); let m; const re=/\son[a-z]+="\s*(?:return\s+)?([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\(/g;
while((m=re.exec(html))) handlers.add(m[1]);
const keyword=/^(if|return|event|this|document|window|UI|S|Program|Role|JSON|Math|String|Number|history|location|navigator|alert|confirm|prompt)(\.|$)/;
const missing=[...handlers].filter(h=>!h.includes('.')&&!win.has(h)&&!/^(if|return|event|alert|confirm|prompt)$/.test(h));
const dotted=[...handlers].filter(h=>h.includes('.')&&!keyword.test(h));
const sorted=a=>[...a].sort((x,y)=>x.localeCompare(y));
let out=`# قائمة الدوال المشتركة (المرحلة 0 من تقسيم الموقع)\n\nمتولدة تلقائيًا من \`index.html\` بـ \`node tools/split-inventory.mjs\`. مفيش تغيير في سلوك الموقع. دي القائمة اللي core.js هيحتاجها في المراحل الجاية: أي حاجة بتتعرّف في الملف الرئيسي وهتحتاجها الموديولات.\n\n`;
out+=`## الأرقام\n- دوال على مستوى الملف: ${top.fn.length}\n- متغيرات/ثوابت على مستوى الملف: ${top.val.length}\n- imports: ${top.imp.length}\n- أسماء على window: ${win.size}\n- معالجات inline في HTML (onclick..): ${handlers.size}\n\n`;
out+=`## معالجات HTML بتنادي اسم مش معرّف على window (لازم تتراجع قبل أي نقل)\n${missing.length?sorted(missing).map(x=>'- `'+x+'`').join('\n'):'لا يوجد'}\n\n`;
out+=`## معالجات HTML بنقطة (كائنات عامة)\n${dotted.length?sorted(dotted).map(x=>'- `'+x+'`').join('\n'):'لا يوجد'}\n\n`;
out+=`## أسماء على window\n${sorted(win).map(x=>'`'+x+'`').join(' ')}\n\n`;
out+=`## متغيرات وثوابت على مستوى الملف (الحالة المشتركة المرشحة لـ core.js)\n${sorted(top.val).map(x=>'`'+x+'`').join(' ')}\n\n`;
out+=`## دوال على مستوى الملف\n${sorted(top.fn).map(x=>'`'+x+'`').join(' ')}\n\n`;
out+=`## imports\n${sorted(top.imp).map(x=>'`'+x+'`').join(' ')}\n`;
const outFile=process.argv[2]||'docs/split-core-list.md'; if(!process.argv[2]) fs.mkdirSync('docs',{recursive:true}); fs.writeFileSync(outFile,out);
console.log('wrote '+outFile, {fn:top.fn.length,val:top.val.length,win:win.size,handlers:handlers.size,missing:missing.length});
