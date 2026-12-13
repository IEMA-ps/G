// ترحيل عطور IEMA Stor لأربع أحجام (تستر/٣٠/٥٠/١٠٠) — بيتشغّل مرة واحدة وبإذن.
// الاستخدام:
//   FIREBASE_ID_TOKEN=... node tools/migrate-perfume-options.mjs            (تجربة بدون كتابة)
//   FIREBASE_ID_TOKEN=... node tools/migrate-perfume-options.mjs --apply    (يكتب فعلاً)
// التوكن: توكن أدمن من التطبيق (localStorage → firebaseLocalStorageDb → stsTokenManager.accessToken).
const PROJECT = 'ala-babk';
const MERCHANT_ID = 'merch_e98f7d82-e3f6-4a4f-8ca2-04000efc6e84'; // IEMA Stor
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

// الأسعار اللي إسلام وافق عليها (١٤ ديسمبر): تستر ٥٠ · ٣٠ مل ٣٠٠ · ٥٠ مل ٥٠٠ · ١٠٠ مل ٧٠٠
export const PERFUME_OPTIONS = [
  {key: 'tester', label: 'تستر', price: 50, stock: 50},
  {key: '30', label: '٣٠ مل', price: 300, stock: 50},
  {key: '50', label: '٥٠ مل', price: 500, stock: 50},
  {key: '100', label: '١٠٠ مل', price: 700, stock: 50},
];

// سطر «الأحجام المتاحة: …» بقى مكرر بعد ما الأحجام بقت خيارات.
export const stripSizesLine = desc => String(desc || '').replace(/\s*الأحجام المتاحة:[^\n]*\s*$/u, '').trim();

export const needsMigration = p => {
  const opts = Array.isArray(p && p.options) ? p.options.filter(o => o && Number(o.price) > 0) : [];
  return opts.length === 0;
};

export const migratedFields = p => ({
  price: Math.min(...PERFUME_OPTIONS.map(o => o.price)),
  stock: PERFUME_OPTIONS.reduce((a, o) => a + o.stock, 0),
  options: PERFUME_OPTIONS.map(o => ({...o})),
  description: stripSizesLine(p && p.description),
});

const val = v => {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) { const o = {}; for (const k of Object.keys(v.mapValue.fields || {})) o[k] = val(v.mapValue.fields[k]); return o; }
  return null;
};

async function productsOf(token) {
  const q = {structuredQuery: {from: [{collectionId: 'products'}], where: {fieldFilter: {field: {fieldPath: 'merchantId'}, op: 'EQUAL', value: {stringValue: MERCHANT_ID}}}, limit: 200}};
  const r = await fetch(`${BASE}:runQuery`, {method: 'POST', headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'}, body: JSON.stringify(q)});
  if (!r.ok) throw new Error(`قراءة المنتجات فشلت (${r.status})`);
  const rows = await r.json();
  return rows.filter(x => x && x.document).map(x => {
    const f = {};
    for (const k of Object.keys(x.document.fields || {})) f[k] = val(x.document.fields[k]);
    return {...f, id: String(x.document.name).split('/').pop()};
  });
}

async function patchProduct(token, id, fields) {
  const body = {fields: {
    price: {integerValue: String(fields.price)},
    stock: {integerValue: String(fields.stock)},
    description: {stringValue: fields.description},
    options: {arrayValue: {values: fields.options.map(o => ({mapValue: {fields: {
      key: {stringValue: o.key}, label: {stringValue: o.label},
      price: {integerValue: String(o.price)}, stock: {integerValue: String(o.stock)},
    }}}))}},
  }};
  const mask = ['price', 'stock', 'description', 'options'].map(k => `updateMask.fieldPaths=${k}`).join('&');
  const r = await fetch(`${BASE}/products/${id}?${mask}`, {method: 'PATCH', headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  if (!r.ok) throw new Error(`كتابة ${id} فشلت (${r.status})`);
}

async function main() {
  const token = process.env.FIREBASE_ID_TOKEN || '';
  if (!token) { console.error('ناقص FIREBASE_ID_TOKEN (توكن أدمن).'); process.exit(2); }
  const apply = process.argv.includes('--apply');
  const all = await productsOf(token);
  const todo = all.filter(needsMigration);
  console.log(`منتجات المتجر: ${all.length} · محتاجة ترحيل: ${todo.length} · فيها خيارات خلاص: ${all.length - todo.length}`);
  for (const p of todo) console.log(`- ${p.title} (${p.id}) — سعر ${p.price} → ${PERFUME_OPTIONS[0].price} + ${PERFUME_OPTIONS.length} خيارات`);
  if (!apply) { console.log('\nتجربة بدون كتابة. زوّد --apply عشان يتنفذ.'); return; }
  for (const p of todo) { await patchProduct(token, p.id, migratedFields(p)); console.log(`✓ ${p.title}`); }
  console.log(`\nاتعمل ${todo.length} منتج.`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e.message); process.exit(1); });
