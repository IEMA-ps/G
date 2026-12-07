// فحص كود موظف الطلبات: الكود، مستند الموظف، سلسلة الحالات، وعرض الطلب من غير فلوس.
import assert from 'node:assert/strict';
import * as O from './order-staff.js';

// 1) الكود
{
  const c=O.newCode(()=>0.5);
  assert.match(c,/^OS-[A-Z0-9]{5}$/);
  assert.equal(O.validCode(c),true);
  assert.equal(O.normCode(' os-ab2cd '),'OS-AB2CD');
  assert.equal(O.normCode('osab2cd'),'OS-AB2CD');
  assert.equal(O.sameCode('OS-AB2CD','os-ab2cd'),true);
  assert.equal(O.validCode('OS-AB2C'),false,'٤ حروف مش كفاية');
  assert.equal(O.validCode('AB-AB2CD'),false);
  const d=O.codeDoc({code:'OS-AB2CD',now:5,by:'u1'});
  assert.equal(d.ok,true); assert.equal(d.data.active,true); assert.equal(d.data.updatedAt,5);
  assert.equal(O.codeDoc({code:'bad'}).ok,false);
  const off=O.codeDoc({code:'OS-AB2CD',active:false,now:9});
  assert.equal(off.data.active,false,'صاحب المحل يقدر يوقف الكود');
}

// 2) مستند الموظف
{
  const r=O.staffDoc({ownerId:'m1',uid:'u9',name:'  حسن   محمد ',code:'OS-AB2CD',storeName:'مطعم',now:7});
  assert.equal(r.ok,true);
  assert.equal(r.data.name,'حسن محمد');
  assert.equal(r.data.role,'ORDERS');
  assert.equal(r.data.active,true);
  assert.equal(O.staffDoc({ownerId:'',uid:'u9',name:'حسن',code:'OS-AB2CD'}).ok,false);
  assert.equal(O.staffDoc({ownerId:'m1',uid:'',name:'حسن',code:'OS-AB2CD'}).ok,false);
  assert.equal(O.staffDoc({ownerId:'m1',uid:'u9',name:'ح',code:'OS-AB2CD'}).ok,false);
  assert.equal(O.staffDoc({ownerId:'m1',uid:'u9',name:'حسن',code:'xx'}).ok,false);
}

// 3) سلسلة الحالات
{
  assert.equal(O.staffLabel('SENT_TO_MERCHANT'),'جديد');
  assert.equal(O.staffLabel('PREPARING'),'بيتجهز');
  assert.equal(O.staffLabel('DELIVERED'),'تم');
  assert.equal(O.nextOf('SENT_TO_MERCHANT'),'ACCEPTED');
  assert.equal(O.nextOf('OUT_FOR_DELIVERY'),'DELIVERED');
  assert.equal(O.nextOf('DELIVERED'),'');
  assert.equal(O.canSet('SENT_TO_MERCHANT','ACCEPTED'),true);
  assert.equal(O.canSet('ACCEPTED','SENT_TO_MERCHANT'),true,'يرجّعه خطوة لو غلط');
  assert.equal(O.canSet('SENT_TO_MERCHANT','PREPARING'),false,'مش ينط خطوتين');
  assert.equal(O.canSet('SENT_TO_MERCHANT','SENT_TO_MERCHANT'),false);
  assert.equal(O.canSet('CANCELLED','ACCEPTED'),false,'الملغي مش بيتلمس');
}

// 4) عرض الطلب من غير فلوس
{
  const sub={_id:'abc123',parentOrderId:'PARENT9',status:'SENT_TO_MERCHANT',fulfillment:'DINE_IN',tableNo:'5',
    customerName:'منى',items:[{name:'بيتزا',qty:2,price:120,total:240},{name:'كولا',qty:1,price:20}],
    total:260,deliveryFee:0,commission:12,paymentMethod:'CASH'};
  const v=O.staffOrderView(sub);
  assert.equal(v.statusLabel,'جديد');
  assert.equal(v.next,'ACCEPTED');
  assert.equal(v.count,3);
  assert.equal(v.fulfillmentLabel,'في المكان');
  assert.equal(v.tableNo,'5');
  assert.deepEqual(Object.keys(v).filter(k=>/total|price|fee|commission|payment|cod/i.test(k)),[],'مفيش أي مفتاح فلوس في العرض');
  assert.deepEqual(Object.keys(v.items[0]).sort(),['name','note','qty']);
  assert.equal(JSON.stringify(v).includes('260'),false,'المبلغ مش ظاهر في أي مكان');
  assert.equal(JSON.stringify(v).includes('120'),false,'سعر الصنف مش ظاهر');
}


// 5) نسخة الطلب للموظف (feed) من غير أي مبلغ، والموظف يطلب خطوتين قدام بس
{
  const sub={id:'S1',parentOrderId:'ORD-12345',merchantId:'m1',status:'SENT_TO_MERCHANT',fulfillment:'DELIVERY',customerName:'منى',
    customerPhone:'01012345678',deliveryAddress:'شارع سري 5',subtotal:260,commission:12,paymentMethod:'COD',notes:'من غير بصل',createdAt:5,
    items:[{productId:'p1',productTitle:'بيتزا',price:120,quantity:2}]};
  const f=O.feedDoc(sub);
  const j=JSON.stringify(f);
  for(const bad of ['260','120','01012345678','شارع سري','COD','commission','price','phone']) assert.equal(j.includes(bad),false,'مسرّب: '+bad);
  assert.deepEqual(Object.keys(f).sort(),['createdAt','customerName','fulfillment','items','merchantId','note','parentShort','status','tableNo']);
  assert.equal(f.items[0].name,'بيتزا'); assert.equal(f.items[0].qty,2); assert.equal(f.parentShort,'2345');
  assert.notEqual(O.feedSig(f),O.feedSig({...f,status:'ACCEPTED'}));
  assert.equal(O.canRequest('SENT_TO_MERCHANT','ACCEPTED'),true);
  assert.equal(O.canRequest('ACCEPTED','PREPARING'),true);
  assert.equal(O.canRequest('PREPARING','OUT_FOR_DELIVERY'),false,'خروج الطلب للتاجر والمندوب');
  assert.equal(O.canRequest('ACCEPTED','SENT_TO_MERCHANT'),false,'مفيش رجوع');
  assert.equal(O.staffNext('PREPARING'),'');
}

console.log('PASS موظف الطلبات: الكود وتنظيفه، مستند الموظف، سلسلة الحالات (خطوة واحدة بس)، وعرض الطلب من غير أي مبلغ.');
