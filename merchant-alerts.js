// تنبيهات الطلبات للتاجر: بطاقة الحالة في لوحة المتجر (تليجرام + إشعارات المتصفح).
// منطق صافي + HTML بس. النداءات الشبكية (linkStatus/pushEnv) في index.html، والتبليغ نفسه في telegram-notify.js عبر الWorker.
// التكلفة صفر: نفس الـWorker الموجود بيبعت تليجرام + Web Push، مفيش أي خدمة مدفوعة.

export function statusText(v){
  return v===true ? 'شغال' : v===false ? 'مقفول' : 'بيتحمّل…';
}
// مفيش أي قناة شغالة: التاجر مش هيعرف بالطلب لو التطبيق مقفول.
export function needsSetup(st){
  const s=st||{};
  return s.tg===false && s.push===false;
}
const color=v=>v===true?'var(--teal)':v===false?'var(--danger)':'var(--ink-soft)';

export function cardHTML(st,esc){
  const s=st||{}, e=esc||String;
  const row=(icon,label,v,hint)=>{
    const ok=v===true;
    return `<div class="row-between" style="padding:9px 0;border-top:1px solid var(--line,#eee);gap:8px">`
      +`<span style="font-size:13px"><i class="${icon}" style="color:var(--teal);margin-left:6px"></i>${e(label)}`
      +(hint?`<span style="display:block;font-size:11.5px;color:var(--ink-soft)">${e(hint)}</span>`:'')
      +`</span>`
      +`<span style="display:flex;gap:8px;align-items:center;white-space:nowrap">`
      +`<b style="font-size:12.5px;color:${color(v)}">${e(statusText(v))}</b>`
      +`<button class="btn btn-ghost btn-sm" style="width:auto" onclick="openTelegramLink('merchant')">${ok?'تعديل':'شغّله'}</button>`
      +`</span></div>`;
  };
  return `<div class="card" style="margin-bottom:14px">`
    +`<h3 style="margin:0 0 4px"><i class="fa-solid fa-bell"></i> تنبيهات الطلبات</h3>`
    +`<p style="font-size:12.5px;line-height:1.8;color:var(--ink-soft);margin:0 0 4px">عشان تعرف إن فيه طلب جديد وانت مش فاتح التطبيق.</p>`
    +row('fa-brands fa-telegram','تليجرام',s.tg,'رسالة على تليجرام في نفس لحظة الطلب')
    +row('fa-solid fa-bell','إشعارات المتصفح على الجهاز ده',s.push,'إشعار على الموبايل أو الكمبيوتر حتى لو الموقع مقفول')
    +(needsSetup(s)?`<p style="font-size:12.5px;color:var(--danger);margin:8px 0 0">مفيش أي تنبيه شغال دلوقتي. لو التطبيق مقفول مش هتعرف إن فيه طلب.</p>`:'')
    +`</div>`;
}
