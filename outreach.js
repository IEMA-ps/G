// Admin page "التواصل مع التجار": a pasted list, one wa.me button per row. Nothing is sent by the app.
// The list, the message and the "sent" marks live only in this browser (localStorage), never on the server.
export const KEYS={list:'outreach:list',tpl:'outreach:tpl',sent:'outreach:sent'};
export const DEFAULT_TEMPLATE='أهلاً {الاسم} 👋\nمعاك على بابك (3alababk.com). بنقدم لمحلك أو خدمتك اختيار من اتنين:\n1) شهر تجربة مجاني.\n2) 3 شهور تجربة برسوم خدمة 250 جنيه للمدة كلها.\nالتفعيل بيتم بعد التواصل معانا. لو مهتم ابعتلي هنا وهبدأ معاك.';
const AR_DIGITS='٠١٢٣٤٥٦٧٨٩';
const latin=s=>String(s??'').replace(/[٠-٩]/g,d=>String(AR_DIGITS.indexOf(d)));
// Egyptian mobile numbers only. Returns the international form without "+", or '' when it does not look valid.
export function normalizePhone(raw){
  let d=latin(raw).replace(/[^\d+]/g,'');
  if(d.startsWith('+'))d=d.slice(1);
  if(d.startsWith('00'))d=d.slice(2);
  if(/^20(1[0125]\d{8})$/.test(d))return d;
  if(/^0(1[0125]\d{8})$/.test(d))return '2'+d;
  if(/^1[0125]\d{8}$/.test(d))return '20'+d;
  return '';
}
// One merchant per line: "name, phone" (comma, Arabic comma, semicolon, tab or dash). Phone alone is allowed.
export function parseList(text){
  const rows=[],bad=[],seen=new Set();
  String(text??'').split(/\r?\n/).forEach((line,i)=>{
    const t=line.trim();if(!t)return;
    const m=t.match(/^(.*?)[\s]*[,،;\t]+[\s]*([+\d٠-٩][\d٠-٩\s\-+]*)$/)||t.match(/^(.*?)\s+-\s+([+\d٠-٩][\d٠-٩\s\-+]*)$/)||t.match(/^()([+\d٠-٩][\d٠-٩\s\-+]*)$/);
    const phone=m?normalizePhone(m[2]):'';
    if(!phone){bad.push({line:i+1,text:t});return;}
    if(seen.has(phone))return;seen.add(phone);
    rows.push({name:m[1].trim(),phone});
  });
  return {rows,bad};
}
export function renderMessage(template,name){
  const n=String(name||'').trim()||'حضرتك';
  return String(template||'').replaceAll('{الاسم}',n);
}
export const waUrl=(phone,msg)=>`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
export function load(storage){
  const get=(k,d)=>{try{const v=storage.getItem(k);return v==null?d:v;}catch{return d;}};
  let sent=[];try{const x=JSON.parse(get(KEYS.sent,'[]'));if(Array.isArray(x))sent=x.filter(p=>typeof p==='string');}catch{}
  return {list:get(KEYS.list,''),tpl:get(KEYS.tpl,DEFAULT_TEMPLATE),sent};
}
export function save(storage,key,value){try{storage.setItem(KEYS[key],typeof value==='string'?value:JSON.stringify(value));return true;}catch{return false;}}
export function pageHTML(st,esc){
  const {rows,bad}=parseList(st.list),sent=new Set(st.sent||[]);
  const list=rows.map(r=>{const done=sent.has(r.phone);return `<div class="row-between outreach-row" style="padding:10px 0;border-top:1px solid var(--line,#eee);gap:8px"><div style="min-width:0"><b style="font-size:14px">${esc(r.name||'بدون اسم')}</b><div dir="ltr" style="font-size:12px;color:var(--ink-soft);text-align:right">+${esc(r.phone)}</div></div><a class="btn ${done?'btn-ghost':'btn-primary'} btn-sm" style="width:auto;text-decoration:none;white-space:nowrap" target="_blank" rel="noopener" href="${waUrl(r.phone,renderMessage(st.tpl,r.name))}" onclick="Outreach.mark('${esc(r.phone)}')"><i class="fa-brands fa-whatsapp"></i> ${done?'ابعت تاني':'ابعت'}</a></div>`;}).join('');
  return `<section class="card" style="margin-bottom:14px"><b>الرسالة</b><p style="font-size:12px;color:var(--ink-soft);margin:4px 0 8px">اكتب {الاسم} وهيتبدل باسم التاجر. الرسالة دي مؤقتة وتقدر تعدلها.</p><textarea id="outTpl" rows="7" style="width:100%" oninput="Outreach.saveTpl(this.value)">${esc(st.tpl)}</textarea><button class="btn btn-ghost btn-sm" style="width:auto;margin-top:6px" onclick="Outreach.resetTpl()">رجّع الرسالة الأولى</button></section>
<section class="card" style="margin-bottom:14px"><b>قايمة التجار</b><p style="font-size:12px;color:var(--ink-soft);margin:4px 0 8px">سطر لكل تاجر: الاسم، الرقم (مثال: محل النور، 01012345678). القايمة بتتحفظ على الجهاز ده بس ومش بتترفع على السيرفر.</p><textarea id="outList" rows="6" dir="auto" style="width:100%" oninput="Outreach.saveList(this.value)">${esc(st.list)}</textarea>${bad.length?`<p style="font-size:12px;color:var(--danger);margin-top:6px">أرقام غير صحيحة (اتجاهلت): ${bad.map(b=>'سطر '+b.line).join('، ')}</p>`:''}</section>
<section class="card"><div class="row-between"><b>${rows.length} تاجر</b>${rows.length?`<span style="font-size:12px;color:var(--ink-soft)">اتبعت ${rows.filter(r=>sent.has(r.phone)).length}</span>`:''}</div>${list||'<div style="font-size:12.5px;color:var(--ink-soft);margin-top:8px">القايمة فاضية.</div>'}${rows.length?`<button class="btn btn-ghost btn-sm" style="width:auto;margin-top:10px" onclick="Outreach.clearSent()">صفّر علامات "اتبعت"</button>`:''}<p style="font-size:11.5px;color:var(--ink-soft);margin-top:10px">الزرار بيفتح واتساب برسالة جاهزة وأنت اللي بتدوس إرسال. الصفحة مش بتبعت حاجة لوحدها.</p></section>`;
}
