// Shared helper for the split stage-0 tools. Reads the main module script of index.html and parses it with acorn.
// acorn is NOT a repo dependency: install it outside the repo (npm i acorn acorn-walk in a temp dir) and set ACORN_DIR to that node_modules.
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
export async function loadAcorn(){
  const dirs=[process.env.ACORN_DIR,'node_modules'].filter(Boolean);
  for(const d of dirs){
    try{
      const acorn=await import(pathToFileURL(path.resolve(d,'acorn/dist/acorn.mjs')).href);
      const walk=await import(pathToFileURL(path.resolve(d,'acorn-walk/dist/walk.mjs')).href);
      return {acorn,walk};
    }catch(e){}
  }
  return null;
}
export function mainModule(file='index.html'){
  const html=fs.readFileSync(file,'utf8');
  const m=html.match(/<script type="module">([\s\S]*?)<\/script>/);
  if(!m) throw new Error('main module script not found in '+file);
  return {html, code:m[1]};
}
export const BROWSER_GLOBALS=new Set(Object.getOwnPropertyNames(globalThis).concat(['window','document','navigator','location','localStorage','sessionStorage','history','fetch','alert','confirm','prompt','setTimeout','clearTimeout','setInterval','clearInterval','requestAnimationFrame','URL','Blob','FileReader','Image','Notification','FormData','Intl','crypto','CSS','getComputedStyle','matchMedia','atob','btoa','performance','console','XMLHttpRequest','AbortController','Event','CustomEvent','HTMLElement','IntersectionObserver','MutationObserver','ResizeObserver','Audio','innerWidth','innerHeight','scrollTo','open','print','screen','caches','indexedDB','Worker','TextEncoder','TextDecoder','structuredClone','queueMicrotask','encodeURIComponent','decodeURIComponent','scrollY','scrollX']));
export function patternNames(p,out){
  if(!p) return;
  if(p.type==='Identifier') out.add(p.name);
  else if(p.type==='ObjectPattern') p.properties.forEach(q=>patternNames(q.value||q.argument,out));
  else if(p.type==='ArrayPattern') p.elements.forEach(q=>patternNames(q,out));
  else if(p.type==='AssignmentPattern') patternNames(p.left,out);
  else if(p.type==='RestElement') patternNames(p.argument,out);
}
