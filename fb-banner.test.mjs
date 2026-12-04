import assert from 'node:assert/strict';
import fs from 'node:fs';
const h=fs.readFileSync('./index.html','utf8');
assert.ok(h.includes("const FB_PAGE_URL='https://www.facebook.com/61596739178009';"));
assert.ok(h.includes('${fbBannerHTML()}'),'البانر مش في الرئيسية');
const f=h.slice(h.indexOf('function fbBannerHTML'),h.indexOf('function renderHome'));
assert.ok(f.includes('target="_blank" rel="noopener noreferrer"'));
assert.ok(!/\d+\s*(جنيه|ج\b)|خصم|مجان/.test(f),'مفيش أسعار ولا وعود');
console.log('fb-banner: ok');
