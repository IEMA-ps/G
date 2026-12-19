// كل onclick/onchange/oninput في index.html لازم ينادي دالة معرّفة فعلاً.
// الاختبار ده بيمسك غلطة حقيقية: زرار «متجر بصمة» كان بينادي isAdmin() اللي مش معرّفة في index.html،
// فالضغط كان بيرمي ReferenceError والمتجر مايتعملش.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html = readFileSync('index.html', 'utf8');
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
