// صفحة انضمام الفريق + حد الموظفين. وحدة نقية من غير Firebase عشان تتختبر.
export const DEFAULT_LIMIT=2;
export const KEY='alababk.invite';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const KIND_LABEL={shop:'حلاق في المحل',helper:'مساعد',staff:'كابتن أو إداري'};
// يقرأ لينك الدعوة: ?shop=ST-XXXXXX أو ?helper=XXXXXX أو ?staff=XXXX
export function parseInvite(search){
  let p; try{ p=new URLSearchParams(search||''); }catch(e){ return null; }
  const up=k=>String(p.get(k)||'').trim().toUpperCase();
  const s=up('shop'); if(/^ST-[A-Z0-9]{6}$/.test(s)) return {kind:'shop',code:s};
  const h=up('helper'); if(/^[A-Z0-9]{6}$/.test(h)) return {kind:'helper',code:h};
  const t=up('staff'); if(/^[A-Z0-9]{4,10}$/.test(t)) return {kind:'staff',code:t};
  return null;
}
export const saveInvite=(store,inv)=>{ try{ store.setItem(KEY,JSON.stringify({kind:inv.kind,code:inv.code})); }catch(e){} };
export const loadInvite=store=>{ try{ const v=JSON.parse(store.getItem(KEY)||'null'); return v&&['shop','helper','staff'].includes(v.kind)&&typeof v.code==='string'?{kind:v.kind,code:v.code}:null; }catch(e){ return null; } };
export const clearInvite=store=>{ try{ store.removeItem(KEY); }catch(e){} };
// الحد: رقم صحيح >= 0 من بيانات النشاط، والافتراضي 2
export function limitOf(m){ const n=m&&m.staffLimit; return Number.isInteger(n)&&n>=0&&n<=500?n:DEFAULT_LIMIT; }
export const countOf=c=>Number.isInteger(c&&c.active)&&c.active>0?c.active:0;
export const canApprove=(m,c)=>countOf(c)<limitOf(m);
export const label=(m,c)=>'الموظفين: '+countOf(c)+' من '+limitOf(m);
export const fullMsg=m=>'وصلت للحد ('+limitOf(m)+'). شيل موظف أو اطلب من إدارة على بابك تزوّد الحد.';
// مستند الدعوة العام (اسم النشاط ونوع الدعوة بس)
export function inviteDoc({ownerId,kind,name,active=true,now}){
  const nm=String(name||'').trim().slice(0,80);
  if(!ownerId||!['shop','helper','staff'].includes(kind)||!nm) return null;
  return {ownerId,kind,name:nm,active:!!active,updatedAt:now};
}
// عدّ النشطين لإعادة الحساب: كل صف نشط (ACTIVE أو active:true)
export function countActive({chairs=[],joins=[],helpers=[],staff=[]}){
  const a=x=>x&&x.status==='ACTIVE';
  return chairs.filter(a).length+joins.filter(a).length+helpers.filter(a).length+staff.filter(x=>x&&x.active===true).length;
}
export function landingHTML(inv,name,state){
  if(!inv) return '';
  const role=KIND_LABEL[inv.kind];
  const head=name?'اتدعيت تنضم لفريق <b>'+esc(name)+'</b> كـ'+role:'اتدعيت تنضم لفريق على بابك كـ'+role;
  if(state==='bad') return '<div class="card" style="margin:12px;color:var(--ink)"><b>الدعوة دي مش شغالة</b><p style="font-size:13px;line-height:1.8;margin:6px 0">الكود ممكن يكون اتوقف أو اتغيّر. اطلب من صاحب النشاط كود جديد.</p></div>';
  const steps=['اعمل حساب جديد (أو ادخل لو عندك حساب)','الدعوة بتتفعّل لوحدها بعد الدخول','صاحب النشاط بيوافق عليك']; 
  if(inv.kind==='staff') steps[2]='هتبقى ضمن الفريق على طول بعد الدخول';
  return '<div class="card" id="inviteLanding" style="margin:12px;color:var(--ink)"><h3 style="margin:0 0 6px"><i class="fa-solid fa-user-plus"></i> '+head+'</h3><ol style="font-size:13px;line-height:2;margin:6px 18px 0;padding:0">'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol></div>';
}
