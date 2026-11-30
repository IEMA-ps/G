// النشر لازم يشيل ملفات القواعد والتوثيق والاختبارات، ويفضل فيه كل ملف التطبيق محتاجه.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {publicFiles,isPrivate} from './make-dist.mjs';
const files=new Set(publicFiles('HEAD'));
test('الملفات الخاصة مش في النشر',()=>{
  for(const f of files){assert.ok(!isPrivate(f),f);assert.ok(!/rules/.test(f),'ملف قواعد: '+f);assert.ok(!/\.(md|mjs)$/.test(f),f);assert.ok(!/^(worker|tests|tools|docs)\//.test(f),f);}
  for(const f of ['RULES.md','firestore.v42.full.rules','firestore.v11.rules.txt','firestore.v26.full.rules','guest-browse.test.mjs','make-dist.mjs'])assert.ok(!files.has(f),f+' لازم يتشال');
});
test('اللي التطبيق محتاجه موجود',()=>{
  for(const f of ['index.html','store.html','terms.html','privacy.html','sw.js','_headers','_redirects','manifest.webmanifest','list-pager.js','guest-browse.js','academy-owner.js','pwa-install.js','robots.txt','EGYPT-LOCATIONS-LICENSE.txt'])assert.ok(files.has(f),f+' ناقص');
  const sw=fs.readFileSync('sw.js','utf8'),shell=JSON.parse(sw.match(/const SHELL=(\[.*?\]);/)[1].replace(/'/g,'"'));
  for(const u of shell){if(u==='/')continue;assert.ok(files.has(u.slice(1)),'SHELL فيه ملف مش في النشر: '+u);}
  for(const page of ['index.html','store.html','terms.html','privacy.html']){
    const h=fs.readFileSync(page,'utf8');
    for(const m of h.matchAll(/(?:src|href)=["'](\/[A-Za-z0-9_.\-\/]+\.(?:js|css|png|svg|woff2|webmanifest|html))/g)) assert.ok(files.has(m[1].slice(1)),page+' بيشاور على ملف مش في النشر: '+m[1]);
    for(const m of h.matchAll(/from ['"](\/[A-Za-z0-9_.\-\/]+\.js)/g)) assert.ok(files.has(m[1].slice(1)),page+' بيستورد ملف مش في النشر: '+m[1]);
  }
});
