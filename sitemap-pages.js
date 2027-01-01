// خريطة الموقع: كل الصفحات العامة اللي عايزين جوجل تزحفها — الرئيسية، المناطق، المتاجر المنشورة،
// والوظايف الحية. دالة صافية (بتاخد بيانات وترجّع نص) عشان تتختبر من غير شبكة.
import { sitemapEntries } from './area-pages.js';
import { ORIGIN, esc } from './area-public.js';
import { liveJobs, countryOf, govOf, slugOfGov } from './jobs-public.js';

// صفحات موجودة دايمًا مهما كانت البيانات.
export const FIXED_PAGES = ['/', '/area', '/jobs', '/privacy.html', '/terms.html'];

const iso = ms => (Number(ms) > 0 ? new Date(Number(ms)).toISOString().slice(0, 10) : '');

// صفحات الوظايف: كل إعلان حي لوحده + صفحة لكل محافظة فيها وظايف + قسم السعودية لما يبقى فيه وظايف.
// الإعلان المنتهي أو غير المعتمد مش بيتحط خالص: صفحته بترجّع 404، فمكانه مش في الخريطة.
export function jobEntries(jobs, now = Date.now()) {
  const entries = [];
  const govSlugs = new Set();
  let hasSA = false;
  for (const j of liveJobs(jobs, now)) {
    const id = String((j && j.id) || '').trim();
    if (!id) continue;
    entries.push({ path: '/jobs/' + id, lastmod: Number(j.approvedAt) || Number(j.createdAt) || 0 });
    if (countryOf(j) === 'SA') { hasSA = true; continue; }
    const slug = slugOfGov(govOf(j));
    if (slug) govSlugs.add(slug);
  }
  for (const slug of [...govSlugs].sort()) entries.push({ path: '/jobs/' + slug, lastmod: 0 });
  return { entries, hasSA };
}

export function sitemapUrls({ profiles = [], settings = {}, jobs = [], now = Date.now() } = {}) {
  const { areas, stores } = sitemapEntries(profiles, settings, now);
  const { entries: jobPages, hasSA } = jobEntries(jobs, now);
  const fixed = hasSA ? [...FIXED_PAGES, '/jobs/sa'] : FIXED_PAGES.slice();
  const seen = new Set();
  const all = [];
  const push = (path, lastmod) => {
    const p = String(path || '');
    if (!p || seen.has(p)) return;
    seen.add(p);
    all.push({ path: p, lastmod: Number(lastmod) || 0 });
  };
  for (const p of fixed) push(p, 0);
  for (const a of areas) push(a.path, a.lastmod);
  for (const s of stores) push(s.path, s.lastmod);
  for (const j of jobPages) push(j.path, j.lastmod);
  return all;
}

export function sitemapXml(opts = {}) {
  const rows = sitemapUrls(opts).map(u =>
    `  <url><loc>${esc(ORIGIN + encodeURI(u.path))}</loc>${u.lastmod ? `<lastmod>${iso(u.lastmod)}</lastmod>` : ''}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}
