// عنوان وظيفة فيه قوس لاتيني جوه نص عربي لازم يتعزل بـ<bdi dir="ltr">، والعربي العادي ما يتغيّرش.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {jobTitleHtml} from './job-title.js';

test('قوس فيه كلام لاتيني بيتعزل', ()=>{
  assert.equal(jobTitleHtml('موظف استقبال (Front Desk Receptionist)'),
    'موظف استقبال <bdi dir="ltr">(Front Desk Receptionist)</bdi>');
});

test('قوس عربي ما بيتعزلش', ()=>{
  assert.equal(jobTitleHtml('مشرف فرع — بوسطة (القاهرة الجديدة)'), 'مشرف فرع — بوسطة (القاهرة الجديدة)');
});

test('أكثر من قوس لاتيني في نفس العنوان', ()=>{
  const out = jobTitleHtml('فني (Electrician) وميكانيكي (Mechanic)');
  assert.equal(out, 'فني <bdi dir="ltr">(Electrician)</bdi> وميكانيكي <bdi dir="ltr">(Mechanic)</bdi>');
});

test('النص من غير أقواس بيفضل زي ما هو', ()=>{
  assert.equal(jobTitleHtml('مستشار خدمة عملاء eSIM — Vodafone'), 'مستشار خدمة عملاء eSIM — Vodafone');
});

test('الرموز بتتهرب قبل العزل', ()=>{
  assert.equal(jobTitleHtml('مطور (Front & Back) <b>'), 'مطور <bdi dir="ltr">(Front &amp; Back)</bdi> &lt;b&gt;');
});

test('فاضي أو null ما بيكسرش', ()=>{
  assert.equal(jobTitleHtml(''), '');
  assert.equal(jobTitleHtml(null), '');
});
