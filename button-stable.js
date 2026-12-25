// زر مايتحركش من مكانه وهو شغال: بنحجز عرضه الحالي قبل ما النص يتغيّر لحالة «جاري…»،
// فالصف اللي حواليه مايتحركش والنص الطويل مايكسرش الشكل. بنرجّع دالة ترجّع الزر زي ما كان.
export function busyButton(btn, label){
  const noop = () => {};
  if(!btn) return noop;
  const width = Math.ceil(btn.getBoundingClientRect().width || 0);
  if(width > 0 && !btn.style.minWidth) btn.style.minWidth = width + 'px';
  const prev = btn.dataset.idleLabel != null ? btn.dataset.idleLabel : btn.textContent;
  btn.dataset.idleLabel = prev;
  btn.disabled = true;
  btn.setAttribute('aria-busy', 'true');
  if(label) btn.textContent = label;
  return () => {
    btn.textContent = prev;
    delete btn.dataset.idleLabel;
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    btn.style.minWidth = '';
  };
}
