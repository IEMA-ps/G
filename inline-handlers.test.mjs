// كل onclick/onchange/oninput في index.html لازم ينادي دالة معرّفة فعلاً.
// الاختبار ده بيمسك غلطة حقيقية: زرار «متجر بصمة» كان بينادي isAdmin() اللي مش معرّفة في index.html،
// فالضغط كان بيرمي ReferenceError والمتجر مايتعملش.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html = readFileSync('index.html','utf8')+readFileSync('app.js','utf8');
const JS_WORDS = new Set(['if', 'for', 'while', 'return', 'this', 'switch', 'typeof', 'new', 'void', 'function', 'throw', 'try']);

test('كل دالة في onclick/onchange/oninput معرّفة في index.html', () => {
  const handlers = new Set();
  for (const m of html.matchAll(/on(?:click|change|input)="([A-Za-z_$][\w$]*)\(/g)) handlers.add(m[1]);
  const defined = new Set();
  for (const re of [/window\.([A-Za-z_$][\w$]*)\s*=/g, /function\s+([A-Za-z_$][\w$]*)\s*\(/g, /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g]) {
    for (const m of html.matchAll(re)) defined.add(m[1]);
  }
  const missing = [...handlers].filter(h => !defined.has(h) && !JS_WORDS.has(h)).sort();
  assert.deepEqual(missing, [], 'دوال مستخدمة في HTML ومش معرّفة: ' + missing.join(', '));
});

test('زرار «متجر بصمة» بيتحقق من سوبر أدمن قبل ما يكتب', () => {
  const i = html.indexOf('window.seedBasmaStore');
  assert.ok(i > 0, 'زرار متجر بصمة مش موجود');
  const body = html.slice(i, i + 1400);
  assert.match(body, /isSuperAdmin\(\)/, 'لازم يتحقق إن الحساب سوبر أدمن');
  assert.doesNotMatch(body, /[^a-zA-Z]isAdmin\(/, 'isAdmin مش معرّفة في index.html');
  assert.match(body, /publicMerchantProfiles/, 'لازم يكتب النسخة العامة كمان');
});

// غلطة حقيقية (ديسمبر ٢٠٢٦): onfocus="StoreSearch.preload()" كان بينادي اسم مستورد في الموديول،
// والموديول مش على window — فالضغط على خانة البحث كان بيرمي ReferenceError في اللايف.
// الاختبار الأول كان بيفحص onclick/onchange/oninput بس، فالمشكلة عدّت. هنا بنفحص كل on* وكل اسم مستورد.
test('مفيش اسم مستورد في الموديول بيتنادى من HTML (كل on*)', () => {
  const imported = new Set();
  for (const m of html.matchAll(/^import\s+\*\s+as\s+([A-Za-z_$][\w$]*)/gm)) imported.add(m[1]);
  for (const m of html.matchAll(/^import\s+\{([^}]+)\}\s+from/gm))
    for (const part of m[1].split(',')) imported.add(part.trim().split(/\s+as\s+/).pop());
  // الأسماء اللي الموديول بيحطها على window بنفسه مسموح لها (زي window.generateAccountPassword=...)
  const onWindow = new Set([...html.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=/g)].map(m => m[1]));
  const used = [];
  for (const m of html.matchAll(/\son[a-z]+="([^"]*)"/g)){
    // ${...} بيتحسب في الموديول وقت بناء النص، مش وقت الضغط — فمش نداء من HTML
    const code = m[1].replace(/\$\{[^}]*\}/g, '');
    for (const name of imported){
      if (onWindow.has(name)) continue;
      if (new RegExp('(^|[^\\w$.])' + name.replace('$','\\$') + '\\s*[.(]').test(code)) used.push(name + ' في ' + m[0].slice(0, 60));
    }
  }
  assert.deepEqual([...new Set(used)], [], 'أسماء مستوردة بتتنادى من HTML ومش على window: ' + used.join(' | '));
});
