// تعليم الحضور بضغطة واحدة: بيملا اللي لسه محدش سجّله بس، ومش بيلمس أي حد متسجل.
// بيشتغل على شكلين من السجلات: الأكاديمية (true/false) والمدرس ('PRESENT'/'LATE'/'ABSENT').
export const PRESENT='PRESENT';

// فاضي = مفيش قيمة متسجلة (undefined للأكاديمية، '' للمدرس)
export function isBlank(v){ return v===undefined||v===null||v===''; }

// الأسماء اللي لسه من غير تسجيل، بترتيب القائمة اللي جاية
export function unmarkedIds(records, ids){
  const rec=records||{};
  return (ids||[]).filter(id=>!!id&&isBlank(rec[id]));
}

// نسخة جديدة من السجلات بعد ما نعلّم الفاضل بس
export function fillUnmarked(records, ids, status=PRESENT){
  const out={...(records||{})};
  for(const id of unmarkedIds(out,ids)) out[id]=status;
  return out;
}

// عدد المتسجلين فعلاً من قائمة (مش بنحسب الفاضي)
export function markedCount(records, ids){
  const rec=records||{};
  return (ids||[]).filter(id=>!!id&&!isBlank(rec[id])).length;
}

// تقسيم قائمة لمجموعات (باتش فايرستور أقصاه ٥٠٠ عملية)
export function chunk(list, size=400){
  const out=[], n=Math.max(1,Number(size)||400), src=(list||[]).slice();
  for(let i=0;i<src.length;i+=n) out.push(src.slice(i,i+n));
  return out;
}

// نص الزرار: حضر الكل (٥ فاضل)
export function quickLabel(count){
  const n=Number(count)||0;
  if(n<=0) return 'حضر الكل';
  return `حضر الكل (${n} فاضل)`;
}

// رسالة بعد التعليم
export function markedText(count){
  const n=Number(count)||0;
  return n>0?`اتعلّم ${n} حاضر`:'كله متسجل';
}
