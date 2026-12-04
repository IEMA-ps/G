// مساعد الأسئلة السريعة في صفحة المتجر: أزرار جاهزة بس، والإجابات من بيانات الموقع الحقيقية.
// من غير ذكاء اصطناعي ومن غير أي رقم مش متأكدين منه.
export const MAX_PRODUCTS=12, MAX_ORDERS=3;
const money=n=>{const v=Math.round(Number(n)*100)/100;return (Number.isInteger(v)?String(v):v.toFixed(2))+' ج';};
export const isNum=n=>n!==null&&n!==undefined&&n!==''&&Number.isFinite(Number(n))&&Number(n)>=0;
// الأسئلة المتاحة (الترتيب هو ترتيب الأزرار)
export const KINDS=[['price','السعر كام؟','fa-tag'],['stock','متاح؟','fa-box'],['fee','التوصيل بكام؟','fa-motorcycle'],['order','أوردري فين؟','fa-receipt']];
export function priceAnswer(p,price){
  if(!p||!isNum(price)) return 'السعر مش متاح دلوقتي. هيظهر في صفحة المنتج.';
  return `${p.title}: ${money(price)}`+(price<Number(p.price)?` (بدل ${money(p.price)})`:'');
}
export function stockAnswer(p){
  if(!p) return 'المنتج مش متاح دلوقتي.';
  if(p.isActive===false||!(Number(p.stock)>0)) return `${p.title}: خلص دلوقتي.`;
  return `${p.title}: متاح.`;
}
// رسوم التوصيل لطلب من متجر واحد. لو الرقم مش مؤكد مفيش رقم يتعرض.
export function feeAnswer(baseFee){
  const note='لو طلبت من أكتر من متجر مع بعض أو معاك اشتراك توصيل، الخصم بيتحسب والرقم النهائي بيظهر في السلة قبل التأكيد.';
  if(!isNum(baseFee)) return 'رسوم التوصيل بتظهر في السلة قبل ما تأكد الطلب.';
  return (Number(baseFee)===0?'التوصيل لطلب من المتجر ده لوحده: مجاني. ':`رسوم التوصيل لطلب من المتجر ده لوحده: ${money(baseFee)}. `)+note;
}
export function ordersView(orders,labels){
  const list=(Array.isArray(orders)?orders:[]).slice(0,MAX_ORDERS).map(o=>({id:String(o.id||''),label:(labels&&labels[o.status]&&labels[o.status].label)||'جاري المتابعة',total:o.total})).filter(o=>o.id);
  return list;
}
export function panelHTML({esc,products,orders,labels,baseFee,state}){
  const st=state||{};
  const btns=KINDS.map(([k,t,ic])=>`<button class="btn ${st.kind===k?'btn-primary':'btn-ghost'} btn-sm" style="width:auto;padding:8px 12px" onclick="qaAsk('${k}')"><i class="fa-solid ${ic}"></i> ${esc(t)}</button>`).join('');
  let body='';
  const prods=(products||[]).slice(0,MAX_PRODUCTS);
  if(st.kind==='price'||st.kind==='stock'){
    if(!prods.length) body='<p class="qa-a">مفيش منتجات معروضة دلوقتي.</p>';
    else{
      body=`<div class="qa-chips" style="display:flex;gap:6px;flex-wrap:wrap">${prods.map(p=>`<button class="btn ${st.pid===p.id?'btn-primary':'btn-ghost'} btn-sm" style="width:auto;padding:6px 10px;font-size:12px" onclick="qaPick('${esc(p.id)}')">${esc(p.title)}</button>`).join('')}</div>`;
      const p=prods.find(x=>x.id===st.pid);
      if(p) body+=`<p class="qa-a">${esc(st.kind==='price'?priceAnswer(p,p._eff):stockAnswer(p))}</p>`;
      else body+='<p class="qa-h">اختار المنتج</p>';
    }
  }else if(st.kind==='fee') body=`<p class="qa-a">${esc(feeAnswer(baseFee))}</p>`;
  else if(st.kind==='order'){
    const l=ordersView(orders,labels);
    body=l.length?l.map(o=>`<div class="row-between qa-o"><span><b>#${esc(o.id)}</b> · ${esc(o.label)}</span><button class="btn btn-ghost btn-sm" style="width:auto" onclick="openOrderDetail('${esc(o.id)}')">تتبع</button></div>`).join(''):'<p class="qa-a">مفيش أوردرات لسه.</p>';
  }
  return `<div class="card" id="qaPanel" style="margin-bottom:14px"><b style="font-size:14px"><i class="fa-solid fa-comments" style="color:var(--teal)"></i> اسأل بسرعة</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${btns}</div>${body?`<div style="margin-top:10px;font-size:13px;line-height:1.8">${body}</div>`:''}</div>`;
}
