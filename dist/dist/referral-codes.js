// Referral code lookup without reading other people's user documents.
// referralCodes/{CODE} = {uid}. A user can only create the mirror of their own code. Lookups read ONE doc by code.
// v307: الكود الجديد قصير (٦ حروف/أرقام زي كود الدعوة) بدل MK-+معرّف الحساب الطويل.
// الأكواد القديمة الطويلة شغالة زي ما هي — بنقراها من نفس المكان، ومابنغيّرهاش على حد.
export const codeFor=uid=>'MK-'+String(uid||'').toUpperCase(); // الكود القديم، لسه مقبول
export const SHORT_LEN=6;
// من غير 0/O/1/I: الحروف دي بتتلخبط في الواتساب وفي الكلام بالتليفون.
export const SHORT_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const SHORT_RE=/^[A-Z0-9]{6}$/;
export const clean=c=>String(c||'').trim().toUpperCase();
export const isShort=c=>SHORT_RE.test(clean(c));
export const isLegacy=c=>/^MK-[A-Z0-9]+$/.test(clean(c));
export const validCode=c=>/^[A-Z0-9-]{4,64}$/.test(clean(c));
// كود قصير عشوائي. rand بتتغير في الاختبارات بس.
export function newShort(rand=Math.random){
  let out='';
  for(let i=0;i<SHORT_LEN;i++){
    const r=Number(rand());
    const k=Math.min(SHORT_ALPHABET.length-1,Math.max(0,Math.floor((Number.isFinite(r)?r:0)*SHORT_ALPHABET.length)));
    out+=SHORT_ALPHABET[k];
  }
  return out;
}
// الكود مستخدم قبل كده؟ بنبص في referralCodes وكمان inviteCodes عشان كود المسوق مايلبسش على كود دعوة صاحبك.
async function used(api,db,code){
  for(const col of ['referralCodes','inviteCodes']){
    try{ const s=await api.getDoc(api.doc(db,col,code)); if(s&&s.exists()) return true; }catch(e){}
  }
  return false;
}
// كود قصير مش مستخدم. بيرجّع '' لو ملقاش بعد كل المحاولات (الشبكة أو الصلاحيات).
export async function pick(api,db,{tries=6,rand=Math.random}={}){
  for(let i=0;i<tries;i++){
    const code=newShort(rand);
    if(!await used(api,db,code)) return code;
  }
  return '';
}
// نسخة الكود اللي البحث بيقراها. بتتعمل مرة واحدة لصاحب الكود.
export async function mirror(api,db,uid,code){
  const c=clean(code);
  if(!uid||!validCode(c)) return false;
  const ref=api.doc(db,'referralCodes',c);
  const s=await api.getDoc(ref);if(s&&s.exists()) return false;
  await api.setDoc(ref,{uid});return true;
}
// كود قصير جديد + نسخته. للإدارة (أو أي حد القواعد بتسمح له يكتب كود لغيره).
export async function assign(api,db,uid,opts={}){
  if(!uid) return '';
  const code=await pick(api,db,opts);
  if(!code) return '';
  await api.setDoc(api.doc(db,'referralCodes',code),{uid});
  return code;
}
// Returns the uid that owns a code, or null.
export async function lookup(api,db,code){
  const c=clean(code);if(!validCode(c)) return null;
  const s=await api.getDoc(api.doc(db,'referralCodes',c));
  return s.exists()&&typeof s.data().uid==='string'?s.data().uid:null;
}
// Own code, created once per session if missing (self-heal for users created before this existed).
// بيشتغل للكود القديم (MK-…) وللكود القصير الجديد. أي كود تاني (مكتوب من الإدارة) بيتنسخ من الإدارة بس.
export async function ensureMine(api,db,uid,profile){
  const own=clean(profile&&profile.referralCode);
  const code=own||codeFor(uid);
  if(!isShort(code) && code!==codeFor(uid)) return false;
  const ref=api.doc(db,'referralCodes',code);
  const s=await api.getDoc(ref);if(s.exists()) return false;
  await api.setDoc(ref,{uid});return true;
}
// Super admin: mirror every user whose code is missing. Returns how many were written.
export async function backfill(api,db,users,existingIds){
  const have=new Set(existingIds);let n=0,batch=api.writeBatch(db),inBatch=0;
  for(const u of users){
    const id=u._id||u.id;const code=clean(u.referralCode||'');
    if(!id||!validCode(code)||have.has(code)) continue;
    batch.set(api.doc(db,'referralCodes',code),{uid:id});n++;inBatch++;have.add(code);
    if(inBatch>=400){await batch.commit();batch=api.writeBatch(db);inBatch=0;}
  }
  if(inBatch) await batch.commit();
  return n;
}
