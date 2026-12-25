// عمولة المسوّق على طلبات متاجر الموقع (فكرة، بصمة، إيما).
// اللينك: /s/<المتجر>?ref=<كود المسوق>. الكود بيتحفظ على الطلب وقت الإنشاء،
// والعمولة بتتحسب لحظة التسليم بس (مش وقت الطلب)، وبتتحول لرصيد المسوّق القابل للسحب.
// سجل العمولة في مجموعة مستقلة storeOrderCommissions، معرّفه = معرّف الطلب الفرعي،
// فمستحيل تتسجل عمولة مرتين لنفس الطلب.
// ملاحظة مهمة: marketerPayouts في النظام القديم معناها «فلوس اتصرفت للمسوّق» (بتقلل الرصيد)،
// فمينفعش تتكتب فيها عمولة (كانت هتقلل الرصيد بدل ما تزوده). العمولة بتتضاف لرصيد المسوّق
// من نفس دالة الرصيد (mkMyTotals) وبتتصرف من نفس شاشة السحب، والمصدر بيتسجل باسم SOURCE.
// الدوال هنا نقية: مفيش شبكة ولا قاعدة بيانات ولا DOM، عشان تتختبر لوحدها.
export const SOURCE = 'عمولة طلبات متاجر الموقع';
export const RATE_DEFAULT = 10;
export const REF_KEY = 'alababk.storeRef';
export const REF_DAYS = 30;
export const CODE_RE = /^[A-Z0-9-]{4,64}$/;
export const COLLECTION = 'storeOrderCommissions';

const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
export const round2 = v => Math.round((num(v) + Number.EPSILON) * 100) / 100;

// كود المسوق: حروف وأرقام إنجليزي، زي ما نظام الأكواد الموجود بيولّد (٦ حروف أو MK-...).
export function cleanCode(c){
  const s = String(c == null ? '' : c).trim().toUpperCase();
  return CODE_RE.test(s) ? s : '';
}

// النسبة من إعدادات الأدمن. أي قيمة مش سليمة بترجع للافتراضي ١٠٪ (مش صفر، عشان مايتحسبش رصيد ناقص بالغلط).
export function rateOf(settings){
  const raw = (settings || {}).storeOrderMarketerPercent;
  if(raw === undefined || raw === null || raw === '') return RATE_DEFAULT;
  const n = Number(raw);
  if(!Number.isFinite(n) || n < 0) return RATE_DEFAULT;
  return Math.min(100, Math.round(n * 10) / 10);
}

// العمولة = نسبة من قيمة الطلب (المنتجات بدون التوصيل، وبعد خصم نقاط المتجر).
export function commissionOf(orderValue, rate){
  const v = round2(orderValue);
  if(!(v > 0)) return 0;
  const r = rateOf({ storeOrderMarketerPercent: rate });
  return round2(v * r / 100);
}

// متاجر الموقع معلّمة في بيانات المتجر نفسها، مش قائمة أسماء مكتوبة في الكود.
export function isSiteStore(m){ return !!(m && m.platformStore === true); }

// لينك التتبع: نفس لينك المتجر مع ref، من غير ما نلمس باقي الباراميترز.
export function linkFor(url, code){
  const c = cleanCode(code);
  const base = String(url || '');
  if(!c || !base) return base;
  const hashAt = base.indexOf('#');
  const head = hashAt >= 0 ? base.slice(0, hashAt) : base;
  const hash = hashAt >= 0 ? base.slice(hashAt) : '';
  const sep = head.indexOf('?') >= 0 ? '&' : '?';
  return head + sep + 'ref=' + encodeURIComponent(c) + hash;
}

export function parseRef(search){
  try { return cleanCode(new URLSearchParams(String(search || '')).get('ref')); } catch(e) { return ''; }
}

// بنفتكر كود المسوق على الجهاز بعد ما يفتح لينك المتجر، عشان الطلب اللي جاي بعد كده يتحسب له.
export function remember(storage, code, now){
  const c = cleanCode(code);
  if(!c || !storage) return '';
  try { storage.setItem(REF_KEY, JSON.stringify({ code: c, at: Number(now) || 0 })); } catch(e) {}
  return c;
}

export function recall(storage, now, days = REF_DAYS){
  if(!storage) return '';
  try {
    const raw = storage.getItem(REF_KEY);
    if(!raw) return '';
    const v = JSON.parse(raw);
    const c = cleanCode(v && v.code);
    if(!c) return '';
    const at = num(v.at);
    if(at > 0 && (Number(now) || 0) - at > days * 86400000) return '';
    return c;
  } catch(e) { return ''; }
}

export function forget(storage){
  try { if(storage) storage.removeItem(REF_KEY); } catch(e) {}
}

// معرّف السجل = معرّف الطلب الفرعي: ضغطة مكررة أو تابين مفتوحين مابيعملوش عمولة مرتين.
export function recordId(subId){
  const clean = String(subId || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 120);
  return clean || '';
}

export function statusOf(rec){
  const s = String((rec && rec.status) || '').toUpperCase();
  return ['DUE', 'CREDITED', 'REVERSED'].includes(s) ? s : 'NONE';
}

// سجل العمولة اللي بيتكتب مرة واحدة لحظة التسليم.
export function docFor({ subId, orderId, merchantId, storeName, marketerId, marketerName, code, orderValue, rate, at, by, status }){
  const id = recordId(subId);
  const value = round2(orderValue);
  const r = rateOf({ storeOrderMarketerPercent: rate });
  return {
    id,
    subOrderId: String(subId || ''),
    orderId: String(orderId || ''),
    merchantId: String(merchantId || ''),
    storeName: String(storeName || ''),
    marketerId: String(marketerId || ''),
    marketerName: String(marketerName || ''),
    code: cleanCode(code),
    source: SOURCE,
    orderValue: value,
    rate: r,
    amount: commissionOf(value, r),
    status: statusOf({ status }) === 'NONE' ? 'CREDITED' : status,
    createdAt: Number(at) || 0,
    createdBy: String(by || '')
  };
}

export function reversalPatch({ at, by, reason }){
  return { status: 'REVERSED', reversedAt: Number(at) || 0, reversedBy: String(by || ''), reason: String(reason || '').slice(0, 200) };
}

export function earnedOf(records, marketerId){
  const id = String(marketerId || '');
  return round2((records || [])
    .filter(r => String(r.marketerId || '') === id && statusOf(r) === 'CREDITED')
    .reduce((a, r) => a + num(r.amount), 0));
}

export function reversedOf(records, marketerId){
  const id = String(marketerId || '');
  return round2((records || [])
    .filter(r => String(r.marketerId || '') === id && statusOf(r) === 'REVERSED')
    .reduce((a, r) => a + num(r.amount), 0));
}

// ملخص كارت المسوّق: عدد الطلبات، الإجمالي، المستحق (اللي لسه مااتسحبش)، والمدفوع (سحب مدفوع).
export function summarize(records, marketerId, withdrawals){
  const id = String(marketerId || '');
  const mine = (records || []).filter(r => String(r.marketerId || '') === id);
  const live = mine.filter(r => statusOf(r) === 'CREDITED');
  const paid = round2((withdrawals || [])
    .filter(w => String(w.marketerId || '') === id && String(w.status || '').toUpperCase() === 'PAID')
    .reduce((a, w) => a + num(w.amount), 0));
  const earned = round2(live.reduce((a, r) => a + num(r.amount), 0));
  return {
    count: live.length,
    orders: round2(live.reduce((a, r) => a + num(r.orderValue), 0)),
    earned,
    reversed: reversedOf(records, marketerId),
    paid,
    due: round2(Math.max(0, earned - paid))
  };
}

// كارت «طلبات متاجر الموقع» في صفحة المسوّق، مع زرار نسخ لينك كل متجر بكوده.
export function cardHTML({ records, withdrawals, stores, code, marketerId, esc, money }){
  const e = esc || (x => String(x == null ? '' : x));
  const m = money || (x => String(x));
  const c = cleanCode(code);
  const t = summarize(records, marketerId, withdrawals);
  const rows = (stores || []).map(s => {
    const link = c ? linkFor(s.url, c) : s.url;
    return `<div class="row-between" style="gap:8px;padding:8px 0;border-top:1px solid var(--line)">
      <div style="min-width:0"><b style="font-size:13px">${e(s.name || 'متجر')}</b>
      <div dir="ltr" style="font-size:11px;color:var(--ink-soft);overflow-wrap:anywhere">${e(link)}</div></div>
      <button class="btn btn-ghost btn-sm" style="width:auto" onclick="copyStoreRefLink('${e(link)}')"><i class="fa-solid fa-copy"></i> نسخ</button>
    </div>`;
  }).join('');
  return `<div class="card" style="margin-bottom:14px">
    <div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-store" style="color:var(--teal)"></i> طلبات متاجر الموقع</b><span class="badge-chip">${c ? e(c) : 'مفيش كود'}</span></div>
    <div style="display:flex;gap:6px;margin:10px 0;flex-wrap:nowrap">
      <div style="flex:1;min-width:0;text-align:center"><div style="font-size:17px;font-weight:800">${t.count}</div><div style="font-size:10.5px;color:var(--ink-soft)">طلب مسلّم</div></div>
      <div style="flex:1;min-width:0;text-align:center"><div style="font-size:17px;font-weight:800">${m(t.earned)}</div><div style="font-size:10.5px;color:var(--ink-soft)">إجمالي العمولة</div></div>
      <div style="flex:1;min-width:0;text-align:center"><div style="font-size:17px;font-weight:800;color:var(--success)">${m(t.due)}</div><div style="font-size:10.5px;color:var(--ink-soft)">مستحقة ليك</div></div>
      <div style="flex:1;min-width:0;text-align:center"><div style="font-size:17px;font-weight:800">${m(t.paid)}</div><div style="font-size:10.5px;color:var(--ink-soft)">اتصرفت</div></div>
    </div>
    <div style="font-size:12px;color:var(--ink-soft);line-height:1.8">العمولة بتتحسب على الطلبات المسلّمة بس، من متاجر الموقع. انشر لينك المتجر بكودك، والعمولة تدخل رصيدك لحظة التسليم.</div>
    ${rows || '<div style="font-size:12px;color:var(--ink-soft);margin-top:8px">مفيش متاجر متاحة دلوقتي.</div>'}
  </div>`;
}

// صفوف تاب الأدمن: كل طلب جاي بكود مسوق، بالعمولة وحالتها. الطلبات المسلّمة اللي ملهاش سجل
// بتظهر «محتاجة احتساب» عشان الإدارة تحتسبها (ده مسار التسوية لو القواعد لسه مااتنشرتش).
export function adminRows(subs, records, merchants){
  const byId = {};
  (merchants || []).forEach(m => { byId[m.id || m._id] = m; });
  const recById = {};
  (records || []).forEach(r => { recById[recordId(r.subOrderId || r.id)] = r; });
  return (subs || [])
    .filter(s => cleanCode(s && s.refCode))
    .map(s => {
      const subId = s.id || s._id || '';
      const rec = recById[recordId(subId)];
      const store = byId[s.merchantId] || {};
      const delivered = String(s.status || '') === 'DELIVERED';
      const st = rec ? statusOf(rec) : 'NONE';
      const rate = rec ? num(rec.rate) : rateOf({});
      return {
        subId,
        orderId: s.parentOrderId || '',
        storeId: s.merchantId || '',
        storeName: store.businessName || s.merchantName || '',
        siteStore: isSiteStore(store),
        code: cleanCode(s.refCode),
        marketerId: rec ? String(rec.marketerId || '') : '',
        marketerName: rec ? String(rec.marketerName || '') : '',
        delivered,
        value: round2(s.subtotal),
        amount: rec ? num(rec.amount) : commissionOf(s.subtotal, rate),
        rate,
        status: st,
        statusLabel: ({ DUE: 'مستحقة (محتاجة اعتماد)', CREDITED: 'اتحسبت في الرصيد', REVERSED: 'اتشالت (طلب ملغي)' })[st]
          || (delivered ? 'مسلّم من غير سجل عمولة' : 'لسه مااتسلّمتش'),
        at: (rec && num(rec.createdAt)) || num(s.deliveredAt) || num(s.createdAt)
      };
    })
    .sort((a, b) => b.at - a.at);
}

export function adminTotals(rows){
  const r = rows || [];
  return {
    count: r.length,
    credited: round2(r.filter(x => x.status === 'CREDITED').reduce((a, x) => a + x.amount, 0)),
    due: round2(r.filter(x => x.status === 'DUE').reduce((a, x) => a + x.amount, 0)),
    reversed: round2(r.filter(x => x.status === 'REVERSED').reduce((a, x) => a + x.amount, 0)),
    missing: r.filter(x => x.status === 'NONE' && x.delivered).length,
    pending: r.filter(x => x.status === 'DUE').length
  };
}
