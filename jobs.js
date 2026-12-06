// قسم «شغل»: إعلانات "مطلوب موظفين" و"بدور على شغل". مجاني، من غير أرقام تليفون ولا سيرة ذاتية.
// مفيش تواصل مباشر: «تقدّم» بيوصل للإدارة (إشعار تطبيق + تليجرام) والإدارة هي اللي توصّل الطرفين.
export const TYPES = {HIRING: 'مطلوب موظفين', SEEKING: 'بدور على شغل'};
export const LIMITS = {title: 60, area: 60, description: 300};
export const TTL_DAYS = 30, MAX_ACTIVE = 3;
const DAY = 86400000;

const toMs = t => (t && typeof t.toMillis === 'function') ? t.toMillis() : Number(t) || 0;

// تنضيف مدخلات الإعلان. مفيش أي تليفون أو لينك في النص: الإعلان من غير وسيلة تواصل مباشرة.
export function cleanJob(input) {
  const type = input && input.type;
  if (!TYPES[type]) return {ok: false, error: 'اختار نوع الإعلان'};
  const f = k => String((input && input[k]) || '').replace(/\s+/g, ' ').trim().slice(0, LIMITS[k]);
  const data = {type, title: f('title'), area: f('area'), description: f('description')};
  if (data.title.length < 3) return {ok: false, error: 'اكتب الوظيفة (٣ حروف على الأقل)'};
  if (data.area.length < 2) return {ok: false, error: 'اكتب المنطقة'};
  if (data.description.length < 5) return {ok: false, error: 'اكتب تفاصيل قصيرة'};
  const all = data.title + ' ' + data.description + ' ' + data.area;
  const digits = all.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/\D/g, '');
  if (/\d{8,}/.test(digits) || /https?:|www\.|wa\.me|t\.me|@\w/i.test(all)) return {ok: false, error: 'ممنوع تكتب رقم تليفون أو رابط أو حساب. التواصل بيتم عن طريق الإدارة.'};
  return {ok: true, data};
}

export function isLive(job, now = Date.now()) {
  if (!job || job.status !== 'APPROVED') return false;
  const at = toMs(job.approvedAt) || toMs(job.createdAt);
  return !at || now - at < TTL_DAYS * DAY;
}
export function activeCount(mine, now = Date.now()) {
  return (mine || []).filter(j => j.status === 'PENDING' || isLive(j, now)).length;
}
export function filterJobs(list, {type, q} = {}, now = Date.now()) {
  const s = String(q || '').trim().toLowerCase();
  return (list || []).filter(j => isLive(j, now) && (!type || j.type === type) &&
    (!s || (j.title + ' ' + j.area + ' ' + j.description).toLowerCase().includes(s)))
    .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
}
export function ageText(job, now = Date.now()) {
  const d = Math.floor((now - toMs(job.createdAt)) / DAY);
  return d <= 0 ? 'اتنشر النهارده' : d === 1 ? 'اتنشر امبارح' : d === 2 ? 'اتنشر من يومين' : `اتنشر من ${d} أيام`;
}
const STATUS = {PENDING: 'مستني مراجعة الإدارة', APPROVED: 'ظاهر للناس', REJECTED: 'اترفض', HIDDEN: 'مخفي'};

export function listHTML(st, uid, esc, extraHTML = '') {
  const type = st.type || 'HIRING';
  const jobs = filterJobs(st.list, {type, q: st.q});
  const tab = k => `<button type="button" class="jb-tab${type === k ? ' active' : ''}" onclick="Jobs.setType('${k}')">${TYPES[k]}</button>`;
  const applied = st.applied || {};
  const card = j => {
    const mine = j.ownerUid === uid;
    const btn = mine ? '<span class="jb-mine">ده إعلانك</span>'
      : applied[j.id] ? '<button type="button" class="btn btn-ghost btn-sm" disabled>اتبعت للإدارة ✓</button>'
      : `<button type="button" class="btn btn-primary btn-sm" onclick="Jobs.apply('${esc(j.id)}')">${j.type === 'HIRING' ? 'تقدّم' : 'اعرض نفسك'}</button>`;
    return `<div class="card jb-card"><h3>${esc(j.title)}</h3><div class="jb-meta"><i class="fa-solid fa-location-dot"></i> ${esc(j.area)} · <span class="jb-age">${ageText(j)}</span></div>
      <p>${esc(j.description)}</p><div class="jb-acts">${btn}${mine ? '' : `<button type="button" class="jb-report" onclick="Jobs.report('${esc(j.id)}')">بلّغ</button>`}</div></div>`;
  };
  return `<div class="section-head"><h3>شغل</h3><button type="button" class="btn btn-primary btn-sm" onclick="Jobs.openForm()">+ إعلان جديد</button></div>
    <div class="jb-tabs">${tab('HIRING')}${tab('SEEKING')}</div>
    ${extraHTML}
    <div class="searchbox jb-search"><input placeholder="ابحث بالوظيفة أو المنطقة" value="${esc(st.q || '')}" oninput="Jobs.setQuery(this.value)"></div>
    <p class="jb-note">مفيش أرقام تليفون هنا. لما تتقدّم، الإدارة بتوصّلك بصاحب الإعلان.</p>
    <div class="list-gap">${jobs.length ? jobs.map(card).join('') : '<div class="card"><p style="margin:0;color:var(--ink-soft)">مفيش إعلانات دلوقتي في القسم ده.</p></div>'}</div>
    ${mineHTML(st, esc)}`;
}
function mineHTML(st, esc) {
  const mine = st.mine || [];
  if (!mine.length) return '';
  const counts = st.appCounts || {};
  return `<div class="section-head"><h3>إعلاناتي</h3></div><div class="list-gap">${mine.map(j => `<div class="card jb-card">
    <h3>${esc(j.title)}</h3><div class="jb-meta">${TYPES[j.type] || ''} · ${STATUS[j.status] || ''}${j.status === 'APPROVED' ? ` · المهتمين: ${counts[j.id] || 0}` : ''}</div>
    <div class="jb-acts"><button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.remove('${esc(j.id)}')">مسح الإعلان</button></div></div>`).join('')}</div>`;
}
export function formHTML(st, esc, admin) {
  const f = st.form || {};
  const type = f.type || 'HIRING';
  const note = admin
    ? `الإعلان هيتنشر على طول من غير مراجعة، وهيوصل تنبيه (جرس وموبايل) لكل حساب عامل تنبيه شغل مطابق. بيتشال بعد ${TTL_DAYS} يوم.`
    : `من غير أرقام تليفون ولا روابط ولا صور ولا سيرة ذاتية. الإعلان بيتراجع من الإدارة قبل ما يظهر، وبيتشال بعد ${TTL_DAYS} يوم.`;
  const btn = admin
    ? '<button type="button" class="btn btn-primary" style="width:100%" onclick="Jobs.adminPublish()">انشر على طول</button>'
    : '<button type="button" class="btn btn-primary" style="width:100%" onclick="Jobs.submit()">ابعت للمراجعة</button>';
  const tab = k => `<button type="button" class="jb-tab${type === k ? ' active' : ''}" onclick="Jobs.formType('${k}')">${TYPES[k]}</button>`;
  return `<div class="modal-head"><h3>إعلان جديد</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="إغلاق">×</button></div>
    <div class="jb-tabs">${tab('HIRING')}${tab('SEEKING')}</div>
    <label class="jb-lbl">${type === 'HIRING' ? 'الوظيفة المطلوبة' : 'الشغل اللي بتدور عليه'}<input id="jbTitle" maxlength="${LIMITS.title}" value="${esc(f.title || '')}" placeholder="مثلا: كاشير"></label>
    <label class="jb-lbl">المنطقة<input id="jbArea" maxlength="${LIMITS.area}" value="${esc(f.area || '')}" placeholder="مثلا: الشيخ زايد"></label>
    <label class="jb-lbl">تفاصيل قصيرة<textarea id="jbDesc" maxlength="${LIMITS.description}" rows="4" placeholder="الخبرة، الدوام، أي حاجة مهمة">${esc(f.description || '')}</textarea></label>
    <p class="jb-note">${note}</p>
    ${btn}`;
}
export function adminHTML(st, esc, users) {
  const rep = st.reportCounts || {}, apps = st.adminApps || {};
  const pending = (st.pending || []);
  const live = (st.list || []).filter(j => isLive(j));
  const uMap = {}; (users || []).forEach(u => { if (u && u._id) uMap[u._id] = u; });
  const who = uid => { const u = uMap[uid]; if (!u) return 'حساب مش ظاهر'; const n = ((u.firstName || '') + ' ' + (u.lastName || '')).trim() || 'بدون اسم'; return esc(n) + (u.phone ? ' · ' + esc(u.phone) : ''); };
  const dt = a => { const ms = toMs(a.createdAt); return ms ? new Date(ms).toLocaleDateString('ar-EG', {day: 'numeric', month: 'short'}) : ''; };
  const applicants = j => {
    const list = (st.adminAppList || []).filter(a => a.jobId === j.id).sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
    return `<div class="jb-note" style="margin:6px 0 10px"><b>صاحب الإعلان:</b> ${who(j.ownerUid)}</div>`
      + (list.length ? `<div class="jb-note" style="margin:0 0 10px"><b>المتقدمون (${list.length}):</b>${list.map(a => `<div>• ${who(a.applicantUid)}${dt(a) ? ' · ' + dt(a) : ''}</div>`).join('')}</div>` : '<div class="jb-note" style="margin:0 0 10px">مفيش متقدمين لسه.</div>');
  };
  const hidden = (st.hidden || []);
  const row = (j, pend, hid) => `<div class="card jb-card"><h3>${esc(j.title)}</h3><div class="jb-meta">${TYPES[j.type] || ''} · ${esc(j.area)}${rep[j.id] ? ` · <b style="color:var(--danger)">بلاغات: ${rep[j.id]}</b>` : ''}${!pend && !hid ? ` · تقدّم: ${apps[j.id] || 0}` : ''}</div>
    <p>${esc(j.description)}</p>${applicants(j)}<div class="jb-acts">${hid ? `<button type="button" class="btn btn-primary btn-sm" onclick="Jobs.review('${esc(j.id)}','APPROVED',true)">إظهار تاني</button>` : pend ? `<button type="button" class="btn btn-primary btn-sm" onclick="Jobs.review('${esc(j.id)}','APPROVED')">قبول</button><button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.review('${esc(j.id)}','REJECTED')">رفض</button>` : `<button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.review('${esc(j.id)}','HIDDEN')">إخفاء</button>`}
    <button type="button" class="btn btn-danger btn-sm" onclick="Jobs.remove('${esc(j.id)}')">حذف</button></div></div>`;
  return `<div class="section-head"><h3>مراجعة الشغل (${pending.length})</h3><button type="button" class="btn btn-primary btn-sm" onclick="Jobs.adminForm()">+ إعلان جديد</button></div>
    <div class="list-gap">${pending.length ? pending.map(j => row(j, true)).join('') : '<div class="card"><p style="margin:0;color:var(--ink-soft)">مفيش إعلانات مستنية.</p></div>'}</div>
    <div class="section-head"><h3>الإعلانات الظاهرة (${live.length})</h3></div>
    <div class="list-gap">${live.length ? live.map(j => row(j, false)).join('') : '<div class="card"><p style="margin:0;color:var(--ink-soft)">مفيش إعلانات ظاهرة.</p></div>'}</div>
    <div class="section-head"><h3>المخفية (${hidden.length})</h3></div>
    <div class="list-gap">${hidden.length ? hidden.map(j => row(j, false, true)).join('') : '<div class="card"><p style="margin:0;color:var(--ink-soft)">مفيش إعلانات مخفية.</p></div>'}</div>
    <p class="jb-note">لما حد يتقدّم، بيوصلك إشعار (تطبيق وتليجرام). تواصل مع الطرفين بنفسك. بيانات التواصل بتتاخد من حساباتهم الموجودة.</p>`;
}

// شاشة صاحب المتجر: ينشر وظيفة، ويشوف إعلاناته وعدد المتقدمين عليها.
export function merchantHTML(st, esc) {
  const mine = st.mine || [];
  const counts = st.appCounts || {};
  const tag = j => isLive(j) ? 'ظاهر للناس' : (STATUS[j.status] || '');
  const card = j => `<div class="card jb-card"><h3>${esc(j.title)}</h3>
    <div class="jb-meta">${TYPES[j.type] || ''} · ${esc(j.area)} · <b>${esc(tag(j))}</b></div>
    <p>${esc(j.description)}</p>
    <div class="jb-acts"><span class="jb-note" style="margin:0">متقدمين: <b>${counts[j.id] || 0}</b></span>
      <button type="button" class="btn btn-ghost btn-sm" onclick="Jobs.remove('${esc(j.id)}')">مسح الإعلان</button></div></div>`;
  const live = mine.filter(j => isLive(j));
  const waiting = mine.filter(j => j.status === 'PENDING');
  const rest = mine.filter(j => !isLive(j) && j.status !== 'PENDING');
  return `<div class="section-head"><h3>وظايف متجرك</h3><button type="button" class="btn btn-primary btn-sm" onclick="Jobs.openForm()">+ انشر وظيفة</button></div>
    <p class="jb-note">الإعلان بيظهر على صفحة الوظايف العامة بعد مراجعة سريعة، وبيتشال لوحده بعد ${TTL_DAYS} يوم. أقصى ${MAX_ACTIVE} إعلانات شغالة.</p>
    ${live.length ? `<h4 style="margin:14px 0 6px;font-size:14px">ظاهرة (${live.length})</h4><div class="list-gap">${live.map(card).join('')}</div>` : ''}
    ${waiting.length ? `<h4 style="margin:14px 0 6px;font-size:14px">مستنية المراجعة (${waiting.length})</h4><div class="list-gap">${waiting.map(card).join('')}</div>` : ''}
    ${rest.length ? `<h4 style="margin:14px 0 6px;font-size:14px">مقفولة (${rest.length})</h4><div class="list-gap">${rest.map(card).join('')}</div>` : ''}
    ${mine.length ? '' : '<div class="card"><p style="margin:0;color:var(--ink-soft)">لسه منشرتش وظيفة. اضغط «انشر وظيفة» وهو هيتلاقي هنا.</p></div>'}
    <p class="jb-note">لما حد يتقدّم بيوصلك إشعار. بيانات المتقدمين بتوصل من الإدارة لحد ما نفتحها لصاحب الإعلان.</p>`;
}

// الربط بالتطبيق: كل الاعتماديات بتتبعت من index.html (من غير استيراد Firebase هنا).
export function install(d) {
  const {db, fs, S, esc, UI, uid, isAdmin, render, notifyAdmin, notifyOwner, pushAdmin, confirm, onApproved} = d;
  const openModal = h => UI.openModal(h);
  const {collection, query, where, limit, getDocs, doc, setDoc, addDoc, updateDoc, deleteDoc, serverTimestamp} = fs;
  const st = S.jobs = S.jobs || {type: 'HIRING', q: '', list: [], mine: [], applied: {}, appCounts: {}, pending: [], reportCounts: {}, adminApps: {}, form: {}};
  const withId = s => s.docs.map(x => ({...x.data(), id: x.id}));
  // إشعار صاحب الإعلان (مش الإدارة): لو صاحب الإعلان متجر، بنبعتله على متجره كمان عشان يوصله في لوحته.
  async function notifyJobOwner(job){
    if (!notifyOwner) return;
    let mid = '';
    try {
      const r = await getDocs(query(collection(db,'merchants'), where('ownerId','==',job.ownerUid), limit(1)));
      mid = r.docs.length ? r.docs[0].id : '';
    } catch (e) {}
    try { notifyOwner(job.ownerUid, 'تقدّم جديد على إعلانك 💼', `${TYPES[job.type] || ''}: ${job.title}`, mid); } catch (e) {}
  }
  const count = (docs, key) => docs.reduce((m, x) => { const k = x.data()[key]; m[k] = (m[k] || 0) + 1; return m; }, {});
  const J = {
    st,
    async load() {
      try {
        const me = uid();
        const jobs = await getDocs(query(collection(db, 'jobs'), where('status', '==', 'APPROVED'), limit(100)));
        st.list = withId(jobs);
        if (me) {
          const [mine, ap, owned] = await Promise.all([
            getDocs(query(collection(db, 'jobs'), where('ownerUid', '==', me), limit(20))),
            getDocs(query(collection(db, 'jobApplications'), where('applicantUid', '==', me), limit(200))),
            getDocs(query(collection(db, 'jobApplications'), where('jobOwnerUid', '==', me), limit(300)))
          ]);
          st.mine = withId(mine);
          st.applied = Object.fromEntries(ap.docs.map(x => [x.data().jobId, true]));
          st.appCounts = count(owned.docs, 'jobId');
        }
        if (isAdmin()) {
          const [pend, reps, apps, hid] = await Promise.all([
            getDocs(query(collection(db, 'jobs'), where('status', '==', 'PENDING'), limit(100))),
            getDocs(query(collection(db, 'jobReports'), limit(300))),
            getDocs(query(collection(db, 'jobApplications'), limit(500))),
            getDocs(query(collection(db, 'jobs'), where('status', '==', 'HIDDEN'), limit(100)))
          ]);
          st.hidden = withId(hid);
          st.pending = withId(pend); st.reportCounts = count(reps.docs, 'jobId'); st.adminApps = count(apps.docs, 'jobId'); st.adminAppList = apps.docs.map(x => x.data());
        }
      } catch (e) { st.error = true; console.warn('jobs load', e); }
      st.loaded = true;
      render();
    },
    setType(k) { st.type = k; render(); },
    setQuery(v) { st.q = v; clearTimeout(st._qh); st._qh = setTimeout(render, 250); },
    openForm() {
      if (!uid()) { UI.toast('سجّل دخولك الأول'); return; }
      if (activeCount(st.mine) >= MAX_ACTIVE) { UI.toast(`أقصى عدد إعلانات شغالة ${MAX_ACTIVE}. امسح واحد الأول.`); return; }
      st.form = {type: st.type};
      openModal(formHTML(st, esc));
    },
    formType(k) { readForm(); st.form.type = k; openModal(formHTML(st, esc, st.form.admin)); },
    // الأدمن بينشر إعلان على طول من غير مرور على نفسه.
    adminForm() {
      if (!isAdmin()) return;
      st.form = {type: st.type || 'HIRING', admin: true};
      openModal(formHTML(st, esc, true));
    },
    async adminPublish() {
      if (!isAdmin()) return;
      readForm();
      const r = cleanJob(st.form);
      if (!r.ok) { UI.toast(r.error); return; }
      try {
        const ref = await addDoc(collection(db, 'jobs'), {...r.data, ownerUid: uid(), status: 'PENDING', createdAt: serverTimestamp()});
        try {
          await updateDoc(doc(db, 'jobs', ref.id), {status: 'APPROVED', approvedAt: serverTimestamp(), reviewedAt: serverTimestamp()});
        } catch (e) {
          UI.closeModal();
          UI.toast('اتحفظ بس لسه محتاج موافقة من «مراجعة الشغل»');
          await J.load();
          return;
        }
        UI.closeModal();
        const job = {...r.data, id: ref.id, ownerUid: uid(), status: 'APPROVED'};
        let n = 0;
        if (onApproved) { try { n = await onApproved(job); } catch (e) {} }
        UI.toast(n > 0 ? `اتنشر، واتبعت تنبيه لـ ${n} واحد مهتم بالشغل` : 'اتنشر ✅');
        await J.load();
      } catch (e) { UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
    },
    async submit() {
      readForm();
      const r = cleanJob(st.form);
      if (!r.ok) { UI.toast(r.error); return; }
      if (activeCount(st.mine) >= MAX_ACTIVE) { UI.toast(`أقصى عدد إعلانات شغالة ${MAX_ACTIVE}`); return; }
      try {
        await addDoc(collection(db, 'jobs'), {...r.data, ownerUid: uid(), status: 'PENDING', createdAt: serverTimestamp()});
        UI.closeModal();
        UI.toast('اتبعت للمراجعة. هيظهر بعد موافقة الإدارة.');
        notifyAdmin('إعلان شغل جديد للمراجعة 💼', `${TYPES[r.data.type]}: ${r.data.title}`);
        await J.load();
      } catch (e) { UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
    },
    async apply(jobId) {
      const me = uid(); if (!me) { UI.toast('سجّل دخولك الأول'); return; }
      const job = st.list.find(j => j.id === jobId); if (!job || job.ownerUid === me) return;
      try {
        await setDoc(doc(db, 'jobApplications', jobId + '_' + me), {jobId, jobOwnerUid: job.ownerUid, applicantUid: me, createdAt: serverTimestamp()});
        st.applied[jobId] = true; render();
        UI.toast('اتبعت. صاحب الإعلان هيشوف طلبك.');
        notifyJobOwner(job);
      } catch (e) { UI.toast('تعذّر الإرسال دلوقتي، جرّب بعد شوية'); }
    },
    async report(jobId) {
      const me = uid(); if (!me) { UI.toast('سجّل دخولك الأول'); return; }
      try {
        await setDoc(doc(db, 'jobReports', jobId + '_' + me), {jobId, reporterUid: me, createdAt: serverTimestamp()});
        UI.toast('شكرا، الإدارة هتراجع الإعلان.');
        const job = st.list.find(j => j.id === jobId);
        notifyAdmin('بلاغ على إعلان شغل ⚠️', job ? job.title : jobId);
      } catch (e) { UI.toast('تعذّر الإرسال دلوقتي، جرّب بعد شوية'); }
    },
    async remove(jobId) {
      if (!(await confirm('تمسح الإعلان ده؟'))) return;
      try { await deleteDoc(doc(db, 'jobs', jobId)); await J.load(); } catch (e) { UI.toast('تعذّر المسح دلوقتي، جرّب بعد شوية'); }
    },
    async review(jobId, status, quiet) {
      if (!isAdmin()) return;
      try {
        const patch = {status, reviewedAt: serverTimestamp()};
        if (status === 'APPROVED') patch.approvedAt = serverTimestamp();
        await updateDoc(doc(db, 'jobs', jobId), patch);
        const job = quiet ? null : [...st.pending, ...st.list].find(j => j.id === jobId);
        if (job && status === 'APPROVED') pushAdmin && pushAdmin(job.ownerUid, 'إعلانك اتقبل ✅', job.title);
        if (job && status === 'APPROVED' && onApproved) {
          try { const n = await onApproved(job); if (n > 0) UI.toast('اتبعت تنبيه لـ ' + n + ' واحد مهتم بالشغل'); } catch (e) {}
        }
        if (job && status === 'REJECTED') pushAdmin && pushAdmin(job.ownerUid, 'إعلانك اترفض', job.title);
        await J.load();
      } catch (e) { UI.toast('تعذّر الحفظ دلوقتي، جرّب بعد شوية'); }
    }
  };
  function readForm() {
    const g = id => { const el = document.getElementById(id); return el ? el.value : undefined; };
    const f = st.form = st.form || {};
    const t = g('jbTitle'), a = g('jbArea'), ds = g('jbDesc');
    if (t !== undefined) f.title = t; if (a !== undefined) f.area = a; if (ds !== undefined) f.description = ds;
  }
  return J;
}
