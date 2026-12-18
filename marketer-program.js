// Review build. Enable only after the owner publishes and verifies the reviewed rules.
export const MARKETER_PROGRAM = Object.freeze({enabled:true,version:1});
const DAY=86400000;
export const money=n=>Math.round((Number(n)||0)*100)/100;
export function inviteToken(uid){return btoa(uid).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');}
export function inviteOwner(token){try{const uid=atob(String(token||'').replaceAll('-','+').replaceAll('_','/'));return /^[A-Za-z0-9_-]{1,128}$/.test(uid)&&inviteToken(uid)===token?uid:null;}catch{return null;}}
export function candidateLink(uid,origin='https://3alababk.com'){return new URL('/register?team='+inviteToken(uid),origin).href;}
export function distinctJoins(rows,uid){return [...new Map(rows.filter(x=>x.inviterId===uid&&x.id!==uid&&x.emailVerified===true).map(x=>[x.id,x])).values()];}
export function directAppointment(){return {mode:'DIRECT',proofIds:[],reason:''};}
export function validatePeriod(p){if(!p||!Number.isFinite(p.startAt)||p.endAt!==p.startAt+7*DAY||!Number.isInteger(p.target)||p.target<1||p.target>1000)throw Error('المهلة لازم تكون 7 أيام، والهدف عدد صحيح من 1 لحد 1000');return p;}
export function weeklyProgress(period,subscriptions,uid,now=Date.now()){
 if(!period)return {count:0,target:5,bonus:0,state:'UNCONFIGURED',base:0};validatePeriod(period);
 const all=subscriptions.filter(s=>s.marketerId===uid&&s.status==='APPROVED'&&Number(s.price)>0&&s.grantedByAdmin!==true).sort((a,b)=>a.approvedAt-b.approvedAt||String(a.id||a._id).localeCompare(String(b.id||b._id)));
 const first=new Map();for(const s of all)if(!first.has(s.merchantId))first.set(s.merchantId,s);
 const current=all.filter(s=>s.approvedAt>=period.startAt&&s.approvedAt<period.endAt);
 const count=[...first.values()].filter(s=>s.approvedAt>=period.startAt&&s.approvedAt<period.endAt).length;
 const missing=current.some(s=>!Number.isFinite(s.marketerBasePercent)||!Number.isFinite(s.marketerBaseAmount)||!Number.isFinite(s.marketerAmount));
 const base=money(current.reduce((n,s)=>n+(s.marketerBaseAmount||0),0));
 // New-period commissions use base only. Historical subscriptions are never rewritten.
 const bonus=money(current.reduce((n,s)=>n+Math.max(0,money(Number(s.price)*Math.min(100,s.marketerBasePercent*1.5)/100)-(s.marketerAmount||0)),0));
 const state=now<period.startAt?'UPCOMING':missing?'REVIEW_REQUIRED':count<period.target?(now>=period.endAt?'MISSED':'LOCKED'):now<period.endAt?'ACHIEVED':'REVIEW';
 return {count,target:period.target,base,bonus,state,subscriptionIds:current.map(s=>s._id||s.id)};
}
export function incentiveCard(period,subscriptions,uid,credits=[],esc=x=>String(x),now=Date.now()){
 const p=weeklyProgress(period,subscriptions,uid,now),credited=credits.find(c=>c.periodId===period?.id&&c.marketerId===uid),labels={UNCONFIGURED:'لا توجد مهلة مفعلة',UPCOMING:'الفترة لم تبدأ',LOCKED:'مقفول حتى تحقيق الهدف',MISSED:'انتهت الفترة دون تحقيق الهدف',ACHIEVED:'تحقق الهدف، الإضافة آخر الفترة',REVIEW:'بانتظار تحقق إدارة الموقع',REVIEW_REQUIRED:'بيانات العمولة تحتاج مراجعة'};
 return `<section class="card program-card"><span class="badge-chip">حافز مهلة ٧ أيام · ×1.5</span><h3>${credited?'تمت إضافة الحافز':labels[p.state]}</h3><p>هدفك ${p.target} محلات مختلفة، كل واحد دفع اشتراك والإدارة اعتمدته.</p><b dir="ltr" style="display:block;text-align:right">${p.count} / ${p.target}</b><progress style="width:100%" max="${p.target}" value="${Math.min(p.count,p.target)}"></progress><p>فرق الحافز ${p.state==='REVIEW_REQUIRED'?'يحتاج مراجعة':money(credited?.amount??p.bonus)+' ج.م'}${credited?'':' · غير قابل للسحب الآن'}</p>${period?`<p style="font-size:12px">${esc(new Date(period.startAt).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}))} إلى ${esc(new Date(period.endAt).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}))} · القاهرة</p>`:''}<p style="font-size:12px">مهلتك بتبدأ من وقت تعيينك. العمولة الأساسية بتتضاف أول بأول، لكن فرق الحافز بيفضل مقفول لحد نهاية المهلة ومراجعة إدارة الموقع. مش بيتجمع مع زيادة الفضي أو الذهبي، والاشتراكات المجانية مش بتتحسب. الحافز المقفول مش داخل رصيد السحب. أي تجديد للمهلة لازم يكون بقرار مسجل من إدارة الموقع.</p></section>`;
}
export function candidateCard(uid,rows=[],esc=x=>String(x),ready=true){const n=distinctJoins(rows,uid).length,url=candidateLink(uid);return `<section class="card program-card"><h3>الترشح للتسويق</h3><p>شارك رابطك مع ناس مهتمة بالتسويق. إدارة الموقع بتراجع الطلبات وتعيّن المسوقين بنفسها، مفيش شرط عدد طلبات للتعيين.</p><b><span dir="ltr">${ready?n:'—'}</span> طلبات انضمام مؤكدة عبر رابطك</b><p>التعيين مش تلقائي، وبيتم بقرار من إدارة الموقع.</p><label>رابطك للترشيح</label><input dir="ltr" readonly value="${esc(url)}" style="width:100%"><p dir="ltr" style="overflow-wrap:anywhere;font-size:12px">${esc(url)}</p><button class="btn btn-primary" onclick="Program.copyInvite()">نسخ رابط الترشيح</button><p style="font-size:12px">حسابك مش بيتحسب، وأي حساب بيتحسب مرة واحدة. تأكيد البريد مش إثبات إن كل حساب وراه شخص مختلف.</p></section>`;}
export function appointmentCard(user,rows=[],esc=x=>String(x),ready=true){const id=user._id||user.id,n=distinctJoins(rows,id).length;return `<section class="card"><h3>تعيين ${esc(user.firstName||'العضو')} كمسوق</h3><p>التعيين مباشر بقرار من إدارة الموقع، من غير شرط طلبات انضمام ولا سبب استثناء.</p><p style="font-size:12px">طلبات انضمام مؤكدة عبر رابطه: <b dir="ltr">${ready?n:'—'}</b>، للمعلومة بس مش شرط للتعيين.</p><p style="font-size:12px">التعيين بيفتح له مهلة ٧ أيام زي أي مسوق جديد، ويسجّل له رصيد ٢٥٠ جنيه غير مفعّل. الأكواد والعمولات زي ما هي.</p><button class="btn btn-primary" onclick="Program.appoint('${esc(id)}')">تعيين كمسوق</button></section>`;}
