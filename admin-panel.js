// Read-only presentation for the existing admin role. Never grants permissions.
export const ADMIN_PAGES=[
 ['a_dashboard','fa-chart-simple','نظرة عامة','الرئيسية'],
 ['a_new_orders','fa-bell','طلبات جديدة','الطلبات'],['a_orders','fa-receipt','كل الطلبات','الطلبات'],['a_recurring','fa-repeat','الطلبات الأسبوعية','الطلبات'],
 ['a_merchants','fa-shop','التجار','الشركاء'],['a_providers','fa-user-doctor','مقدمو الخدمة','الشركاء'],['a_agents','fa-motorcycle','مناديب التوصيل','الشركاء'],['a_walkins','fa-user-plus','زباين المحلات','الشركاء',true],['a_outreach','fa-paper-plane','التواصل مع التجار','الشركاء',true],
 ['a_users','fa-users','الأعضاء والأكواد','النمو'],['a_marketers','fa-bullhorn','المسوقون','النمو'],['a_mk_leads','fa-paper-plane','متابعة شغل المسوقين','النمو'],['a_course','fa-graduation-cap','متابعة كورس المسوقين','النمو',true],['a_support','fa-headset','محادثات الدعم','الشركاء'],['a_approvals','fa-circle-check','الموافقات','النمو'],['a_publish','fa-bullhorn','مساعد النشر','النمو',true],['a_mk_all_leads','fa-address-book','ليدز كل المسوقين','النمو',true],['a_subscriptions','fa-gem','الاشتراكات والباقات','النمو'],['a_coupons','fa-ticket','أكواد الخصم','النمو'],
 ['a_products','fa-box','المنتجات','الكتالوج'],['a_categories','fa-tags','الأقسام','الكتالوج'],
 ['a_settlements','fa-sack-dollar','الكشوف والتسويات','المالية'],['a_reports','fa-chart-pie','التقارير','المالية'],
 ['a_settings','fa-gear','الإعدادات','إدارة',true],['a_dbsetup','fa-database','قاعدة البيانات','إدارة',true],['a_audit','fa-clock-rotate-left','سجل النشاط','إدارة',true]
];
// الشريط السفلي في الموبايل: 4 مجموعات + المزيد. كل زرار بيفتح أول صفحة في مجموعته، وباقي صفحات المجموعة تابات فوق الصفحة. على الكمبيوتر القايمة الجانبية بتعرض كل الصفحات مجمّعة.
export const ADMIN_BOTTOM=[['الرئيسية','fa-house','a_dashboard'],['الطلبات','fa-receipt','a_new_orders'],['الشركاء','fa-handshake','a_merchants'],['النمو','fa-arrow-trend-up','a_users']];
export const adminPages=superAdmin=>ADMIN_PAGES.filter(p=>!p[4]||superAdmin);
const button=(p,tab,extra='')=>`<button class="nav-btn ${extra} ${tab===p[0]?'active':''}" ${tab===p[0]?'aria-current="page"':''} onclick="go('${p[0]}')"><i class="fa-solid ${p[1]}" aria-hidden="true"></i><span>${p[2]}</span></button>`;
export function adminNavigation(tab,superAdmin,counts={}){
 const pages=adminPages(superAdmin);let group='';
 const side=pages.map(p=>{let title='';if(group!==p[3]){group=p[3];title=`<span class="admin-nav-group nav-extra">${group}</span>`;}const n=Math.max(0,Number(counts[p[0]])||0);const item=n?{...p,2:p[2]+' ('+n+')'}:p;return title+button(item,tab,'nav-extra');}).join('');
 const cur=(pages.find(p=>p[0]===tab)||[])[3];
 const bottom=ADMIN_BOTTOM.map(g=>{const grp=pages.find(p=>p[0]===g[2])[3],on=cur===grp,n=pages.filter(p=>p[3]===grp).reduce((t,p)=>t+Math.max(0,Number(counts[p[0]])||0),0);return `<button class="nav-btn admin-group-btn ${on?'active':''}" ${on?'aria-current="true"':''} onclick="go('${g[2]}')"><i class="fa-solid ${g[1]}" aria-hidden="true"></i><span>${g[0]}${n?' ('+n+')':''}</span></button>`;}).join('');
 return `<div class="admin-nav-brand"><img src="/logo.svg" alt=""><div>على بابك<small>مساحة الإدارة</small></div></div>`+side+bottom+`<button class="nav-btn admin-menu-button ${cur&&!ADMIN_BOTTOM.some(g=>pages.find(p=>p[0]===g[2])[3]===cur)?'active':''}" onclick="openAdminMenu()" aria-label="باقي صفحات الإدارة"><i class="fa-solid fa-bars" aria-hidden="true"></i><span>المزيد</span></button>`;
}
export function adminMenu(superAdmin){let group='';const bottom=ADMIN_BOTTOM.map(g=>ADMIN_PAGES.find(p=>p[0]===g[2])[3]);return `<div class="modal-head"><h3>باقي صفحات الإدارة</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div><div class="admin-menu-list">${adminPages(superAdmin).filter(p=>!bottom.includes(p[3])).map(p=>{let title='';if(group!==p[3]){group=p[3];title=`<h4 class="admin-menu-group">${group}</h4>`;}return title+`<button class="btn btn-ghost" onclick="adminMenuGo('${p[0]}')"><i class="fa-solid ${p[1]}" aria-hidden="true"></i>${p[2]}</button>`;}).join('')}</div><div class="admin-menu-refresh" style="border-top:1px solid var(--line);margin-top:14px;padding-top:14px"><button class="btn btn-ghost" style="width:100%" onclick="adminRefreshApp()"><i class="fa-solid fa-rotate" aria-hidden="true"></i>تحديث الصفحة (آخر نسخة)</button><p style="font-size:12px;color:var(--ink-soft);margin:8px 0 0">لو الصفحة شكلها قديم أو الإعدادات مش بتظهر صح، اضغط هنا يحمّل أحدث نسخة من الموقع.</p></div>`;}
export function adminPageHeading(tab,superAdmin){const p=ADMIN_PAGES.find(p=>p[0]===tab);if(!p)return '';const sib=adminPages(superAdmin).filter(x=>x[3]===p[3]);const tabs=sib.length>1&&ADMIN_BOTTOM.some(g=>ADMIN_PAGES.find(x=>x[0]===g[2])[3]===p[3])?`<div class="admin-subtabs" role="tablist" aria-label="${p[3]}">${sib.map(x=>`<button role="tab" aria-selected="${x[0]===tab}" class="${x[0]===tab?'active':''}" onclick="go('${x[0]}')"><i class="fa-solid ${x[1]}" aria-hidden="true"></i> ${x[2]}</button>`).join('')}</div>`:'';return `<header class="admin-page-heading"><div><p>الإدارة / ${p[3]}</p><h1>${p[2]}</h1></div><span class="admin-access">${superAdmin?'إدارة الموقع':'أدمن مساعد'}</span></header>${tabs}`;}
const uid=u=>u._id||u.id;
// Immutable attribution wins over mutable legacy data. Deleted accounts are never counted as customers.
export function customerAcquisition(users=[],attributions=[]){
 const people=new Map(users.filter(u=>uid(u)).map(u=>[uid(u),u])),owners=users.filter(u=>u.role==='MARKETER'||u.marketer===true),proof=new Map();
 for(const a of attributions){if(a.id&&a.referrerId&&a.id!==a.referrerId)proof.set(a.id,a.referrerId);}
 return owners.map(owner=>{let recorded=0,legacy=0,marketersRecorded=0,marketersLegacy=0;for(const [id,user] of people){if(id===uid(owner)||!['CUSTOMER','MARKETER'].includes(user.role))continue;const fixed=proof.has(id),referrer=fixed?proof.get(id):user.referredBy;if(referrer!==uid(owner))continue;if(user.role==='CUSTOMER'){if(fixed)recorded++;else legacy++;}else{if(fixed)marketersRecorded++;else marketersLegacy++;}}return {id:uid(owner),name:[owner.firstName,owner.lastName].filter(Boolean).join(' ')||'مسوق بدون اسم',code:owner.referralCode||'',recorded,legacy,total:recorded+legacy,marketersRecorded,marketersLegacy,marketers:marketersRecorded+marketersLegacy};}).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,'ar'));
}
export function acquisitionHTML({users=[],attributions=[],status='loading',usersReady=false,search=''},esc){
 if(!usersReady)return '<section class="card" role="status">جاري تحميل الأعضاء. لا نعرض البيانات الناقصة كصفر.</section>';
 const q=search.trim().toLocaleLowerCase(),rows=customerAcquisition(users,attributions).filter(r=>[r.name,r.code].some(v=>v.toLocaleLowerCase().includes(q)));
 const notice=status==='ready'?'تم تحميل سجل الأكواد. العدد حسب دور الحساب الحالي.':status==='legacy'?'المعروض من الإحالات القديمة فقط. السجل الثابت متاح لإدارة الموقع فقط، وقد تكون الأعداد ناقصة.':status==='error'?'سجل الأكواد الثابت غير متاح. المعروض من بيانات الإحالة القديمة فقط وقد يكون ناقصًا. راجع صلاحية قراءة السجل.':'جاري تحميل سجل الأكواد الثابت. الأعداد القديمة مؤقتة وقد تكون ناقصة.';
 return `<section class="admin-report-intro"><h2>كل مسوق جاب كام عميل ومسوق؟</h2><p>${notice}</p><p>دي حسابات حسب دورها الحالي: عملاء ومسوقون آخرون سجلوا بالكود. مش زيارات أو طلبات انضمام أو استحقاق عمولة. الإحالة القديمة قابلة للتعديل سابقًا، وليست إثباتًا تاريخيًا.</p></section><div class="admin-acquisition-list">${rows.map(r=>`<article class="card admin-acquisition-card"><div class="row-between"><div><h3>${esc(r.name)}</h3><span class="admin-code" dir="ltr">${esc(r.code||'بدون كود')}</span></div></div><div class="admin-acquisition-metrics"><div class="admin-customer-count"><b>${r.total}</b><span>عميل حالي${status==='ready'?'':' · مؤقت'}</span><small>سجل ثابت: ${status==='ready'?r.recorded:'غير متاح'} · قديم: ${r.legacy}</small></div><div class="admin-marketer-count"><b>${r.marketers}</b><span>مسوق آخر${status==='ready'?'':' · مؤقت'}</span><small>سجل ثابت: ${status==='ready'?r.marketersRecorded:'غير متاح'} · قديم: ${r.marketersLegacy}</small></div></div></article>`).join('')||'<section class="card">لا يوجد مسوقون مطابقون للبحث.</section>'}</div>`;
}
export function memberOverview(users,ready){const count=role=>ready?users.filter(u=>role==='MARKETER'?(u.role===role||u.marketer===true):u.role===role).length:'…';return `<div class="admin-member-stats"><div><b>${ready?users.length:'…'}</b><span>كل الأعضاء</span></div><div><b>${count('CUSTOMER')}</b><span>عملاء حاليون</span></div><div><b>${count('MARKETER')}</b><span>مسوقون</span></div></div>`;}

// The menu is a modal. Closing it goes back one history step, which is async. Navigating in the same tick got undone by that step, so every menu button bounced back to the previous page. Wait for the step, then navigate.
if(typeof window!=='undefined')window.adminMenuGo=tab=>{if(history.state&&history.state.modal){addEventListener('popstate',()=>window.go(tab),{once:true});window.UI.closeModal();}else{window.UI.closeModal();window.go(tab);}};

// Admin menu button: ask the browser for the newest app version, then reload. Gives up waiting after 4 seconds and reloads anyway.
if(typeof window!=='undefined')window.adminRefreshApp=async()=>{
  try{window.UI&&window.UI.toast&&window.UI.toast('جاري تحميل آخر نسخة...');}catch(e){}
  try{
    const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
    if(reg)await Promise.race([reg.update(),new Promise(r=>setTimeout(r,4000))]);
  }catch(e){}
  location.reload();
};
