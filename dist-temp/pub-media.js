// تخزين ملفات مساعد النشر (صورة اليوم + الريل) على جهاز الأدمن.
// بنستخدم IndexedDB مش localStorage: الريل ممكن يكون ٢ ميجا، وlocalStorage سقفه ~٥ ميجا
// وبيمتلئ بسرعة لو خزّنا الملفات base64. هنا بنخزّن الـBlob زي ما هو.
const DB_NAME = 'alababk-pub-media';
const STORE = 'files';
const VERSION = 1;

function hasIdb() {
  try {
    return typeof indexedDB !== 'undefined' && !!indexedDB;
  } catch (e) {
    return false;
  }
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (!hasIdb()) {
      reject(new Error('no-idb'));
      return;
    }
    let req;
    try {
      req = indexedDB.open(DB_NAME, VERSION);
    } catch (e) {
      reject(e);
      return;
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, {keyPath: 'id'});
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('idb-open-failed'));
  });
}

function tx(db, mode) {
  return db.transaction(STORE, mode).objectStore(STORE);
}

function wrap(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('idb-failed'));
  });
}

// حجم الملف بصيغة مفهومة.
export function humanSize(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return n + ' بايت';
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' كيلو';
  return (n / (1024 * 1024)).toFixed(1) + ' ميجا';
}

// نوع الملف من الـMIME.
export function fileKind(type) {
  const t = String(type || '');
  if (t.startsWith('image/')) return 'image';
  if (t.startsWith('video/')) return 'video';
  return '';
}

// هل المتصفح بيسمح بتخزين الملفات؟ (لو لأ، الصفحة بتعرض اللينك بس)
export function available() {
  return hasIdb();
}

// بيحفظ ملف اليوم ويرجّع بياناته المختصرة (اللي بتتخزن في حالة اليوم).
export async function saveFile(file, {day = '', kind = ''} = {}) {
  if (!file) throw new Error('no-file');
  const db = await openDb();
  const id = `${day || 'd'}-${kind || 'f'}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const rec = {id, day, kind, name: String(file.name || 'file'), type: String(file.type || ''), size: Number(file.size) || 0, blob: file, at: Date.now()};
  await wrap(tx(db, 'readwrite').put(rec));
  db.close();
  return {id, name: rec.name, type: rec.type, size: rec.size};
}

export async function getFile(id) {
  if (!id) return null;
  const db = await openDb();
  const rec = await wrap(tx(db, 'readonly').get(String(id)));
  db.close();
  return rec || null;
}

export async function deleteFile(id) {
  if (!id) return false;
  const db = await openDb();
  await wrap(tx(db, 'readwrite').delete(String(id)));
  db.close();
  return true;
}

// بيمسح ملفات الأيام القديمة (أكتر من keepDays) عشان التخزين مايكبرش.
export async function pruneOld(today = '', keepDays = 3) {
  if (!hasIdb() || !today) return 0;
  const cutoff = new Date(today + 'T00:00:00');
  if (isNaN(cutoff.getTime())) return 0;
  cutoff.setDate(cutoff.getDate() - keepDays);
  const limit = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
  const db = await openDb();
  const all = await wrap(tx(db, 'readonly').getAll());
  const old = (all || []).filter(r => r && r.day && r.day < limit);
  for (const r of old) await wrap(tx(db, 'readwrite').delete(r.id));
  db.close();
  return old.length;
}
