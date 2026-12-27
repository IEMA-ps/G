// لوحة المسوّق (الرئيسية/الليدز/التجار/الأرباح) — موديول بيتحمّل لما المسوّق يفتح لوحته بس.
// مش جزء من أول تحميل الموقع. app.js بيمرّر كائن سياق فيه getters، وكل رسم بياخد القيم الحالية
// (عشان الأسماء اللي بتتغيّر وقت التشغيل تفضل صح).
let S,emptyState,esc,fmtDate,fmtMoney,MarketerContest,AdSlots,FeatureFlags,MERCHANT_STATUS,MK_ATTN,MarketerInsights,MarketerOffer,MarketerToolsMod,MkPub,MkPubMod,Program,StoreMk,TeamWork,contestOn,mkBaseRateLabel,mkMyTotals,mkRate,mkSource,mkTier,mkTierProgress,mkTiers,namedStoreUrl,renderMyRates,renderMyWithdrawals,siteStores,twErrBox,typeLabel,waLink;
let ctx=null;
export function init(c){ ctx=c; }
function sync(){ ({S,emptyState,esc,fmtDate,fmtMoney,MarketerContest,AdSlots,FeatureFlags,MERCHANT_STATUS,MK_ATTN,MarketerInsights,MarketerOffer,MarketerToolsMod,MkPub,MkPubMod,Program,StoreMk,TeamWork,contestOn,mkBaseRateLabel,mkMyTotals,mkRate,mkSource,mkTier,mkTierProgress,mkTiers,namedStoreUrl,renderMyRates,renderMyWithdrawals,siteStores,twErrBox,typeLabel,waLink}=ctx); }
export function renderMarketerContestCard(){ sync();
  if(!contestOn()) return '';
  const month=MarketerContest.monthKey(Date.now()), pub=MarketerContest.visibleContest(S.settings,month);
  const mine=MarketerContest.ownCount(S.mkSubs||[], S.user.uid, month);
  return `<div class="card" style="margin-bottom:14px;border-color:var(--gold)"><b style="font-size:14px"><i class="fa-solid fa-trophy" style="color:var(--gold)"></i> مسابقة الشهر</b>
    ${pub&&pub.prize?`<p style="font-size:13px;margin:8px 0 0">الجائزة: <b>${esc(pub.prize)}</b></p>`:''}
    <p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 0;line-height:1.8">بتحسب لك كل محل يدفع أول اشتراك ليه والإدارة تعتمده خلال الشهر. عندك الشهر ده (تقريبي، الترتيب المعتمد هو اللي بتنشره الإدارة): <b>${mine}</b></p>
    ${pub&&pub.standings.length?`<div style="margin-top:10px;font-size:12.5px">${pub.standings.map(r=>`<div class="row-between"><span>${r.rank}. ${esc(r.name)}</span><b>${r.count}</b></div>`).join('')}<div style="font-size:11px;color:var(--ink-soft);margin-top:6px">آخر تحديث للترتيب: ${fmtDate(pub.publishedAt)}</div></div>`:'<p style="font-size:12px;color:var(--ink-soft);margin:8px 0 0">الإدارة لسه ما نشرتش الترتيب.</p>'}</div>`;
}
export function renderMarketerInsights(){ sync();
  if(!FeatureFlags.isOn(S.settings,'marketerInsightsEnabled')) return '';
  const ms=S.mkMerchants||[], sm=MarketerInsights.monthSummary(ms,S.mkSubOrders||[]), att=MarketerInsights.needsAttention(ms);
  const chg=(c,p)=>{ const v=MarketerInsights.change(c,p); return v===null?'':`<span style="font-size:11px;color:${v>=0?'var(--success)':'var(--danger)'}">${v>=0?'▲':'▼'} ${Math.abs(v)}% عن الشهر اللي فات</span>`; };
  const msg=a=>a.kind==='PENDING'?'':`أهلاً ${a.m.managerName||''}، بخصوص اشتراك "${a.m.businessName}" في تطبيق على بابك، تحب نجدده؟`;
  return `<div class="card" style="margin-bottom:14px"><b style="font-size:14px">ملخص الشهر ده</b>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;font-size:12.5px">
      <div style="flex:1;min-width:120px"><div style="font-size:18px;font-weight:700">${sm.cur.orders}</div>طلبات مسلّمة<br>${chg(sm.cur.orders,sm.prev.orders)}</div>
      <div style="flex:1;min-width:120px"><div style="font-size:18px;font-weight:700">${fmtMoney(sm.cur.gross)}</div>مبيعات محلاتي<br>${chg(sm.cur.gross,sm.prev.gross)}</div>
      <div style="flex:1;min-width:120px"><div style="font-size:18px;font-weight:700">${sm.cur.newStores}</div>محلات سجّلتها<br><span style="font-size:11px;color:var(--ink-soft)">الشهر اللي فات: ${sm.prev.newStores}</span></div>
    </div></div>
    ${att.length?`<div class="card" style="margin-bottom:14px"><b style="font-size:14px">محلات محتاجة متابعة (${att.length})</b><div class="list-gap" style="margin-top:10px">${att.slice(0,8).map(a=>{const t=MK_ATTN[a.kind];return `<div class="row-between" style="font-size:12.5px"><span><b>${esc(a.m.businessName)}</b><br><span style="color:${t[1]}">${t[0]}${a.kind==='EXPIRED'?' من '+a.days+' يوم':a.kind==='EXPIRING'?' بعد '+a.days+' يوم':a.kind==='PENDING'&&a.days?' من '+a.days+' يوم':''}</span></span>${a.kind!=='PENDING'&&a.m.phone?`<a class="btn btn-ghost btn-sm" style="width:auto" target="_blank" rel="noopener" href="${waLink(a.m.whatsappNumber||a.m.phone,msg(a))}"><i class="fa-brands fa-whatsapp"></i> كلّمه</a>`:''}</div>`;}).join('')}</div></div>`:''}`;
}
export function renderMarketerDashboard(){ sync();
  // سجل الحوافز مش شرط لعرض اللوحة: لو المستمع لسه ما وصلش أو فشل، بنعيد الاشتراك ونعرض باقي الشاشة.
  // أرقام الفلوس بتظهر «—» لحد ما السجل يوصل — مش صفر — عشان مايتعرضش رصيد غلط.
  const creditsKnown = !Program.enabled()||Program.creditsReady();
  if(!creditsKnown) Program.ensureSubscribed();
  const money = v => creditsKnown?fmtMoney(v):'—';
  const t = mkMyTotals(); const ms = S.mkMerchants||[];
  return `
    ${creditsKnown?'':'<div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-circle-info"></i> سجل الحوافز لسه بيتحمّل — أرقام الرصيد هتظهر أول ما يوصل. تقدر تكمّل شغلك من تاب «الليدز» عادي.</div>'}
    ${MkPubMod.leadsSummaryHTML({rows:(S.mkPub&&S.mkPub.rows)||[],status:(S.mkPub&&S.mkPub.status)||'loading'})}
    ${(()=>{const bs=MarketerOffer.bonusState(S.mkSubs||[],S.user.uid,S.settings);return bs.cfg.on||bs.count>0?MarketerOffer.bonusCardHTML(bs,esc):'';})()}
    ${String(S.role||'').toUpperCase()==='MARKETER' ? `<a class="card" href="/course" style="display:flex;align-items:center;gap:10px;margin-bottom:14px;text-decoration:none;color:inherit;border-color:var(--teal)">
      <i class="fa-solid fa-graduation-cap" style="color:var(--teal);font-size:18px"></i>
      <span style="flex:1"><b style="font-size:14px">كورس المسوقين</b><small style="display:block;font-size:11.5px;color:var(--ink-soft)">١١ درس — افتح بكودك</small></span>
      <i class="fa-solid fa-chevron-left" style="color:var(--ink-soft)"></i>
    </a>` : ''}
    ${AdSlots.adSlotHTML(S.settings,'mkDash',esc)}
    ${Program.incentive()}
    ${Program.lockedCard()}
    ${MarketerToolsMod&&MarketerToolsMod.renderMarketerGrowth?MarketerToolsMod.renderMarketerGrowth(S,esc):''}
    ${StoreMk.cardHTML({records:S.mkCommissions||[], withdrawals:S.mkWithdrawals||[], stores:siteStores().map(m=>({name:m.businessName||'متجر', url:namedStoreUrl(m)})), code:(S.profile&&S.profile.referralCode)||'', marketerId:S.user.uid, esc, money:fmtMoney})}
    ${renderMarketerInsights()}
    ${renderMarketerContestCard()}
    <div class="hint-box" style="margin-bottom:14px">${mkSource()!=='ORDERS'?'نسبتك بتتحسب من اشتراكات محلاتك اللي الإدارة اعتمدتها، حسب شروط كل باقة. ':''}${mkSource()!=='SUBSCRIPTIONS'?`${mkRate(S.profile)}% من عمولة المنصة على الطلبات المسلّمة حسب إعدادات الإدارة.`:''}</div>
    ${(()=>{ const tr = mkTier(ms.filter(m=>m.status==='ACTIVE').length); const tiers = mkTiers(); return `<div class="card" style="margin-bottom:14px">
      <div class="row-between"><b style="font-size:14px">مستواك: ${esc(tr.cur.name)}</b><span class="badge-chip">${tr.cur.bonus>0?'+'+tr.cur.bonus+'% على كل باقة':mkBaseRateLabel()}</span></div>
      <div role="progressbar" aria-label="التقدم للمستوى التالي" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${mkTierProgress(tr)}" style="height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin:10px 0 6px"><div style="width:${mkTierProgress(tr)}%;height:100%;background:var(--teal)"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink-soft)">${tiers.map(x=>`<span>${esc(x.name)} (${x.min})</span>`).join('')}</div>
      <div style="font-size:12px;color:var(--ink-soft)">${tr.next?`باقي ${tr.need} محل نشط للوصول لمستوى «${esc(tr.next.name)}» (+${tr.next.bonus}%)`:'وصلت لأعلى مستوى 🎉'}</div></div>`; })()}
    <div class="stat-grid">
      <div class="stat-card"><i class="stat-ic fa-solid fa-shop"></i><div class="num">${ms.length}</div><div class="lbl">محلاتي (${ms.filter(m=>m.status==='ACTIVE').length} نشط)</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-chart-line"></i><div class="num">${fmtMoney(t.gross)}</div><div class="lbl">مبيعات محلاتي المسلّمة</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-coins"></i><div class="num">${money(t.earn)}</div><div class="lbl">إجمالي نسبتي</div></div>
      <div class="stat-card"><i class="stat-ic fa-solid fa-wallet"></i><div class="num" style="color:var(--success)">${money(t.available)}</div><div class="lbl">الرصيد المتاح للسحب${t.pendingW>0?` (+${fmtMoney(t.pendingW)} قيد السحب)`:''}</div></div>
    </div>
    <button class="btn btn-primary" style="margin-top:16px" onclick="go('mk_tools')"><i class="fa-solid fa-bullhorn"></i> افتح أدواتك التسويقية</button>
    <button class="btn btn-ghost" style="margin-top:10px" onclick="openWithdrawRequest()"><i class="fa-solid fa-hand-holding-dollar"></i> طلب سحب الرصيد</button>
    <button class="btn btn-ghost" style="margin-top:10px" onclick="openMarketerMerchantForm()"><i class="fa-solid fa-plus"></i> تسجيل محل جديد</button>
    <button class="btn btn-ghost" style="margin-top:10px" onclick="openTelegramLink('marketer')"><i class="fa-brands fa-telegram"></i> إشعارات الطلبات على تليجرام</button>
    <div class="hint-box" style="margin-top:14px"><i class="fa-solid fa-circle-info"></i> المحل اللي تسجّله بيبقى «قيد المراجعة» لحد ما الإدارة توافق عليه وتربط حساب صاحبه. النسبة بتتحسب بعد ما الإدارة تعتمد الاشتراك (أو الطلب يوصل للعميل حسب إعدادات الإدارة).</div>`;
}
export function renderMarketerLeads(){ sync();
  if(window.MkPub) window.MkPub.ensureTimer();
  const code=S.profile.referralCode||'';
  return MkPubMod.publisherHTML({rows:(S.mkPub&&S.mkPub.rows)||[],code,status:(S.mkPub&&S.mkPub.status)||'loading',now:Date.now(),waApp:window.MkPub?MkPub.waApp():'normal'});
}
export function renderMarketerMerchants(){ sync();
  const all = S.mkMerchants||[]; const t = mkMyTotals();
  const insightsOn = FeatureFlags.isOn(S.settings,'marketerInsightsEnabled');
  const ms = insightsOn ? MarketerInsights.filterByStatus(all,S.mkFilter) : all;
  const byId = {}; t.rows.forEach(r=>byId[r.m.id]=r);
  return `
    <button class="btn btn-primary" style="margin-bottom:14px" onclick="openMarketerMerchantForm()"><i class="fa-solid fa-plus"></i> تسجيل محل جديد</button>
    ${insightsOn&&all.length?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${[['ALL','الكل'],['ACTIVE','نشط'],['PENDING','قيد المراجعة'],['SUSPENDED','موقوف']].map(([k,l])=>`<button class="btn btn-sm ${(S.mkFilter||'ALL')===k?'btn-primary':'btn-ghost'}" style="width:auto" onclick="setMkFilter('${k}')">${l} (${MarketerInsights.filterByStatus(all,k).length})</button>`).join('')}</div>`:''}
    ${ms.length? `<div class="list-gap">${ms.map(m=>{
      const st = MERCHANT_STATUS[m.status]||{}; const r = byId[m.id]||{orders:0,gross:0,earn:0};
      return `<div class="card"><div class="row-between"><b style="font-size:14px">${esc(m.businessName)}</b><span class="status-pill ${st.cls}"><i class="fa-solid ${m.status==='ACTIVE'?'fa-circle-check':m.status==='PENDING'?'fa-clock':'fa-ban'}"></i> ${st.label}</span></div>
        <p style="font-size:12px;color:var(--ink-soft);margin:6px 0">${esc(m.managerName||'')} · ${esc(typeLabel(m))}</p>
        <div style="display:flex;gap:14px;font-size:12px;flex-wrap:wrap"><span>طلبات مسلّمة: <b>${r.orders}</b></span><span>مبيعات: <b>${fmtMoney(r.gross)}</b></span><span>اشتراكات: <b>${r.subsCount}</b> (${fmtMoney(r.subsTotal)})</span><span>نسبتي: <b style="color:var(--success)">${fmtMoney(r.earn)}</b></span></div>
        ${r.m.subEndsAt?`<div style="font-size:11.5px;color:var(--ink-soft);margin-top:6px">${esc(r.m.subPlanName||'')} — ${r.m.subEndsAt>Date.now()?'ساري حتى':'انتهى في'} ${new Date(r.m.subEndsAt).toLocaleDateString('ar-EG')}</div>`:'<div style="font-size:11.5px;color:var(--danger);margin-top:6px">لا يوجد اشتراك</div>'}
        ${r.expired?'<div style="font-size:11px;color:var(--danger);margin-top:6px">انتهت مدة احتساب النسبة لهذا المحل</div>':''}
      </div>`; }).join('')}</div>` : emptyState('fa-shop','لسه ما سجّلتش محلات','اضغط «تسجيل محل جديد» أو اطلب من التاجر يكتب كودك عند التسجيل')}`;
}
export function renderMarketerEarnings(){ sync();
  // نفس منطق الرئيسية: سجل الحوافز لو لسه بيتحمّل بنعرض الشاشة وأرقامه «—» بدل ما نعلّقها.
  const creditsKnown = !Program.enabled()||Program.creditsReady();
  if(!creditsKnown) Program.ensureSubscribed();
  const money = v => creditsKnown?fmtMoney(v):'—';
  const t = mkMyTotals(); const pays = S.mkPayouts||[];
  return `
    ${creditsKnown?'':'<div class="hint-box" style="margin-bottom:14px"><i class="fa-solid fa-circle-info"></i> سجل الحوافز لسه بيتحمّل — أرقام الرصيد هتظهر أول ما يوصل.</div>'}
    <div class="card" style="margin-bottom:14px">
      <div class="summary-row" style="display:flex;justify-content:space-between;margin-bottom:6px"><span>إجمالي نسبتك</span><b>${money(t.earn)}</b></div>
      <div class="summary-row" style="display:flex;justify-content:space-between;margin-bottom:6px"><span>اللي اتصرف لك</span><b>${creditsKnown?'-'+fmtMoney(t.paid):'—'}</b></div>
      <div class="summary-row" style="display:flex;justify-content:space-between;margin-bottom:6px"><span>طلبات سحب قيد المراجعة</span><b>${creditsKnown?'-'+fmtMoney(t.pendingW):'—'}</b></div>
      <div class="summary-row" style="display:flex;justify-content:space-between;border-top:1px dashed var(--line);padding-top:8px;font-size:15px"><b>الرصيد المتاح للسحب</b><b style="color:var(--success)">${money(t.available)}</b></div>
      <button class="btn btn-primary" style="margin-top:12px" onclick="openWithdrawRequest()"><i class="fa-solid fa-hand-holding-dollar"></i> طلب سحب</button>
    </div>
    ${StoreMk.cardHTML({records:S.mkCommissions||[], withdrawals:S.mkWithdrawals||[], stores:siteStores().map(m=>({name:m.businessName||'متجر', url:namedStoreUrl(m)})), code:(S.profile&&S.profile.referralCode)||'', marketerId:S.user.uid, esc, money:fmtMoney})}
    ${renderMyRates()}
    ${renderMyWithdrawals()}
    <div class="section-head"><h3>تفاصيل كل محل</h3></div>
    ${t.rows.length? `<div class="list-gap">${t.rows.map(r=>`<div class="card"><b style="font-size:13.5px">${esc(r.m.businessName)}</b>
      <div style="font-size:12px;color:var(--ink-soft);margin-top:6px;line-height:1.9">${mkSource()!=='SUBSCRIPTIONS'?`مبيعات مسلّمة: ${fmtMoney(r.gross)} · عمولة المنصة: ${fmtMoney(r.platform)} · نسبتك (${mkRate(S.profile)}%): ${fmtMoney(r.earnOrders)}<br>`:''}${mkSource()!=='ORDERS'?`اشتراكات معتمدة: ${r.subsCount} بقيمة ${fmtMoney(r.subsTotal)} · نسبتك منها: ${fmtMoney(r.earnSubs)}<br>`:''}الإجمالي: <b style="color:var(--success)">${fmtMoney(r.earn)}</b></div></div>`).join('')}</div>` : emptyState('fa-sack-dollar','لا توجد أرباح بعد','')}
    <div class="section-head" style="margin-top:18px"><h3>سجل الصرف</h3></div>
    ${pays.length? `<div class="list-gap">${pays.map(x=>`<div class="card row-between"><div><b>${fmtMoney(x.amount)}</b><div style="font-size:11.5px;color:var(--ink-soft)">${new Date(x.createdAt).toLocaleDateString('ar-EG')} ${x.note?'· '+esc(x.note):''}</div></div><i class="fa-solid fa-circle-check" style="color:var(--success)"></i></div>`).join('')}</div>` : emptyState('fa-receipt','لا توجد مدفوعات بعد','')}`;
}
export function renderMarketerWork(){ sync();
  const items = S.twItems||[];
  return `${TeamWork.WORK_CSS}${twErrBox()}${TeamWork.countersHTML(items)}
    <div style="display:flex;gap:8px;margin-bottom:12px"><button class="btn btn-primary" style="width:auto" onclick="twNew()">+ ابعت شغل جديد</button></div>
    ${TeamWork.listHTML(items,{admin:false, uid:S.user&&S.user.uid})}`;
}
