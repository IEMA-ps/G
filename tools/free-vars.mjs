// Finds identifiers in index.html's main module that are never declared anywhere (typos, or names that would break after a split).
// Over-approximation: a name declared in ANY scope counts as declared. Prints the free names; exits 1 if any are not in the allow list.
import { loadAcorn, mainModule, BROWSER_GLOBALS, patternNames } from './split-lib.mjs';
const file=process.argv[2]||'index.html';
const L=await loadAcorn();
if(!L){ console.log('SKIP free-vars: acorn not found (set ACORN_DIR to a node_modules with acorn and acorn-walk)'); process.exit(process.env.REQUIRE_ACORN?2:0); }
const {acorn,walk}=L; const {code}=mainModule(file);
const ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'module'});
const declared=new Set();
walk.full(ast,n=>{
  if((n.type==='FunctionDeclaration'||n.type==='ClassDeclaration')&&n.id) declared.add(n.id.name);
  if(n.type==='VariableDeclarator') patternNames(n.id,declared);
  if(/Function/.test(n.type)) n.params.forEach(p=>patternNames(p,declared));
  if(n.type==='CatchClause'&&n.param) patternNames(n.param,declared);
  if(/^Import(Default|Namespace)?Specifier$/.test(n.type)) declared.add(n.local.name);
});
// names put on window anywhere in the module (window.x = ...) are global, so bare x is fine
walk.full(ast,n=>{ if(n.type==='AssignmentExpression'&&n.left.type==='MemberExpression'&&n.left.object.type==='Identifier'&&n.left.object.name==='window'&&!n.left.computed&&n.left.property.type==='Identifier') declared.add(n.left.property.name); });
// names other scripts put on window (kept in git: tools/free-vars.allow.txt, one per line)
import fs from 'fs'; try{ fs.readFileSync(new URL('./free-vars.allow.txt',import.meta.url),'utf8').split("\n").map(x=>x.replace(/#.*/,"").trim()).filter(x=>x&&!x.startsWith('#')).forEach(x=>declared.add(x)); }catch(e){}
const free=new Map();
walk.fullAncestor(ast,(n,_s,anc)=>{
  if(n.type!=='Identifier') return; const p=anc[anc.length-2]; if(!p) return;
  if(p.type==='MemberExpression'&&p.property===n&&!p.computed) return;
  if(p.type==='Property'&&p.key===n&&!p.computed&&!p.shorthand) return;
  if(p.type==='MethodDefinition'&&p.key===n) return;
  if(/^(Labeled|Break|Continue)Statement$/.test(p.type)) return;
  if(!declared.has(n.name)&&!BROWSER_GLOBALS.has(n.name)) free.set(n.name,(free.get(n.name)||0)+1);
});
const names=[...free.keys()];
console.log(file+' free names: '+(names.join(' ')||'none'));
process.exit(names.length?1:0);
