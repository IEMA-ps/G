// سجل الزبون الجاي المحل من غير حساب: اسم + تليفون، بيتحفظ في queueWalkIns
// (صاحب المحل والمدير بس اللي بيشوفوه — الزبون والزائر والحلاق ميشوفوهوش).
export const KEYS=['shopId','chairId','name','phone','by','at','updatedAt'];

// تطبيع رقم الموبايل المصري: 01xxxxxxxxx / +201xxxxxxxxx / 201xxxxxxxxx / 00201...
// بيرجّع 201xxxxxxxxx أو '' لو الرقم مش صح.
export function normPhone(raw){
  let d=String(raw==null?'':raw).replace(/[^\d+]/g,'');
  d=d.replace(/^\+/,'');
  if(d.startsWith('0020')) d=d.slice(4);
  else if(d.startsWith('20')) d=d.slice(2);
  if(d.startsWith('0')) d=d.slice(1);
  if(!/^1[0125]\d{8}$/.test(d)) return '';
  return '20'+d;
}

export function normName(raw){
  const s=String(raw==null?'':raw).replace(/\s+/g,' ').trim();
  return s.slice(0,60);
}

// تحقق كامل قبل الحفظ: الاسم والتليفون مطلوبين.
export function validate(input){
  const name=normName(input&&input.name);
  const phone=normPhone(input&&input.phone);
  if(name.length<2) return {ok:false,field:'name',error:'اكتب اسم الزبون (حرفين على الأقل).'};
  if(!phone) return {ok:false,field:'phone',error:'رقم الموبايل مش صح. اكتبه 01xxxxxxxxx.'};
  return {ok:true,name,phone};
}

// مستند الزبون الجاي: مفاتيح محدودة وبس.
export function walkInDoc({shopId,chairId,name,phone,by,now}){
  return {shopId:String(shopId||''),chairId:String(chairId||''),name:normName(name),phone:normPhone(phone),by:String(by||''),at:Number(now)||0,updatedAt:Number(now)||0};
}

// عرض الرقم لصاحب المحل/المدير بس. أي حد تاني بيرجع ''.
export function phoneFor(canManage,rec){
  if(!canManage||!rec||!rec.phone) return '';
  const p=normPhone(rec.phone);
  if(!p) return '';
  return '0'+p.slice(2); // 01xxxxxxxxx للعرض
}

// رقم واتساب جاهز للّينك (بدون +)، بيتستخدم لما الإسلام يوافق على زرار الإرسال.
export function waNumber(rec){ return normPhone(rec&&rec.phone); }

// رسالة الواتساب الجاهزة — النص كله هنا في مكان واحد عشان يتعدّل بسهولة.
export const WA_TEMPLATE=({name,shop,barber})=>`أهلاً يا ${String(name||'').trim()||'بابا'}، دورك قرب في ${String(shop||'').trim()||'المحل'}${String(barber||'').trim()?' مع '+String(barber).trim():''} — تعالى. وسجّل في على بابك عشان تعرف محلات منطقتك: https://3alababk.com`;

// لينك واتساب (بدون أي إرسال أوتوماتيك ولا API). لو الرقم مش على واتساب، واتساب نفسه هو اللي هيقول.
export function waLink({phone,name,shop,barber}){
  const p=normPhone(phone);
  if(!p) return '';
  return 'https://wa.me/'+p+'?text='+encodeURIComponent(WA_TEMPLATE({name,shop,barber}));
}

// ===== دعوة التسجيل: دعوة واحدة لكل رقم =====
// بنخزّن تاريخ آخر دعوة على مستند الزبون نفسه، والشاشة بتعرض مين اتبعتله ومين لسه.
export const INVITE_FIELDS=['lastInviteAt','lastInviteBy'];
export function inviteState(rec){ return rec&&Number(rec.lastInviteAt)>0?'sent':'new'; }
export function canInvite(rec){ return inviteState(rec)==='new'; }
export function invitePatch(by,now){ const t=Number(now)||0; return {lastInviteAt:t,lastInviteBy:String(by||''),updatedAt:t}; }
