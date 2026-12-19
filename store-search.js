// بحث المتاجر والمنتجات: تطبيع عربي + ترخيم (Fuse.js).
//
// التطبيع بيخلي العربي يتلاقى بأي كتابة: أ/إ/آ/ٱ → ا، ة → ه، ى/ئ → ي، ؤ → و،
// التشكيل والتطويل بيتشالوا، والأرقام العربية والفارسية بتتحول لأرقام إنجليزية.
// Fuse.js بيحمّل في الخلفية أول ما حد يلمس خانة البحث (import ديناميكي)، فمش بيتحمّل مع فتحة الموقع.
// لو لسه ماوصلش أو الشبكة وقعت، البحث بيشتغل بمطابقة تطبيع عادية (بدون ترخيم) — نفس النتيجة بدون أخطاء إملائية.
// كل الدوال نقية ومختبرة في store-search.test.mjs.

const TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const LETTER_MAP = {'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ة':'ه','ى':'ي','ئ':'ي','ؤ':'و','ﻻ':'لا','ﻷ':'لا','ﻹ':'لا','ﻵ':'لا'};
const AR_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
const NOT_WORD = /[^\p{L}\p{N}\s]+/gu;
const SPACES = /\s+/g;

// نص البحث المخزّن/المكتوب في صورة موحّدة.
export function normalizeAr(value){
  let s = String(value == null ? '' : value);
  if (typeof s.normalize === 'function') s = s.normalize('NFKC');
  s = s.replace(AR_DIGITS, d => {
    const code = d.codePointAt(0);
    return String(code - (code >= 0x06F0 ? 0x06F0 : 0x0660));
  });
  s = s.replace(TASHKEEL, '').toLowerCase();
  s = s.replace(/[أإآٱةىئؤﻻﻷﻹﻵ]/g, ch => LETTER_MAP[ch] || ch);
  s = s.replace(NOT_WORD, ' ').replace(SPACES, ' ').trim();
  return s;
}

// كلمات البحث (كل كلمة لازم تتلاقى، عشان «ارز ابيض» مايرجّعش كل حاجة فيها «ابيض»).
export function tokenize(query){
  const q = normalizeAr(query);
  return q ? q.split(' ') : [];
}

let FuseCtor = null, fuseLoading = null;

// حقن Fuse (الاختبارات بتحقنه من الملف المحلي، والموقع بيحمّله في الخلفية).
export function setFuse(ctor){
  if (typeof ctor === 'function') FuseCtor = ctor;
}

export function fuseLoaded(){ return !!FuseCtor; }

// تحميل Fuse في الخلفية. بيرجع Promise<boolean>، ومش بيرمي غلط لو الشبكة وقعت.
export function preload(url){
  if (FuseCtor) return Promise.resolve(true);
  if (fuseLoading) return fuseLoading;
  fuseLoading = import(url || '/fuse.js?v=fuse-7.5.0')
    .then(m => { setFuse(m && (m.default || m.Fuse)); return fuseLoaded(); })
    .catch(() => { fuseLoading = null; return false; });
  return fuseLoading;
}

// مسافة الحروف: بتفرق بين «قهوه» و«قوهه» وتغطي الأخطاء الإملائية الصغيرة بدون Fuse.
function editDistance(a, b){
  if (a === b) return 0;
  if (!a.length || !b.length) return Math.max(a.length, b.length);
  let prev = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++){
    const cur = [i];
    for (let j = 1; j <= b.length; j++){
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

// كلمة في النص؟ تطابق مباشر، أو بداية كلمة، أو خطأ إملائي مسموح (كلمة من ٣ حروف: خطأ واحد، ٦+: خطأين).
function tokenInText(text, token){
  if (!text) return -1;
  if (text.includes(token)) return text.startsWith(token) ? 0 : 1;
  if (token.length < 3) return -1;
  const budget = token.length >= 6 ? 2 : 1;
  let best = -1;
  for (const word of text.split(' ')){
    if (!word) continue;
    if (Math.abs(word.length - token.length) > budget) continue;
    const d = editDistance(word, token);
    if (d <= budget && (best < 0 || d < best)) best = d + 2;
  }
  return best;
}

// درجة الصف لكل نتيجة: مجموع درجات الكلمات (أقل = أقرب). -1 = مش مطابق.
function scoreDocs(docs, tokens, fields){
  const out = [];
  for (let i = 0; i < docs.length; i++){
    let total = 0, ok = true;
    for (const token of tokens){
      let best = -1;
      for (const f of fields){
        const s = tokenInText(docs[i][f], token);
        if (s >= 0 && (best < 0 || s < best)) best = s;
      }
      if (best < 0){ ok = false; break; }
      total += best;
    }
    if (ok) out.push({index: i, score: total});
  }
  return out;
}

// بحث Fuse لكل كلمة لوحدها وجمع النتايج (كل كلمة لازم تظهر) — أدق من تمرير الجملة كلها.
function scoreDocsFuse(docs, tokens, keys){
  const fuse = new FuseCtor(docs, {keys, threshold: 0.3, ignoreLocation: true, minMatchCharLength: 2, includeScore: true});
  let acc = null;
  for (const token of tokens){
    const hits = fuse.search(token);
    if (!hits.length) return [];
    const map = new Map();
    for (const h of hits) map.set(h.refIndex, h.score);
    if (!acc){ acc = map; continue; }
    const next = new Map();
    for (const [i, s] of acc) if (map.has(i)) next.set(i, s + map.get(i));
    acc = next;
    if (!acc.size) return [];
  }
  if (!acc) return [];
  return [...acc].map(([index, score]) => ({index, score})).sort((a, b) => a.score - b.score || a.index - b.index);
}

function run(list, query, build, fields, keys){
  const items = Array.isArray(list) ? list : [];
  const tokens = tokenize(query);
  if (!tokens.length) return items.slice();
  const docs = items.map(build);
  const ranked = (FuseCtor && keys) ? scoreDocsFuse(docs, tokens, keys) : scoreDocs(docs, tokens, fields);
  return ranked.map(r => items[r.index]);
}

// المتاجر: الاسم ونوع النشاط. نوع النشاط بيتحسب من دالة بترجع الاسم الظاهر للتاجر.
export function searchStores(stores, query, opts){
  const typeLabel = (opts && opts.typeLabel) || (() => '');
  return run(stores, query, m => ({name: normalizeAr(m && m.businessName), type: normalizeAr(typeLabel(m))}),
    ['name', 'type'], [{name: 'name', weight: 0.7}, {name: 'type', weight: 0.3}]);
}

// المنتجات: الاسم والوصف واسم المتجر.
export function searchProducts(products, query, opts){
  const merchantName = (opts && opts.merchantName) || (() => '');
  return run(products, query, p => ({
    title: normalizeAr(p && p.title),
    description: normalizeAr(p && p.description),
    store: normalizeAr(merchantName(p))
  }), ['title', 'description', 'store'], [{name: 'title', weight: 0.65}, {name: 'store', weight: 0.2}, {name: 'description', weight: 0.15}]);
}
