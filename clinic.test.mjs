import test from 'node:test';
import assert from 'node:assert/strict';
import {SPECIALTIES,normalizeSpecialty,normalizeServices,findService,filterProviders,servicesBlockHTML,bookingNoteWithService,serviceOfBooking,MAX_SERVICES} from './clinic.js';

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('التخصص: بيقبل التخصصات المعروفة بس',()=>{
  assert.equal(normalizeSpecialty('أسنان'),'أسنان');
  assert.equal(normalizeSpecialty('  جلدية '),'جلدية');
  assert.equal(normalizeSpecialty('طب فضائي'),'');
  assert.equal(normalizeSpecialty(null),'');
  assert.ok(SPECIALTIES.includes('أطفال'));
});

test('الخدمات: بترمي السطور الناقصة وبتحافظ على السليم',()=>{
  const out=normalizeServices([
    {id:'a',name:'كشف',price:150,durationMin:20},
    {name:'x',price:100,durationMin:30},          // اسم قصير
    {name:'تنظيف',price:-5,durationMin:30},        // سعر سالب
    {name:'حشو',price:400,durationMin:5},          // مدة قصيرة
    {name:'خلع',price:'250',durationMin:'30'},     // نصوص رقمية
    null,'x'
  ]);
  assert.deepEqual(out.map(x=>x.name),['كشف','خلع']);
  assert.equal(out[1].price,250);
  assert.equal(out[1].durationMin,30);
  assert.ok(out[0].id && out[1].id);
});

test('الخدمات: الحد الأقصى للعدد',()=>{
  const many=Array.from({length:40},(_,i)=>({name:'خدمة '+i,price:100,durationMin:30}));
  assert.equal(normalizeServices(many).length,MAX_SERVICES);
});

test('findService بيجيب الخدمة بالمعرّف',()=>{
  const list=[{id:'s1',name:'كشف',price:100,durationMin:20}];
  assert.equal(findService(list,'s1').price,100);
  assert.equal(findService(list,'nope'),null);
});

test('فلترة المزودين: النوع والتخصص والبحث',()=>{
  const ps=[
    {id:'1',businessName:'عيادة النور',activityType:'عيادات',specialty:'أسنان'},
    {id:'2',businessName:'عيادة الشفا',activityType:'عيادات',specialty:'جلدية'},
    {id:'3',businessName:'مستر أحمد',activityType:'مدرسين'}
  ];
  assert.equal(filterProviders(ps,{type:'عيادات'}).length,2);
  assert.equal(filterProviders(ps,{type:'عيادات',specialty:'أسنان'})[0].id,'1');
  assert.equal(filterProviders(ps,{q:'الشفا'})[0].id,'2');
  assert.equal(filterProviders(ps,{}).length,3);
});

test('بلوك الخدمات: السعر والمدة ظاهرين، والسعر متفلترش',()=>{
  const html=servicesBlockHTML({services:[{id:'a',name:'كشف',price:150,durationMin:20}]},esc);
  assert.ok(html.includes('كشف'));
  assert.ok(html.includes('150'));
  assert.ok(html.includes('20 دقيقة'));
  assert.equal(servicesBlockHTML({services:[]},esc),'');
});

test('نص الحجز بيحمل الخدمة والسعر، وبيتقري تاني',()=>{
  const note=bookingNoteWithService('عندي ألم',{name:'كشف',price:150,durationMin:20});
  assert.ok(note.startsWith('الخدمة: كشف · 150 ج.م · 20 دقيقة'));
  assert.ok(note.includes('عندي ألم'));
  const back=serviceOfBooking({note});
  assert.deepEqual(back,{name:'كشف',price:150});
  assert.equal(bookingNoteWithService('',null),'');
});
