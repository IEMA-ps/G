// حضور وانصراف الطاقم: سجل لكل كرسي في اليوم + ساعات الشهر. منطق صافي (مفيش شبكة).
// السجل: staffShifts/{chairId}_{YYYY-MM-DD} = {shopId, chairId, date, inAt, outAt, minutes, by, updatedAt}
// inAt/outAt بالميلي ثانية، minutes = مجموع دقايق اليوم، وoutAt = null معناها لسه حاضر.
export const NONE = 'none', IN = 'in', OUT = 'out';
export const STATE_LABEL = {none: 'لسه مسجلش', in: 'حاضر', out: 'انصرف'};

export const keyOf = (chairId, date) => String(chairId || '') + '_' + String(date || '');
export const chairOfKey = k => { const s = String(k || ''); const i = s.indexOf('_'); return i < 0 ? s : s.slice(0, i); };
export const dateOfKey = k => { const s = String(k || ''); const i = s.indexOf('_'); return i < 0 ? '' : s.slice(i + 1); };

export function minutesBetween(a, b) {
  const x = Number(a), y = Number(b);
  if (!isFinite(x) || !isFinite(y) || y <= x) return 0;
  return Math.min(1440, Math.round((y - x) / 60000));
}

export const stateOf = rec => (!rec || !Number(rec.inAt)) ? NONE : (Number(rec.outAt) ? OUT : IN);

export function clockLabel(ms) {
  const n = Number(ms);
  if (!n || !isFinite(n)) return '';
  const d = new Date(n);
  if (!isFinite(d.getTime())) return '';
  const h = d.getHours(), m = d.getMinutes(), h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'ص' : 'م'}`;
}

export function hoursLabel(min) {
  const t = Math.max(0, Math.round(Number(min) || 0));
  if (!t) return '0 د';
  const h = Math.floor(t / 60), m = t % 60;
  if (h && m) return `${h} س ${m} د`;
  if (h) return `${h} س`;
  return `${m} د`;
}

// الحلاق بيدوس زرار واحد: حاضر ↔ انصرف. لو انصرف ورجع تاني نفس اليوم، بنفتح وردية جديدة ومجموع اليوم بيفضل زي ما هو.
export function checkIn(rec, now, by) {
  const t = Number(now) || Date.now();
  const base = Math.max(0, Number((rec || {}).minutes) || 0);
  return {inAt: t, outAt: null, minutes: base, updatedAt: t, by: String(by || '')};
}

export function checkOut(rec, now, by) {
  const t = Number(now) || Date.now();
  const base = Math.max(0, Number((rec || {}).minutes) || 0);
  const inAt = Number((rec || {}).inAt) || t;
  return {inAt, outAt: t, minutes: Math.min(1440, base + minutesBetween(inAt, t)), updatedAt: t, by: String(by || '')};
}

export const togglePatch = (rec, now, by) => stateOf(rec) === IN ? checkOut(rec, now, by) : checkIn(rec, now, by);

// دقايق النهاردة لحد دلوقتي (الوردية المفتوحة بتتحسب بالوقت الحالي)
export function liveMinutes(rec, now) {
  const base = Math.max(0, Number((rec || {}).minutes) || 0);
  if (stateOf(rec) !== IN) return base;
  return Math.min(1440, base + minutesBetween(rec.inAt, Number(now) || Date.now()));
}

export function monthOf(ms) {
  const d = new Date(Number(ms) || Date.now());
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthRange(ym) {
  const s = String(ym || monthOf(Date.now())).split('-');
  return {from: `${s[0]}-${s[1]}-01`, to: `${s[0]}-${s[1]}-31`};
}

export const monthLabel = ym => { const s = String(ym || '').split('-'); return s.length === 2 ? `${s[1]}/${s[0]}` : ''; };

// إجمالي الشهر: دقايق لكل كرسي + مجموع الكل + عدد أيام الحضور
export function totals(recs, ym) {
  const want = ym ? String(ym) : '';
  const byChair = {};
  let minutes = 0, days = 0;
  for (const r of recs || []) {
    if (!r || !r.chairId) continue;
    const d = String(r.date || '');
    if (want && d.slice(0, 7) !== want) continue;
    const m = Math.max(0, Number(r.minutes) || 0), st = stateOf(r);
    const o = byChair[r.chairId] || (byChair[r.chairId] = {chairId: r.chairId, minutes: 0, days: 0});
    o.minutes += m;
    minutes += m;
    if (st !== NONE) { o.days += 1; days += 1; }
  }
  return {byChair, minutes, days};
}

// مين حاضر النهاردة: أي حد سجّل حضور، حتى لو انصرف بعدها
export function presentOn(recs, date) {
  const d = String(date || '');
  const out = [];
  for (const r of recs || []) if (r && String(r.date || '') === d && stateOf(r) !== NONE) out.push(r.chairId);
  return out;
}
