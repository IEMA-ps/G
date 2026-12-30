// قسم العيادات: تخصصات + قائمة خدمات بأسعار ومدة، فوق نظام الحجوزات الموجود.
export const SPECIALTIES=[
 'أسنان','باطنة','أطفال','جلدية','نساء وتوليد','عظام','أنف وأذن وحنجرة','عيون',
 'مسالك بولية','قلب وأوعية','جهاز هضمي وكبد','تغذية علاجية','نفسية','علاج طبيعي','أشعة وتحاليل'
];
export const MAX_SERVICES=20;
export const MAX_PRICE=100000;
export const MIN_DURATION=10;
export const MAX_DURATION=240;

export function normalizeSpecialty(raw){
  const s=String(raw||'').trim();
  return SPECIALTIES.includes(s)?s:'';
}
// خدمات العيادة: [{id,name,price,durationMin}] — بنرمي أي سطر ناقص بدل ما نكسّر الصفحة.
export function normalizeServices(raw){
  if(!Array.isArray(raw)) return [];
  const out=[];
  for(const s of raw){
    if(!s||typeof s!=='object') continue;
    const name=String(s.name||'').trim().slice(0,60);
    const price=Math.round(Number(s.price));
    const dur=Math.round(Number(s.durationMin));
    if(name.length<2) continue;
    if(!Number.isFinite(price)||price<0||price>MAX_PRICE) continue;
    if(!Number.isFinite(dur)||dur<MIN_DURATION||dur>MAX_DURATION) continue;
    const id=String(s.id||'').trim()||('svc_'+out.length+'_'+name.replace(/\s+/g,'-').slice(0,12));
    out.push({id,name,price,durationMin:dur});
    if(out.length>=MAX_SERVICES) break;
  }
  return out;
}
export const findService=(services,id)=>normalizeServices(services).find(s=>s.id===String(id||''))||null;
export const hasServices=m=>normalizeServices(m&&m.services).length>0;
export const isClinic=m=>String((m&&m.activityType)||'').trim()==='عيادات';

// شرائح التخصصات في البحث: «الكل» + التخصصات اللي عندها مزودين فعلاً.
export function specialtyChipsHTML(providers,current,esc){
  const used=[...new Set((providers||[]).map(m=>normalizeSpecialty(m&&m.specialty)).filter(Boolean))];
  if(!used.length) return '';
  const chip=(val,label)=>`<div class="cat-chip ${String(current||'')===val?'active':''}" onclick="setServiceSpecialty('${esc(val)}')"><span>${esc(label)}</span></div>`;
  return `<div class="cat-scroll" style="margin-bottom:10px">${chip('','كل التخصصات')}${used.map(s=>chip(s,s)).join('')}</div>`;
}
// فلترة المزودين: النوع + التخصص + نص البحث (اسم النشاط).
export function filterProviders(providers,{type='',specialty='',q=''}={}){
  const needle=String(q||'').trim().toLowerCase();
  return (providers||[]).filter(m=>{
    if(type&&String(m.activityType||'').trim()!==type) return false;
    if(specialty&&normalizeSpecialty(m.specialty)!==specialty) return false;
    if(needle&&!String(m.businessName||'').toLowerCase().includes(needle)) return false;
    return true;
  });
}
// كارت الخدمة: الاسم + السعر + المدة. السعر بالجنيه، والمدة بالدقيقة.
export function serviceRowHTML(s,esc){
  return `<div class="clinic-svc"><div><b>${esc(s.name)}</b><span>${esc(String(s.durationMin))} دقيقة</span></div><div class="clinic-svc-price">${esc(String(s.price))} ج.م</div></div>`;
}
export function servicesBlockHTML(m,esc){
  const list=normalizeServices(m&&m.services);
  if(!list.length) return '';
  return `<div class="card clinic-svcs" style="margin-bottom:14px"><h3 style="margin:0 0 10px">الخدمات والأسعار</h3>${list.map(s=>serviceRowHTML(s,esc)).join('')}<p class="welcome-note" style="margin:10px 0 0">الأسعار دي معلنة من العيادة، والدفع بيتم في العيادة.</p></div>`;
}
// سطر ملخص الحجز: الخدمة + السعر + الميعاد — بيظهر قبل التأكيد.
export function bookingServiceLine({service,date,time},esc,fmtDay,fmtTime){
  if(!service) return '';
  return `<div class="hint-box clinic-svc-line">الخدمة: <b>${esc(service.name)}</b> · ${esc(String(service.price))} ج.م · ${esc(String(service.durationMin))} دقيقة — ${esc(fmtDay(date))} ${esc(fmtTime(time))}</div>`;
}
// نص الحجز اللي بيتخزن مع الطلب (بيظهر لمقدم الخدمة وللعميل في «طلباتي»).
export function bookingNoteWithService(note,service){
  if(!service) return String(note||'');
  const line=`الخدمة: ${service.name} · ${service.price} ج.م · ${service.durationMin} دقيقة`;
  const n=String(note||'').trim();
  return n?line+'\n'+n:line;
}
export const serviceOfBooking=b=>{
  const m=/^الخدمة: ([^·]+) · (\d+) ج\.م/.exec(String((b&&b.note)||''));
  return m?{name:m[1].trim(),price:Number(m[2])}:null;
};
