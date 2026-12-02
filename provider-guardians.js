// «دفتر الأهل» للمدرّس: أرقام أولياء الأمور لوحدهم، مربوطة بالطلاب.
// المحتوى في مجموعة providerGuardians. البيانات بتشوفها صاحب النشاط والإدارة بس.
import {waNumber, normPhone, phoneOk} from '/provider-students.js?v=stu-3';

export const RELATIONS=['والد','والدة','ولي أمر','أخرى'];
export const MAX_NAME=60, MAX_NOTE=200, MAX_STUDENTS=20;
export const relationOf=r=>RELATIONS.includes(String(r||'').trim())?String(r).trim():'ولي أمر';

// مستند ولي الأمر: اسم + صلة + رقم + الطلاب المربوطين بيه + ملاحظة
export function buildGuardianDoc({ownerId,name,relation,phone,studentIds,note},uid){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  const nm=String(name||'').trim().replace(/\s+/g,' ');
  if(nm.length<2) return {ok:false,error:'اكتب اسم ولي الأمر'};
  if(nm.length>MAX_NAME) return {ok:false,error:'الاسم أطول من '+MAX_NAME+' حرف'};
  const ph=normPhone(phone);
  if(!ph) return {ok:false,error:'اكتب رقم الموبايل'};
  if(!phoneOk(ph)) return {ok:false,error:'رقم الموبايل مش صحيح'};
  const nt=String(note||'').trim();
  if(nt.length>MAX_NOTE) return {ok:false,error:'الملاحظة أطول من '+MAX_NOTE+' حرف'};
  const ids=[...new Set((Array.isArray(studentIds)?studentIds:[]).map(x=>String(x||'').trim()).filter(Boolean))];
  if(ids.length>MAX_STUDENTS) return {ok:false,error:'مرتبط بأكثر من '+MAX_STUDENTS+' طالب'};
  return {ok:true,data:{ownerId:String(ownerId),name:nm,relation:relationOf(relation),phone:ph,studentIds:ids,note:nt,createdBy:String(uid||'')}};
}

// مفتاح التكرار: نفس الرقم = نفس ولي الأمر
export const guardianKey=g=>{ const p=waNumber(g&&g.phone); return p?'p:'+p:'n:'+String((g&&g.name)||'').trim(); };
export const isDuplicate=(rows,candidate)=>((rows||[]).some(r=>r&&r.id!==candidate.id&&guardianKey(r)===guardianKey(candidate)));

// بحث بالاسم أو الرقم أو صلة القرابة
export function searchGuardians(rows,q){
  const t=String(q||'').trim().toLowerCase();
  const list=(rows||[]).filter(Boolean);
  if(!t) return list;
  const digits=t.replace(/\D/g,'');
  return list.filter(r=>String(r.name||'').toLowerCase().includes(t)
    || (digits&&String(r.phone||'').includes(digits))
    || String(r.relation||'').toLowerCase().includes(t));
}

// ترتيب ثابت: الاسم الأبجدي
export const sortGuardians=rows=>(rows||[]).filter(Boolean).slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));

// كل أولياء أمور طالب معيّن
export const guardiansOfStudent=(rows,sid)=>(rows||[]).filter(r=>r&&Array.isArray(r.studentIds)&&r.studentIds.includes(String(sid||'')));

// أسماء الطلاب المربوطين (عشان تظهر جنب الرقم من غير ما تحتاج تفتح الطالب)
export function studentNames(ids,students){
  const map={}; for(const s of (students||[])) if(s&&s.id) map[s.id]=s.name||'';
  return (Array.isArray(ids)?ids:[]).map(id=>map[id]).filter(Boolean);
}

export const waLink=phone=>{ const n=waNumber(phone); return n?'https://wa.me/'+n:''; };
export const telLink=phone=>{ const n=normPhone(phone); return n?'tel:'+n:''; };

// نص جاهز للنسخ: الأسماء والأرقام بس
export const phoneBookText=(rows,students)=>{
  const lines=(rows||[]).filter(Boolean).map(r=>{
    const kids=studentNames(r.studentIds,students);
    return `${r.name}${r.relation?' ('+r.relation+')':''} — ${r.phone}${kids.length?' — '+kids.join('، '):''}`;
  });
  return lines.join('\n');
};
