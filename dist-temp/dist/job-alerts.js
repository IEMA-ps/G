// تنبيهات الشغل: المستخدم يسجّل منطقة وكلمة مفتاحية، ولما الأدمن يقبل إعلان «مطلوب موظفين»
// بيوصله إشعار في جرس التطبيق، وكمان على شاشة الموبايل (push) لو فعّل الإذن.
export const LIMITS = {area: 60, keyword: 40};
const norm = s => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();

// تنضيف مدخلات التنبيه. المنطقة والكلمة الاتنين اختياريين: فاضيين = كل الشغل.
export function cleanAlert(input) {
  const f = k => String((input && input[k]) || '').replace(/\s+/g, ' ').trim().slice(0, LIMITS[k]);
  const data = {area: f('area'), keyword: f('keyword'), enabled: !!(input && input.enabled !== false)};
  if (data.area.length === 1) return {ok: false, error: 'اكتب المنطقة (حرفين على الأقل) أو سيبها فاضية لكل المناطق'};
  if (data.keyword.length === 1) return {ok: false, error: 'الكلمة المفتاحية قصيرة جدًا، اكتب كلمة أو سيبها فاضية'};
  return {ok: true, data};
}

// هل الإعلان يطابق التنبيه؟ مقارنة نصية بسيطة (المنطقة أو الكلمة فاضية = مفيش شرط).
export function matches(alert, job) {
  if (!alert || alert.enabled === false || !job) return false;
  if (job.type !== 'HIRING') return false;
  const area = norm(alert.area), kw = norm(alert.keyword);
  if (area) {
    const ja = norm(job.area);
    if (!(ja.includes(area) || area.includes(ja))) return false;
  }
  if (kw) {
    const hay = norm((job.title || '') + ' ' + (job.description || '') + ' ' + (job.area || ''));
    if (!hay.includes(kw)) return false;
  }
  return true;
}

// سطر إشعارات الموبايل: ready = زرار تفعيل، on = شغالة، غير كده = ملاحظة قصيرة. null = الميزة مقفولة.
export function pushLine(s) {
  if (!s) return '';
  if (s === 'on') return '<p class="jb-note" style="margin:0 0 10px"><i class="fa-solid fa-mobile-screen"></i> إشعارات الموبايل شغالة على الجهاز ده ✅</p>';
  if (s === 'ready') return '<p class="jb-note" style="margin:0 0 8px">عايز الإشعار يظهر على شاشة الموبايل؟</p><button type="button" class="btn btn-ghost btn-sm" style="width:auto;margin-bottom:10px" onclick="JobAlerts.enablePush()"><i class="fa-solid fa-mobile-screen"></i> فعّل إشعارات الموبايل</button>';
  if (s === 'needs-install') return '<p class="jb-note" style="margin:0 0 10px">على الآيفون ضيف التطبيق لشاشة الموبايل الأول عشان إشعارات الموبايل تشتغل.</p>';
  if (s === 'denied') return '<p class="jb-note" style="margin:0 0 10px">إشعارات الموقع متقفلة في إعدادات المتصفح. افتحها من الإعدادات لو عايزها.</p>';
  return '';
}

// كارت التنبيه في قسم «شغل»
export function blockHTML(st, esc) {
  const ps = st && st.push;
  const a = st && st.alert;
  const on = a && a.enabled !== false;
  const line = on
    ? `التنبيه شغال · ${a.area ? 'المنطقة: <b>' + esc(a.area) + '</b>' : 'كل المناطق'}${a.keyword ? ' · الكلمة: <b>' + esc(a.keyword) + '</b>' : ''}`
    : 'التنبيه مقفول. شغّله عشان يوصلك إشعار أول ما ينزل شغل.';
  return `<div class="card" style="margin-bottom:12px">
    <b style="font-size:13.5px"><i class="fa-solid fa-bell" style="color:var(--teal)"></i> تنبيه الشغل</b>
    <p class="jb-note" style="margin:6px 0 10px">${line}<br>الإشعار بيوصلك في جرس التطبيق لما إعلان «مطلوب موظفين» جديد يتقبل.</p>
    ${pushLine(ps)}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" class="btn btn-primary btn-sm" style="width:auto" onclick="JobAlerts.openForm()">${a ? 'تعديل التنبيه' : 'نبّهني لما ينزل شغل'}</button>
      ${a ? `<button type="button" class="btn btn-ghost btn-sm" style="width:auto" onclick="JobAlerts.toggle()">${on ? 'إيقاف التنبيه' : 'تشغيل التنبيه'}</button>` : ''}
    </div>
  </div>`;
}

export function formHTML(st, esc) {
  const f = (st && st.form) || {};
  return `<div class="modal-head"><h3>تنبيه الشغل</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <label class="jb-lbl">المنطقة (اختياري)<input id="jaArea" maxlength="${LIMITS.area}" value="${esc(f.area || '')}" placeholder="مثلا: الشيخ زايد — سيبها فاضية لكل المناطق"></label>
    <label class="jb-lbl">كلمة مفتاحية (اختياري)<input id="jaKeyword" maxlength="${LIMITS.keyword}" value="${esc(f.keyword || '')}" placeholder="مثلا: كاشير"></label>
    <p class="jb-note">هنبعتلك إشعار في التطبيق لما إعلان جديد يطابق اللي تكتبه هنا. من غير أرقام تليفون، ومفيش رسائل بره التطبيق.</p>
    <button type="button" class="btn btn-primary" style="width:100%" onclick="JobAlerts.save()">حفظ التنبيه</button>`;
}

export function install(d) {
  const {db, fs, S, esc, UI, uid, render, nowMs, pushApi} = d;
  const {collection, doc, getDoc, setDoc, getDocs, serverTimestamp} = fs;
  const st = S.jobAlerts = S.jobAlerts || {alert: null, loaded: false, form: {}};
  const ref = me => doc(db, 'jobAlerts', me);

  const J = {
    st,
    async load() {
      const me = uid();
      if (!me) { st.loaded = true; return; }
      try {
        const snap = await getDoc(ref(me));
        st.alert = snap.exists() ? snap.data() : null;
      } catch (e) { console.warn('job alerts load', e); }
      st.loaded = true;
      render();
    },
    // حالة إشعارات الموبايل للجهاز ده (null لو الميزة مقفولة من الأدمن).
    async loadPush() {
      if (!pushApi || !pushApi.on()) { st.push = null; return; }
      try { st.push = await pushApi.state(); } catch (e) { st.push = null; }
      render();
    },
    async enablePush() {
      if (!pushApi) return;
      try {
        const r = await pushApi.enable();
        st.push = r;
        UI.toast(r === 'on' ? 'إشعارات الموبايل اتفعّلت ✅' : 'تعذّر تفعيل إشعارات الموبايل');
      } catch (e) { UI.toast('تعذّر تفعيل إشعارات الموبايل'); }
      render();
    },
    openForm() {
      if (!uid()) { UI.toast('سجّل دخولك الأول'); return; }
      st.form = st.alert ? {area: st.alert.area || '', keyword: st.alert.keyword || ''} : {};
      UI.openModal(formHTML(st, esc));
    },
    async save() {
      const me = uid(); if (!me) { UI.toast('سجّل دخولك الأول'); return; }
      const g = id => { const el = document.getElementById(id); return el ? el.value : ''; };
      const r = cleanAlert({area: g('jaArea'), keyword: g('jaKeyword'), enabled: true});
      if (!r.ok) { UI.toast(r.error); return; }
      try {
        const exists = !!(st.alert);
        await setDoc(ref(me), {...r.data, ...(exists ? {updatedAt: nowMs()} : {createdAt: nowMs(), updatedAt: nowMs()})}, {merge: true});
        st.alert = {...r.data, ...(exists ? {} : {createdAt: nowMs()})};
        UI.closeModal();
        UI.toast('تم حفظ التنبيه ✅ هيمشي مع أول إعلان جديد يطابقه');
        render();
      } catch (e) { UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
    },
    async toggle() {
      const me = uid(); if (!me || !st.alert) return;
      const next = st.alert.enabled === false;
      try {
        await setDoc(ref(me), {enabled: next, updatedAt: nowMs()}, {merge: true});
        st.alert = {...st.alert, enabled: next};
        UI.toast(next ? 'التنبيه اتشغّل ✅' : 'التنبيه اتوقف');
        render();
      } catch (e) { UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
    },
    // بينده من شاشة الأدمن بعد قبول إعلان «مطلوب موظفين».
    async notifyFor(job) {
      if (!job || job.type !== 'HIRING' || !job.id) return 0;
      let sent = 0;
      try {
        const snap = await getDocs(collection(db, 'jobAlerts'));
        const targets = snap.docs.map(x => ({id: x.id, ...x.data()})).filter(a => matches(a, job));
        const okUids = [];
        for (const a of targets) {
          try {
            await setDoc(doc(db, 'notifications', 'jalert_' + job.id + '_' + a.id), {
              targetType: 'CUSTOMER', targetId: a.id,
              title: 'شغل جديد: ' + job.title,
              message: (job.area ? job.area + ' · ' : '') + String(job.description || '').slice(0, 200),
              relatedOrderId: null, isRead: false, createdAt: nowMs()
            });
            sent++; okUids.push(a.id);
          } catch (e) { /* مكرر: الإشعار اتبعت قبل كده لنفس الإعلان */ }
        }
        // push على الموبايل لنفس المطابقين (أدمن بس، بيوصل لمن فعّل الإذن). فشله مش بيأثر على إشعار الجرس.
        if (okUids.length && pushApi && pushApi.on()) {
          const title = 'شغل جديد: ' + job.title;
          pushApi.send(okUids.slice(0, 100), title + (job.area ? ' · ' + job.area : '')).catch(() => {});
        }
      } catch (e) { console.warn('job alerts notify', e); }
      return sent;
    }
  };
  return J;
}
