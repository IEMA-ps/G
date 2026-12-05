// تقرير الشهر لصاحب المحل ومديره: من مدفوعات queuePayments اللي بيقراها أصلًا. منطق صافي (مفيش شبكة).
const fmt = new Intl.DateTimeFormat('en-CA', {timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit'});
export const dayOf = ms => fmt.format(new Date(ms));            // YYYY-MM-DD بتوقيت القاهرة
export const monthOf = ms => dayOf(ms).slice(0, 7);             // YYYY-MM
export const shiftMonth = (ym, d) => { const [y, m] = ym.split('-').map(Number); const t = y * 12 + (m - 1) + d; return Math.floor(t / 12) + '-' + String(t % 12 + 1).padStart(2, '0'); };
const AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
export const monthLabel = ym => AR[Number(ym.slice(5, 7)) - 1] + ' ' + ym.slice(0, 4);
export const dayLabel = ymd => Number(ymd.slice(8, 10)) + ' ' + AR[Number(ymd.slice(5, 7)) - 1];   // «4 ديسمبر»
const num = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
export function report(payments, ym, nameOf = id => id) {
  const list = Object.values(payments || {}).filter(p => p && num(p.at) && monthOf(p.at) === ym);
  const out = {ym, total: 0, count: 0, avg: 0, byChair: [], best: null};
  const ch = {}, days = {};
  for (const p of list) {
    const a = num(p.amount); if (!a) continue;
    out.total += a; out.count++;
    const c = ch[p.chairId] = ch[p.chairId] || {id: p.chairId, name: nameOf(p.chairId), total: 0, count: 0};
    c.total += a; c.count++;
    const d = dayOf(p.at); days[d] = (days[d] || 0) + a;
  }
  out.total = Math.round(out.total * 100) / 100;
  out.avg = out.count ? Math.round(out.total / out.count * 100) / 100 : 0;
  out.byChair = Object.values(ch).sort((a, b) => b.total - a.total);
  const top = Object.entries(days).sort((a, b) => b[1] - a[1])[0];
  if (top) out.best = {date: top[0], total: Math.round(top[1] * 100) / 100};
  return out;
}
// مجموع مدفوعات يوم واحد (YYYY-MM-DD بتوقيت القاهرة)
export const sumOn = (payments, day) => Object.values(payments || {}).reduce((s, p) => s + (p && dayOf(p.at || 0) === day ? num(p.amount) : 0), 0);
// الصافي بعد عمولة المحل
export const net = (gross, pct) => { const r = Number(pct); const k = Number.isFinite(r) && r > 0 && r <= 100 ? r : 0; return Math.round(Number(gross || 0) * (1 - k / 100) * 100) / 100; };
// نسبة التغيير عن الشهر اللي فات: null لو مفيش أساس للمقارنة
export const change = (cur, prev) => prev > 0 ? Math.round((cur - prev) / prev * 100) : null;
