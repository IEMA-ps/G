import {test} from 'node:test';import assert from 'node:assert/strict';
import {productRow,productIcon,escapeText,discountPercentOf,isNewProduct,badgesOf} from './product-list.js';
const p={id:'a1',title:'أرز <b>',unit:'كيس 1 كجم',isActive:true,stock:5,imageUrl:''};
const DAY=86400000;
test('no photo: category emoji, title, price, add button',()=>{const h=productRow({p,category:{iconEmoji:'🥬'},priceHtml:'<b>30</b>'});assert.match(h,/🥬/);assert.match(h,/addToCart\('a1'\)/);assert.doesNotMatch(h,/<img/);assert.match(h,/&lt;b&gt;/);});
test('fallback icon and every photo shows large',()=>{assert.equal(productIcon(null),'🛒');assert.match(productRow({p:{...p,imageUrl:'https://x/y.jpg'},priceHtml:'1'}),/<img class="pl-big"/);});
test('no quantity stepper on the card: add button stays, qty is only a note',()=>{
  const h=productRow({p,qty:2,priceHtml:'1'});
  assert.doesNotMatch(h,/setCartQty/);
  assert.match(h,/pl-addbtn/);
  assert.match(h,/في سلتك: 2/);
  assert.match(h,/addToCart\('a1'\)/);
});
test('sold out: message instead of add button',()=>{const o=productRow({p:{...p,stock:0},priceHtml:'1'});assert.match(o,/غير متوفر حاليًا/);assert.doesNotMatch(o,/addToCart/);});
test('discount percent comes from the real old price only',()=>{
  assert.equal(discountPercentOf({price:100,oldPrice:150}),33);
  assert.equal(discountPercentOf({price:100,oldPrice:100}),0);
  assert.equal(discountPercentOf({price:100,oldPrice:80}),0);
  assert.equal(discountPercentOf({price:100,oldPrice:0}),0);
  // عرض محدود ساري: النسبة من السعر الفعلي اللي الزبون بيدفعه
  assert.equal(discountPercentOf({price:100,oldPrice:100,flashPrice:50,flashEndsAt:Date.now()+60000}),50);
  // عرض منتهي: مفيش خصم من السعر العادي
  assert.equal(discountPercentOf({price:100,oldPrice:100,flashPrice:50,flashEndsAt:Date.now()-1000}),0);
});
test('new badge only with a real creation date inside 14 days',()=>{
  const now=Date.now();
  assert.equal(isNewProduct({createdAt:now-2*DAY},now),true);
  assert.equal(isNewProduct({createdAt:now-20*DAY},now),false);
  assert.equal(isNewProduct({},now),false);
  assert.equal(isNewProduct({createdAt:now+DAY},now),false);
  assert.match(badgesOf({createdAt:now-DAY},now),/جديد/);
  assert.doesNotMatch(badgesOf({},now),/جديد/);
});
test('badges show discount and new together when both are real',()=>{
  const now=Date.now(),h=badgesOf({price:80,oldPrice:100,createdAt:now-DAY},now);
  assert.match(h,/خصم 20٪/);assert.match(h,/جديد/);
});
test('escape',()=>assert.equal(escapeText(`"'<`),'&quot;&#39;&lt;'));
test('every photo shows large, no photo keeps the icon',()=>{const u='https://x/y.jpg';for(const imageSize of ['large','small',undefined]){const h=productRow({p:{...p,imageUrl:u,imageSize},priceHtml:'1'});assert.match(h,/pl-row pl-large[\s\S]*<img class="pl-big"/);assert.doesNotMatch(h,/pl-thumb/);}assert.doesNotMatch(productRow({p:{...p,imageUrl:'',imageSize:'large'},priceHtml:'1'}),/pl-big|pl-large/);});
