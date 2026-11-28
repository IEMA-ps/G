// Flow test for the catalog admin screens against an in-memory Firestore stand-in (no network).
import {test} from 'node:test';import assert from 'node:assert/strict';
const store=new Map();const key=(c,i)=>c+'/'+i;
const put=(c,i,d)=>store.set(key(c,i),structuredClone(d));
const doc=(db,c,i)=>({c,i,id:i,path:key(c,i)});
const snapOf=r=>({exists:()=>store.has(r.path),data:()=>store.has(r.path)?structuredClone(store.get(r.path)):undefined,ref:r,id:r.i});
const tx={get:async r=>snapOf(r),set:(r,d)=>{pending.push(()=>store.set(r.path,structuredClone(d)))},update:(r,d)=>{pending.push(()=>{if(!store.has(r.path))throw Error('no doc');store.set(r.path,{...store.get(r.path),...structuredClone(d)});})}};
let pending=[],failNext=0;
const runTransaction=async(db,fn)=>{pending=[];const out=await fn(tx);if(failNext>0){failNext--;throw Error('boom');}pending.forEach(f=>f());return out;};
const writeBatch=()=>{const ops=[];return {update:(r,d)=>ops.push(()=>store.set(r.path,{...store.get(r.path),...d})),commit:async()=>ops.forEach(f=>f())};};
const getDocs=async()=>({docs:[...store.entries()].filter(([k])=>k.startsWith('catalogProducts/')).sort().map(([k,v])=>({id:k.split('/')[1],data:()=>structuredClone(v)}))});
const els={};globalThis.document={getElementById:id=>els[id]||null};globalThis.window={scrollTo(){}};globalThis.localStorage={getItem:()=>null,setItem(){}};globalThis.queueMicrotask=f=>f();
const toasts=[];const UI={openModal:h=>{UI.last=h;},closeModal(){},toast:m=>toasts.push(m)};
const S={role:'admin',user:{uid:'sup'},profile:{},categories:[],myProducts:[],settings:{}};
const {installCatalog}=await import('./shared-catalog-ui.js');
const ctx={S,db:{},collection:()=>({}),query:()=>({}),where:()=>({}),orderBy:()=>({}),documentId:()=>({}),limit:()=>({}),startAfter:()=>({}),getDocs,doc,runTransaction,writeBatch,UI,renderMain(){},canEdit:()=>true,isSuper:()=>true,now:()=>1000};
const SC=installCatalog(ctx);
const setCats=cs=>{store.forEach((v,k)=>k.startsWith('categories/')&&store.delete(k));cs.forEach(c=>put('categories',c.id,c));S.categories=cs.map(c=>structuredClone(c));};
const refreshCats=()=>{S.categories=[...store.entries()].filter(([k])=>k.startsWith('categories/')).map(([,v])=>structuredClone(v));};
const input=o=>{for(const [k,v] of Object.entries(o))els[k]={value:v,checked:v===true};};
const products=()=>[...store.entries()].filter(([k])=>k.startsWith('catalogProducts/')).map(([k,v])=>({sku:k.split('/')[1],...v}));
const form={'sc-title':'أرز','sc-unit':'1 كجم','sc-barcode':'','sc-source':'مورد','sc-description':'','sc-categoryId':'c1','sc-rights':true,'sc-active':true};
test('prefixes: suggested letters save, clash and bad input are refused',async()=>{
 setCats([{id:'c1',name:'سوبر ماركت',isActive:true},{id:'c2',name:'خضار وفاكهة',isActive:true},{id:'c3',name:'قسم قديم',isActive:false,skuPrefix:'Q'}]);
 SC.prefixForm();input({'sc-pf-0':'s','sc-pf-1':'S'});await SC.savePrefixes();
 assert.equal(store.get('categories/c1').skuPrefix,undefined,'clash saves nothing');
 input({'sc-pf-0':'s','sc-pf-1':'Q'});await SC.savePrefixes();assert.equal(store.get('categories/c2').skuPrefix,undefined,'clash with an inactive category refused');
 input({'sc-pf-0':'s','sc-pf-1':'VG'});await SC.savePrefixes();
 assert.equal(store.get('categories/c1').skuPrefix,'S');assert.equal(store.get('categories/c1').skuNext,1);assert.equal(store.get('categories/c2').skuPrefix,'VG');refreshCats();});
test('new product gets prefix + running number, counter moves, and two saves never share a code',async()=>{
 SC.choose();input(form);await SC.saveBase();SC.choose();input({...form,'sc-title':'سكر'});await SC.saveBase();
 const ps=products();assert.deepEqual(ps.map(p=>p.sku).sort(),['S-000001','S-000002']);assert.ok(ps.every(p=>p.displayCode===p.sku&&p.version===1));
 assert.equal(store.get('categories/c1').skuNext,3);refreshCats();});
test('category without a prefix cannot save a product, nothing is written',async()=>{
 const before=products().length;SC.choose();input({...form,'sc-categoryId':'c3'});await SC.saveBase();assert.equal(products().length,before);});
test('editing keeps the code, displayCode and demo flag, bumps version, and category change does not renumber',async()=>{
 await SC.load();SC.choose('S-000001');input({...form,'sc-title':'أرز بسمتي','sc-categoryId':'c2'});await SC.saveBase();
 const p=store.get('catalogProducts/S-000001');assert.equal(p.title,'أرز بسمتي');assert.equal(p.displayCode,'S-000001');assert.equal(p.version,2);assert.equal(p.categoryId,'c2');
 put('catalogProducts','S-000002',{...store.get('catalogProducts/S-000002'),isDemo:true});await SC.load();SC.choose('S-000002');input(form);await SC.saveBase();assert.equal(store.get('catalogProducts/S-000002').isDemo,true);});
test('CSV import: blank sku takes category codes, typed sku stays, duplicate typed sku aborts everything',async()=>{
 setCats([{id:'c1',name:'سوبر ماركت',isActive:true,skuPrefix:'S',skuNext:20,}]);for(const k of [...store.keys()])k.startsWith('catalogProducts/')&&store.delete(k);
 const run=async csv=>{SC.importForm();input({'sc-import-rights':true});els['sc-file']={files:[{size:100,text:async()=>csv}]};els['sc-preview']={innerHTML:''};els['sc-mapped-preview']={innerHTML:''};await SC.previewImport();els['sc-map-0']={value:'c1'};await SC.validateImport();await SC.commitImport();};
 await run('sku,title,categoryId,unit,source\n,زيت,c1,لتر,مورد\nmy-tea,شاي,c1,علبة,مورد\n,ملح,c1,كيس,مورد');
 assert.deepEqual(products().map(p=>p.sku).sort(),['S-000020','S-000021','my-tea']);assert.equal(store.get('catalogProducts/my-tea').displayCode,undefined);assert.equal(store.get('categories/c1').skuNext,22);
 const n=products().length;await run('sku,title,categoryId,unit,source\n,عسل,c1,برطمان,مورد\nmy-tea,شاي,c1,علبة,مورد');
 assert.equal(products().length,n);assert.equal(store.get('categories/c1').skuNext,22,'counter untouched after abort');
 await run('title,categoryId,unit,source\nبن,c1,كيس,مورد');assert.equal(store.get('catalogProducts/S-000022').title,'بن');
 setCats([{id:'c1',name:'بدون رمز',isActive:true}]);const m=products().length;await run('title,categoryId,unit,source\nبن2,c1,كيس,مورد');assert.equal(products().length,m,'no prefix: nothing added');});
test('old products: numbering is previewed, applied in order, skipped when no prefix, and safe to re-run',async()=>{
 setCats([{id:'c1',name:'سوبر ماركت',isActive:true,skuPrefix:'S',skuNext:10},{id:'c2',name:'ب',isActive:true}]);
 for(const k of [...store.keys()])k.startsWith('catalogProducts/')&&store.delete(k);
 for(const [id,c] of [['b-old','c1'],['a-old','c1'],['n-old','c2']])put('catalogProducts',id,{sku:id,title:id,categoryId:c,version:1,isActive:true});
 await SC.backfillForm();assert.match(UI.last,/2 منتج/);assert.match(UI.last,/S-000010/);assert.match(UI.last,/S-000011/);assert.match(UI.last,/من غير رمز/);
 await SC.runBackfill();
 assert.equal(store.get('catalogProducts/a-old').displayCode,'S-000010');assert.equal(store.get('catalogProducts/b-old').displayCode,'S-000011');assert.equal(store.get('catalogProducts/a-old').version,2);assert.equal(store.get('catalogProducts/n-old').displayCode,undefined);assert.equal(store.get('categories/c1').skuNext,12);
 await SC.backfillForm();assert.match(UI.last,/مفيش منتجات محتاجة ترقيم/);});
test('old products: a failed batch leaves nothing half-numbered and a re-run finishes it',async()=>{
 setCats([{id:'c1',name:'س',isActive:true,skuPrefix:'S',skuNext:1}]);for(const k of [...store.keys()])k.startsWith('catalogProducts/')&&store.delete(k);
 put('catalogProducts','x1',{sku:'x1',title:'x',categoryId:'c1',version:1,isActive:true});
 failNext=1;await SC.backfillForm();await SC.runBackfill();assert.equal(store.get('catalogProducts/x1').displayCode,undefined);assert.equal(store.get('categories/c1').skuNext,1);
 await SC.backfillForm();await SC.runBackfill();assert.equal(store.get('catalogProducts/x1').displayCode,'S-000001');});
test('demo products: 3 per prefixed category, no price, codes continue the counter, re-run adds nothing, hide and show work',async()=>{
 setCats([{id:'c1',name:'سوبر ماركت',isActive:true,skuPrefix:'S',skuNext:5},{id:'c2',name:'قسم جديد',isActive:true,skuPrefix:'N'},{id:'c3',name:'من غير',isActive:true}]);for(const k of [...store.keys()])k.startsWith('catalogProducts/')&&store.delete(k);
 await SC.demoForm();assert.match(UI.last,/هيتضاف 6 منتج/);await SC.runDemo();
 const ds=products().filter(p=>p.isDemo);assert.equal(ds.length,6);assert.ok(ds.every(p=>p.isActive===true&&!('price' in p)&&p.displayCode===p.sku&&p.version===1));
 assert.deepEqual(ds.filter(p=>p.categoryId==='c1').map(p=>p.sku).sort(),['S-000005','S-000006','S-000007']);assert.equal(store.get('categories/c1').skuNext,8);assert.equal(store.get('categories/c2').skuNext,4);
 await SC.demoForm();assert.match(UI.last,/كل الأقسام عندها/);
 await SC.toggleDemo(false);assert.ok(products().filter(p=>p.isDemo).every(p=>p.isActive===false&&p.version===2));
 await SC.toggleDemo(true);assert.ok(products().filter(p=>p.isDemo).every(p=>p.isActive===true&&p.version===3));});
