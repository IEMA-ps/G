// كارت «كود المساعد» رجع في «صفحتي» للمدرس بس
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('./index.html','utf8')+fs.readFileSync('./app.js','utf8')+fs.readFileSync('./merchant-panel.js','utf8');
assert.ok(html.includes("${stuIsTeacher(m)?hlCardHTML():''}"),'الكارت مش مستدعى');
assert.equal(html.split('hlCardHTML()').length-1,2,'تعريف + استدعاء واحد بس');
assert.ok(html.indexOf('${shopProviderCard()}\n    ${stuIsTeacher(m)?hlCardHTML()')>0,'مكانه تحت كارت الصفحة في صفحتي');
console.log('helper-card-profile: ok');
