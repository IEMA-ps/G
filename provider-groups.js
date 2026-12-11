// «المجموعات» للمدرّس: فصول أو مجموعات (اسم + سنة + يوم + ميعاد) وكل مجموعة فيها طلابها.
// المحتوى في مجموعة providerGroups. البيانات بتشوفها صاحب النشاط والإدارة بس.
import {DAY_NAMES, GRADES} from '/services.js?v=svc-11';
import {waNumber} from '/provider-students.js?v=stu-3';

export const MAX_NAME=60, MAX_NOTE=200, MAX_STUDENTS=60;
export const days=()=>DAY_NAMES;
export const grades=()=>GRADES;
const TIME_RE=/^([01][0-9]|2[0-3]):[0-5][0-9]$/;
export const isTime=t=>TIME_RE.test(String(t||''));

export function buildGroupDoc({ownerId,name,grade,day,time,studentIds,note},uid){
  if(!ownerId) return {ok:false,error:'النشاط مش معروف'};
  const nm=String(name||'').trim().replace(/\s+/g,' ');
  if(nm.length<2) return {ok:false,error:'اكتب اسم المجموعة'};
  if(nm.length>MAX_NAME) return {ok:false,error:'الاسم أطول من '+MAX_NAME+' حرف'};
  const gr=String(grade||'').trim();
  if(gr&&!GRADES.includes(gr)) return {ok:false,error:'السنة الدراسية مش معروفة'};
  const dy=String(day||'').trim();
  if(dy&&!DAY_NAMES.includes(dy)) return {ok:false,error:'اليوم مش معروف'};
  const tm=String(time||'').trim();
  if(tm&&!isTime(tm)) return {ok:false,error:'الميعاد لازم يكون HH:MM'};
  const nt=String(note||'').trim();
  if(nt.length>MAX_NOTE) return {ok:false,error:'الملاحظة أطول من '+MAX_NOTE+' حرف'};
  const ids=[...new Set((Array.isArray(studentIds)?studentIds:[]).map(x=>String(x||'').trim()).filter(Boolean))];
  if(ids.length>MAX_STUDENTS) return {ok:false,error:'المجموعة أكبر من '+MAX_STUDENTS+' طالب'};
  return {ok:true,data:{ownerId:String(ownerId),name:nm,grade:gr,day:dy,time:tm,studentIds:ids,note:nt,createdBy:String(uid||'')}};
}

// إضافة/شيل طالب من المجموعة (بترجع نسخة جديدة)
export const addStudent=(ids,sid)=>{ const a=Array.isArray(ids)?ids.slice():[]; return (!sid||a.includes(sid))?a:a.concat([sid]); };
export const removeStudent=(ids,sid)=>(Array.isArray(ids)?ids:[]).filter(x=>x!==sid);
export const toggleStudent=(ids,sid)=>((Array.isArray(ids)&&ids.includes(sid))?removeStudent(ids,sid):addStudent(ids,sid));

export const sortGroups=rows=>(rows||[]).filter(Boolean).slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));

export function searchGroups(rows,q){
  const t=String(q||'').trim().toLowerCase();
  const list=(rows||[]).filter(Boolean);
  if(!t) return list;
  return list.filter(g=>String(g.name||'').toLowerCase().includes(t)||String(g.grade||'').toLowerCase().includes(t)||String(g.day||'').includes(t));
}

// عنوان المجموعة: الاسم + اليوم والميعاد + السنة
export function groupLabel(g){
  if(!g) return '';
  const bits=[String(g.day||'').trim(), String(g.time||'').trim()].filter(Boolean).join(' ');
  return [g.name, bits, g.grade].filter(Boolean).join(' · ');
}

// الطلاب الفعليين في المجموعة (بترتيب قايمة الطلاب) + اللي اتشالوا من قايمة الطلاب
export function groupStudents(group,students){
  const ids=new Set((group&&Array.isArray(group.studentIds))?group.studentIds:[]);
  const all=(students||[]).filter(s=>s&&s.id);
  return {inside:all.filter(s=>ids.has(s.id)), missing:[...ids].filter(id=>!all.some(s=>s.id===id))};
}

// أرقام المجموعة على واتساب: نص جاهز للنسخ (الأسماء والأرقام بس، من غير أي مبلغ)
export function groupText(group,students){
  const {inside}=groupStudents(group,students);
  const head=groupLabel(group);
  const lines=inside.map(s=>`${s.name||''} — ${s.phone||''}`.trim());
  return [head, ...lines].filter(Boolean).join('\n');
}

// لينك واتساب جماعي مش مدعوم رسميًا؛ بنعمل لينك لكل طالب بدل ما نبعت لرقم غلط
export const groupWaLink=phone=>{ const n=waNumber(phone); return n?'https://wa.me/'+n:''; };
