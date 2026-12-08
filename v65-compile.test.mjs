// فحص إن ملف v65 بيتقرا صح كقواعد (بيترفض لو فيه خطأ صياغة)
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment} from '@firebase/rules-unit-testing';
const rules=readFileSync(new URL('./firestore.v65.full.rules',import.meta.url),'utf8');
const env=await initializeTestEnvironment({projectId:'demo-v65-waiver',firestore:{host:'127.0.0.1',port:8092,rules}});
console.log('v65 rules compile ok');
await env.cleanup();
