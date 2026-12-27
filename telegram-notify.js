// إشعارات الطلبات على تليجرام عبر Cloudflare Worker خاص بـ«على بابك».
// موديول خفيف: دوال نقية + نداءات شبكة بسيطة. مفيش أي وصول لـ Firebase Firestore من هنا.
// الأمان: مفيش أي سر مشترك في الواجهة. كل نداء للـ Worker بيروح بتوكن Firebase ID بتاع المستخدم الحالي،
// والـ Worker بيحدد دوره من Firestore بنفسه. التوكن بييجي من setTokenProvider (بيتسجل مرة بعد تسجيل الدخول).

export const WORKER_URL = 'https://ala-babk-tg-notify.iemasam89.workers.dev';
let tokenProvider = null;
export function setTokenProvider(fn) { tokenProvider = typeof fn === 'function' ? fn : null; }
async function currentToken() {
  try { return tokenProvider ? await tokenProvider() : null; } catch { return null; }
}

export const ADMIN_KEY = 'role:ADMIN';
export const merchantKey = merchantId => 'm:' + merchantId;
export const agentKey = agentId => 'a:' + agentId;

const MAX_TITLE = 200, MAX_MESSAGE = 3000;

async function post(path, body, {token, fetchImpl, keepalive} = {}) {
  const doFetch = fetchImpl || globalThis.fetch;
  const headers = {'content-type': 'application/json'};
  const tk = token || await currentToken();
  if (tk) headers['authorization'] = 'Bearer ' + tk;
  const init = {method: 'POST', headers, body: JSON.stringify(body || {})};
  if (keepalive) init.keepalive = true;
  const res = await doFetch(WORKER_URL + path, init);
  if (!res.ok) throw new Error('telegram worker http ' + res.status);
  return res.json();
}

async function get(path, {token, fetchImpl} = {}) {
  const doFetch = fetchImpl || globalThis.fetch;
  const headers = {};
  const tk = token || await currentToken();
  if (tk) headers['authorization'] = 'Bearer ' + tk;
  const res = await doFetch(WORKER_URL + path, {headers});
  if (!res.ok) throw new Error('telegram worker http ' + res.status);
  return res.json();
}

// إرسال إشعار تليجرام (fire-and-forget): أي فشل بيتسجل في الكونسول بس، من غير ما يأثر على مسار الطلب.
// scope: {orderId} أو {bookingId} — الوركر بيتأكد إن اللي بيبعت طرف في الطلب/الحجز ويشتق المفاتيح بنفسه.
export function send(keys, title, message, fetchImpl, scope) {
  const cleanKeys = (keys || []).filter(k => typeof k === 'string' && k.length > 0).slice(0, 10);
  if (!cleanKeys.length) return Promise.resolve(false);
  const body = {
    keys: cleanKeys,
    title: String(title || '').slice(0, MAX_TITLE),
    message: String(message || '').slice(0, MAX_MESSAGE),
    ...(scope && scope.orderId ? {orderId: String(scope.orderId).slice(0, 80)} : {}),
    ...(scope && scope.bookingId ? {bookingId: String(scope.bookingId).slice(0, 80)} : {})
  };
  // keepalive: الطلب بيكمل لو الزبون قفل الصفحة بعد ما خلص الطلب، ومحاولة تانية لو الشبكة قطعت.
  const once = () => post('/notify', body, {fetchImpl, keepalive: true});
  return once().catch(() => once())
    .then(r => !!(r && r.sent > 0))
    .catch(e => { console.warn('telegram notify failed', e); return false; });
}

// تنبيه الإدارة لما مستخدم يكتب في شات الدعم: الوركر بيبعت لأدمنية البوت، وكل رسالة بتتحفظ كمرجع
// عشان الأدمن يرد عليها بـReply في تليجرام والرد ينزل في المحادثة.
export function supportPing({name, role, text, needsAck}, fetchImpl) {
  return post('/support/notify', {
    name: String(name || '').slice(0, 80),
    role: String(role || '').slice(0, 20),
    text: String(text || '').slice(0, 1000),
    needsAck: needsAck === true
  }, {fetchImpl});
}

// تنبيه الإدارة إن فيه شغل جديد مستني موافقة (بعد ما صاحبه يبعته).
export function workPing({type, title, ownerName, ownerUid}, fetchImpl) {
  return post('/work/notify', {
    type: String(type || '').slice(0, 20),
    title: String(title || '').slice(0, 140),
    ownerName: String(ownerName || '').slice(0, 80),
    ownerUid: String(ownerUid || '').slice(0, 64)
  }, {fetchImpl});
}

// حالة ربط تليجرام لمجموعة مستخدمين (للإدارة): {uid: {linked, admin, role}}
export function linkStatusBatch({uids, token, fetchImpl} = {}) {
  return post('/link/status-batch', {uids: (uids || []).slice(0, 100)}, {token, fetchImpl})
    .then(r => (r && r.statuses) || {}).catch(() => ({}));
}
// بعت رسالة تليجرام لمستخدم واحد بالـuid (مش بث).
export function sendUid({uid, text, token, fetchImpl} = {}) {
  return post('/tg/send-uid', {uid: String(uid || ''), text: String(text || '')}, {token, fetchImpl});
}

// بدء ربط تليجرام: يرجع رابط t.me فيه كود ربط مؤقت (15 دقيقة). يتطلب توكن Firebase ID للمستخدم الحالي.
export function linkStart({token, merchantId, deliveryAgentId, admin, customer, marketer}, fetchImpl) {
  return post('/link/start', {
    merchantId: merchantId || null,
    deliveryAgentId: deliveryAgentId || null,
    admin: admin === true,
    customer: customer === true,
    marketer: marketer === true
  }, {token, fetchImpl});
}

export function linkStatus(token, fetchImpl) {
  return get('/link/status', {token, fetchImpl});
}

export function linkStop(token, fetchImpl) {
  return post('/link/stop', {}, {token, fetchImpl});
}

// ---------- تذكيرات الحجوزات الموقوتة ----------
// مرآة بيانات الحجز للـ Worker (الكرون بيقراها عشان التذكير الموقوت). fire-and-forget زي send:
// أي فشل بيتسجل في الكونسول بس، من غير ما يأثر على مسار الحجز.
// bookings: عنصر واحد أو مصفوفة {id, merchantId, customerName, date, time, status, createdAt}.
// ابعت الحالة الجديدة بعد كل تغيير (إنشاء/قبول/رفض/إلغاء/انتهاء) — غير PENDING/ACCEPTED بتمسح المرآة.
export function reminderSync(bookings, fetchImpl) {
  const list = (Array.isArray(bookings) ? bookings : [bookings]).filter(b => b && typeof b === 'object' && b.id).slice(0, 100);
  if (!list.length) return Promise.resolve(false);
  return post('/reminders/sync', {bookings: list}, {fetchImpl})
    .then(r => !!(r && r.ok))
    .catch(e => { console.warn('reminder sync failed', e); return false; });
}

// مفاتيح التذكير لكل مقدم خدمة: {reminder1h?, unanswered2h?, tomorrowSummary?} — بعت اللي اتغير بس.
export function reminderPrefs(merchantId, prefs, fetchImpl) {
  return post('/reminders/prefs', {merchantId, ...prefs}, {fetchImpl})
    .then(r => !!(r && r.ok))
    .catch(e => { console.warn('reminder prefs failed', e); return false; });
}

// محتوى مودال الربط لكل حالة — دالة نقية عشان تتختبر وتتعاين في صفحة المعاينة.
export function linkModalHTML(state) {
  if (state === 'loading')
    return '<p style="text-align:center;color:var(--ink-soft);font-size:13px;padding:18px 0"><i class="fa-solid fa-spinner fa-spin"></i> جاري التحميل…</p>';
  if (state === 'unavailable')
    return '<p class="hint-box" style="padding:12px;margin:0">خدمة إشعارات تليجرام لسه بتتجهز. جرّب تاني بعد شوية.</p>';
  if (state === 'linked')
    return `<p class="hint-box" style="padding:12px;margin:0 0 14px">حسابك متصل ✅ — إشعارات الطلبات الجديدة بتوصلك على تليجرام فورًا.</p>
      <button class="btn btn-danger" onclick="unlinkTelegram()"><i class="fa-solid fa-link-slash"></i> إلغاء الربط</button>`;
  if (state === 'pending')
    return `<p style="font-size:13px;line-height:1.9;margin:0 0 14px">فتحنالك البوت على تليجرام في نافذة جديدة. اضغط <b>Start / ابدأ</b> جوه الشات عشان يتم الربط، وبعدين ارجع هنا واضغط الزرار اللي تحت.</p>
      <button class="btn btn-primary" onclick="checkTelegramLink()"><i class="fa-solid fa-rotate"></i> خلّصت الربط — تأكد</button>`;
  return `<p style="font-size:13px;line-height:1.9;margin:0 0 14px">اربط حسابك ببوت «على بابك» على تليجرام، وهيوصلك إشعار فوري بكل طلب جديد يخصك، في شات البوت.</p>
    <button class="btn btn-primary" onclick="startTelegramLink()"><i class="fa-brands fa-telegram"></i> ربط تليجرام</button>`;
}

// ---------- بث الأدمن ----------
// الجماهير المتاحة للبث: الكل أو دور واحد. الإرسال بيتم من الـ Worker للمربوطين فقط (~30 رسالة/ثانية).
export const BROADCAST_AUDIENCES = [
  {id: 'ALL', label: 'كل المربوطين'},
  {id: 'CUSTOMER', label: 'العملاء'},
  {id: 'MERCHANT', label: 'التجار'},
  {id: 'DELIVERY', label: 'مناديب التوصيل'},
  {id: 'MARKETER', label: 'المسوّقين'},
  {id: 'ADMIN', label: 'الأدمن'}
];

export function audienceLabel(id) {
  const a = BROADCAST_AUDIENCES.find(x => x.id === id);
  return a ? a.label : String(id || '');
}

const escHtml = v => String(v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// إرسال البث. يتطلب توكن Firebase ID لأدمن مربوط تليجرام. بيرجع {ok,total,sent,blocked,failed}.
export function broadcast(audience, text, token, fetchImpl) {
  return post('/broadcast', {audience, text: String(text || '').slice(0, MAX_MESSAGE)}, {token, fetchImpl});
}

// معاينة النص بالظبط قبل الإرسال — موافقة الأدمن على النص النهائي شرط للبث.
export function broadcastPreviewHTML(audience, text) {
  return `<p style="font-size:13px;line-height:1.9;margin:0 0 10px">الرسالة دي هتتبعت كما هي بالظبط لـ: <b>${escHtml(audienceLabel(audience))}</b> (المربوطين على تليجرام فقط)</p>
    <div class="hint-box" style="padding:12px;margin:0 0 14px;white-space:pre-wrap;line-height:1.9">${escHtml(text)}</div>
    <div style="display:flex;gap:8px"><button class="btn btn-primary" onclick="sendTelegramBroadcast()"><i class="fa-solid fa-paper-plane"></i> إرسال البث</button><button class="btn btn-ghost" onclick="UI.closeModal()">إلغاء</button></div>`;
}

export function broadcastResultHTML(r) {
  if (!r || r.ok !== true) return '<p class="hint-box" style="padding:12px;margin:0">حصلت مشكلة أثناء الإرسال. جرّب تاني بعد شوية.</p>';
  return `<p class="hint-box" style="padding:12px;margin:0">تم البث ✅ — وصلت لـ ${r.sent || 0} من ${r.total || 0}${r.blocked ? `، واتشال ${r.blocked} كانوا وقفين البوت` : ''}${r.failed ? `، وتعذر الإرسال لـ ${r.failed}` : ''}.</p>`;
}

// ---------- بث لمستخدمين محددين (أدمن) ----------
// keys: مفاتيح 'uid:<uid>' (حد أقصى 100 في الطلب). بيرجع {ok,total,sent,pushed,blocked,failed}.
export function broadcastKeys(keys, text, token, fetchImpl) {
  return post('/broadcast', {keys, text: String(text || '').slice(0, MAX_MESSAGE)}, {token, fetchImpl});
}

// ---------- قائمة الانتظار: تسجيل/شطب عند الـ Worker ----------
// التطبيق بيسجّل العميل المستني عند الـ Worker وقت التسجيل، والكرون بيفعّله ويبعتله تليجرام في الدقيقة ٦٠.
// شطب التسجيل: بعد التفعيل اليدوي أو الرفض أو لو التطبيق فعّله بنفسه.
export function waitlistDrop(uid, token, fetchImpl) {
  return post('/waitlist/drop', {uid: String(uid || '')}, {token, fetchImpl});
}

// ---------- تنبيهات انتهاء الاشتراك ----------
// الأدمن بيبعت معرّفات المتاجر بعد اعتماد اشتراك (أو مزامنة جماعية). الـ Worker بيقرا المتجر بتوكن الأدمن
// ويخزن مرآة صغيرة (انتهاء + مسوّق)، والكرون بيبعت تنبيه التاجر قبل الانتهاء وتنبيه المسوّق بعده. fire-and-forget.
export function expirySync(merchantIds, fetchImpl) {
  const ids = (Array.isArray(merchantIds) ? merchantIds : [merchantIds]).filter(x => typeof x === 'string' && x).slice(0, 20);
  if (!ids.length) return Promise.resolve(false);
  return post('/expiry/sync', {merchantIds: ids}, {fetchImpl})
    .then(r => !!(r && r.ok))
    .catch(e => { console.warn('expiry sync failed', e); return false; });
}

// ---------- تنبيه التسجيلات الجديدة لصاحب الموقع ----------
// signupNotify: بيتندهه الجهاز بعد إنشاء الحساب. الـ Worker هو اللي بيبني الرسالة من مستند المستخدم ويبعتها لصاحب الموقع بس.
export function signupNotify(fetchImpl) {
  let src = '';
  try { const v = String(localStorage.getItem('alababk.src') || ''); if (/^[a-z0-9_-]{1,40}$/.test(v)) src = v; } catch (e) {}
  return post('/signup/notify', src ? {src} : {}, {fetchImpl}).then(r => !!(r && r.ok)).catch(e => { console.warn('signup notify failed', e); return false; });
}
// signupOwner(enable): للأدمن الرئيسي بس. undefined = اعرف الحالة، true = استلم تنبيهات التسجيل على تليجرامي، false = وقّف.
export function signupOwner(enable, token, fetchImpl) {
  return post('/signup/owner', typeof enable === 'boolean' ? {enable} : {}, {token, fetchImpl});
}
