// كود إحالة المندوب: مساحة منفصلة تمامًا عن أكواد المسوقين (referralCodes / MK-).
// courierCodes/{CODE} = {agentId} — البحث بيقرا مستند واحد بالكود، من غير قراءة مستندات المناديب.
// مفيش أي نسبة أو مبلغ محسوب في الكود: المشرف العام بيدخل المبلغ بنفسه لكل تاجر.
export const PREFIX='DL-';
export const codeFor=agentId=>PREFIX+String(agentId||'').toUpperCase();
export const clean=c=>String(c||'').trim().toUpperCase();
export const validCode=c=>/^DL-[A-Z0-9_-]{4,60}$/.test(clean(c));
export const isCourierCode=c=>/^DL-/.test(clean(c));

// السويتش العام في settings/app، والسويتش الفردي على سجل المندوب. المندوب الجديد بتبقى مفعّلة له إلا لو الإدارة قفلتها.
export function globalOn(settings){ return !!(settings&&settings.courierReferralEnabled===true); }
export function agentOn(agent){ return !!agent&&agent.referralEnabled!==false&&String(agent.status||'ACTIVE').toUpperCase()==='ACTIVE'; }
export function showsCode(settings,agent){ return globalOn(settings)&&agentOn(agent); }
export function codeOf(agent){ const own=clean(agent&&agent.referralCode); return validCode(own)?own:codeFor(agent&&agent.id); }

// رابط التسجيل بيفتح نموذج طلب الانضمام وكود المندوب متعبّى جواه.
export function link(code){
  const c=clean(code);
  if(!validCode(c)) return '';
  const u=new URL('https://3alababk.com/register');
  u.searchParams.set('courier',c);
  return u.href;
}
export function shareText(code,name){
  const c=clean(code);
  if(!validCode(c)) return '';
  const who=String(name||'').trim();
  return `أهلًا! ${who?who+' من ':''}على بابك للتوصيل. لو عندك متجر أو مقدم خدمة وعايز تنضم للتطبيق، سجّل بياناتك من الرابط ده واكتب كود الإحالة: ${c}\n${link(c)}`;
}

// كود المندوب -> معرّف المندوب. مفيش كود مسوّق بيتقبل هنا، والعكس.
export async function lookup(api,db,code){
  const c=clean(code);
  if(!validCode(c)) return null;
  const s=await api.getDoc(api.doc(db,'courierCodes',c));
  return s.exists()&&typeof s.data().agentId==='string'?s.data().agentId:null;
}
// كود المندوب بيتكتب على سجله مرة واحدة، والنسخة اللي بتتقري بالكود بتتعمل معاها.
export async function ensureMine(api,db,agent){
  const id=String((agent&&agent.id)||'');
  if(!id) return false;
  const code=codeOf(agent);
  let wrote=false;
  if(clean(agent.referralCode)!==code){ await api.updateDoc(api.doc(db,'deliveryAgents',id),{referralCode:code}); wrote=true; }
  const ref=api.doc(db,'courierCodes',code);
  const s=await api.getDoc(ref);
  if(!s.exists()){ await api.setDoc(ref,{agentId:id}); wrote=true; }
  return wrote;
}

// التجار اللي جابهم مندوب معيّن، من سجل المتجر نفسه (courierId).
export function attributed(merchants,agentId){
  const id=String(agentId||'');
  if(!id) return [];
  return (merchants||[]).filter(m=>m&&m.courierId===id);
}
export function summary(agents,merchants){
  return (agents||[]).map(a=>{
    const mine=attributed(merchants,a.id);
    return {id:a.id,name:a.name||'',code:codeOf(a),enabled:a.referralEnabled!==false,status:a.status||'ACTIVE',count:mine.length,
      merchants:mine.map(m=>({id:m.id||m._id,name:m.businessName||'',status:m.status||'',since:m.courierSince||null}))};
  }).sort((x,y)=>y.count-x.count||String(x.name).localeCompare(String(y.name),'ar'));
}
export function payoutsByMerchant(docs){
  const map={};
  for(const d of (docs||[])){ const id=d.merchantId||d.id; if(id) map[id]={amount:Number(d.amount)||0,status:d.status==='PAID'?'PAID':'DUE'}; }
  return map;
}
export const payoutLabel=status=>status==='PAID'?'مدفوع':'مستحق';

const money=n=>Number(n||0).toLocaleString('ar-EG')+' ج.م';

// بطاقة المندوب: الكود + نسخ + مشاركة. مش بتظهر لو السويتش العام أو الفردي مقفول.
export function cardHTML({agent,settings,esc}={}){
  const e=esc||(x=>String(x==null?'':x));
  if(!showsCode(settings,agent)) return '';
  const code=codeOf(agent);
  return `<section class="card courier-ref-card" style="text-align:center;margin-top:16px">
    <span class="badge-chip">كود إحالة المندوب</span>
    <h3 style="margin:8px 0 4px">جيب تاجر بكودك</h3>
    <div class="courier-ref-code" dir="ltr" style="font-size:22px;font-weight:800;letter-spacing:2px;padding:12px;border:1px dashed var(--line);border-radius:14px;margin:10px 0">${e(code)}</div>
    <p style="font-size:12px;color:var(--ink-soft);line-height:1.8;margin:0 0 12px">شارك الكود مع أي تاجر أو مقدم خدمة. لما يسجّل بكودك، المتجر بيتربط باسمك في الإدارة.</p>
    <div style="display:flex;gap:8px">
      <button class="btn btn-primary btn-sm" style="flex:1" onclick="CourierRef.copy()"><i class="fa-solid fa-copy"></i> نسخ الكود</button>
      <button class="btn btn-ghost btn-sm" style="flex:1" onclick="CourierRef.share()"><i class="fa-brands fa-whatsapp"></i> مشاركة</button>
    </div>
  </section>`;
}

// قسم الأدمن: سويتش عام، سويتش لكل مندوب، وعدد التجار، ولكل تاجر المبلغ والحالة.
export function adminSectionHTML({settings,agents,merchants,payouts,esc,superAdmin}={}){
  const e=esc||(x=>String(x==null?'':x));
  const on=globalOn(settings);
  const rows=summary(agents,merchants);
  const pay=payouts||{};
  const agentCards=rows.map(a=>{
    const list=a.merchants.map(m=>{
      const p=pay[m.id]||{amount:0,status:'DUE'};
      return `<div class="courier-pay-row" style="border-top:1px solid var(--line);padding:10px 0">
        <div class="row-between" style="align-items:center;gap:8px">
          <b style="font-size:13px">${e(m.name||'متجر')}</b>
          <span class="status-pill ${p.status==='PAID'?'status-active':'status-pending'}">${payoutLabel(p.status)}</span>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px;align-items:center">
          <input id="cp_${e(m.id)}" type="number" min="0" step="1" inputmode="numeric" value="${p.amount||''}" placeholder="المبلغ" style="flex:1" ${superAdmin?'':'disabled'}>
          <button class="btn btn-primary btn-sm" style="width:auto" ${superAdmin?'':'disabled'} onclick="CourierRef.savePayout('${e(m.id)}')">حفظ</button>
          <button class="btn btn-ghost btn-sm" style="width:auto" ${superAdmin?'':'disabled'} onclick="CourierRef.markPaid('${e(m.id)}','${p.status==='PAID'?'DUE':'PAID'}')">${p.status==='PAID'?'رجّعها مستحق':'تم الدفع'}</button>
        </div>
      </div>`;
    }).join('');
    return `<div class="card" style="margin-top:12px">
      <div class="row-between" style="align-items:center">
        <div><b style="font-size:14px">${e(a.name||'مندوب')}</b><div style="font-size:11px;color:var(--ink-soft);direction:ltr;text-align:right">${e(a.code)}</div></div>
        <label class="switch" style="display:flex;align-items:center;gap:6px;font-size:12px">
          <input type="checkbox" ${a.enabled?'checked':''} onchange="CourierRef.toggleAgent('${e(a.id)}',this.checked)">
          <span>${a.enabled?'مفعّل':'مقفول'}</span>
        </label>
      </div>
      <p style="font-size:12px;color:var(--ink-soft);margin:8px 0 0">جاب ${a.count} تاجر</p>
      ${a.count?list:'<p style="font-size:12px;color:var(--ink-soft);margin:6px 0 0">لسه مفيش تجار بكوده.</p>'}
    </div>`;
  }).join('');
  return `<section class="card" style="margin-bottom:16px">
    <div class="row-between" style="align-items:center">
      <b style="font-size:15px"><i class="fa-solid fa-link" style="color:var(--teal)"></i> كود إحالة المناديب</b>
      <label class="switch" style="display:flex;align-items:center;gap:6px;font-size:12px">
        <input type="checkbox" id="courierRefGlobal" ${on?'checked':''} ${superAdmin?'':'disabled'} onchange="CourierRef.toggleGlobal(this.checked)">
        <span>${on?'شغّال':'مقفول'}</span>
      </label>
    </div>
    <p style="font-size:12px;color:var(--ink-soft);line-height:1.8;margin:8px 0 0">${on?'الميزة شغالة: كود كل مندوب بيظهر في لوحته، والتاجر بيتسجل بكوده.':'الميزة مقفولة: مفيش أكواد بتظهر للمناديب ومفيش ربط جديد.'}</p>
    ${superAdmin?'':'<p style="font-size:12px;color:var(--danger);margin:6px 0 0">التعديل متاح للمشرف العام بس.</p>'}
  </section>${rows.length?agentCards:'<div class="card"><p style="font-size:13px;color:var(--ink-soft);margin:0">مفيش مناديب مسجّلين.</p></div>'}`;
}

// أزرار النسخ والمشاركة وحفظ المبالغ (بتتنادى من الـHTML).
export function install({state,ui,db,api,esc,audit}={}){
  const e=esc||(x=>String(x==null?'':x));
  const toast=(m)=>ui&&ui.toast?ui.toast(m):null;
  const code=()=>codeOf(state&&state()&&state().myAgent);
  async function copy(text){
    try{ await navigator.clipboard.writeText(text); toast('تم النسخ'); }
    catch(err){ if(ui&&ui.openModal) ui.openModal(`<div class="modal-head"><h3>انسخ الكود</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><textarea readonly style="width:100%;height:90px" onclick="this.select()">${e(text)}</textarea>`); else toast(text); }
  }
  globalThis.CourierRef={
    code,
    link:()=>link(code()),
    copy:()=>copy(code()),
    share:()=>{
      const c=code(), text=shareText(c,state&&state()&&state().myAgent&&state().myAgent.name);
      if(!validCode(c)) return toast('الكود مش متاح دلوقتي');
      if(navigator.share) return navigator.share({title:'كود إحالة على بابك',text,url:link(c)}).catch(err=>{ if(err&&err.name!=='AbortError') copy(text); });
      window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');
    },
    async toggleGlobal(v){
      if(!api) return;
      await api.setDoc(api.doc(db,'settings','app'),{courierReferralEnabled:!!v},{merge:true});
      if(audit) try{ await audit('كود إحالة المناديب: عام',v?'تشغيل':'إيقاف'); }catch(x){}
      toast(v?'تم تشغيل كود إحالة المناديب ✅':'تم إيقاف كود إحالة المناديب');
    },
    async toggleAgent(id,v){
      if(!api) return;
      await api.updateDoc(api.doc(db,'deliveryAgents',id),{referralEnabled:!!v});
      if(v){ // بنجهّز نسخة الكود اللي بتتقري وقت تسجيل التاجر
        const a=((state&&state().allDeliveryAgents)||[]).find(x=>x.id===id);
        if(a) try{ await api.setDoc(api.doc(db,'courierCodes',codeOf(a)),{agentId:id}); }catch(err){}
      }
      if(audit) try{ await audit('كود إحالة مندوب',id+' / '+(v?'تشغيل':'إيقاف')); }catch(x){}
      toast(v?'تم تفعيل الكود للمندوب ✅':'تم إيقاف الكود للمندوب');
    },
    async savePayout(merchantId){
      if(!api) return;
      const input=document.getElementById('cp_'+merchantId), amount=Number(input&&input.value||0);
      if(!(amount>=0)) return toast('اكتب مبلغ صحيح');
      const s=state&&state();
      const cur=(s&&s.courierPayouts||{})[merchantId]||{};
      await api.setDoc(api.doc(db,'courierReferralPayouts',merchantId),{merchantId,courierId:((s&&s.allMerchants)||[]).find(m=>(m.id||m._id)===merchantId)?.courierId||'',amount,status:cur.status==='PAID'?'PAID':'DUE',updatedAt:Date.now(),updatedBy:(s&&s.user&&s.user.uid)||''},{merge:true});
      if(audit) try{ await audit('مبلغ إحالة مندوب',merchantId+' / '+amount); }catch(x){}
      toast('تم حفظ المبلغ ✅');
    },
    async markPaid(merchantId,status){
      if(!api) return;
      const s=state&&state();
      const cur=(s&&s.courierPayouts||{})[merchantId]||{amount:0};
      await api.setDoc(api.doc(db,'courierReferralPayouts',merchantId),{merchantId,courierId:(s&&s.allMerchants||[]).find(m=>(m.id||m._id)===merchantId)?.courierId||'',amount:Number(cur.amount)||0,status:status==='PAID'?'PAID':'DUE',updatedAt:Date.now(),updatedBy:(s&&s.user&&s.user.uid)||''},{merge:true});
      if(audit) try{ await audit('حالة مبلغ إحالة مندوب',merchantId+' / '+(status==='PAID'?'مدفوع':'مستحق')); }catch(x){}
      toast(status==='PAID'?'اتسجل مدفوع ✅':'اتسجل مستحق');
    }
  };
  return globalThis.CourierRef;
}
