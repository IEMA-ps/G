// مساعد النشر ٢ جوه صفحة المسوق: ليدز محفوظة على حسابه، فتح واتساب برسالة جاهزة،
// تعليم «اتبعت» بيتحفظ على السيرفر، عدّاد ومؤقت بين الرسايل، وتنزيل الشيت.
// مفيش إرسال تلقائي: الزرار بيفتح واتساب والمستخدم بيدوس إرسال بنفسه.
export const SEND_GAP_SECONDS=45;
// بصمة النسخة: بتظهر تحت العدادات عشان نعرف من غير تخمين أي نسخة شغالة على جهاز المسوق.
export const PANEL_BUILD='mkpub-7';
export const MAX_ROWS=500;
export const CSV_BOM='\ufeff';
export const DEFAULT_MESSAGE='أهلاً {الاسم}، أنا مسوّق من على بابك.\nإحنا بنعملك صفحة أونلاين لمحلك عليها منتجاتك وأسعارك، وعملاء منطقتك يطلبوا منك من الموقع، وإحنا بنوصّل والفلوس كاش عند الباب — بتبدأ من ٢٠٠ جنيه.\nتحب أوريك شكل الصفحة؟';
export const SHEET_COLUMNS=['م','الاسم','النوع','المنطقة','الرقم','الرسالة','تم الإرسال','وقت الإرسال'];
// رسالة تحفيزية من الأدمن للمسوق: من غير أرقام ولا وعود — تشجيع بس.
export const MOTIVATE_MESSAGE='إزيك يا {الاسم}! إحنا في على بابك بنكبر بفضل المسوقين اللي زيك. جرّب النهاردة تكلّم كام محل في منطقتك واعرض عليهم الصفحة — وأي حاجة تحتاجها أنا معاك.';

const AR_DIGITS='٠١٢٣٤٥٦٧٨٩';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const latin=s=>String(s??'').replace(/[٠-٩]/g,d=>String(AR_DIGITS.indexOf(d)));

// أرقام موبايل مصرية بس. بيرجّع الصيغة الدولية من غير + أو سلسلة فاضية.
export function normalizePhone(raw){
  let d=latin(raw).replace(/[^\d+]/g,'');
  if(d.startsWith('+'))d=d.slice(1);
  if(d.startsWith('00'))d=d.slice(2);
  if(/^20(1[0125]\d{8})$/.test(d))return d;
  if(/^0(1[0125]\d{8})$/.test(d))return '2'+d;
  if(/^1[0125]\d{8}$/.test(d))return '20'+d;
  return '';
}
export const waUrl=(phone,msg)=>`https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(String(msg??''))}`;

// لينك واتساب لرسالة تحفيزية للمسوق. بيرجع '' لو الرقم مش صالح (الزرار يختفي وقتها).
export function motivateUrl(phone,name=''){
  const n=normalizePhone(phone);
  if(!n)return '';
  return waUrl(n,fillTemplate(MOTIVATE_MESSAGE,{name:String(name||'').trim()}));
}

// {الاسم} و{المنطقة} و{الكود} بيتعوّضوا من صف الليد.
export function fillTemplate(tpl,{name='',area='',code=''}={}){
  return String(tpl??'')
    .replaceAll('{الاسم}',String(name||'').trim()||'حضرتك')
    .replaceAll('{المنطقة}',String(area||'').trim())
    .replaceAll('{الكود}',String(code||'').trim());
}

const HEADER_ALIASES={
  name:['الاسم','اسم المحل','المحل','اسم التاجر','name'],
  type:['النوع','نوع النشاط','نوع المحل','التخصص','type'],
  area:['المنطقة','المنطقه','المحافظة','الحي','العنوان','area'],
  phone:['الرقم','الموبايل','الهاتف','التليفون','الواتساب','phone','whatsapp'],
  message:['الرسالة','الرساله','الرسالة الجاهزة','الرساله الجاهزه','message'],
  sent:['تم الإرسال','تم الارسال','اتبعت','الحالة','sent']
};
const norm=s=>String(s??'').trim().toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ');
const truthy=v=>/^(تم|اتبعت|✓|✔|1|نعم|sent|yes)$/i.test(String(v??'').trim());

// بيقرا الشيت اللي بيتلزق من إكسل (تاب) أو CSV. فيه هيدر أو من غيره.
export function parseSheet(text){
  const rows=[],bad=[],seen=new Set();
  const lines=String(text??'').split(/\r?\n/).map(x=>x.replace(/\u00a0/g,' '));
  const filled=lines.filter(l=>l.trim());
  if(!filled.length)return {rows,bad};
  const delim=filled[0].includes('\t')?'\t':filled[0].includes('؛')?'؛':filled[0].includes(';')?';':filled[0].includes('،')?'،':',';
  const cells=l=>l.split(delim).map(c=>c.trim().replace(/^"|"$/g,''));
  const head=cells(filled[0]).map(norm);
  const find=key=>head.findIndex(h=>HEADER_ALIASES[key].some(a=>h===norm(a)));
  const idx={name:find('name'),type:find('type'),area:find('area'),phone:find('phone'),message:find('message'),sent:find('sent')};
  const hasHeader=idx.phone>=0&&(idx.name>=0||idx.message>=0);
  const body=hasHeader?filled.slice(1):filled;
  const startLine=hasHeader?2:1;
  body.forEach((line,i)=>{
    const c=cells(line);
    let name='',type='',area='',phone='',message='',sent=false;
    if(hasHeader){
      const at=k=>idx[k]>=0?(c[idx[k]]||''):'';
      name=at('name');type=at('type');area=at('area');phone=at('phone');message=at('message');sent=truthy(at('sent'));
    }else if(c.length>=5){[name,type,area,phone,message]=c;}
    else if(c.length===4){[name,type,area,phone]=c;}
    else if(c.length===3){[name,area,phone]=c;}
    else if(c.length===2){[name,phone]=c;}
    else {[phone]=c;}
    const p=normalizePhone(phone);
    if(!p){bad.push({line:startLine+i,text:line});return;}
    if(seen.has(p))return;
    seen.add(p);
    rows.push({n:rows.length+1,name:name.trim(),type:type.trim(),area:area.trim(),phone:p,message:message.trim(),sent,sentAt:0});
  });
  return {rows,bad};
}

export function sheetStats(rows=[]){
  const list=Array.isArray(rows)?rows:[];
  const sent=list.filter(r=>r&&r.sent);
  const skipped=list.filter(r=>r&&!r.sent&&r.skipped);
  return {
    total:list.length,
    sent:sent.length,
    left:list.length-sent.length,
    skipped:skipped.length,
    lastSentAt:sent.reduce((m,r)=>Math.max(m,Number(r.sentAt)||0),0)
  };
}

// اللي بعده: أول ليد سليم ولسه ما اتبعتش وما اتخطاش. -1 يعني مفيش حاجة جاهزة.
// الليد اللي رقمه مش صالح بيتخطى تلقائيًا (مفيش لينك واتساب يتعمل له)، وبيبان في القائمة بعلامة حمراء.
export function nextIndex(rows=[]){
  const list=Array.isArray(rows)?rows:[];
  for(let i=0;i<list.length;i++){const r=list[i];if(r&&!r.sent&&!r.skipped&&normalizePhone(r.phone))return i;}
  return -1;
}

// واتساب عادي ولا واتساب أعمال. الاختيار بيتحفظ على الجهاز (المسوق ممكن يبعت من أي رقم عنده).
// على أندرويد واتساب الأعمال ليه باكدج لوحده، فبنستخدم intent؛ على آيفون وكمبيوتر الاتنين بياخدوا نفس لينك wa.me.
// رقم مش صالح = مفيش لينك خالص (wa.me/?text= من غير رقم بيفتح واتساب من غير محادثة وبيضيّع الرسالة).
export function waAppUrl(phone,msg,mode='normal',ua=''){
  const n=normalizePhone(phone),text=encodeURIComponent(String(msg??''));
  if(!n)return '';
  const web=`https://wa.me/${n}?text=${text}`;
  // browser_fallback_url: لو واتساب الأعمال مش متسطّب، أندرويد يفتح واتساب العادي بدل ما الزرار يبقى ميّت من غير أي رسالة.
  if(mode==='business'&&/android/i.test(String(ua||'')))return `intent://send?phone=${n}&text=${text}#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=${encodeURIComponent(web)};end`;
  return web;
}

// دمج شيت جديد مع اللي محفوظ: نفس الرقم مبيتكررش، وحالة «اتبعت» القديمة بتفضل.
export function mergeRows(existing=[],incoming=[]){
  const out=(Array.isArray(existing)?existing:[]).map(r=>({...r}));
  const at=new Map(out.map((r,i)=>[r.phone,i]));
  let added=0,updated=0;
  for(const r of (Array.isArray(incoming)?incoming:[])){
    const i=at.get(r.phone);
    if(i==null){ out.push({...r,n:out.length+1,sent:!!r.sent,sentAt:Number(r.sentAt)||0}); at.set(r.phone,out.length-1); added++; }
    else {
      const prev=out[i];
      out[i]={...prev,name:r.name||prev.name,type:r.type||prev.type,area:r.area||prev.area,message:r.message||prev.message,sent:!!prev.sent||!!r.sent,sentAt:Number(prev.sentAt)||Number(r.sentAt)||0,skipped:prev.sent||r.sent?false:!!prev.skipped};
      updated++;
    }
  }
  return {rows:out,added,updated,kept:out.length-added};
}

// الثواني الباقية قبل الليد اللي بعده (نفس فكرة المؤقت في التطبيق).
export function waitSeconds(lastSentAt,now=Date.now(),gap=SEND_GAP_SECONDS){
  const last=Number(lastSentAt)||0;
  if(!last)return 0;
  const left=Math.ceil((last+Number(gap||0)*1000-now)/1000);
  return left>0?left:0;
}

const csvCell=v=>`"${String(v??'').replaceAll('"','""')}"`;
export function toCsv(rows=[]){
  const list=Array.isArray(rows)?rows:[];
  const body=list.map((r,i)=>[i+1,r.name,r.type,r.area,r.phone?'+'+r.phone:'',r.message,r.sent?'تم':'لسه',r.sentAt?new Date(r.sentAt).toLocaleString('ar-EG',{timeZone:'Africa/Cairo'}):''].map(csvCell).join(','));
  return [SHEET_COLUMNS.map(csvCell).join(','),...body].join('\r\n');
}

const fmtDay=ms=>ms?new Date(ms).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'—';

function counterBox(num,label){
  return `<div style="flex:1;min-width:86px;text-align:center"><div style="font-size:22px;font-weight:800">${num}</div><div style="font-size:11.5px;color:var(--ink-soft)">${esc(label)}</div></div>`;
}

// لينك الإرسال نفسه: <a href> حقيقي في الوضع العادي، فبيشتغل حتى لو أي هاندلر JS مش متسجل على الجهاز.
// واتساب الأعمال على أندرويد محتاج intent، وده الوحيد اللي بيفضل زرار بـ JS.
const uaNow=()=>{try{return typeof navigator!=='undefined'?String(navigator.userAgent||''):'';}catch(e){return '';}};
function waControl({phone,msg,mode='normal',label,cls='btn btn-primary',disabled=false,waitSec=0,index=null}){
  const url=waAppUrl(phone,msg,mode,uaNow());
  if(!url)return '<span class="badge-chip" style="color:var(--danger)">رقم غير صالح</span>';
  // الفاصل بين الرسايل مقصود، بس الزرار مايبقاش ميّت وساكت: بيعدّ تنازلي، ولو اتضغط بيقول السبب.
  if(disabled)return `<button type="button" class="${cls}" data-mk-wait="1" aria-disabled="true" style="opacity:.55;touch-action:manipulation"><span data-mk-wait-label>استنى ${waitSec} ثانية</span></button>`;
  if(mode==='business'&&/android/i.test(uaNow()))
    return `<button type="button" class="${cls}" style="touch-action:manipulation" onclick="${index==null?'MkPub.openNext()':`MkPub.openRow(${index})`}">${label}</button>`;
  return `<a class="${cls}" data-mk-send="1" href="${esc(url)}" target="_blank" rel="noopener" style="touch-action:manipulation">${label}</a>`;
}

function rowLine(r,i,code,canSend,waApp='normal'){
  const ok=!!normalizePhone(r.phone);
  const state=r.sent
    ? `<div style="font-size:11px;color:var(--success)">اتبعت${r.sentAt?' · '+esc(fmtDay(r.sentAt)):''}</div>`
    : r.skipped?`<div style="font-size:11px;color:var(--ink-soft)">متخطي — تقدر تبعته بعدين</div>`
    : ok?'':'<div style="font-size:11px;color:var(--danger)">الرقم مش صالح للواتساب — اطلب من الإدارة تعديله</div>';
  return `<div class="row-between" style="padding:10px 0;border-top:1px solid var(--line);gap:8px;align-items:flex-start">
    <div style="min-width:0">
      <b style="font-size:13.5px">${esc(r.name||'بدون اسم')}</b>
      <div style="font-size:11.5px;color:var(--ink-soft)">${esc([r.type,r.area].filter(Boolean).join(' · ')||'—')}</div>
      <div dir="ltr" style="font-size:12px;color:var(--ink-soft);text-align:right">${esc(r.phone?'+'+r.phone:'بدون رقم')}</div>
      ${state}
    </div>
    ${r.sent
      ? `<span class="badge-chip" style="white-space:nowrap">تم ✓</span>`
      : ok?waControl({phone:r.phone,msg:fillTemplate(r.message||DEFAULT_MESSAGE,{name:r.name,area:r.area,code}),mode:waApp,label:'<i class="fa-brands fa-whatsapp"></i> افتح',cls:'btn btn-ghost btn-sm',disabled:!canSend,index:i})
      : `<span class="badge-chip" style="white-space:nowrap;color:var(--danger)">رقم غير صالح</span>`}
  </div>`;
}

// اختيار واتساب عادي / أعمال. الاختيار بيتحفظ، فالزرار بيفتح نفس التطبيق في كل مرة.
function waPickerHTML(mode){
  const opt=(key,label,icon)=>`<button type="button" class="wa-opt${mode===key?' active':''}" aria-pressed="${mode===key?'true':'false'}" onclick="MkPub.setWaApp('${key}')"><i class="${icon}"></i> ${label}</button>`;
  return `<div class="wa-pick" role="group" aria-label="هتبعت من أنهي واتساب"><span>هتبعت من</span>${opt('normal','واتساب عادي','fa-brands fa-whatsapp')}${opt('business','واتساب أعمال','fa-solid fa-briefcase')}</div>`;
}

// شاشة ليدز المسوق: عدادات، اللي بعده، وكل الليدز. مفيش رفع أو تنزيل شيت هنا — ده شغل الإدارة.
export function publisherHTML({rows=[],code='',now=Date.now(),status='ready',gap=SEND_GAP_SECONDS,waApp='normal'}={}){
  const list=Array.isArray(rows)?rows:[];
  const st=sheetStats(list),idx=nextIndex(list),wait=waitSeconds(st.lastSentAt,now,gap);
  const head=`<div class="row-between"><b style="font-size:15px">ليدزك</b><span class="badge-chip">على حسابك</span></div>
    <p style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 10px;line-height:1.9">الليدز بتنزلها الإدارة على حسابك، وتلاقيها هنا من أي موبايل. الزرار بيفتح واتساب بالرسالة مكتوبة وإنت اللي بتدوس إرسال.</p>
    <div style="display:flex;gap:8px;margin-bottom:${st.skipped?'4px':'10px'}">${counterBox(st.total,'كل الليدز')}${counterBox(st.sent,'اتبعت')}${counterBox(st.left,'فاضل')}</div>
    <div id="mkPubBuild" style="font-size:11px;color:var(--ink-soft);margin:0 0 8px">النسخة: ${PANEL_BUILD}</div>
    ${st.skipped?`<p style="font-size:11.5px;color:var(--ink-soft);margin:0 0 10px">${st.skipped} ليد متخطي — مش هيظهر في «اللي بعده».</p>`:''}
    <div class="row-between" style="font-size:12.5px;background:var(--teal-tint);border-radius:12px;padding:10px 12px"><span>كودك</span><b dir="ltr">${esc(code)||'غير متاح'}</b></div>
    ${waPickerHTML(waApp)}`;
  if(status==='loading')return `<section class="card" style="margin-bottom:14px">${head}<p style="font-size:12.5px;margin-top:10px">جاري تحميل ليدزك…</p></section>`;
  if(status==='error')return `<section class="card" style="margin-bottom:14px">${head}<div class="hint-box" style="margin-top:10px">تعذّر تحميل ليدزك من حسابك. جرّب تحديث الصفحة، ولو المشكلة فضلت كلّم الإدارة.</div></section>`;
  if(!list.length){
    return `<section class="card" style="margin-bottom:14px">${head}
      <div class="hint-box" style="margin-top:12px"><b style="font-size:13px">مفيش ليدز على حسابك لسه</b><p style="font-size:12px;margin:6px 0 0;line-height:1.9">الإدارة بتنزّل الليدز على حسابك، وأول ما تنزل هتلاقيها هنا على طول.</p></div>
      <p style="font-size:11.5px;color:var(--ink-soft);margin-top:10px">وعايز تبدأ من غير ليدز؟ من «أدواتي» تقدر تبعت رابطك ورسايلك للتجار اللي تعرفهم.</p></section>`;
  }
  const next=idx>=0?list[idx]:null;
  const invalidLeft=list.filter(r=>r&&!r.sent&&!r.skipped&&!normalizePhone(r.phone)).length;
  const nextMsg=next?fillTemplate(next.message||DEFAULT_MESSAGE,{name:next.name,area:next.area,code}):'';
  let nextCard;
  if(next){
    nextCard=`<div style="border:1.5px solid var(--teal);border-radius:14px;padding:12px;margin-top:12px">
      <div style="font-size:11.5px;color:var(--teal);font-weight:800">اللي بعده</div>
      <b style="font-size:15px;display:block;margin:4px 0">${esc(next.name||'بدون اسم')}</b>
      <div style="font-size:12px;color:var(--ink-soft)">${esc([next.type,next.area].filter(Boolean).join(' · ')||'—')} · <span dir="ltr">+${esc(next.phone)}</span></div>
      <details style="margin-top:8px" ontoggle="MkPub.msgToggle(this)"><summary style="cursor:pointer;font-size:12px;color:var(--ink-soft)">شوف الرسالة</summary><p style="font-size:12px;white-space:pre-line;line-height:1.9;margin:6px 0 0">${esc(nextMsg)}</p></details>
      <div style="margin-top:10px">${waControl({phone:next.phone,msg:nextMsg,mode:waApp,label:'<i class="fa-brands fa-whatsapp"></i> افتح واتساب وابعت',cls:'btn btn-primary',disabled:!!wait,waitSec:wait,index:idx})}</div>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button type="button" class="btn btn-ghost btn-sm" style="width:auto;flex:1" data-mk-sent="${idx}" style="touch-action:manipulation"><i class="fa-solid fa-check"></i> اتبع</button>
        <button type="button" class="btn btn-ghost btn-sm" style="width:auto;flex:1" data-mk-skip="${idx}" style="touch-action:manipulation"><i class="fa-solid fa-forward"></i> تخطي</button>
      </div>
      <div id="mkPubWait" style="font-size:12px;color:var(--ink-soft);margin-top:8px;text-align:center">${wait?`استنى ${wait} ثانية قبل الرسالة اللي بعدها`:' '}</div>
    </div>`;
  } else if(st.sent>=st.total){
    nextCard=`<div class="hint-box" style="margin-top:12px"><b>خلصت كل الليدز</b><p style="font-size:12px;margin:6px 0 0;line-height:1.9">الإدارة بتنزّل دفعة جديدة، وهتلاقيها هنا على طول.</p></div>`;
  } else {
    nextCard=`<div class="hint-box" style="margin-top:12px"><b>${invalidLeft?`${invalidLeft} ليد رقمهم مش صالح للواتساب`:`كل الليدز الفاضلة متخطية (${st.left})`}</b><p style="font-size:12px;margin:6px 0 0;line-height:1.9">${invalidLeft?'الأرقام دي محتاجة تتصلح من الإدارة عشان يتعمل لها لينك واتساب. ':'تقدر ترجّعهم وتكمل، أو تستنى دفعة جديدة من الإدارة.'}</p>${st.skipped?`<button class="btn btn-ghost btn-sm" style="width:auto;margin-top:8px" data-mk-unskip="1"><i class="fa-solid fa-rotate-left"></i> رجّع المتخطيين</button>`:''}</div>`;
  }
  return `<section class="card" style="margin-bottom:14px">${head}${nextCard}
    <div style="margin-top:14px"><b style="font-size:13.5px">كل الليدز (${st.total})</b>
      <div style="margin-top:4px">${list.map((r,i)=>rowLine(r,i,code,!wait,waApp)).join('')}</div>
    </div></section>`;
}

// كارت مختصر للريدز على الرئيسية: أرقام وبس، والشغل نفسه في تاب «الليدز».
export function leadsSummaryHTML({rows=[],status='ready'}={}){
  const st=sheetStats(rows);
  const badge=status==='ready'?(st.left?`${st.left} فاضل`:'خلصت'):'—';
  const head=`<div class="row-between"><b style="font-size:14px"><i class="fa-solid fa-list-check" style="color:var(--teal)"></i> ليدزك</b><span class="badge-chip">${badge}</span></div>`;
  if(status==='loading')return `<section class="card" style="margin-bottom:14px">${head}<p style="font-size:12.5px;margin-top:8px">جاري تحميل ليدزك…</p></section>`;
  if(status==='error')return `<section class="card" style="margin-bottom:14px">${head}<div class="hint-box" style="margin-top:8px">تعذّر تحميل ليدزك. جرّب تحديث الصفحة.</div></section>`;
  if(!st.total)return `<section class="card" style="margin-bottom:14px">${head}<p style="font-size:12.5px;color:var(--ink-soft);margin:8px 0 0;line-height:1.9">الإدارة لسه ما نزّلتش ليدز على حسابك.</p><button class="btn btn-ghost btn-sm" style="width:auto;margin-top:10px" onclick="go('mk_leads')">افتح تاب الليدز</button></section>`;
  return `<section class="card" style="margin-bottom:14px">${head}
    <div style="display:flex;gap:8px;margin-top:10px">${counterBox(st.total,'كل الليدز')}${counterBox(st.sent,'اتبعت')}${counterBox(st.left,'فاضل')}</div>
    <button class="btn btn-primary" style="margin-top:12px" onclick="go('mk_leads')"><i class="fa-brands fa-whatsapp"></i> افتح ليدزك وكمّل</button></section>`;
}

// ===== شاشة الأدمن: متابعة المسوقين =====
export function adminSummary(marketers=[],sheets={}){
  return (Array.isArray(marketers)?marketers:[]).map(u=>{
    const id=u.id||u._id;
    const sheet=(sheets||{})[id]||{};
    const st=sheetStats(sheet.rows||[]);
    return {id,name:[u.firstName,u.lastName].filter(Boolean).join(' ').trim()||u.phone||'بدون اسم',code:u.referralCode||'',phone:u.phone||'',updatedAt:Number(sheet.updatedAt)||0,...st};
  });
}
export function sortByActivity(list=[]){
  return [...list].sort((a,b)=>b.sent-a.sent||b.lastSentAt-a.lastSentAt||String(a.name).localeCompare(String(b.name),'ar'));
}
export function filterEntries(list=[],filter='ALL'){
  const all=Array.isArray(list)?list:[];
  if(filter==='NONE')return all.filter(e=>e.sent===0);
  if(filter==='ACTIVE')return all.filter(e=>e.sent>0);
  return all;
}
export function adminListHTML({entries=[],filter='ALL',dataStatus='ready'}={}){
  const ready=dataStatus==='ready';
  const sorted=sortByActivity(filterEntries(entries,filter));
  const chips=[['ALL','الكل'],['ACTIVE','شغالين'],['NONE','لسه مابدأش']].map(([k,l])=>{
    const n=k==='ALL'?entries.length:filterEntries(entries,k).length;
    return `<button class="btn btn-sm ${filter===k?'btn-primary':'btn-ghost'}" style="width:auto" onclick="setMkLeadFilter('${k}')">${l} (${n})</button>`;
  }).join('');
  const note=ready?'':'<div class="hint-box" style="margin-bottom:12px">شيتات المسوقين مش متاحة للقراءة دلوقتي (محتاج قواعد v304 تتنشر). الأرقام مش هتتعرض لحد ما تشتغل — بدل ما نعرضها صفر.</div>';
  const body=sorted.length?sorted.map(e=>{
    const wa=motivateUrl(e.phone,e.name);
    return `<div class="card" style="margin-bottom:10px;cursor:pointer" onclick="openMkLeadDetail('${esc(e.id)}')">
      <div class="row-between"><b style="font-size:14px">${esc(e.name)}</b><span class="badge-chip">${ready?(e.sent?'شغال':'لسه مابدأش'):'الشيت مش متاح'}</span></div>
      <div style="font-size:11.5px;color:var(--ink-soft);margin:4px 0 8px">كود: <b>${esc(e.code)||'—'}</b></div>
      ${wa?`<a class="btn btn-sm mk-motivate" href="${esc(wa)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" aria-label="ابعت رسالة تحفيزية على واتساب لـ${esc(e.name)}" style="width:auto;display:inline-flex;align-items:center;gap:6px;margin-bottom:8px;background:#25D366;border-color:#25D366;color:#fff;text-decoration:none"><i class="fa-brands fa-whatsapp"></i> رسالة تحفيزية</a>`:''}
      <div style="display:flex;gap:8px">${counterBox(ready?e.total:'—','ليدز')}${counterBox(ready?e.sent:'—','اتبعت')}${counterBox(ready?e.left:'—','فاضل')}</div>
      <div style="font-size:11.5px;color:var(--ink-soft);margin-top:8px">آخر نشاط: ${ready?esc(fmtDay(e.lastSentAt)):'—'}</div>
      <div style="font-size:11.5px;color:var(--teal);margin-top:4px">اضغط تشوف ليدزه كلها ‹</div>
    </div>`;}).join(''):`<div class="card">مفيش مسوقين في الفلتر ده.</div>`;
  return `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${chips}</div>${note}${body}`;
}
export function adminDetailHTML(entry={},rows=[],dataStatus='ready'){
  const st=sheetStats(rows),ready=dataStatus==='ready';
  return `<div class="row-between"><b style="font-size:15px">${esc(entry.name||'')}</b><span class="badge-chip">${esc(entry.code)||'—'}</span></div>
    <div style="display:flex;gap:8px;margin:10px 0">${counterBox(ready?st.total:'—','ليدز')}${counterBox(ready?st.sent:'—','اتبعت')}${counterBox(ready?st.left:'—','فاضل')}</div>
    <div style="font-size:12px;color:var(--ink-soft)">آخر نشاط: ${ready?esc(fmtDay(st.lastSentAt)):'—'}</div>
    ${ready?'':'<div class="hint-box" style="margin-top:10px">شيت المسوق مش متاح للقراءة دلوقتي (محتاج قواعد v304 تتنشر). مش بنعرض صفر مكان بيانات مش مقروءة.</div>'}
    <button class="btn btn-primary btn-sm" style="width:auto;margin-top:10px" onclick="openMkLeadUpload('${esc(entry.id||'')}')"><i class="fa-solid fa-upload"></i> ارفع شيت / استبدل الشيت</button>
    <div style="margin-top:10px;max-height:52vh;overflow:auto">${(Array.isArray(rows)?rows:[]).map((r,i)=>`<div class="row-between" style="padding:8px 0;border-top:1px solid var(--line);gap:8px">
      <div style="min-width:0"><b style="font-size:13px">${esc(r.name||'بدون اسم')}</b><div style="font-size:11px;color:var(--ink-soft)">${esc([r.type,r.area].filter(Boolean).join(' · ')||'—')} · <span dir="ltr">+${esc(r.phone||'')}</span></div></div>
      <span class="badge-chip" style="white-space:nowrap">${r.sent?'تم ✓ '+(r.sentAt?esc(fmtDay(r.sentAt)):''):'لسه'}</span>
    </div>`).join('')||'<p style="font-size:12.5px">مفيش ليدز محفوظة للمسوق ده.</p>'}</div>`;
}

// شاشة رفع الشيت من ناحية الأدمن: لصق أو ملف CSV، وعدد الصفوف بيتعرض قبل الحفظ.
export function adminUploadHTML(entry={}){
  return `<div class="row-between"><b style="font-size:15px">شيت ليدز ${esc(entry.name||'')}</b><span class="badge-chip">${esc(entry.code)||'—'}</span></div>
    <p style="font-size:12px;color:var(--ink-soft);margin:6px 0 10px;line-height:1.9">الصق الصفوف من إكسل أو اختار ملف CSV. الأعمدة: الاسم، النوع، المنطقة، الرقم، الرسالة (الرسالة اختيارية). الصفوف اللي عندها نفس الرقم مش هتتكرر، وحالة «اتبعت» القديمة بتفضل زي ما هي.</p>
    <textarea id="mkLeadUpload" rows="7" dir="auto" style="width:100%;font-size:12px" placeholder="الاسم&#9;النوع&#9;المنطقة&#9;الرقم&#9;الرسالة"></textarea>
    <label style="display:block;font-size:12px;margin-top:10px">أو ملف CSV
      <input type="file" id="mkLeadFile" accept=".csv,.txt,text/csv,text/plain" style="margin-top:6px;font-size:12px;width:100%">
    </label>
    <div id="mkLeadCount" style="font-size:12px;color:var(--ink-soft);margin-top:10px">لسه مفيش صفوف. الصق الشيت أو اختار ملف الأول.</div>
    <button class="btn btn-primary" style="margin-top:10px" onclick="MkPubAdmin.save('${esc(entry.id||'')}')"><i class="fa-solid fa-check"></i> احفظ الشيت</button>
    <button class="btn btn-ghost" style="margin-top:8px" onclick="openMkLeadDetail('${esc(entry.id||'')}')">رجوع للتفاصيل</button>`;
}
