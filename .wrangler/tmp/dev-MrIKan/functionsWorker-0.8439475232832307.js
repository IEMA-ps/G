var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/pages-MuqAS7/functionsWorker-0.8439475232832307.mjs
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
function storedLocation(address) {
  const m = String(address || "").match(/^المحافظة: ([^|\r\n]+) \| المنطقة: ([^|\r\n]+)(?: \| الحي: ([^|\r\n]+))?(?: \| |$)/);
  return m ? { governorate: m[1].trim(), area: m[2].trim(), neighborhood: (m[3] || "").trim() } : null;
}
__name(storedLocation, "storedLocation");
__name2(storedLocation, "storedLocation");
var TEST_RE = /TEST|DEMO|تجريب|تجرب|تست|ديمو/i;
var BRAND_LOGO = /\/(logo|brand-lockup|brand|icon-192|icon-512|maskable-512|apple-touch-icon|favicon)\.(svg|png|webp|jpg)$/i;
function storeLogo(m) {
  const url = String(m && m.logoUrl || "").trim();
  if (!url || BRAND_LOGO.test(url.split("?")[0]))
    return "";
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(url))
    return url;
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.href : "";
  } catch (e) {
    return "";
  }
}
__name(storeLogo, "storeLogo");
__name2(storeLogo, "storeLogo");
function openState(m, nowMs) {
  const open = String(m && m.openTime || "").trim(), close = String(m && m.closeTime || "").trim();
  const parse2 = /* @__PURE__ */ __name2((t) => {
    const x = /^(\d{1,2}):(\d{2})$/.exec(t);
    return x ? Number(x[1]) * 60 + Number(x[2]) : null;
  }, "parse");
  const a = parse2(open), b = parse2(close);
  if (a == null || b == null)
    return null;
  const d = new Date(nowMs == null ? Date.now() : nowMs);
  const cur = d.getHours() * 60 + d.getMinutes();
  const inside = a <= b ? cur >= a && cur < b : cur >= a || cur < b;
  return inside ? "open" : "closed";
}
__name(openState, "openState");
__name2(openState, "openState");
function isTestStore(m) {
  return !!m && (m.isTest === true || TEST_RE.test(String(m.businessName || "")));
}
__name(isTestStore, "isTestStore");
__name2(isTestStore, "isTestStore");
function hiddenStoreIds(settings) {
  const raw = settings && settings.guestHiddenStores;
  if (!Array.isArray(raw))
    return /* @__PURE__ */ new Set();
  return new Set(raw.filter((x) => x != null && String(x).trim()).map((x) => String(x).trim()));
}
__name(hiddenStoreIds, "hiddenStoreIds");
__name2(hiddenStoreIds, "hiddenStoreIds");
function visibleStores(merchants, hidden) {
  const hid = hidden instanceof Set ? hidden : Array.isArray(hidden) ? new Set(hidden.map(String)) : hiddenStoreIds(hidden);
  return (merchants || []).filter((m) => m && m.id && String(m.status || "ACTIVE").toUpperCase() === "ACTIVE" && !isTestStore(m) && !hid.has(String(m.id)));
}
__name(visibleStores, "visibleStores");
__name2(visibleStores, "visibleStores");
function storeTypeLabel(m) {
  if (!m)
    return "";
  return m.activityType || (m.isServiceProvider ? "\u062E\u062F\u0645\u0629" : "\u0645\u062A\u062C\u0631");
}
__name(storeTypeLabel, "storeTypeLabel");
__name2(storeTypeLabel, "storeTypeLabel");
function b64urlDecode(t) {
  return atob(t.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - t.length % 4) % 4));
}
__name(b64urlDecode, "b64urlDecode");
__name2(b64urlDecode, "b64urlDecode");
function b64urlEncode(s) {
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
__name(b64urlEncode, "b64urlEncode");
__name2(b64urlEncode, "b64urlEncode");
function idToToken(id) {
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(id || ""))
    throw Error("invalid-store-id");
  const uuid = /^merch_([a-f0-9]{8})-([a-f0-9]{4})-([a-f0-9]{4})-([a-f0-9]{4})-([a-f0-9]{12})$/.exec(id);
  return uuid ? "u" + b64urlEncode(uuid.slice(1).join("").match(/../g).map((x) => String.fromCharCode(parseInt(x, 16))).join("")) : "i" + b64urlEncode(id);
}
__name(idToToken, "idToToken");
__name2(idToToken, "idToToken");
function tokenToId(token) {
  if (typeof token !== "string" || !/^[ui][A-Za-z0-9_-]{1,140}$/.test(token))
    return null;
  try {
    const raw = b64urlDecode(token.slice(1));
    let id;
    if (token[0] === "u") {
      if (raw.length !== 16)
        return null;
      const h = Array.from(raw, (c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
      id = "merch_" + [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join("-");
    } else
      id = raw;
    return /^[A-Za-z0-9_-]{1,100}$/.test(id) && idToToken(id) === token ? id : null;
  } catch {
    return null;
  }
}
__name(tokenToId, "tokenToId");
__name2(tokenToId, "tokenToId");
var BRAND_COLOR = "#C9401D";
var TYPE_COLORS = {
  "\u062D\u0644\u0627\u0642\u0629 \u0631\u062C\u0627\u0644\u064A": "#1F6F5C",
  "\u0635\u0627\u0644\u0648\u0646 \u062A\u062C\u0645\u064A\u0644 \u0648\u0645\u064A\u0643 \u0623\u0628": "#A93B6B",
  "\u0645\u062F\u0631\u0633\u064A\u0646": "#2C5FA8",
  "\u0639\u064A\u0627\u062F\u0627\u062A": "#1B7FA6",
  "\u0635\u064A\u0627\u0646\u0629 \u0645\u0646\u0632\u0644\u064A\u0629": "#B4622A",
  "\u062A\u062F\u0631\u064A\u0628 \u0628\u062F\u0646\u064A \u0634\u062E\u0635\u064A": "#2F6B3A",
  "\u062A\u0646\u0638\u064A\u0641 \u0645\u0646\u0627\u0632\u0644": "#2A6E8F",
  "\u063A\u0633\u064A\u0644 \u0633\u062C\u0627\u062F \u0648\u0643\u0646\u0628": "#2A6E8F",
  "\u0646\u0642\u0644 \u0623\u062B\u0627\u062B \u0648\u0648\u0646\u0634": "#6B4E2A",
  "\u0635\u064A\u0627\u0646\u0629 \u0633\u064A\u0627\u0631\u0627\u062A": "#3A4A5A",
  "\u063A\u0633\u064A\u0644 \u0633\u064A\u0627\u0631\u0627\u062A \u0645\u062A\u0646\u0642\u0644": "#1F5F73",
  "\u062A\u0635\u0648\u064A\u0631": "#6A3F8F",
  "\u062A\u0646\u0638\u064A\u0645 \u062D\u0641\u0644\u0627\u062A": "#B5352E",
  "\u0631\u0639\u0627\u064A\u0629 \u0623\u0637\u0641\u0627\u0644 \u0648\u0643\u0628\u0627\u0631": "#7A4E9E",
  "\u0628\u064A\u0637\u0631\u064A \u0648\u062E\u062F\u0645\u0627\u062A \u062D\u064A\u0648\u0627\u0646\u0627\u062A": "#3F6B4A",
  "\u0623\u0643\u0627\u062F\u064A\u0645\u064A\u0627\u062A \u0631\u064A\u0627\u0636\u064A\u0629": "#1F5E8C",
  "\u062F\u0639\u0627\u064A\u0629 \u0648\u0625\u0639\u0644\u0627\u0646 \u0648\u0645\u0637\u0628\u0648\u0639\u0627\u062A": "#7A3B2E",
  "\u0639\u0637\u0648\u0631": "#8A3B6B",
  "\u0633\u0648\u0628\u0631 \u0645\u0627\u0631\u0643\u062A": "#2F6B3A",
  "\u0645\u0637\u0627\u0639\u0645": "#B5352E"
};
function storeColor(activityType) {
  return TYPE_COLORS[String(activityType || "").trim()] || BRAND_COLOR;
}
__name(storeColor, "storeColor");
__name2(storeColor, "storeColor");
function shortName(name, max = 12) {
  const s = String(name || "").replace(/\s+/g, " ").trim();
  if (!s)
    return "\u0645\u062A\u062C\u0631 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643";
  return s.length > max ? s.slice(0, max).trim() : s;
}
__name(shortName, "shortName");
__name2(shortName, "shortName");
function iconType(logoUrl) {
  const u = String(logoUrl || "");
  const d = /^data:(image\/(?:png|jpeg|webp|svg\+xml));/.exec(u);
  if (d)
    return d[1];
  if (!/^https:\/\//.test(u))
    return "";
  if (/\.svg(\?|#|$)/i.test(u))
    return "image/svg+xml";
  if (/\.webp(\?|#|$)/i.test(u))
    return "image/webp";
  if (/\.png(\?|#|$)/i.test(u))
    return "image/png";
  return "image/jpeg";
}
__name(iconType, "iconType");
__name2(iconType, "iconType");
function storeManifest(profile, opts) {
  const p = profile || {}, o = opts || {};
  const token = String(o.token || "");
  const iconBase = o.iconBase || "/store-icon/";
  const name = shortName(p.businessName, 60);
  const icons = [];
  const type = iconType(p.logoUrl);
  if (token && type)
    icons.push({ src: iconBase + encodeURIComponent(token), sizes: "any", type, purpose: "any" });
  icons.push({ src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" });
  icons.push({ src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" });
  return {
    id: "/s/" + token,
    name,
    short_name: shortName(name, 12),
    description: String(p.description || "").replace(/\s+/g, " ").trim().slice(0, 140) || name + " \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643",
    lang: "ar",
    dir: "rtl",
    start_url: "/s/" + token,
    scope: "/s/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFF8EE",
    theme_color: storeColor(p.activityType),
    icons
  };
}
__name(storeManifest, "storeManifest");
__name2(storeManifest, "storeManifest");
var AR_LATIN = { "\u0627": "a", "\u0623": "a", "\u0625": "a", "\u0622": "a", "\u0628": "b", "\u062A": "t", "\u062B": "th", "\u062C": "g", "\u062D": "h", "\u062E": "kh", "\u062F": "d", "\u0630": "z", "\u0631": "r", "\u0632": "z", "\u0633": "s", "\u0634": "sh", "\u0635": "s", "\u0636": "d", "\u0637": "t", "\u0638": "z", "\u0639": "a", "\u063A": "gh", "\u0641": "f", "\u0642": "q", "\u0643": "k", "\u0644": "l", "\u0645": "m", "\u0646": "n", "\u0647": "h", "\u0629": "h", "\u0648": "w", "\u064A": "y", "\u0649": "a", "\u0626": "e", "\u0624": "o", "\u0621": "", "\u0640": "" };
function nameSlug(name) {
  const raw = String(name || "").normalize("NFKC").toLowerCase().replace(/[\u064b-\u065f\u0670]/g, "");
  let out = "";
  for (const ch of raw) {
    if (ch >= "\u0660" && ch <= "\u0669")
      out += String(ch.charCodeAt(0) - 1632);
    else if (ch >= "\u06F0" && ch <= "\u06F9")
      out += String(ch.charCodeAt(0) - 1776);
    else
      out += ch in AR_LATIN ? AR_LATIN[ch] : /[a-z0-9]/.test(ch) ? ch : "-";
  }
  return out.replace(/-+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
}
__name(nameSlug, "nameSlug");
__name2(nameSlug, "nameSlug");
var MIN_STORES = 2;
var GOV_SLUGS = {
  "\u0627\u0644\u0642\u0627\u0647\u0631\u0629": "cairo",
  "\u0627\u0644\u062C\u064A\u0632\u0629": "giza",
  "\u0627\u0644\u0625\u0633\u0643\u0646\u062F\u0631\u064A\u0629": "alexandria",
  "\u0627\u0644\u062F\u0642\u0647\u0644\u064A\u0629": "daqahliya",
  "\u0627\u0644\u0634\u0631\u0642\u064A\u0629": "sharqia",
  "\u0627\u0644\u0645\u0646\u0648\u0641\u064A\u0629": "menoufia",
  "\u0627\u0644\u0642\u0644\u064A\u0648\u0628\u064A\u0629": "qalyubia",
  "\u0627\u0644\u0628\u062D\u064A\u0631\u0629": "beheira",
  "\u0627\u0644\u063A\u0631\u0628\u064A\u0629": "gharbia",
  "\u0628\u0648\u0631\u0633\u0639\u064A\u062F": "portsaid",
  "\u062F\u0645\u064A\u0627\u0637": "damietta",
  "\u0627\u0644\u0625\u0633\u0645\u0627\u0639\u064A\u0644\u064A\u0629": "ismailia",
  "\u0627\u0644\u0633\u0648\u064A\u0633": "suez",
  "\u0643\u0641\u0631 \u0627\u0644\u0634\u064A\u062E": "kafrelsheikh",
  "\u0627\u0644\u0641\u064A\u0648\u0645": "fayoum",
  "\u0628\u0646\u064A \u0633\u0648\u064A\u0641": "benisuef",
  "\u0627\u0644\u0645\u0646\u064A\u0627": "minya",
  "\u0623\u0633\u064A\u0648\u0637": "asyut",
  "\u0633\u0648\u0647\u0627\u062C": "sohag",
  "\u0642\u0646\u0627": "qena",
  "\u0627\u0644\u0623\u0642\u0635\u0631": "luxor",
  "\u0623\u0633\u0648\u0627\u0646": "aswan",
  "\u0627\u0644\u0628\u062D\u0631 \u0627\u0644\u0623\u062D\u0645\u0631": "redsea",
  "\u0627\u0644\u0648\u0627\u062F\u064A \u0627\u0644\u062C\u062F\u064A\u062F": "newvalley",
  "\u0645\u0637\u0631\u0648\u062D": "matrouh",
  "\u0634\u0645\u0627\u0644 \u0633\u064A\u0646\u0627\u0621": "northsinai",
  "\u062C\u0646\u0648\u0628 \u0633\u064A\u0646\u0627\u0621": "southsinai"
};
var norm = /* @__PURE__ */ __name2((s) => String(s || "").normalize("NFKC").replace(/[أإآ]/g, "\u0627").replace(/ى/g, "\u064A").replace(/\s+/g, " ").trim(), "norm");
function govSlug(gov) {
  const key = norm(gov);
  if (GOV_SLUGS[key])
    return GOV_SLUGS[key];
  const byNorm = Object.keys(GOV_SLUGS).find((k) => norm(k) === key);
  return byNorm ? GOV_SLUGS[byNorm] : nameSlug(gov) || "gov";
}
__name(govSlug, "govSlug");
__name2(govSlug, "govSlug");
function areaSlug(area) {
  return nameSlug(area) || "area";
}
__name(areaSlug, "areaSlug");
__name2(areaSlug, "areaSlug");
function areaPath(gov, area) {
  return "/area/" + govSlug(gov) + "/" + areaSlug(area);
}
__name(areaPath, "areaPath");
__name2(areaPath, "areaPath");
function storeHref(store) {
  try {
    const id = String(store && (store.id || store._id) || "");
    if (!id)
      return "";
    const name = nameSlug(store.businessName) || "store";
    return "/s/" + name + "~" + idToToken(id);
  } catch (e) {
    return "";
  }
}
__name(storeHref, "storeHref");
__name2(storeHref, "storeHref");
var typeCounts = /* @__PURE__ */ __name2((stores) => {
  const map5 = /* @__PURE__ */ new Map();
  for (const s of stores) {
    const t = String(s.type || "").trim();
    if (t)
      map5.set(t, (map5.get(t) || 0) + 1);
  }
  return [...map5.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ar"));
}, "typeCounts");
function groupAreas(profiles, settings, now = Date.now()) {
  const stores = visibleStores(profiles, settings);
  const map5 = /* @__PURE__ */ new Map();
  for (const s of stores) {
    const loc = storedLocation(s.address);
    if (!loc || !loc.governorate || !loc.area)
      continue;
    const key = norm(loc.governorate) + "|" + norm(loc.area);
    if (!map5.has(key))
      map5.set(key, { governorate: loc.governorate, area: loc.area, stores: [] });
    const href = storeHref(s);
    if (!href)
      continue;
    const token = href.split("~").pop();
    map5.get(key).stores.push({
      id: String(s.id),
      name: String(s.businessName || "").trim(),
      type: String(storeTypeLabel(s) || "").trim(),
      neighborhood: String(loc.neighborhood || "").trim(),
      open: openState(s, now),
      publishedAt: Number(s.publishedAt) || 0,
      logo: storeLogo(s) ? "/store-icon/" + encodeURIComponent(token) : "",
      href
    });
  }
  const areas = [...map5.values()].map((a) => {
    a.stores.sort((x, y) => x.name.localeCompare(y.name, "ar"));
    a.path = areaPath(a.governorate, a.area);
    a.openNow = a.stores.filter((s) => s.open === "open").length;
    a.hoursKnown = a.stores.filter((s) => s.open).length;
    a.types = typeCounts(a.stores);
    a.lastUpdated = a.stores.reduce((m, s) => Math.max(m, s.publishedAt), 0);
    return a;
  });
  areas.sort((x, y) => y.stores.length - x.stores.length || x.area.localeCompare(y.area, "ar"));
  const seen = /* @__PURE__ */ new Set();
  for (const a of areas) {
    if (seen.has(a.path))
      a.path = a.path + "-" + govSlug(a.governorate) + "-" + seen.size;
    seen.add(a.path);
  }
  return areas;
}
__name(groupAreas, "groupAreas");
__name2(groupAreas, "groupAreas");
function indexableStore(profile, settings, now = Date.now()) {
  if (!profile || !profile.id)
    return false;
  if (String(profile.status || "").toUpperCase() !== "ACTIVE")
    return false;
  if (isTestStore(profile))
    return false;
  if (hiddenStoreIds(settings).has(String(profile.id)))
    return false;
  if (profile.temporarilyClosed === true)
    return false;
  const platform = profile.platformStore === true;
  if (!platform && !String(profile.subPlanType || "").trim())
    return false;
  const ends = Number(profile.subEndsAt) || 0;
  if (!platform && ends > 0 && ends < now)
    return false;
  return true;
}
__name(indexableStore, "indexableStore");
__name2(indexableStore, "indexableStore");
function sitemapEntries(profiles, settings, now = Date.now()) {
  const pages = areaPages(groupAreas(profiles, settings, now));
  const byId = new Map((profiles || []).map((p) => [String(p.id), p]));
  const areaEntries = pages.map((a) => ({ path: a.path, lastmod: a.lastUpdated }));
  const seen = /* @__PURE__ */ new Set();
  const storeEntries = [];
  for (const a of pages) {
    for (const s of a.stores) {
      if (seen.has(s.id))
        continue;
      seen.add(s.id);
      const profile = byId.get(s.id);
      if (!indexableStore(profile, settings, now))
        continue;
      storeEntries.push({ path: s.href, lastmod: s.publishedAt });
    }
  }
  return { areas: areaEntries, stores: storeEntries };
}
__name(sitemapEntries, "sitemapEntries");
__name2(sitemapEntries, "sitemapEntries");
function areaPages(areas) {
  return (areas || []).filter((a) => a && a.stores.length >= MIN_STORES && a.path);
}
__name(areaPages, "areaPages");
__name2(areaPages, "areaPages");
function findArea(areas, segments) {
  const seg = (segments || []).map((x) => String(x || "")).filter(Boolean);
  if (seg.length < 2)
    return null;
  const g = seg[0].toLowerCase(), a = seg[1].toLowerCase();
  return (areas || []).find((x) => x.path === "/area/" + g + "/" + a) || null;
}
__name(findArea, "findArea");
__name2(findArea, "findArea");
var esc = /* @__PURE__ */ __name2((s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), "esc");
var ORIGIN = "https://3alababk.com";
var PHONE_RE = /(?:\+?20[\s-]?)?0?1[0125][\s-]?\d{4}[\s-]?\d{4}\b|\d{10,}/g;
function stripPhones(text) {
  return String(text == null ? "" : text).replace(PHONE_RE, " ").replace(/(?:\s*[-–—,،/]\s*){2,}/g, " ").replace(/^[\s-–—,،/]+|[\s-–—,،/]+$/g, "").replace(/\s{2,}/g, " ").trim();
}
__name(stripPhones, "stripPhones");
__name2(stripPhones, "stripPhones");
var CSS = `*{box-sizing:border-box}
body{margin:0;font-family:'IBM Plex Sans Arabic',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;background:#FFF8EE;color:#30251F;line-height:1.8}
a{color:#C9401D;text-decoration:none}
header{background:#C9401D;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px}
header .brand{display:flex;align-items:center;gap:9px;color:#fff;font-weight:700;font-size:17px}
header .brand img{width:32px;height:32px;border-radius:9px;display:block}
header .sp{flex:1}
header .hlink{color:#FFF1E6;font-size:13px;font-weight:700;border:1px solid #FFFFFF66;border-radius:999px;padding:6px 13px;white-space:nowrap}
.wrap{max-width:760px;margin:0 auto;padding:16px}
.card{background:#FFFDFA;border:1px solid #EDDFCF;border-radius:22px;padding:18px;margin-bottom:14px;box-shadow:0 10px 30px #5A2A1110}
h1{font-size:22px;margin:0 0 6px;letter-spacing:-.3px}
h2{font-size:16px;margin:0 0 10px}
.muted{color:#7B6A5B;font-size:13px}
.sum{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}
.pill{background:#FDE9DE;color:#C9401D;border-radius:999px;padding:5px 13px;font-size:12.5px;font-weight:700}
.pill.gray{background:#F3EADF;color:#5C4A3B}
ul{list-style:none;padding:0;margin:0}
.store{display:flex;gap:12px;align-items:center;padding:12px 10px;margin:0 -10px;border-radius:16px;border-top:1px solid #EDDFCF;color:inherit;text-decoration:none}
.store:first-child{border-top:0}
.store:hover,.store:focus-visible{background:#FFF3E6}
.thumb{width:56px;height:56px;border-radius:16px;object-fit:contain;background:#fff;padding:3px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-size:24px;color:#7B6A5B;border:1px solid #EDDFCF}
.store .main{flex:1;min-width:0}
.store .nm{font-size:16px;font-weight:700;display:block;margin-bottom:3px}
.store .meta{color:#7B6A5B;font-size:12.5px;display:block;line-height:2}
.store .meta .sep{margin:0 4px}
.store:hover .nm{text-decoration:underline}
.lead{color:#5C4A3B;font-size:13.5px;margin:10px 0 0}
.st{font-weight:700}
.st.open{color:#2F6B3A}
.st.closed{color:#7B6A5B}
.types{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.type{background:#F3EADF;border-radius:999px;padding:4px 12px;font-size:12.5px;color:#5C4A3B}
.btn{display:inline-flex;align-items:center;justify-content:center;background:#C9401D;color:#fff;border-radius:14px;padding:12px 18px;font-weight:600;font-size:14px;border:0;min-height:46px}
.btn.ghost{background:#F3EADF;color:#543D2E}
footer{color:#7B6A5B;font-size:12px;text-align:center;padding:22px 16px 30px}
footer a{color:#C9401D;font-weight:700}
@media(max-width:420px){.thumb{width:48px;height:48px;border-radius:14px}h1{font-size:20px}}`;
var shell = /* @__PURE__ */ __name2(({ title, description, canonical, jsonld, body }) => `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website"><meta property="og:site_name" content="\u0639\u0644\u0649 \u0628\u0627\u0628\u0643">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${ORIGIN}/icon-512.png">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/app-fonts.css?v=fonts-1">
<style>${CSS}</style>${(Array.isArray(jsonld) ? jsonld : [jsonld]).filter(Boolean).map((j) => `<script type="application/ld+json">${j}<\/script>`).join("")}</head><body>
<header><a class="brand" href="/"><img src="/logo-reverse.svg" alt="\u0639\u0644\u0649 \u0628\u0627\u0628\u0643"> \u0639\u0644\u0649 \u0628\u0627\u0628\u0643</a><span class="sp"></span>
<a class="hlink" href="/jobs">\u0648\u0638\u0627\u064A\u0641</a><a class="hlink" href="/">\u0627\u0644\u0645\u062A\u0627\u062C\u0631</a></header>
<div class="wrap">${body}</div>
<footer>\u0639\u0644\u0649 \u0628\u0627\u0628\u0643 \xB7 \u0645\u062D\u0644\u0627\u062A \u0648\u0623\u0645\u0627\u0643\u0646 \u0645\u0646\u0637\u0642\u062A\u0643 \xB7 <a href="/">\u0643\u0644 \u0627\u0644\u0645\u062A\u0627\u062C\u0631</a> \xB7 <a href="/jobs">\u0648\u0638\u0627\u064A\u0641</a> \xB7 <a href="/privacy.html">\u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629</a></footer>
</body></html>`, "shell");
function hoursLine(area) {
  const total = area.stores.length, known = area.hoursKnown, open = area.openNow;
  if (!known)
    return "\u0645\u0641\u064A\u0634 \u0645\u062A\u062C\u0631 \u0643\u0627\u062A\u0628 \u0645\u0648\u0627\u0639\u064A\u062F\u0647\u060C \u0641\u0627\u062A\u0623\u0643\u062F \u0642\u0628\u0644 \u0645\u0627 \u062A\u0631\u0648\u062D";
  if (known === total)
    return `\u0645\u0641\u062A\u0648\u062D \u062F\u0644\u0648\u0642\u062A\u064A: ${open} \u0645\u0646 ${total}`;
  return `\u0645\u0641\u062A\u0648\u062D \u062F\u0644\u0648\u0642\u062A\u064A: ${open} \xB7 ${total - known} \u0645\u062A\u062C\u0631 \u0645\u0634 \u0643\u0627\u062A\u0628 \u0645\u0648\u0627\u0639\u064A\u062F\u0647`;
}
__name(hoursLine, "hoursLine");
__name2(hoursLine, "hoursLine");
function pageTitle(area) {
  return `\u0645\u062D\u0644\u0627\u062A ${area.area} \u0641\u064A ${area.governorate} \u2014 ${area.stores.length} \u0645\u062A\u0627\u062C\u0631 | \u0639\u0644\u0649 \u0628\u0627\u0628\u0643`;
}
__name(pageTitle, "pageTitle");
__name2(pageTitle, "pageTitle");
function pageDescription(area) {
  const names = area.stores.slice(0, 4).map((s) => s.name).join("\u060C ");
  const more = area.stores.length > 4 ? " \u0648\u063A\u064A\u0631\u0647\u0645" : "";
  return `\u0645\u062D\u0644\u0627\u062A ${area.area} \u0641\u064A ${area.governorate} \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643: ${area.stores.length} \u0645\u062A\u0627\u062C\u0631 (${area.types.map((t) => t.name).join("\u060C ")}). ${names}${more}. \u0627\u0644\u0645\u0648\u0627\u0639\u064A\u062F \u0648\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0648\u0635\u0641\u062D\u0629 \u0643\u0644 \u0645\u062A\u062C\u0631.`.slice(0, 300);
}
__name(pageDescription, "pageDescription");
__name2(pageDescription, "pageDescription");
function itemListJsonLd(area) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `\u0645\u062D\u0644\u0627\u062A ${area.area} \u0641\u064A ${area.governorate}`,
    numberOfItems: area.stores.length,
    itemListElement: area.stores.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Store",
        name: s.name,
        url: ORIGIN + s.href,
        address: {
          "@type": "PostalAddress",
          addressLocality: area.area,
          addressRegion: area.governorate,
          addressCountry: "EG"
        }
      }
    }))
  });
}
__name(itemListJsonLd, "itemListJsonLd");
__name2(itemListJsonLd, "itemListJsonLd");
function breadcrumbJsonLd(area) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "\u0639\u0644\u0649 \u0628\u0627\u0628\u0643", item: ORIGIN + "/" },
      { "@type": "ListItem", position: 2, name: `\u0645\u062D\u0644\u0627\u062A ${area.area}`, item: ORIGIN + area.path }
    ]
  });
}
__name(breadcrumbJsonLd, "breadcrumbJsonLd");
__name2(breadcrumbJsonLd, "breadcrumbJsonLd");
var storeRow = /* @__PURE__ */ __name2((s) => `<li><a class="store" href="${esc(s.href)}">
  ${s.logo ? `<img class="thumb" src="${esc(s.logo)}" alt="" loading="lazy">` : `<span class="thumb" aria-hidden="true">\u2302</span>`}
  <span class="main"><span class="nm">${esc(s.name)}</span>
    <span class="meta">${s.type ? esc(s.type) : ""}${s.type && s.neighborhood ? '<span class="sep">\xB7</span>' : ""}${s.neighborhood ? esc(s.neighborhood) : ""}<span class="sep">\xB7</span>${s.open === "open" ? '<span class="st open">\u0645\u0641\u062A\u0648\u062D \u062F\u0644\u0648\u0642\u062A\u064A</span>' : s.open === "closed" ? '<span class="st closed">\u0645\u0642\u0641\u0648\u0644 \u062F\u0644\u0648\u0642\u062A\u064A</span>' : '<span class="st closed">\u0627\u0644\u0645\u0648\u0627\u0639\u064A\u062F \u0645\u0634 \u0645\u0643\u062A\u0648\u0628\u0629</span>'}
    </span></span>
</a></li>`, "storeRow");
function areaPage(area, { otherAreas = [] } = {}) {
  const title = pageTitle(area), description = pageDescription(area);
  const canonical = ORIGIN + area.path;
  const others = (otherAreas || []).filter((a) => a.path !== area.path).slice(0, 12);
  const body = `<div class="card">
    <h1>\u0645\u062D\u0644\u0627\u062A ${esc(area.area)}</h1>
    <div class="muted">${esc(area.governorate)} \xB7 ${area.stores.length} \u0645\u062A\u062C\u0631 \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643</div>
    <div class="sum"><span class="pill gray">${esc(hoursLine(area))}</span></div>
    <p class="lead">\u062F\u064A \u0643\u0644 \u0627\u0644\u0645\u062A\u0627\u062C\u0631 \u0627\u0644\u0645\u0646\u0634\u0648\u0631\u0629 \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643 \u0641\u064A ${esc(area.area)}. \u0623\u064A \u0645\u062A\u062C\u0631 \u062C\u062F\u064A\u062F \u0641\u064A \u0627\u0644\u062D\u064A \u0628\u064A\u0638\u0647\u0631 \u0647\u0646\u0627 \u0644\u0648\u062D\u062F\u0647\u060C \u0648\u0627\u0644\u0635\u0641\u062D\u0629 \u0628\u062A\u062A\u062D\u062F\u0651\u062B \u0645\u0646 \u0628\u064A\u0627\u0646\u0627\u062A\u0647.</p>
  </div>
  ${area.types.length ? `<div class="card"><h2>\u0627\u0644\u0623\u0646\u0648\u0627\u0639 \u0627\u0644\u0645\u0648\u062C\u0648\u062F\u0629 \u0641\u064A ${esc(area.area)}</h2><div class="types">${area.types.map((t) => `<span class="type">${esc(t.name)} \xB7 ${t.count}</span>`).join("")}</div></div>` : ""}
  <div class="card"><h2>\u0645\u062A\u0627\u062C\u0631 ${esc(area.area)}</h2><ul>${area.stores.map(storeRow).join("")}</ul>
    <div class="muted" style="margin-top:10px">\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u062F\u064A \u0645\u0646 \u0635\u0641\u062D\u0627\u062A \u0627\u0644\u0645\u062A\u0627\u062C\u0631 \u0646\u0641\u0633\u0647\u0627 \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643\u060C \u0648\u0628\u062A\u062A\u062D\u062F\u0651\u062B \u0645\u0639 \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0645\u062A\u062C\u0631 \u0644\u0628\u064A\u0627\u0646\u0627\u062A\u0647.</div>
  </div>
  ${others.length ? `<div class="card"><h2>\u0623\u062D\u064A\u0627\u0621 \u062A\u0627\u0646\u064A\u0629 \u0641\u064A\u0647\u0627 \u0645\u062A\u0627\u062C\u0631</h2><div class="types">${others.map((a) => `<a class="type" href="${esc(a.path)}">${esc(a.area)} \xB7 ${a.stores.length}</a>`).join("")}</div></div>` : ""}
  <div class="card"><b>\u0639\u0646\u062F\u0643 \u0645\u062D\u0644 \u0641\u064A ${esc(area.area)}\u061F</b><div class="muted">\u0636\u064A\u0641 \u0645\u062A\u062C\u0631\u0643 \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643\u060C \u0648\u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0628\u062A\u0631\u0627\u062C\u0639 \u0627\u0644\u0637\u0644\u0628 \u0642\u0628\u0644 \u0645\u0627 \u064A\u0638\u0647\u0631 \u0644\u0644\u0632\u0648\u0627\u0631.</div><a class="btn" href="/?support=1">\u0627\u0639\u0631\u0641 \u0625\u0632\u0627\u064A \u062A\u0636\u064A\u0641 \u0645\u062A\u062C\u0631\u0643</a></div>`;
  return shell({ title, description, canonical, jsonld: [itemListJsonLd(area), breadcrumbJsonLd(area)], body });
}
__name(areaPage, "areaPage");
__name2(areaPage, "areaPage");
function notFoundPage() {
  const body = `<div class="card"><h1>\u0627\u0644\u0635\u0641\u062D\u0629 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F\u0629</h1><div class="muted">\u0627\u0644\u062D\u064A \u062F\u0647 \u0644\u0633\u0647 \u0645\u0641\u064A\u0634 \u0641\u064A\u0647 \u0645\u062A\u0627\u062C\u0631 \u0645\u0646\u0634\u0648\u0631\u0629 \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643\u060C \u0623\u0648 \u0627\u0644\u0631\u0627\u0628\u0637 \u0627\u062A\u063A\u064A\u0651\u0631.</div><a class="btn" href="/">\u0634\u0648\u0641 \u0627\u0644\u0645\u062A\u0627\u062C\u0631</a></div>`;
  return shell({ title: "\u0627\u0644\u0635\u0641\u062D\u0629 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F\u0629 \u2014 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643", description: "\u0627\u0644\u062D\u064A \u062F\u0647 \u0644\u0633\u0647 \u0645\u0641\u064A\u0634 \u0641\u064A\u0647 \u0645\u062A\u0627\u062C\u0631 \u0645\u0646\u0634\u0648\u0631\u0629 \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643.", canonical: ORIGIN + "/area", jsonld: "", body });
}
__name(notFoundPage, "notFoundPage");
__name2(notFoundPage, "notFoundPage");
function storeHead(profile, { path, area, governorate } = {}) {
  const name = String(profile.businessName || "\u0645\u062A\u062C\u0631").trim();
  const type = String(profile.activityType || "").trim();
  const where = [area, governorate].filter(Boolean).join("\u060C ");
  const title = [name, type, where ? "\u0641\u064A " + where : ""].filter(Boolean).join(" \u2014 ") + " | \u0639\u0644\u0649 \u0628\u0627\u0628\u0643";
  const rawDesc = stripPhones(String(profile.description || "").replace(/\s+/g, " ").trim());
  const fallback = `${name}${type ? " \u2014 " + type : ""}${where ? " \u0641\u064A " + where : ""}. \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0648\u0627\u0644\u0645\u0648\u0627\u0639\u064A\u062F \u0648\u0637\u0631\u064A\u0642\u0629 \u0627\u0644\u062A\u0648\u0627\u0635\u0644 \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643.`;
  const description = (rawDesc.length >= 15 ? rawDesc : fallback).slice(0, 160);
  const url = ORIGIN + path;
  const data = {
    "@context": "https://schema.org",
    "@type": "Store",
    name,
    url
  };
  if (profile.logoUrl && /^https:\/\//.test(String(profile.logoUrl)))
    data.image = String(profile.logoUrl);
  const addr = String(profile.address || "").trim();
  if (addr || area || governorate) {
    data.address = { "@type": "PostalAddress", ...addr ? { streetAddress: addr } : {}, ...area ? { addressLocality: area } : {}, ...governorate ? { addressRegion: governorate } : {}, addressCountry: "EG" };
  }
  if (profile.activityType)
    data.description = description;
  const o = String(profile.openTime || "").trim(), c = String(profile.closeTime || "").trim();
  if (/^\d{1,2}:\d{2}$/.test(o) && /^\d{1,2}:\d{2}$/.test(c))
    data.openingHours = `Mo-Su ${o}-${c}`;
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    `<meta name="robots" content="index,follow">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="business.business">`,
    `<meta property="og:site_name" content="\u0639\u0644\u0649 \u0628\u0627\u0628\u0643">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    ...data.image ? [`<meta property="og:image" content="${esc(data.image)}">`] : [],
    `<meta name="twitter:card" content="summary">`,
    `<script type="application/ld+json">${JSON.stringify(data)}<\/script>`
  ];
  return { title, description, tags };
}
__name(storeHead, "storeHead");
__name2(storeHead, "storeHead");
function injectStoreHead(html3, profile, opts) {
  const { tags } = storeHead(profile, opts);
  let out = String(html3);
  out = out.replace(/<title>[\s\S]*?<\/title>/i, "");
  out = out.replace(/<meta name="robots"[^>]*>/i, "");
  out = out.replace(/<meta name="description"[^>]*>/i, "");
  out = out.replace("</head>", tags.join("") + "</head>");
  return out;
}
__name(injectStoreHead, "injectStoreHead");
__name2(injectStoreHead, "injectStoreHead");
var PROJECT = "ala-babk";
var KEY = "AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE";
var BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
var MAX_PAGES = 4;
function val(v) {
  if (!v)
    return null;
  if ("stringValue" in v)
    return v.stringValue;
  if ("integerValue" in v)
    return Number(v.integerValue);
  if ("doubleValue" in v)
    return Number(v.doubleValue);
  if ("booleanValue" in v)
    return v.booleanValue;
  if ("timestampValue" in v)
    return Date.parse(v.timestampValue);
  if ("nullValue" in v)
    return null;
  if ("arrayValue" in v)
    return (v.arrayValue.values || []).map(val);
  if ("mapValue" in v)
    return map(v.mapValue.fields || {});
  return null;
}
__name(val, "val");
__name2(val, "val");
function map(fields) {
  const o = {};
  for (const k of Object.keys(fields))
    o[k] = val(fields[k]);
  return o;
}
__name(map, "map");
__name2(map, "map");
async function listProfiles() {
  const out = [];
  let token = "";
  for (let i = 0; i < MAX_PAGES; i++) {
    const qs = new URLSearchParams({ key: KEY, pageSize: "300" });
    if (token)
      qs.set("pageToken", token);
    const r = await fetch(`${BASE}/publicMerchantProfiles?${qs}`);
    if (!r.ok)
      throw new Error("profiles " + r.status);
    const d = await r.json();
    for (const x of d.documents || [])
      out.push({ ...map(x.fields || {}), id: String(x.name || "").split("/").pop() });
    token = d.nextPageToken || "";
    if (!token)
      break;
  }
  return out;
}
__name(listProfiles, "listProfiles");
__name2(listProfiles, "listProfiles");
async function getSettings() {
  try {
    const r = await fetch(`${BASE}/settings/app?key=${KEY}`);
    if (!r.ok)
      return {};
    return map((await r.json()).fields || {});
  } catch (e) {
    return {};
  }
}
__name(getSettings, "getSettings");
__name2(getSettings, "getSettings");
var html = /* @__PURE__ */ __name2((body, status = 200) => new Response(body, {
  status,
  headers: {
    "content-type": "text/html; charset=utf-8",
    "cache-control": status === 200 ? "public, max-age=300, stale-while-revalidate=900" : "no-store"
  }
}), "html");
async function onRequest(context) {
  const url = new URL(context.request.url);
  const segments = url.pathname.replace(/^\/area\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  try {
    const [profiles, settings] = await Promise.all([listProfiles(), getSettings()]);
    const areas = groupAreas(profiles, settings, Date.now());
    const pages = areaPages(areas);
    const area = findArea(pages, segments);
    if (!area)
      return html(notFoundPage(), 404);
    return html(areaPage(area, { otherAreas: pages }));
  } catch (e) {
    return html(notFoundPage(), 404);
  }
}
__name(onRequest, "onRequest");
__name2(onRequest, "onRequest");
var esc2 = /* @__PURE__ */ __name2((s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), "esc");
var OG_IMAGE = "https://3alababk.com/og-jobs.png";
var TYPES = { HIRING: "\u0645\u0637\u0644\u0648\u0628 \u0645\u0648\u0638\u0641\u064A\u0646", SEEKING: "\u0628\u062F\u0648\u0631 \u0639\u0644\u0649 \u0634\u063A\u0644" };
var GOVS = ["\u0627\u0644\u0642\u0627\u0647\u0631\u0629", "\u0627\u0644\u062C\u064A\u0632\u0629", "\u0627\u0644\u0625\u0633\u0643\u0646\u062F\u0631\u064A\u0629", "\u0627\u0644\u062F\u0642\u0647\u0644\u064A\u0629", "\u0627\u0644\u0634\u0631\u0642\u064A\u0629", "\u0627\u0644\u0645\u0646\u0648\u0641\u064A\u0629", "\u0627\u0644\u0642\u0644\u064A\u0648\u0628\u064A\u0629", "\u0627\u0644\u0628\u062D\u064A\u0631\u0629", "\u0627\u0644\u063A\u0631\u0628\u064A\u0629", "\u0628\u0648\u0631\u0633\u0639\u064A\u062F", "\u062F\u0645\u064A\u0627\u0637", "\u0627\u0644\u0625\u0633\u0645\u0627\u0639\u064A\u0644\u064A\u0629", "\u0627\u0644\u0633\u0648\u064A\u0633", "\u0643\u0641\u0631 \u0627\u0644\u0634\u064A\u062E", "\u0627\u0644\u0641\u064A\u0648\u0645", "\u0628\u0646\u064A \u0633\u0648\u064A\u0641", "\u0627\u0644\u0645\u0646\u064A\u0627", "\u0623\u0633\u064A\u0648\u0637", "\u0633\u0648\u0647\u0627\u062C", "\u0642\u0646\u0627", "\u0627\u0644\u0623\u0642\u0635\u0631", "\u0623\u0633\u0648\u0627\u0646", "\u0627\u0644\u0628\u062D\u0631 \u0627\u0644\u0623\u062D\u0645\u0631", "\u0627\u0644\u0648\u0627\u062F\u064A \u0627\u0644\u062C\u062F\u064A\u062F", "\u0645\u0637\u0631\u0648\u062D", "\u0634\u0645\u0627\u0644 \u0633\u064A\u0646\u0627\u0621", "\u062C\u0646\u0648\u0628 \u0633\u064A\u0646\u0627\u0621"];
var DAY = 864e5;
var ms = /* @__PURE__ */ __name2((t) => t && typeof t.toMillis === "function" ? t.toMillis() : Number(t) || 0, "ms");
var NATIONWIDE = "\u0643\u0644 \u0627\u0644\u0645\u062D\u0627\u0641\u0638\u0627\u062A";
var isNationwide = /* @__PURE__ */ __name2((j) => String(j && j.gov || "").trim() === NATIONWIDE, "isNationwide");
var govOf = /* @__PURE__ */ __name2((j) => {
  const g = String(j && j.gov || "").trim();
  if (g)
    return g === NATIONWIDE ? "" : g;
  const t = String(j && j.area + " " + j.description || "");
  return GOVS.find((x) => t.includes(x)) || "";
}, "govOf");
var EXPIRY_DAYS = [7, 14, 15, 30, 60];
var DEFAULT_EXPIRY_DAYS = 15;
var daysOf = /* @__PURE__ */ __name2((j) => {
  const d = Number(j && j.days);
  return EXPIRY_DAYS.includes(d) ? d : DEFAULT_EXPIRY_DAYS;
}, "daysOf");
var expiryOf = /* @__PURE__ */ __name2((j) => ms(j && j.expiresAt) || (ms(j && j.approvedAt) || ms(j && j.createdAt)) + daysOf(j) * DAY, "expiryOf");
var isLive = /* @__PURE__ */ __name2((j, now = Date.now()) => {
  if (!j || j.status !== "APPROVED")
    return false;
  const e = expiryOf(j);
  return !e || now < e;
}, "isLive");
function liveJobs(list, now = Date.now()) {
  return (list || []).filter((j) => isLive(j, now)).sort((a, b) => ms(b.createdAt) - ms(a.createdAt));
}
__name(liveJobs, "liveJobs");
__name2(liveJobs, "liveJobs");
function search(list, { q = "", gov = "", type = "" } = {}) {
  const s = String(q).trim().toLowerCase();
  return (list || []).filter((j) => (!gov || govOf(j) === gov || isNationwide(j)) && (!type || j.type === type) && (!s || (String(j.title) + " " + String(j.area) + " " + String(j.description)).toLowerCase().includes(s)));
}
__name(search, "search");
__name2(search, "search");
var safeApplyUrl = /* @__PURE__ */ __name2((u) => {
  const s = String(u || "").trim();
  return /^https:\/\/[^\s"'<>]{5,200}$/i.test(s) ? s : "";
}, "safeApplyUrl");
var summaryLine = /* @__PURE__ */ __name2((desc, n = 80) => {
  const t = String(desc || "").replace(/\s+/g, " ").trim();
  if (t.length <= n)
    return t;
  const cut = t.slice(0, n), sp = cut.lastIndexOf(" ");
  return (sp > 40 ? cut.slice(0, sp) : cut).trim() + "\u2026";
}, "summaryLine");
var ageText = /* @__PURE__ */ __name2((j, now = Date.now()) => {
  const d = Math.floor((now - (ms(j.createdAt) || now)) / DAY);
  return d <= 0 ? "\u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0647" : d === 1 ? "\u0627\u0645\u0628\u0627\u0631\u062D" : d < 30 ? `\u0645\u0646 ${d} \u064A\u0648\u0645` : "\u0623\u0642\u062F\u0645 \u0645\u0646 \u0634\u0647\u0631";
}, "ageText");
var CSS2 = `*{box-sizing:border-box}
body{margin:0;font-family:'IBM Plex Sans Arabic',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;background:#FFF8EE;color:#30251F;line-height:1.75}
a{color:#C9401D;text-decoration:none}
header{background:#C9401D;color:#fff;padding:13px 16px;display:flex;align-items:center;gap:8px}
header .brand{display:flex;align-items:center;gap:9px;color:#fff;font-weight:700;font-size:17px}
header .brand img{width:32px;height:32px;border-radius:9px;display:block}
header .sp{flex:1}
header .hlink{color:#FFF1E6;font-size:13px;font-weight:700;border:1px solid #FFFFFF66;border-radius:999px;padding:6px 13px;white-space:nowrap}
header .hlink.on{background:#FFFDFA;color:#C9401D;border-color:#FFFDFA}
.wrap{max-width:720px;margin:0 auto;padding:16px}
.card{background:#FFFDFA;border:1px solid #EDDFCF;border-radius:22px;padding:18px;margin-bottom:14px;box-shadow:0 10px 30px #5A2A1110}
h1{font-size:21px;margin:0 0 8px;letter-spacing:-.3px}
h2{font-size:16px;margin:0 0 6px}
.muted{color:#7B6A5B;font-size:13px}
input,select{font:inherit;padding:13px 14px;border:1px solid #DCCBB8;border-radius:14px;width:100%;background:#FFFDFA;color:#30251F}
input:focus,select:focus{outline:2px solid #C9401D55;border-color:#C9401D}
.row{display:flex;gap:9px;flex-wrap:wrap}.row>*{flex:1;min-width:130px}
.btn{display:inline-flex;align-items:center;justify-content:center;background:#C9401D;color:#fff;border-radius:14px;padding:14px 18px;font-weight:600;font-size:15px;border:0;min-height:48px}
.btn:hover{background:#B23717}
.btn.ghost{background:#F3EADF;color:#543D2E}
.btn.ghost:hover{background:#EBDCCB}
.badge{display:inline-block;background:#FDE9DE;color:#C9401D;border-radius:999px;padding:3px 11px;font-size:12px;font-weight:700}
ul{list-style:none;padding:0;margin:0}
footer{color:#7B6A5B;font-size:12px;text-align:center;padding:22px 16px 30px}
footer a{color:#C9401D;font-weight:700}`;
var shell2 = /* @__PURE__ */ __name2((title, desc, body, og = {}, active = "/jobs") => `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc2(title)}</title><meta name="description" content="${esc2(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="\u0639\u0644\u0649 \u0628\u0627\u0628\u0643">
<meta property="og:title" content="${esc2(og.title || title)}"><meta property="og:description" content="${esc2(og.desc || desc)}">
<meta property="og:image" content="${esc2(og.image || OG_IMAGE)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${esc2(og.url || "https://3alababk.com/jobs")}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${esc2(og.url || "https://3alababk.com/jobs")}">
<link rel="stylesheet" href="/app-fonts.css?v=fonts-1">
<style>${CSS2}</style></head><body><header>
  <a class="brand" href="/"><img src="/logo-reverse.svg" alt="\u0639\u0644\u0649 \u0628\u0627\u0628\u0643"> \u0639\u0644\u0649 \u0628\u0627\u0628\u0643</a>
  <span class="sp"></span>
  <a class="hlink${active === "/jobs" ? " on" : ""}" href="/jobs">\u0648\u0638\u0627\u064A\u0641</a>
  <a class="hlink" href="/login">\u062F\u062E\u0648\u0644</a>
</header>
<div class="wrap">${body}</div>
<footer>\u0639\u0644\u0649 \u0628\u0627\u0628\u0643 \xB7 \u0648\u0638\u0627\u064A\u0641 \u0645\u062C\u0627\u0646\u064A\u0629 \u0628\u062F\u0648\u0646 \u0623\u0631\u0642\u0627\u0645 \u062A\u0644\u064A\u0641\u0648\u0646 \xB7 <a href="/jobs">\u0643\u0644 \u0627\u0644\u0648\u0638\u0627\u064A\u0641</a></footer></body></html>`, "shell");
function listPage(jobs, { q = "", gov = "", type = "" } = {}, now = Date.now()) {
  const all = liveJobs(jobs, now), rows = search(all, { q, gov, type });
  const govs = [...new Set(all.map(govOf).filter(Boolean))];
  const item = /* @__PURE__ */ __name2((j) => `<li class="card"><h2><a href="/jobs/${esc2(j.id)}">${esc2(j.title)}</a></h2>
    <div class="muted"><span class="badge">${esc2(TYPES[j.type] || "\u0648\u0638\u064A\u0641\u0629")}</span> ${j.company ? esc2(j.company) + " \xB7 " : ""}${esc2(j.area)} \xB7 ${esc2(ageText(j, now))}</div>
    ${j.salary ? `<div class="muted">\u0627\u0644\u0645\u0631\u062A\u0628: ${esc2(j.salary)}</div>` : ""}</li>`, "item");
  const employer = `<div class="card" style="border-color:#C9401D"><b>\u0639\u0646\u062F\u0643 \u0648\u0638\u064A\u0641\u0629 \u0641\u0627\u0636\u064A\u0629\u061F</b><div class="muted">\u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643 (\u0623\u0648 \u0627\u0639\u0645\u0644 \u062D\u0633\u0627\u0628 \u0645\u062C\u0627\u0646\u064A)\u060C \u0636\u064A\u0641 \u0627\u0644\u0648\u0638\u064A\u0641\u0629 \u0641\u064A \u062F\u0642\u064A\u0642\u0629\u060C \u0648\u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0628\u062A\u0631\u0627\u062C\u0639\u0647\u0627 \u0648\u062A\u0646\u0634\u0631\u0647\u0627 \u0647\u0646\u0627 \u0648\u0639\u0644\u0649 \u0635\u0641\u062D\u062A\u0646\u0627 \u0639\u0644\u0649 \u0641\u064A\u0633\u0628\u0648\u0643. \u0645\u062C\u0627\u0646\u0627\u064B.</div><a class="btn" href="/?newjob=1">\u0636\u064A\u0641 \u0648\u0638\u064A\u0641\u0629</a> <a class="btn ghost" href="/?support=1">\u0627\u0644\u062F\u0639\u0645</a></div>`;
  const body = `<h1>\u0648\u0638\u0627\u064A\u0641 \u0645\u062A\u0627\u062D\u0629 \u062F\u0644\u0648\u0642\u062A\u064A (${all.length})</h1>
    ${employer}
    <form class="card" method="get" action="/jobs"><div class="row">
      <input name="q" value="${esc2(q)}" placeholder="\u062F\u0648\u0651\u0631 \u0639\u0644\u0649 \u0648\u0638\u064A\u0641\u0629 \u0623\u0648 \u0645\u0646\u0637\u0642\u0629" aria-label="\u0628\u062D\u062B">
      <select name="gov" aria-label="\u0627\u0644\u0645\u062D\u0627\u0641\u0638\u0629"><option value="">\u0643\u0644 \u0627\u0644\u0645\u062D\u0627\u0641\u0638\u0627\u062A</option>${govs.map((g) => `<option value="${esc2(g)}"${gov === g ? " selected" : ""}>${esc2(g)}</option>`).join("")}</select>
      <button class="btn" type="submit">\u0628\u062D\u062B</button></div></form>
    ${rows.length ? `<ul>${rows.map(item).join("")}</ul>` : `<div class="card">\u0645\u0641\u064A\u0634 \u0648\u0638\u0627\u064A\u0641 \u0645\u0637\u0627\u0628\u0642\u0629 \u062F\u0644\u0648\u0642\u062A\u064A. \u062C\u0631\u0651\u0628 \u0643\u0644\u0645\u0629 \u062A\u0627\u0646\u064A\u0629 \u0623\u0648 \u0634\u0648\u0641 \u0643\u0644 \u0627\u0644\u0648\u0638\u0627\u064A\u0641.</div>`}
    <div class="card"><b>\u062F\u0648\u0651\u0631 \u0639\u0644\u0649 \u0634\u063A\u0644\u061F</b><div class="muted">\u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643 \u0639\u0634\u0627\u0646 \u062A\u0634\u0648\u0641 \u062A\u0641\u0627\u0635\u064A\u0644 \u0627\u0644\u0648\u0638\u0627\u064A\u0641 \u0648\u062A\u0642\u062F\u0651\u0645\u060C \u0648\u0641\u0639\u0651\u0644 \u062A\u0646\u0628\u064A\u0647 \u0627\u0644\u0648\u0638\u0627\u064A\u0641 \u0639\u0634\u0627\u0646 \u064A\u0648\u0635\u0644\u0643 \u0623\u0648\u0644 \u0645\u0627 \u064A\u0646\u0632\u0644 \u0634\u063A\u0644 \u062C\u062F\u064A\u062F.</div><a class="btn ghost" href="/?support=1">\u0627\u0644\u062F\u0639\u0645</a></div>`;
  return shell2(`\u0648\u0638\u0627\u064A\u0641 \u0641\u064A \u0645\u0635\u0631 \u2014 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643`, `\u0648\u0638\u0627\u064A\u0641 \u0645\u062A\u0627\u062D\u0629 \u062F\u0644\u0648\u0642\u062A\u064A \u0641\u064A \u0645\u0635\u0631: ${all.length} \u0648\u0638\u064A\u0641\u0629. \u0628\u062D\u062B \u0628\u0627\u0644\u0645\u062D\u0627\u0641\u0638\u0629 \u0648\u0627\u0644\u0645\u0646\u0637\u0642\u0629\u060C \u0648\u062A\u0642\u062F\u064A\u0645 \u0645\u0646 \u063A\u064A\u0631 \u0623\u0631\u0642\u0627\u0645 \u062A\u0644\u064A\u0641\u0648\u0646.`, body, { url: "https://3alababk.com/jobs" });
}
__name(listPage, "listPage");
__name2(listPage, "listPage");
function jobPage(job, now = Date.now()) {
  if (!job || job.status !== "APPROVED")
    return notFoundPage2();
  const url = `https://3alababk.com/jobs/${job.id}`;
  const summary = summaryLine(job.description, 80);
  const desc = `${job.title} \u2014 ${summary}`.slice(0, 160);
  const apply = safeApplyUrl(job.applyUrl);
  const loginHref = `/?job=${encodeURIComponent(job.id)}`;
  const share = `https://wa.me/?text=${encodeURIComponent([job.title, job.company, job.salary ? "\u0627\u0644\u0645\u0631\u062A\u0628: " + job.salary : ""].filter(Boolean).join(" \u2014 ") + " \u2014 \u0648\u0638\u0627\u064A\u0641 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643 " + url)}`;
  const body = `<div class="card"><h1>${esc2(job.title)}</h1>
    <div class="muted"><span class="badge">${esc2(TYPES[job.type] || "\u0648\u0638\u064A\u0641\u0629")}</span> ${job.company ? esc2(job.company) + " \xB7 " : ""}${esc2(job.area)}${govOf(job) ? " \xB7 " + esc2(govOf(job)) : ""} \xB7 ${esc2(ageText(job, now))}</div>
    ${job.salary ? `<div class="muted">\u0627\u0644\u0645\u0631\u062A\u0628: <b>${esc2(job.salary)}</b></div>` : ""}
    <p>${esc2(summary)}</p>
    <div class="card" style="background:#F7F7F8;margin:10px 0 0"><div class="muted">\u0627\u0644\u062A\u0641\u0627\u0635\u064A\u0644 \u0627\u0644\u0643\u0627\u0645\u0644\u0629 \u0648\u0637\u0631\u064A\u0642\u0629 \u0627\u0644\u062A\u0642\u062F\u064A\u0645 \u0628\u0639\u062F \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644. \u0628\u0639\u062F \u0645\u0627 \u062A\u062F\u062E\u0644 \u0647\u0646\u0631\u062C\u0651\u0639\u0643 \u0644\u0646\u0641\u0633 \u0627\u0644\u0648\u0638\u064A\u0641\u0629 \u0639\u0634\u0627\u0646 \u062A\u0643\u0645\u0651\u0644 \u062A\u0642\u062F\u064A\u0645\u0643.${apply ? " \u0632\u0631\u0627\u0631 \u0627\u0644\u062A\u0642\u062F\u064A\u0645 \u0639\u0644\u0649 \u0645\u0648\u0642\u0639 \u0627\u0644\u0634\u0631\u0643\u0629 \u0628\u064A\u0641\u062A\u062D \u0628\u0639\u062F \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644." : ""}</div></div>
    <div class="row" style="margin-top:12px">
      ${apply ? `<a class="btn" href="${esc2(loginHref)}">\u0642\u062F\u0651\u0645 \u0639\u0644\u0649 \u0645\u0648\u0642\u0639 \u0627\u0644\u0634\u0631\u0643\u0629</a>` : `<a class="btn" href="${esc2(loginHref)}">\u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643 \u0639\u0634\u0627\u0646 \u062A\u0634\u0648\u0641 \u0627\u0644\u062A\u0641\u0627\u0635\u064A\u0644 \u0648\u062A\u0642\u062F\u0651\u0645</a>`}
      <a class="btn ghost" href="${esc2(share)}" target="_blank" rel="noopener">\u0634\u0627\u0631\u0643 \u0639\u0644\u0649 \u0648\u0627\u062A\u0633\u0627\u0628</a>
      <a class="btn ghost" href="/customer/jobs?alert=1">\u0646\u0628\u0651\u0647\u0646\u064A \u0644\u0645\u0627 \u062A\u0646\u0632\u0644 \u0648\u0638\u064A\u0641\u0629</a>
    </div>
    <div style="margin-top:12px"><div class="muted" style="margin-bottom:4px">\u0644\u064A\u0646\u0643 \u0627\u0644\u0648\u0638\u064A\u0641\u0629 (\u0627\u0636\u063A\u0637 \u0639\u0644\u064A\u0647 \u0639\u0634\u0627\u0646 \u062A\u0646\u0633\u062E\u0647):</div>
      <input readonly value="${esc2(url)}" onclick="this.select()" dir="ltr" aria-label="\u0644\u064A\u0646\u0643 \u0627\u0644\u0648\u0638\u064A\u0641\u0629"></div>
  </div>
    <div class="card"><b>\u0639\u0646\u062F\u0643 \u0648\u0638\u064A\u0641\u0629 \u0641\u0627\u0636\u064A\u0629\u061F</b><div class="muted">\u0636\u064A\u0641\u0647\u0627 \u0628\u0646\u0641\u0633\u0643 \u0641\u064A \u062F\u0642\u064A\u0642\u0629\u060C \u0648\u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0628\u062A\u0631\u0627\u062C\u0639\u0647\u0627 \u0648\u062A\u0646\u0634\u0631\u0647\u0627 \u0639\u0644\u0649 \u0635\u0641\u062D\u062A\u0646\u0627 \u0639\u0644\u0649 \u0641\u064A\u0633\u0628\u0648\u0643.</div><a class="btn" href="/?newjob=1">\u0636\u064A\u0641 \u0648\u0638\u064A\u0641\u0629</a> <a class="btn ghost" href="/?support=1">\u0627\u0644\u062F\u0639\u0645</a></div>
    <div class="card"><b>\u0648\u0638\u0627\u064A\u0641 \u062A\u0627\u0646\u064A\u0629</b><div class="muted">\u0634\u0648\u0641 \u0643\u0644 \u0627\u0644\u0648\u0638\u0627\u064A\u0641 \u0627\u0644\u0645\u062A\u0627\u062D\u0629.</div><a class="btn ghost" href="/jobs">\u0643\u0644 \u0627\u0644\u0648\u0638\u0627\u064A\u0641</a></div>`;
  return shell2(`${job.title} \u2014 \u0648\u0638\u0627\u064A\u0641 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643`, desc, body, { title: `${job.title} | \u0648\u0638\u0627\u064A\u0641 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643`, desc, url });
}
__name(jobPage, "jobPage");
__name2(jobPage, "jobPage");
function notFoundPage2() {
  return shell2("\u0627\u0644\u0648\u0638\u064A\u0641\u0629 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F\u0629 \u2014 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643", "\u0627\u0644\u0648\u0638\u064A\u0641\u0629 \u062F\u064A \u0645\u0634 \u0645\u062A\u0627\u062D\u0629 \u0623\u0648 \u0627\u0646\u062A\u0647\u062A.", `<div class="card"><h1>\u0627\u0644\u0648\u0638\u064A\u0641\u0629 \u0645\u0634 \u0645\u062A\u0627\u062D\u0629</h1><div class="muted">\u0645\u0645\u0643\u0646 \u062A\u0643\u0648\u0646 \u0627\u0646\u062A\u0647\u062A \u0645\u062F\u062A\u0647\u0627 \u0623\u0648 \u0627\u062A\u0634\u0627\u0644\u062A.</div><a class="btn" href="/jobs">\u0634\u0648\u0641 \u0643\u0644 \u0627\u0644\u0648\u0638\u0627\u064A\u0641</a></div>`);
}
__name(notFoundPage2, "notFoundPage2");
__name2(notFoundPage2, "notFoundPage");
var PROJECT2 = "ala-babk";
var KEY2 = "AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE";
var BASE2 = `https://firestore.googleapis.com/v1/projects/${PROJECT2}/databases/(default)/documents`;
function val2(v) {
  if (!v)
    return null;
  if ("stringValue" in v)
    return v.stringValue;
  if ("integerValue" in v)
    return Number(v.integerValue);
  if ("doubleValue" in v)
    return Number(v.doubleValue);
  if ("booleanValue" in v)
    return v.booleanValue;
  if ("timestampValue" in v)
    return Date.parse(v.timestampValue);
  if ("nullValue" in v)
    return null;
  return null;
}
__name(val2, "val2");
__name2(val2, "val");
var fromDoc = /* @__PURE__ */ __name2((d) => {
  const f = d.fields || {}, o = { id: String(d.name || "").split("/").pop() };
  for (const k of Object.keys(f))
    o[k] = val2(f[k]);
  return o;
}, "fromDoc");
async function getJson(url, init) {
  const r = await fetch(url, init);
  if (!r.ok)
    throw new Error("firestore " + r.status);
  return r.json();
}
__name(getJson, "getJson");
__name2(getJson, "getJson");
async function loadList() {
  const q = { structuredQuery: { from: [{ collectionId: "jobs" }], where: { fieldFilter: { field: { fieldPath: "status" }, op: "EQUAL", value: { stringValue: "APPROVED" } } }, limit: 300 } };
  const j = await getJson(`${BASE2}:runQuery?key=${KEY2}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(q) });
  return (j || []).filter((x) => x.document).map((x) => fromDoc(x.document));
}
__name(loadList, "loadList");
__name2(loadList, "loadList");
async function loadJob(id) {
  try {
    return fromDoc(await getJson(`${BASE2}/jobs/${encodeURIComponent(id)}?key=${KEY2}`));
  } catch (e) {
    return null;
  }
}
__name(loadJob, "loadJob");
__name2(loadJob, "loadJob");
var html2 = /* @__PURE__ */ __name2((body, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": status === 200 ? "public, max-age=60, stale-while-revalidate=300" : "no-store" } }), "html");
async function onRequest2(context) {
  const url = new URL(context.request.url);
  const id = url.pathname.replace(/^\/jobs\/?/, "").split("/").filter(Boolean)[0];
  try {
    if (!id)
      return html2(listPage(await loadList(), { q: url.searchParams.get("q") || "", gov: url.searchParams.get("gov") || "", type: url.searchParams.get("type") || "" }));
    const job = await loadJob(id);
    if (!job || !isLive(job))
      return html2(notFoundPage2(), 404);
    return html2(jobPage(job));
  } catch (e) {
    return html2(listPage([], {}));
  }
}
__name(onRequest2, "onRequest2");
__name2(onRequest2, "onRequest");
var PROJECT3 = "ala-babk";
var KEY3 = "AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE";
var BASE3 = `https://firestore.googleapis.com/v1/projects/${PROJECT3}/databases/(default)/documents`;
function val3(v) {
  if (!v)
    return null;
  if ("stringValue" in v)
    return v.stringValue;
  if ("integerValue" in v)
    return Number(v.integerValue);
  if ("doubleValue" in v)
    return Number(v.doubleValue);
  if ("booleanValue" in v)
    return v.booleanValue;
  if ("nullValue" in v)
    return null;
  if ("arrayValue" in v)
    return (v.arrayValue.values || []).map(val3);
  if ("mapValue" in v) {
    const o = {};
    const f = v.mapValue.fields || {};
    for (const k of Object.keys(f))
      o[k] = val3(f[k]);
    return o;
  }
  return null;
}
__name(val3, "val3");
__name2(val3, "val");
var map2 = /* @__PURE__ */ __name2((fields) => {
  const o = {};
  for (const k of Object.keys(fields || {}))
    o[k] = val3(fields[k]);
  return o;
}, "map");
async function getSettings2() {
  try {
    const r = await fetch(`${BASE3}/settings/app?key=${KEY3}`);
    if (!r.ok)
      return {};
    const f = (await r.json()).fields || {};
    const out = {};
    for (const k of Object.keys(f))
      out[k] = val3(f[k]);
    return out;
  } catch (e) {
    return {};
  }
}
__name(getSettings2, "getSettings2");
__name2(getSettings2, "getSettings");
async function getProfile(id) {
  try {
    const r = await fetch(`${BASE3}/publicMerchantProfiles/${encodeURIComponent(id)}?key=${KEY3}`);
    if (!r.ok)
      return null;
    return map2((await r.json()).fields || {});
  } catch (e) {
    return null;
  }
}
__name(getProfile, "getProfile");
__name2(getProfile, "getProfile");
async function storeAsset(context, url) {
  const req = new Request(new URL("/store.html", url), { headers: context.request.headers });
  if (context.env && context.env.ASSETS)
    return context.env.ASSETS.fetch(req);
  return context.next();
}
__name(storeAsset, "storeAsset");
__name2(storeAsset, "storeAsset");
async function onRequest3(context) {
  const url = new URL(context.request.url);
  const segment = url.pathname.replace(/^\/s\/?/, "").split("/").filter(Boolean)[0] || "";
  const token = decodeURIComponent(segment).split("~").pop();
  const id = tokenToId(token);
  const asset = await storeAsset(context, url);
  if (!id)
    return asset;
  const profile = await getProfile(id);
  if (!profile || String(profile.status || "").toUpperCase() !== "ACTIVE")
    return asset;
  const settings = await getSettings2();
  if (!indexableStore({ ...profile, id }, settings, Date.now()))
    return asset;
  try {
    const html3 = await asset.text();
    const loc = storedLocation(profile.address) || {};
    const path = "/s/" + segment;
    const body = injectStoreHead(html3, profile, { path, area: loc.area || "", governorate: loc.governorate || "" });
    const headers = new Headers(asset.headers);
    headers.set("content-type", "text/html; charset=utf-8");
    headers.set("cache-control", "public, max-age=300, stale-while-revalidate=900");
    return new Response(body, { status: 200, headers });
  } catch (e) {
    return asset;
  }
}
__name(onRequest3, "onRequest3");
__name2(onRequest3, "onRequest");
function orderableProfile(profile, now) {
  const m = profile || {}, t = Number(now) || Date.now();
  if (!m || m.status !== "ACTIVE")
    return false;
  if (m.temporarilyClosed === true)
    return false;
  if (String(m.subPlanType || "") !== "ORDERING")
    return false;
  return Number(m.subEndsAt || 0) > t;
}
__name(orderableProfile, "orderableProfile");
__name2(orderableProfile, "orderableProfile");
var PROJECT4 = "ala-babk";
var KEY4 = "AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE";
var BASE4 = `https://firestore.googleapis.com/v1/projects/${PROJECT4}/databases/(default)/documents`;
var MAX_PRODUCTS = 60;
var MAX_IMAGE_CHARS = 2e4;
var json = /* @__PURE__ */ __name2((body, status) => new Response(JSON.stringify(body), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" } }), "json");
function val4(v) {
  if (!v)
    return null;
  if ("stringValue" in v)
    return v.stringValue;
  if ("integerValue" in v)
    return Number(v.integerValue);
  if ("doubleValue" in v)
    return Number(v.doubleValue);
  if ("booleanValue" in v)
    return v.booleanValue;
  if ("nullValue" in v)
    return null;
  if ("arrayValue" in v)
    return (v.arrayValue.values || []).map(val4);
  if ("mapValue" in v)
    return map3(v.mapValue.fields || {});
  return null;
}
__name(val4, "val4");
__name2(val4, "val");
function map3(fields) {
  const o = {};
  for (const k of Object.keys(fields))
    o[k] = val4(fields[k]);
  return o;
}
__name(map3, "map3");
__name2(map3, "map");
async function getDoc(path) {
  const r = await fetch(`${BASE4}/${path}?key=${KEY4}`);
  if (!r.ok)
    return null;
  const d = await r.json();
  return map3(d.fields || {});
}
__name(getDoc, "getDoc");
__name2(getDoc, "getDoc");
async function listDocs(path, pageSize) {
  const r = await fetch(`${BASE4}/${path}?key=${KEY4}&pageSize=${pageSize || 100}`);
  if (!r.ok)
    return [];
  const d = await r.json();
  return (d.documents || []).map((x) => ({ ...map3(x.fields || {}), id: String(x.name || "").split("/").pop() }));
}
__name(listDocs, "listDocs");
__name2(listDocs, "listDocs");
async function productsOf(mid) {
  const q = { structuredQuery: { from: [{ collectionId: "products" }], where: { compositeFilter: { op: "AND", filters: [
    { fieldFilter: { field: { fieldPath: "merchantId" }, op: "EQUAL", value: { stringValue: mid } } },
    { fieldFilter: { field: { fieldPath: "isActive" }, op: "EQUAL", value: { booleanValue: true } } }
  ] } }, limit: MAX_PRODUCTS } };
  const r = await fetch(`${BASE4}:runQuery?key=${KEY4}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(q) });
  if (!r.ok)
    return [];
  const rows = await r.json();
  if (!Array.isArray(rows))
    return [];
  return rows.filter((x) => x && x.document).map((x) => {
    const p = map3(x.document.fields || {});
    const img = String(p.imageUrl || "");
    return {
      id: String(x.document.name || "").split("/").pop(),
      title: String(p.title || ""),
      price: Number(p.price) || 0,
      oldPrice: Number(p.oldPrice) || 0,
      flashPrice: Number(p.flashPrice) || 0,
      flashEndsAt: Number(p.flashEndsAt) || 0,
      categoryId: String(p.categoryId || ""),
      // الصور الكبيرة (data:) بتتقص عشان الرد يفضل خفيف على الموبايل
      imageUrl: img.startsWith("https://") || img.length <= MAX_IMAGE_CHARS ? img : "",
      soldCount: Number(p.soldCount) || 0,
      // الخيارات (أحجام/أوزان): بنبعت الاسم والسعر بس — الزائر بيشوف «من كام».
      options: (Array.isArray(p.options) ? p.options : []).filter((o) => o && String(o.label || "").trim() !== "" && Number(o.price) > 0).map((o) => ({ label: String(o.label).slice(0, 28), price: Number(o.price) || 0 })),
      createdAt: Date.parse(x.document.createTime || "") || 0
    };
  });
}
__name(productsOf, "productsOf");
__name2(productsOf, "productsOf");
async function onRequest4(context) {
  const url = new URL(context.request.url);
  const token = url.pathname.replace(/^\/store-data\/?/, "").split("/").filter(Boolean)[0] || "";
  const id = tokenToId(token);
  if (!id)
    return json({ ok: false, orderable: false, reason: "bad-token", products: [], categories: [], settings: {} });
  try {
    const profile = await getDoc(`publicMerchantProfiles/${encodeURIComponent(id)}`);
    const orderable = orderableProfile(profile, Date.now());
    const [products, categories, settings] = orderable ? await Promise.all([
      productsOf(id),
      // التصنيفات بقت مقروءة للزائر في v69؛ قبل كده بترجع 403 وبنسيبها فاضية
      listDocs("categories", 200),
      getDoc("settings/app")
    ]) : [[], [], {}];
    const cats = (categories || []).filter((c) => c && c.isActive !== false).map((c) => ({ id: String(c.id || ""), name: String(c.name || ""), emoji: String(c.iconEmoji || c.emoji || "") }));
    return json({
      ok: true,
      orderable,
      profile: profile ? { businessName: profile.businessName || "", activityType: profile.activityType || "", temporarilyClosed: profile.temporarilyClosed === true } : null,
      products: orderable ? products : [],
      categories: orderable ? cats : [],
      settings: orderable ? { defaultDeliveryFee: Number((settings || {}).defaultDeliveryFee) || 0, multiStoreDeliveryDiscountPercent: Number((settings || {}).multiStoreDeliveryDiscountPercent) || 0 } : {},
      serverTime: Date.now()
    });
  } catch (e) {
    return json({ ok: false, orderable: false, reason: "read-failed", products: [], categories: [], settings: {} });
  }
}
__name(onRequest4, "onRequest4");
__name2(onRequest4, "onRequest");
var PROJECT5 = "ala-babk";
var KEY5 = "AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE";
var BASE5 = `https://firestore.googleapis.com/v1/projects/${PROJECT5}/databases/(default)/documents`;
var miss = /* @__PURE__ */ __name2(() => new Response("", { status: 404, headers: { "cache-control": "no-store" } }), "miss");
async function onRequest5(context) {
  const url = new URL(context.request.url);
  const token = url.pathname.replace(/^\/store-icon\/?/, "").split("/").filter(Boolean)[0] || "";
  const id = tokenToId(token);
  if (!id)
    return miss();
  let logo = "";
  try {
    const r = await fetch(`${BASE5}/publicMerchantProfiles/${encodeURIComponent(id)}?key=${KEY5}`);
    if (r.ok) {
      const d = await r.json();
      logo = String(((d.fields || {}).logoUrl || {}).stringValue || "");
    }
  } catch (e) {
    return miss();
  }
  const data = /^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,([A-Za-z0-9+/=]+)$/.exec(logo);
  if (data) {
    const bytes = Uint8Array.from(atob(data[2]), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { "content-type": data[1], "cache-control": "public, max-age=86400" } });
  }
  if (/^https:\/\//.test(logo)) {
    try {
      const r = await fetch(logo);
      const ct = r.headers.get("content-type") || "";
      if (r.ok && /^image\//.test(ct))
        return new Response(r.body, { headers: { "content-type": ct, "cache-control": "public, max-age=86400" } });
    } catch (e) {
    }
  }
  return miss();
}
__name(onRequest5, "onRequest5");
__name2(onRequest5, "onRequest");
var PROJECT6 = "ala-babk";
var KEY6 = "AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE";
var BASE6 = `https://firestore.googleapis.com/v1/projects/${PROJECT6}/databases/(default)/documents`;
function val5(v) {
  if (!v)
    return null;
  if ("stringValue" in v)
    return v.stringValue;
  if ("integerValue" in v)
    return Number(v.integerValue);
  if ("doubleValue" in v)
    return Number(v.doubleValue);
  if ("booleanValue" in v)
    return v.booleanValue;
  if ("nullValue" in v)
    return null;
  return null;
}
__name(val5, "val5");
__name2(val5, "val");
async function loadProfile(id) {
  const r = await fetch(`${BASE6}/publicMerchantProfiles/${encodeURIComponent(id)}?key=${KEY6}`);
  if (!r.ok)
    return null;
  const d = await r.json();
  const f = d.fields || {}, o = { id };
  for (const k of Object.keys(f))
    o[k] = val5(f[k]);
  return o;
}
__name(loadProfile, "loadProfile");
__name2(loadProfile, "loadProfile");
var json2 = /* @__PURE__ */ __name2((body) => new Response(JSON.stringify(body), { headers: { "content-type": "application/manifest+json; charset=utf-8", "cache-control": "public, max-age=300" } }), "json");
async function onRequest6(context) {
  const url = new URL(context.request.url);
  const token = url.pathname.replace(/^\/store-manifest\/?/, "").split("/").filter(Boolean)[0] || "";
  const id = tokenToId(token);
  let profile = null;
  if (id) {
    try {
      profile = await loadProfile(id);
    } catch (e) {
      profile = null;
    }
  }
  return json2(storeManifest(profile || { businessName: "\u0639\u0644\u0649 \u0628\u0627\u0628\u0643", description: "\u0645\u062D\u0644\u0627\u062A \u0648\u0645\u0646\u062A\u062C\u0627\u062A \u0645\u0646\u0637\u0642\u062A\u0643 \u0639\u0644\u0649 \u0639\u0644\u0649 \u0628\u0627\u0628\u0643" }, { token, iconBase: "/store-icon/" }));
}
__name(onRequest6, "onRequest6");
__name2(onRequest6, "onRequest");
var PROJECT7 = "ala-babk";
var KEY7 = "AIzaSyDBIyrFLmdv2kFdYhgSPYOtkRZKpHwWXHE";
var BASE7 = `https://firestore.googleapis.com/v1/projects/${PROJECT7}/databases/(default)/documents`;
var MAX_PAGES2 = 4;
function val6(v) {
  if (!v)
    return null;
  if ("stringValue" in v)
    return v.stringValue;
  if ("integerValue" in v)
    return Number(v.integerValue);
  if ("doubleValue" in v)
    return Number(v.doubleValue);
  if ("booleanValue" in v)
    return v.booleanValue;
  if ("timestampValue" in v)
    return Date.parse(v.timestampValue);
  if ("arrayValue" in v)
    return (v.arrayValue.values || []).map(val6);
  if ("mapValue" in v)
    return map4(v.mapValue.fields || {});
  return null;
}
__name(val6, "val6");
__name2(val6, "val");
function map4(fields) {
  const o = {};
  for (const k of Object.keys(fields))
    o[k] = val6(fields[k]);
  return o;
}
__name(map4, "map4");
__name2(map4, "map");
async function listProfiles2() {
  const out = [];
  let token = "";
  for (let i = 0; i < MAX_PAGES2; i++) {
    const qs = new URLSearchParams({ key: KEY7, pageSize: "300" });
    if (token)
      qs.set("pageToken", token);
    const r = await fetch(`${BASE7}/publicMerchantProfiles?${qs}`);
    if (!r.ok)
      throw new Error("profiles " + r.status);
    const d = await r.json();
    for (const x of d.documents || [])
      out.push({ ...map4(x.fields || {}), id: String(x.name || "").split("/").pop() });
    token = d.nextPageToken || "";
    if (!token)
      break;
  }
  return out;
}
__name(listProfiles2, "listProfiles2");
__name2(listProfiles2, "listProfiles");
async function getSettings3() {
  try {
    const r = await fetch(`${BASE7}/settings/app?key=${KEY7}`);
    if (!r.ok)
      return {};
    return map4((await r.json()).fields || {});
  } catch (e) {
    return {};
  }
}
__name(getSettings3, "getSettings3");
__name2(getSettings3, "getSettings");
var iso = /* @__PURE__ */ __name2((ms2) => ms2 ? new Date(ms2).toISOString().slice(0, 10) : "", "iso");
var entry = /* @__PURE__ */ __name2((path, lastmod) => `  <url><loc>${ORIGIN}${encodeURI(path)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`, "entry");
async function onRequest7() {
  const fixed = ["/", "/jobs", "/privacy.html", "/terms.html"];
  let dynamic = [];
  try {
    const [profiles, settings] = await Promise.all([listProfiles2(), getSettings3()]);
    const { areas, stores } = sitemapEntries(profiles, settings, Date.now());
    dynamic = [
      ...areas.map((a) => entry(a.path, iso(a.lastmod))),
      ...stores.map((s) => entry(s.path, iso(s.lastmod)))
    ];
  } catch (e) {
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${fixed.map((p) => entry(p)).join("\n")}
${dynamic.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" } });
}
__name(onRequest7, "onRequest7");
__name2(onRequest7, "onRequest");
var routes = [
  {
    routePath: "/area/:path*",
    mountPath: "/area",
    method: "",
    middlewares: [],
    modules: [onRequest]
  },
  {
    routePath: "/jobs/:path*",
    mountPath: "/jobs",
    method: "",
    middlewares: [],
    modules: [onRequest2]
  },
  {
    routePath: "/s/:path*",
    mountPath: "/s",
    method: "",
    middlewares: [],
    modules: [onRequest3]
  },
  {
    routePath: "/store-data/:path*",
    mountPath: "/store-data",
    method: "",
    middlewares: [],
    modules: [onRequest4]
  },
  {
    routePath: "/store-icon/:path*",
    mountPath: "/store-icon",
    method: "",
    middlewares: [],
    modules: [onRequest5]
  },
  {
    routePath: "/store-manifest/:path*",
    mountPath: "/store-manifest",
    method: "",
    middlewares: [],
    modules: [onRequest6]
  },
  {
    routePath: "/sitemap.xml",
    mountPath: "/",
    method: "",
    middlewares: [],
    modules: [onRequest7]
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count--;
          if (count === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
__name2(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult) {
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: mountMatchResult.path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: () => {
            isFailOpen = true;
          }
        };
        const response = await handler(context);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error) {
      if (isFailOpen) {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = /* @__PURE__ */ __name(class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
}, "__Facade_ScheduledController__");
__name2(__Facade_ScheduledController__, "__Facade_ScheduledController__");
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../../home/sandbox/.npm/_npx/d12df5bd68f8c335/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../../home/sandbox/.npm/_npx/d12df5bd68f8c335/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError2(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-xYc4Kp/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../../home/sandbox/.npm/_npx/d12df5bd68f8c335/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-xYc4Kp/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
__name(__Facade_ScheduledController__2, "__Facade_ScheduledController__");
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.8439475232832307.js.map
