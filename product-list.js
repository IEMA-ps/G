// كارت المنتج في الشبكة: صورة، شارة خصم من السعر القديم الحقيقي، شارة «جديد» لو المنتج اتضاف فعلًا قريب،
// اسم وسعر واضحين، وزرار «أضف للسلة» بعرض الكارت (من غير عدّاد كمية على الكارت — الكمية بتتظبط من السلة).
const FALLBACK_ICON='🛒';
const NEW_DAYS=14;
export function escapeText(s){return s==null?'':String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function productIcon(category){return (category&&category.iconEmoji)||FALLBACK_ICON;}

// نسبة الخصم: من oldPrice الحقيقي مقابل السعر اللي الزبون بيدفعه دلوقتي (بما فيه عرض محدود).
export function discountPercentOf(p,now){
  if(!p) return 0;
  const t=Number(now)||Date.now();
  const price=Number(p.price)||0;
  const flash=Number(p.flashPrice)||0, ends=Number(p.flashEndsAt)||0;
  const cur=(flash>0&&flash<price&&ends>t)?flash:price;
  const old=Number(p.oldPrice)||0;
  if(old>cur&&cur>0) return Math.round(((old-cur)/old)*100);
  return 0;
}

// «جديد» بتظهر بس لما يبقى فيه تاريخ إضافة حقيقي (createdAt) داخل آخر ١٤ يوم.
export function isNewProduct(p,now){
  if(!p) return false;
  const t=Number(now)||Date.now(), made=Number(p.createdAt)||0;
  if(!made||made>t) return false;
  return (t-made)<=NEW_DAYS*86400000;
}

export function badgesOf(p,now){
  const t=Number(now)||Date.now();
  const parts=[];
  const d=discountPercentOf(p,t);
  if(d>0) parts.push(`<span class="pl-badge pl-badge-disc">خصم ${d}٪</span>`);
  if(isNewProduct(p,t)) parts.push('<span class="pl-badge pl-badge-new">جديد</span>');
  return parts.join('');
}

export function productRow({p,category,qty=0,priceHtml,badge='',now}){
 const t=Number(now)||Date.now();
 const out=!p.isActive||!(Number(p.stock)>0), id=escapeText(p.id), icon=productIcon(category);
 const unit=p.unit?`<span class="pl-unit">${escapeText(p.unit)}</span>`:'';
 const inCart=Number(qty)>0?`<span class="pl-incart">في سلتك: ${Number(qty)}</span>`:'';
 const lead=p.imageUrl?`<img class="pl-big" src="${escapeText(p.imageUrl)}" alt="" loading="lazy">`:`<span class="pl-icon" aria-hidden="true">${escapeText(icon)}</span>`;
 const act=out?`<span class="pl-out">غير متوفر حاليًا</span>`
  :`<button type="button" class="pl-addbtn" aria-label="أضف ${escapeText(p.title)} للسلة" onclick="addToCart('${id}')"><i class="fa-solid fa-cart-plus" aria-hidden="true"></i> أضف للسلة</button>`;
 return `<article class="pl-row${out?' pl-off':''}${p.imageUrl?' pl-large':''}">`
  +`<div class="pl-shot">${lead}<div class="pl-badges">${badgesOf(p,t)}${badge}</div></div>`
  +`<div class="pl-main" onclick="openProduct('${id}')"><h3 class="pl-title">${escapeText(p.title)}</h3><div class="pl-meta"><span class="pl-price">${priceHtml}</span>${unit}</div>${inCart}</div>`
  +act+`</article>`;
}
