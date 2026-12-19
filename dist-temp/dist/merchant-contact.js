// الرد التلقائي للتاجر/مقدم الخدمة + التواصل عن طريق إدارة الموقع بس.
// العميل مبيشوفش رقم التاجر أبدًا. الأسئلة الجاهزة بتتعرض في صفحة النشاط، والتواصل الفعلي مع الإدارة.
export const MAX_ITEMS=6, Q_MAX=60, A_MAX=300, W_MAX=200;
export const STORE_TEMPLATES=['مواعيد الشغل إيه؟','بتوصلوا لحد فين؟','الدفع بيتم إزاي؟','الحد الأدنى للطلب كام؟'];
export const SERVICE_TEMPLATES=['الحجز بيتم إزاي؟','السعر كام؟','العنوان فين؟','مواعيد الشغل إيه؟'];
const s=(v,n)=>String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0,n);
// بينضّف أي قيمة جاية من Firestore. بيرجّع null لو مفيش رد تلقائي صالح.
export function cleanAutoReply(raw){
  if(!raw||typeof raw!=='object'||raw.enabled!==true) return null;
  const items=(Array.isArray(raw.items)?raw.items:[]).map(i=>({q:s(i&&i.q,Q_MAX),a:s(i&&i.a,A_MAX)})).filter(i=>i.q&&i.a).slice(0,MAX_ITEMS);
  const welcome=s(raw.welcome,W_MAX);
  return (welcome||items.length)?{enabled:true,welcome,items}:null;
}
// من الفورم لقيمة جاهزة للحفظ. enabled=false يحفظ الإعداد مقفول بدون مسح الأسئلة.
export function autoReplyFromForm({enabled,welcome,items}){
  const clean=(Array.isArray(items)?items:[]).map(i=>({q:s(i&&i.q,Q_MAX),a:s(i&&i.a,A_MAX)})).filter(i=>i.q&&i.a).slice(0,MAX_ITEMS);
  const w=s(welcome,W_MAX);
  if(enabled&&!w&&!clean.length) return {error:'اكتب رسالة ترحيب أو سؤال وإجابة على الأقل، أو اقفل الرد التلقائي.'};
  return {value:{enabled:!!enabled,welcome:w,items:clean}};
}
// واتساب إدارة الموقع بس. مفيش رقم تاجر في الرابط.
export function adminContactHref(supportDigits,m,customerName,topic){
  const d=String(supportDigits||'').replace(/\D/g,''); if(!d) return '';
  const who=s(customerName,40)||'عميل';
  const msg=`مرحبًا، أنا ${who}. عايز أتواصل مع "${s(m&&m.businessName,60)}" (كود ${s(m&&m.id,100)})${topic?` بخصوص: ${s(topic,80)}`:' بخصوص: '}`;
  return 'https://wa.me/'+d+'?text='+encodeURIComponent(msg);
}
// كارت العميل: ترحيب + أسئلة (details بدون JS) + زرار الإدارة.
export function customerCardHTML(m,{esc,supportDigits,customerName,isSvc,topic,merchantWa}){
  const ar=cleanAutoReply(m&&m.autoReply);
  const href=adminContactHref(supportDigits,m,customerName,topic);
  const noun=isSvc?'مقدم الخدمة':'التاجر';
  const qs=ar&&ar.items.length?`<div style="margin-top:10px">${ar.items.map(i=>`<details style="border-top:1px solid var(--line,#eee);padding:8px 0"><summary style="cursor:pointer;font-size:13.5px;font-weight:600">${esc(i.q)}</summary><p style="font-size:13px;line-height:1.8;margin:6px 0 0;color:var(--ink-soft)">${esc(i.a)}</p></details>`).join('')}</div>`:'';
  return `<div class="card" id="autoReplyCard" style="margin-bottom:14px"><b><i class="fa-solid fa-comments"></i> اسأل ${esc((m&&m.businessName)||noun)}</b>${ar&&ar.welcome?`<p style="font-size:13px;line-height:1.8;margin:8px 0 0">${esc(ar.welcome)}</p>`:''}${qs}
    <p style="font-size:12px;color:var(--ink-soft);margin:10px 0 6px;line-height:1.7">${merchantWa?`مالقيتش إجابتك؟ كلّم ${noun} على واتساب. رقمه مش بيتعرض.`:`لو محتاج حاجة تانية، التواصل بيتم عن طريق إدارة على بابك، وهي بتكلّم ${noun} وترجعلك.`}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${merchantWa&&m&&m.id?`<button type="button" class="btn btn-primary btn-sm" style="width:auto;display:inline-flex" onclick="contactMerchantWa('${esc(m.id)}')"><i class="fa-brands fa-whatsapp"></i> كلّم ${noun} على واتساب</button>`:''}${href?`<a class="btn ${merchantWa?'btn-ghost':'btn-primary'} btn-sm" style="width:auto;display:inline-flex" href="${esc(href)}" target="_blank" rel="noopener"><i class="fa-solid fa-headset"></i> كلّم إدارة على بابك</a>`:(merchantWa?'':`<p class="hint-box" style="margin:0">التواصل مع الإدارة مش متاح دلوقتي.</p>`)}</div>
    </div>`;
}
// للمقارنة قبل الحفظ: نفس شكل القيمة المحفوظة
export const cleanForCompare=r=>r&&typeof r==='object'?{enabled:r.enabled===true,welcome:s(r.welcome,W_MAX),items:(Array.isArray(r.items)?r.items:[]).map(i=>({q:s(i&&i.q,Q_MAX),a:s(i&&i.a,A_MAX)})).filter(i=>i.q&&i.a).slice(0,MAX_ITEMS)}:null;
// شاشة التاجر: بتتحط قبل زرار الحفظ. الحقول arOn/arWel/arQ0..5/arA0..5.
export function editorHTML(m,esc,isSvc){
  const r=cleanForCompare(m&&m.autoReply)||{enabled:false,welcome:'',items:[]};
  const tpl=isSvc?SERVICE_TEMPLATES:STORE_TEMPLATES;
  const rows=Array.from({length:MAX_ITEMS},(_,i)=>{const it=r.items[i]||{q:'',a:''};return `<div style="border-top:1px solid var(--line,#eee);padding:8px 0"><input id="arQ${i}" maxlength="${Q_MAX}" value="${esc(it.q)}" placeholder="سؤال ${i+1} (اختياري)" data-tpl="${esc(tpl[i]||'')}"><textarea id="arA${i}" maxlength="${A_MAX}" rows="2" placeholder="الإجابة" style="margin-top:6px">${esc(it.a)}</textarea></div>`;}).join('');
  return `<div class="card" style="margin:10px 0"><b><i class="fa-solid fa-comments"></i> الرد التلقائي للعملاء</b>
    <p style="font-size:12px;color:var(--ink-soft);margin:6px 0 10px;line-height:1.7">العميل بيشوف رسالة ترحيبك وأسئلتك قبل ما يتواصل مع الإدارة. الكلام ده ظاهر لأي عميل مسجل، فما تكتبش فيه أرقام أو بيانات خاصة.</p>
    <div class="field"><label>الرد التلقائي</label><select id="arOn"><option value="0" ${r.enabled?'':'selected'}>مقفول</option><option value="1" ${r.enabled?'selected':''}>شغال</option></select></div>
    <div class="field"><label>رسالة الترحيب</label><textarea id="arWel" maxlength="${W_MAX}" rows="2" placeholder="أهلًا بيك! اسأل عن أي حاجة تحت">${esc(r.welcome)}</textarea></div>
    <button type="button" class="btn btn-ghost btn-sm" style="width:auto;margin-bottom:6px" onclick="arFillTemplates()">حط أسئلة مقترحة</button>${rows}</div>`;
}
export function readEditor(doc){
  const v=id=>{const e=doc.getElementById(id);return e?e.value:'';};
  return {enabled:v('arOn')==='1',welcome:v('arWel'),items:Array.from({length:MAX_ITEMS},(_,i)=>({q:v('arQ'+i),a:v('arA'+i)}))};
}
export function fillTemplates(doc){
  for(let i=0;i<MAX_ITEMS;i++){const q=doc.getElementById('arQ'+i); if(q&&!q.value.trim()&&q.dataset.tpl) q.value=q.dataset.tpl;}
}
// نفس الترحيب والأسئلة بدون كارت الإدارة (صفحة الزائر ليها زرارها الخاص)
export function autoReplyHTML(m,esc){
  const ar=cleanAutoReply(m&&m.autoReply); if(!ar) return '';
  return `${ar.welcome?`<p style="font-size:14px;line-height:1.8">${esc(ar.welcome)}</p>`:''}${ar.items.map(i=>`<details style="border-top:1px solid #eee;padding:8px 0"><summary style="cursor:pointer;font-weight:700">${esc(i.q)}</summary><p style="line-height:1.8;margin:6px 0 0">${esc(i.a)}</p></details>`).join('')}`;
}
