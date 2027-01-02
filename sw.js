// Cache only public local app files. Never cache Firebase data, auth requests or external resources.
// __BUILD__ بيتبدل وقت البناء ببصمة محتوى ملفات الشل — الكاش بيتغير بس لما الشل نفسه يتغير.
const CACHE='alababak-sw-__BUILD__';
const SHELL=['/app.js','/job-title.js','/dark-mode.js','/courier-referral.js','/outreach.js','/store-clusters.js','/terms.html','/privacy.html','/doorman.js','/shop.js','/queue.js','/queue-payout.js','/queue-pay.js','/queue-alerts.js','/queue-summary.js','/queue-presence.js','/merchant-alerts.js','/merchant-bar.js','/fast-boot.js','/terms-consent.js','/terms-consent.css','/marketer-benefits.js','/services.js','/public-profiles.js','/list-pager.js','/team-join.js','/att-quick.js','/store-points.js','/cart-reminder.js','/delivery-sub.js','/ad-slots.js','/store-hours.js','/favorites.js','/marketer-contest.js','/marketer-insights.js','/order-timeline.js','/merchant-ratings.js','/feature-flags.js','/product-paste.js','/product-paste-ui.js','/store-photo.js','/push-client.js','/order-tx.js','/order-money.js','/order-points-tx.js','/delivery-batch.js','/app-fonts.css','/fonts/plex-arabic-400-arabic.woff2','/fonts/plex-arabic-400-latin.woff2','/fonts/plex-arabic-600-arabic.woff2','/fonts/fa-solid-900.woff2','/fonts/fa-regular-400.woff2','/fonts/fa-brands-400.woff2','/shared-catalog.js','/shared-catalog.css','/product-list.js','/trial-once.js','/browse-tools.js','/product-page.js','/store-offers.js','/product-sheet.js','/product-sheet-ui.js','/product-list.css','/marketer-program.js','/marketer-program-ui.js','/marketer-locked.js','/referral-report.js','/navigation-history.js','/store-link-codes.js','/store-sharing.js','/store-manifest.js','/store-pwa.js','/storefront.js','/store-types.js','/app-routes.js','/nearby-stores.js','/egypt-locations.js','/egypt-locations-data.js','/password-policy.js','/founding-merchants.js','/sub-expiry.js','/sub-cancel.js','/marketer-role.js','/member-roles.js','/member-ban.js','/member-id.js','/referral-codes.js','/role-mode.js','/guest-browse.js','/store-search.js','/fuse.js','/support-requests.js','/support-faq-extra.js','/telegram-notify.js','/auth-policy.js','/store.html','/queue.html','/walkin.js','/merchant-plans.js','/','/index.html','/manifest.webmanifest','/icon-192.png','/icon-512.png','/maskable-512.png','/apple-touch-icon.png','/icon.svg','/marketer-publisher.js','/phone-gate.js','/marketing-config.js','/pwa-install.js','/brand.css','/redesign.css','/design-system.css','/look-tidy.css','/job-image.js','/job-alerts.js','/signup-codes.js','/designs.js','/designers.js','/designer-page.js','/designer.html','/brand.js','/logo.svg','/logo-reverse.svg','/basma-store.js','/store-visibility.js','/store-cache.js','/area-pages.js','/store-slug.js','/staff-attendance.js','/provider-exams.js','/academy-owner.js','/academy-subs.js','/provider-students.js','/academy-waitlist.js','/provider-helpers.js','/provider-income.js','/provider-waitlist.js','/provider-notes.js','/provider-groups.js','/student-import.js','/order-staff.js','/provider-guardians.js','/provider-attendance.js','/academy-notes.js','/academy-players.js','/admin-store-settings.js','/broadcast-audience.js','/admin-panel.js','/course-page.js','/support-thread.js','/team-work.js','/publish-assistant.js','/pub-media.js','/store-orders-commission.js'];
// اللي بيتحمّل فعلاً في أول زيارة. باقي SHELL بيتخزّن أول مرة يُستخدم بس (runtime cache)
// عشان أول فتحة ماتنزّلش موديولات مش محتاجها — أغلبها أصلًا مدموج جوه app.js.
const CORE=['/','/index.html','/manifest.webmanifest','/icon-192.png','/icon-512.png','/maskable-512.png','/apple-touch-icon.png','/icon.svg','/logo.svg','/logo-reverse.svg','/brand.js','/pwa-install.js','/brand.css','/redesign.css','/design-system.css','/look-tidy.css','/app-fonts.css','/shared-catalog.css','/product-list.css','/terms-consent.css','/fonts/plex-arabic-400-arabic.woff2','/fonts/plex-arabic-400-latin.woff2','/fonts/plex-arabic-600-arabic.woff2','/fonts/fa-solid-900.woff2','/store.html','/queue.html','/designer.html'];
// التثبيت بيستخدم كاش المتصفح العادي (مش cache:'reload') عشان الملفات اللي ماتغيرتش ترجع 304 بدل تحميل كامل كل ترقيم.
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE.map(u=>new Request(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('alababak-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin) return;
 // صفحات مستقلة (كورس التسويق): مالهاش علاقة بشل التطبيق — بنسيبها تروح للسيرفر زي ما هي.
 if(/^\/(course-signup|course)\/?$/.test(url.pathname)) return;
 if(req.mode==='navigate' && (url.pathname==='/' || url.pathname==='/index.html' || /^\/(customer|merchant|delivery|marketer|admin)\//.test(url.pathname) || /^\/(login|register|guest)\/?$/.test(url.pathname))){
  event.respondWith(fetch(req).then(res=>{if(res.ok){const copy=res.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put('/index.html',copy)));}return res;}).catch(()=>caches.match('/index.html')));
  return;
 }
 if(!SHELL.includes(url.pathname)) return;
 // ملفات JS/CSS اللي ليها ?v= (النسخة جوه الرابط): نرجّعها من الكاش فورًا ونحدّثها في الخلفية، من غير ما كل فتحة تستنى السيرفر.
 if(/^\?v=[\w.-]+$/.test(url.search) && /\.(js|css)$/.test(url.pathname)){
  event.respondWith(caches.open(CACHE).then(async cache=>{
   const hit=await cache.match(req);
   const net=fetch(req,{cache:'no-cache'}).then(res=>{if(res.ok)cache.put(req,res.clone());return res;});
   if(hit){event.waitUntil(net.catch(()=>{}));return hit;}
   return net.catch(()=>caches.match(req));
  }));
  return;
 }
 // Network-first prevents an old HTML/new module mix during updates.
 event.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{if(res.ok){const copy=res.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)));}return res;}).catch(()=>caches.match(req)));
});

self.addEventListener('push',event=>{
 let d={};try{d=event.data?event.data.json():{};}catch(e){try{d={message:event.data.text()};}catch(_){}}
 const title=String(d.title||'على بابك').slice(0,100),body=String(d.message||d.body||'').slice(0,300);
 event.waitUntil(self.registration.showNotification(title,{body,icon:'/icon-192.png',badge:'/icon-192.png',dir:'rtl',lang:'ar',tag:d.tag||undefined}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const c of list){if('focus' in c) return c.focus();}return self.clients.openWindow('/');}));
});
