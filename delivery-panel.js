// لوحة المندوب (مهامي/السجل/ملفي) — موديول بيتحمّل لما المندوب يفتح لوحته بس.
// مش جزء من أول تحميل الموقع: app.js بيستوردها بالطلب (import) ويمرّر لها السياق.
let S,emptyState,fmtDate,esc,DeliveryBatch,CourierRefMod,MerchantPlans,pickupStopCard,deliveryStopCard;
export function init(ctx){({S,emptyState,fmtDate,esc,DeliveryBatch,CourierRefMod,MerchantPlans,pickupStopCard,deliveryStopCard}=ctx);}
export function renderDeliveryDashboard(){
  if(S.agentNoLink) return `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><h4>حسابك غير مربوط بأي مندوب</h4><p>حسابك اتحدد كمندوب توصيل، بس لسه مش مربوط بملفك. كلّم الإدارة عشان تكمل الربط.</p></div>`;
  const a = S.myAgent;
  if(!a) return emptyState('fa-hourglass-half','جاري تحميل بياناتك','');
  if(a.status==='PENDING') return `<div class="empty-state"><i class="fa-solid fa-clock"></i><h4>طلبك قيد المراجعة</h4><p>الإدارة بتراجع طلبك كمندوب. لما توافق وتفعّل حسابك هيوصلك إشعار.</p></div>`;
  if(a.status==='SUSPENDED') return `<div class="empty-state"><i class="fa-solid fa-ban"></i><h4>حسابك معلّق حاليًا</h4><p>كلّم الإدارة عشان تعرف السبب.</p></div>`;
  const all = S.myAgentSubOrders||[];
  const trip = DeliveryBatch.courierTrip(all);
  const delivered = all.filter(s=>s.status==='DELIVERED');
  return `
    <div class="stat-grid">
      <div class="stat-card"><i class="stat-ic fa-solid fa-route"></i><div class="num">${trip.stopCount}</div><div class="lbl">محطات رحلتك</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-circle-check"></i><div class="num">${delivered.length}</div><div class="lbl">تم تسليمها</div></div>
    </div>
    ${trip.stopCount? `
    ${trip.pickups.length?`<div class="section-head"><h3>1) الاستلام من المتاجر</h3></div><div class="list-gap trip-pickups">${trip.pickups.map(pickupStopCard).join('')}</div>`:''}
    <div class="section-head"><h3>${trip.pickups.length?'2) ':''}التسليم للعملاء</h3></div>
    <div class="list-gap trip-deliveries">${trip.deliveries.map(deliveryStopCard).join('')}</div>`
    : emptyState('fa-motorcycle','لا توجد رحلة حالية','هتظهر هنا أول ما المتجر أو الإدارة يسندلك طلب')}
    ${CourierRefMod.cardHTML({agent:a,settings:S.settings,esc})}
  `;
}
export function renderDeliveryHistory(){
  const list = (S.myAgentSubOrders||[]).filter(s=>s.status==='DELIVERED'||s.status==='CANCELLED').sort((a,b)=>b.createdAt-a.createdAt);
  if(!list.length) return emptyState('fa-clock-rotate-left','لا يوجد سجل توصيل بعد','');
  return `<div class="list-gap">${list.map(s=>`
    <div class="order-card">
      <div class="top-row"><span class="oid">#${s.parentOrderId}</span><span class="status-pill ${s.status==='DELIVERED'?'status-active':'status-suspended'}"><i class="fa-solid ${s.status==='DELIVERED'?'fa-circle-check':'fa-circle-xmark'}"></i> ${s.status==='DELIVERED'?'تم التسليم':'ملغي'}</span></div>
      <div class="date">${fmtDate(s.createdAt)}</div>
      <p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0"><i class="fa-solid fa-location-dot"></i> ${esc(s.deliveryAddress)}</p>
    </div>`).join('')}</div>`;
}
export function renderDeliveryProfile(){
  const a = S.myAgent;
  if(!a) return emptyState('fa-hourglass-half','جاري التحميل','');
  return `
    <div class="card" style="text-align:center;padding:22px">
      <div style="width:64px;height:64px;border-radius:50%;background:var(--teal-tint);color:var(--teal);display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 10px"><i class="fa-solid fa-motorcycle"></i></div>
      <h3 style="margin:0">${esc(a.name||'')}</h3>
      <p style="color:var(--ink-soft);font-size:13px;margin:4px 0 0">${esc(a.phone||'')}${a.vehicleType?' · '+esc(a.vehicleType):''}</p>
      <p style="color:var(--gold);font-size:13px;margin:6px 0 0">${Number(a.ratingCount)>0?`<i class="fa-solid fa-star"></i> ${a.rating||'—'} (${a.ratingCount} تقييم)`:'لسه مفيش تقييمات'}</p>
    </div>
    ${CourierRefMod.cardHTML({agent:a,settings:S.settings,esc})}
    <div class="list-gap" style="margin-top:16px">
      ${MerchantPlans.supportHref(S.settings.supportWhatsapp,'مرحبًا، أحتاج مساعدة كمندوب توصيل')?`<div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="openSupport('مرحبًا، أحتاج مساعدة كمندوب توصيل')"><span><i class="fa-brands fa-whatsapp" style="color:var(--teal);margin-left:8px"></i> الدعم الفني</span><i class="fa-solid fa-chevron-left"></i></div>`:''}
            <div class="card menu-row" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="openTelegramLink('delivery')"><span><i class="fa-brands fa-telegram" style="color:var(--teal);margin-left:8px"></i> إشعارات الطلبات على تليجرام</span><i class="fa-solid fa-chevron-left"></i></div>
      <button class="btn btn-danger" onclick="Auth.logout()"><i class="fa-solid fa-arrow-right-from-bracket"></i> تسجيل الخروج</button>
    </div>
  `;
}
