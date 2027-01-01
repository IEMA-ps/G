import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const p=await import('data:text/javascript;base64,'+Buffer.from(readFileSync('app-routes.js')).toString('base64'));
for(const [role,tabs] of Object.entries(p.ROLE_TABS))for(const t of tabs){const path=p.pathForTab(t,role);assert.ok(path.startsWith('/'+role+'/'));assert.ok(!/[#_]/.test(path));assert.equal(p.routeFromLocation({pathname:path,hash:''},role),t);assert.equal(p.routeFromLocation({pathname:'/',hash:'#'+t},role),t);assert.equal(p.routeFromLocation({pathname:path+'/',hash:''},role),t)}
assert.equal(p.routeFromLocation({pathname:'/admin/dashboard',hash:''},'customer'),null);assert.equal(p.routeFromLocation({pathname:'/',hash:'#%E0%A4%A'},'customer'),null);assert.equal(p.normalizeLegacy({hash:'#m_dashboard',search:'?marketer=MK-TEST'}),'/merchant/dashboard?marketer=MK-TEST');assert.equal(p.normalizeLegacy({hash:'#register',search:'?marketer=MK-TEST'}),'/register?marketer=MK-TEST');assert.equal(p.authRoute({hash:'',pathname:'/register'}),'register');assert.equal(p.routeURL('orders','customer','?store=abc'),'/customer/orders?store=abc');assert.equal(p.routeURL('orderDetail','customer'),null);
const html=readFileSync('index.html','utf8')+readFileSync('app.js','utf8');assert.doesNotMatch(html,/from ['"]\.\//);assert.match(html,/namedStoreUrl\(m/);assert.doesNotMatch(html,/pushState\(\{tab\}, '', '#'/);
// Execute actual navigation and modal popstate behavior.
const listeners={},location={pathname:'/merchant/dashboard',search:'?marketer=MK-TEST',hash:''},calls=[];
const hidden=new Set(['modalRoot']);const doc={getElementById:id=>({classList:{contains:()=>hidden.has(id),add:()=>hidden.add(id)},innerHTML:''})};
const c={window:{scrollTo(){},addEventListener:(event,fn)=>listeners[event]=fn},S:{role:'merchant',profile:{},tab:'m_dashboard'},MARKETING_CONFIG:{backendEnabled:false},history:{state:{localDepth:1},pushState:(state,t,url)=>calls.push({state,url}),replaceState:(state,t,url)=>calls.push({state,url})},location,URLSearchParams,document:doc,renderShell(){},routeURL:p.routeURL,routeFromLocation:p.routeFromLocation,defaultTabForRole:()=> 'm_dashboard',Auth:{switchTab(){}}};vm.createContext(c);vm.runInContext(html.slice(html.indexOf('function navURL('),html.indexOf('function defaultTabForRole()')),c);
c.window.go('m_orders');assert.equal(calls.at(-1).url,'/merchant/orders?marketer=MK-TEST');listeners.popstate({state:{tab:'m_profile'}});assert.equal(c.S.tab,'m_profile');hidden.delete('modalRoot');listeners.popstate({state:{tab:'m_dashboard'}});assert.equal(c.S.tab,'m_dashboard');assert.ok(hidden.has('modalRoot'));
c.S.role='customer';c.S.activeMerchantId='acad1';c.S.tab='home';c.window.go('merchantPage');assert.ok(calls.at(-1).url.includes('store=acad1'),'store link kept');c.window.go('home');assert.ok(!calls.at(-1).url.includes('store='),'store link removed');c.window.go('myBookings');assert.ok(calls.at(-1).url.startsWith('/customer/my-bookings'));console.log('PASS store link and my-bookings routes');
// مسارات الأدوار بقت بتتخدم من middleware (ستاتوس 200 حقيقي) مش من _redirects:
// قاعدة `X /index.html 200` بتتحوّل 308 على /، ومع وجود 404.html بتوقف خالص.
const rules=readFileSync('_redirects','utf8');
assert.doesNotMatch(rules,/\/index\.html 200/m,'مفيش قاعدة بتعمل rewrite لـindex.html — دي بتكسر مع 404.html');
assert.doesNotMatch(rules,/^\/\* /m);assert.doesNotMatch(rules,/^\/__\//m);
const mw=readFileSync('functions/_middleware.js','utf8');
for(const role of Object.keys(p.ROLE_TABS))assert.ok(mw.includes(role),'الـmiddleware بيغطي /'+role+'/*');
const routes=JSON.parse(readFileSync('_routes.json','utf8'));
for(const role of Object.keys(p.ROLE_TABS))assert.ok(routes.include.includes('/'+role+'/*'),'/'+role+'/* داخل نطاق الدوال');
console.log('PASS all role routes roundtrip, legacy hash+query migration, wrong-role rejection, malformed hashes, Back/modal behavior, root assets and narrow SPA rewrites');
