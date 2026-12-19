// «تجربة شهر» مرة واحدة لكل متجر.
// السجل هو مستندات subscriptions بتاعة المتجر نفسه (approved فقط = استفاد فعلًا).
// القرار النهائي يفضل للإدارة: الدالة دي بتمنع الطلب من شاشة التاجر، ومش بتلمس مسار تفعيل الإدارة.
export const TRIAL_MESSAGE = 'التجربة المجانية متاحة مرة واحدة لكل متجر. متجرك استفاد منها قبل كده، فمش هينفع تطلبها تاني — لو محتاج تفعيل كلّم الإدارة.';

export function isTrialPlan(p){
  if(!p) return false;
  const name = String(p.name || p.planName || '');
  const price = Number(p.price);
  const months = Number(p.months);
  // باقة مجانية لمدة شهر باسم فيه «تجرب» — أيا كانت صيغة التاء
  return price === 0 && months === 1 && /تجرب/.test(name);
}

const norm = n => String(n||'').trim().replace(/\s+/g,' ').replace(/ة/g,'ه').toLowerCase();

function trialKeys(plans){
  const ids = new Set(), names = new Set();
  for(const p of plans || []){
    if(!isTrialPlan(p)) continue;
    const id = String(p._id || p.id || '');
    if(id) ids.add(id);
    const name = norm(p.name);
    if(name) names.add(name);
  }
  return { ids, names };
}

// استفاد من التجربة قبل كده؟
export function trialUsed(subs, plans){
  const { ids, names } = trialKeys(plans);
  for(const s of subs || []){
    if(!s || String(s.status || '') !== 'APPROVED') continue;
    if(ids.has(String(s.planId || ''))) return true;
    if(names.has(norm(s.planName))) return true;
  }
  return false;
}

// معرّف ثابت لطلب التجربة: مستند واحد لكل متجر، فمستحيل يبقى فيه طلبين تجربة في نفس الوقت.
export const trialDocId = merchantId => 'sub_trial_' + String(merchantId || '');

// قرار الطلب حسب حالة المستند الثابت: PENDING/APPROVED يمنعوا، REJECTED يسمح بطلب جديد.
export function requestState(existing){
  const st = String((existing && existing.status) || '');
  if(st === 'PENDING') return 'pending';
  if(st === 'APPROVED') return 'used';
  return 'free';
}

// هل نمنع التاجر من طلب الباقة دي؟
export function blocked(plan, subs, plans){
  if(!isTrialPlan(plan)) return false;
  if(trialUsed(subs, plans)) return true;
  // مطابقة مباشرة بالاسم على الباقة المطلوبة (لو قايمة الباقات مش محمّلة)
  const want = norm(plan.name || plan.planName);
  return (subs || []).some(x => x && String(x.status || '') === 'APPROVED' && norm(x.planName) === want);
}
