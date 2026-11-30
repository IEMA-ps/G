// RULES.md يفضل في الريبو بس مايتقدّمش للعامة: لازم يكون ليه تحويل في _redirects.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('RULES.md مش متاح للعامة',()=>{
  const r=fs.readFileSync('./_redirects','utf8').split('\n').map(s=>s.trim().split(/\s+/));
  assert.ok(r.some(([from,to,code])=>from==='/RULES.md'&&to==='/'&&code==='302'));
  assert.ok(fs.existsSync('./RULES.md'));
});
