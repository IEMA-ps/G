// توكن Firebase ID + Firestore REST — بدون أي مكتبة ومن غير مفتاح خدمة.
// الـWorker بيتحقق من توقيع التوكن بمفاتيح جوجل العامة، وبعدين يقرا ويكتب **بتوكن المتصل نفسه**،
// فقواعد Firestore تفضل هي الحكم الأخير (نفس فكرة worker/worker.js).
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const FS_BASE = 'https://firestore.googleapis.com/v1';

function b64urlToBytes(s){
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

let jwksCache = {keys: null, expiresAt: 0};
async function getJwks(fetchImpl){
  if (jwksCache.keys && Date.now() < jwksCache.expiresAt) return jwksCache.keys;
  const res = await fetchImpl(JWKS_URL);
  if (!res.ok) throw new Error('jwks fetch failed');
  const data = await res.json();
  const cc = res.headers.get('cache-control') || '';
  const m = cc.match(/max-age=(\d+)/);
  const maxAge = m ? Math.min(Number(m[1]), 21600) : 3600;
  jwksCache = {keys: data.keys || [], expiresAt: Date.now() + maxAge * 1000};
  return jwksCache.keys;
}

// بيرجع uid لو التوكن سليم، ويرمي غلط لو مش سليم.
export async function verifyIdToken(token, projectId, fetchImpl = fetch, nowSeconds = Math.floor(Date.now() / 1000)){
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('bad token');
  const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
  if (header.alg !== 'RS256' || !header.kid) throw new Error('bad header');
  const jwk = (await getJwks(fetchImpl)).find(k => k.kid === header.kid);
  if (!jwk) throw new Error('unknown kid');
  const key = await crypto.subtle.importKey('jwk', jwk, {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new Error('bad signature');
  const iss = 'https://securetoken.google.com/' + projectId;
  if (payload.iss !== iss || payload.aud !== projectId) throw new Error('bad claims');
  if (!payload.sub) throw new Error('no sub');
  if (Number(payload.exp) <= nowSeconds) throw new Error('expired');
  if (Number(payload.iat) > nowSeconds + 300) throw new Error('bad iat');
  return String(payload.sub);
}

// قيمة Firestore REST → قيمة JS
function fsValue(v){
  if (!v || typeof v !== 'object') return undefined;
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('stringValue' in v) return v.stringValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('mapValue' in v) return fsFields(v.mapValue.fields || {});
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fsValue);
  return undefined;
}
export function fsFields(fields){
  const out = {};
  for (const [k, v] of Object.entries(fields || {})){ const x = fsValue(v); if (x !== undefined) out[k] = x; }
  return out;
}
// قيمة JS → قيمة Firestore REST
export function toFsValue(v){
  if (v === null || v === undefined) return {nullValue: null};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (typeof v === 'string') return {stringValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.map(toFsValue)}};
  if (typeof v === 'object') return {mapValue: {fields: toFsFields(v)}};
  return {nullValue: null};
}
export function toFsFields(obj){
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) out[k] = toFsValue(v);
  return out;
}

const docUrl = (project, path) => `${FS_BASE}/projects/${project}/databases/(default)/documents/${path}`;
const FS_PATH = /^[A-Za-z0-9_\-/]{1,200}$/;

// مستند واحد: {data, updateTime} أو null لو مش موجود/مش مسموح.
export async function getDoc(env, token, path, fetchImpl = fetch){
  if (!FS_PATH.test(path)) return null;
  const res = await fetchImpl(docUrl(env.FIREBASE_PROJECT_ID, path), {headers: {authorization: 'Bearer ' + token}});
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  if (!data || !data.fields) return null;
  return {data: fsFields(data.fields), updateTime: data.updateTime};
}

// كتابة ذرّية: كل اللي في writes بيتكتب مع بعض أو مفيش حاجة بتتكتب.
// write = {path, fields, updateTime?} (تحديث بشرط إن المستند ما اتغيرش) أو {path, fields, create:true}.
export async function commit(env, token, writes, fetchImpl = fetch){
  const body = {writes: writes.map(w => {
    const name = `projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/${w.path}`;
    if (w.create) return {update: {name, fields: toFsFields(w.fields)}, currentDocument: {exists: false}};
    const out = {update: {name, fields: toFsFields(w.fields)}, updateMask: {fieldPaths: Object.keys(w.fields)}};
    if (w.updateTime) out.currentDocument = {updateTime: w.updateTime};
    return out;
  })};
  const res = await fetchImpl(`${FS_BASE}/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents:commit`, {
    method: 'POST',
    headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'},
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  return {ok: res.ok, status: res.status, error: res.ok ? null : ((data.error && data.error.status) || 'commit_failed')};
}

// استعلام بفلتر مساواة واحد (مفهرس تلقائيًا في Firestore — من غير أي فهرس مركّب).
// بيرجع بيانات المستندات، أو null لو الاستعلام فشل (ساعتها بنرفض العملية بدل ما نحسب عمولة بغلط).
export async function queryWhere(env, token, collectionId, field, value, fetchImpl = fetch){
  const res = await fetchImpl(`${FS_BASE}/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents:runQuery`, {
    method: 'POST',
    headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'},
    body: JSON.stringify({structuredQuery: {
      from: [{collectionId}],
      where: {fieldFilter: {field: {fieldPath: field}, op: 'EQUAL', value: toFsValue(value)}}
    }})
  });
  if (!res.ok) return null;
  const rows = await res.json().catch(() => null);
  if (!Array.isArray(rows)) return null;
  return rows.filter(r => r && r.document).map(r => fsFields((r.document.fields) || {}));
}
