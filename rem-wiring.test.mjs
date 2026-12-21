import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import fs from 'node:fs';
const h=readFileSync(new URL('./index.html',import.meta.url),'utf8')+fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
assert.match(h,/telegram-notify\.js\?v=tg-\d+/,'telegram-notify متحمّل بباراميتر كاش');
assert.equal((h.match(/syncReminder\(/g)||[]).length,4,'def + create + cancel + status');
assert.match(h,/if\(!remindersOn\(\)\|\|!bk\) return/);
assert.match(h,/reminderPrefs\(mid,\{\[k\]:on\}\)/);
console.log('reminder wiring ok');
