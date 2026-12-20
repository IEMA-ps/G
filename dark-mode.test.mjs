import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const load=async f=>import('data:text/javascript;base64,'+Buffer.from(await readFile(new URL(f,import.meta.url),'utf8')).toString('base64'));
const T=await load('./dark-mode.js');
let n=0;const eq=(a,b,m)=>{assert.deepEqual(a,b,m);n++;};

// دوكومنت وهمي: <html> + meta theme-color + localStorage
function fakeDoc(saved){
  const store=new Map(saved==null?[]:[['alababk.theme',saved]]);
  const attrs={};
  const meta={attrs:{content:'#FFF8EE'},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]??null}};
  const listeners=[];
  const doc={
    documentElement:{setAttribute:(k,v)=>{attrs[k]=v},removeAttribute:k=>{delete attrs[k]},getAttribute:k=>attrs[k]??null},
    defaultView:{localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))}},
    querySelector:sel=>sel==='meta[name="theme-color"]'?meta:null,
    addEventListener:(type,fn)=>{listeners.push(fn)},
  };
  return {doc,attrs,meta,store,listeners};
}

eq(T.normalize('dark'),'dark');eq(T.normalize('light'),'light');eq(T.normalize(null),'light','anything else = light');
eq(T.resolve('dark',false),'dark','saved choice wins over system');
eq(T.resolve('light',true),'light','saved light stays light');
eq(T.resolve(null,true),'dark','no choice + system dark = dark');
eq(T.resolve(undefined,false),'light');
eq(T.next('dark'),'light');eq(T.next('light'),'dark');eq(T.next(null),'dark');
eq(T.themeColor('dark'),T.DARK_THEME_COLOR);eq(T.themeColor('light'),T.LIGHT_THEME_COLOR);
eq(T.label('dark'),'الوضع النهاري');eq(T.label('light'),'الوضع الليلي');

{ // apply / isDark
  const f=fakeDoc();
  eq(T.apply('dark',f.doc),'dark');
  eq(f.attrs['data-theme'],'dark');eq(f.meta.attrs.content,T.DARK_THEME_COLOR);
  eq(T.isDark(f.doc),true);
  T.apply('light',f.doc);
  eq(f.attrs['data-theme'],undefined,'light removes the attribute');
  eq(f.meta.attrs.content,T.LIGHT_THEME_COLOR);
  eq(T.isDark(f.doc),false);
}
{ // toggle: بيقلب ويحفظ
  const f=fakeDoc();
  eq(T.toggle(f.doc),'dark');eq(f.store.get('alababk.theme'),'dark');eq(T.isDark(f.doc),true);
  eq(T.toggle(f.doc),'light');eq(f.store.get('alababk.theme'),'light');eq(T.isDark(f.doc),false);
}
{ // read
  eq(T.read(fakeDoc('dark').doc),'dark');
  eq(T.read(fakeDoc().doc),'light','مفيش اختيار محفوظ = نهاري');
  eq(T.read(fakeDoc('DARK').doc),'light','قيمة غريبة بتتقرا نهاري');
}
{ // install: بيربط الضغط مرة واحدة وبيطبّق المحفوظ
  const f=fakeDoc('dark');
  eq(T.install({doc:f.doc}),true);
  eq(T.install({doc:f.doc}),false,'التركيب مرة واحدة بس');
  eq(f.listeners.length,1);
  eq(T.isDark(f.doc),true,'المحفوظ بيتطبق عند التحميل');
  const ev={preventDefault(){},target:{closest:sel=>sel==='[data-theme-toggle]'?{}:null}};
  f.listeners[0](ev);
  eq(T.isDark(f.doc),false,'ضغطة على الزرار بتقلب الثيم');
  const ev2={preventDefault(){},target:{closest:()=>null}};
  f.listeners[0](ev2);
  eq(T.isDark(f.doc),false,'ضغطة بره الزرار مابتغيرش حاجة');
}

// حراسة: الزرار لازم يفضل في هيدر التطبيق وفي هيدر الزائر، والستايل لازم يفضل متحمّل في الهيد
const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
const guest=await readFile(new URL('./guest-browse.js',import.meta.url),'utf8');
const css=await readFile(new URL('./dark-mode.css',import.meta.url),'utf8');
const appjs=await readFile(new URL('./app.js',import.meta.url),'utf8');
assert.match(html+'\n'+appjs,/data-theme-toggle/,'زرار الوضع الليلي في هيدر التطبيق');n++;
assert.match(guest,/data-theme-toggle/,'زرار الوضع الليلي في هيدر الزائر');n++;
assert.match(html,/dark-mode\.css/,'ملف الوضع الليلي متحمّل في الهيد');n++;
assert.match(html,/alababk\.theme/,'اختيار الثيم بيتقرا قبل أول رسم');n++;
assert.match(css,/html\[data-theme="dark"\]/,'ستايل الوضع الليلي');n++;
console.log('dark-mode tests ok',n);
