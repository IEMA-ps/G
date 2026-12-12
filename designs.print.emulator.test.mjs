// قواعد v302: نسخة الطباعة في مستند التصميم — الحدود والأنواع، وإن الاعتماد ما يضيّعش الحقل.
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,updateDoc,serverTimestamp} from 'firebase/firestore';

const rulesFile = process.argv[2] || 'firestore.v302.full.rules';
const rules = readFileSync(new URL('./' + rulesFile, import.meta.url), 'utf8');
let n = 0, failed = 0;
const ok = async (p, m) => { try { await assertSucceeds(p); n++; console.log('PASS |', m); } catch (e) { failed++; console.log('FAIL (should work) |', m, String(e.message).slice(0, 120)); } };
const no = async (p, m) => { try { await assertFails(p); n++; console.log('PASS |', m); } catch (e) { failed++; console.log('FAIL (should be denied) |', m); } };

const env = await initializeTestEnvironment({projectId: 'demo-designs-print', firestore: {host: '127.0.0.1', port: 8092, rules}});
await env.clearFirestore();
const DB = {}; const as = u => DB[u] || (DB[u] = env.authenticatedContext(u).firestore());
const ADMIN = 'admUid', DESIGNER = 'dzUid';
await env.withSecurityRulesDisabled(async ctx => {
  const db = ctx.firestore();
  await setDoc(doc(db, 'users', ADMIN), {role: 'ADMIN', adminRole: 'SUPER'});
  await setDoc(doc(db, 'users', DESIGNER), {role: 'CUSTOMER', firstName: 'سارة'});
});
const IMG = 'data:image/jpeg;base64,AAAA';
const PRINT = 'data:image/jpeg;base64,' + 'A'.repeat(500000);
const base = {title: 'قطة على السطوح', designerName: 'سارة', imageUrl: IMG, productType: 'tshirt', designerUid: DESIGNER, status: 'PENDING', createdAt: serverTimestamp()};
const withPrint = {...base, printImageUrl: PRINT, printSide: 2400, printQuality: 0.9, printLowRes: false};

await ok(setDoc(doc(as(DESIGNER), 'designs', 'p1'), withPrint), 'المصمم يرفع تصميم مع نسخة طباعة ٥٠٠ ألف حرف');
await ok(setDoc(doc(as(DESIGNER), 'designs', 'p2'), {...base, printLowRes: true}), 'الرفع من غير صورة طباعة (منخفضة الدقة) يعدي');
await no(setDoc(doc(as(DESIGNER), 'designs', 'p3'), {...base, printImageUrl: 'data:image/jpeg;base64,' + 'A'.repeat(600001)}), 'نسخة طباعة أكبر من ٦٠٠ ألف حرف تترفض');
await no(setDoc(doc(as(DESIGNER), 'designs', 'p4'), {...base, printImageUrl: 'https://example.com/x.jpg'}), 'نسخة الطباعة لازم data:image/jpeg');
await no(setDoc(doc(as(DESIGNER), 'designs', 'p5'), {...base, printSide: '2400'}), 'printSide نص يترفض');
await no(setDoc(doc(as(DESIGNER), 'designs', 'p6'), {...base, printQuality: 1.5}), 'printQuality أكبر من ١ يترفض');
await no(setDoc(doc(as(DESIGNER), 'designs', 'p7'), {...base, printLowRes: 'yes'}), 'printLowRes لازم boolean');

await ok(updateDoc(doc(as(ADMIN), 'designs', 'p1'), {status: 'APPROVED', price: 450, deposit: 225, sizes: {L: 450}}), 'الأدمن يعتمد تصميم فيه نسخة طباعة');
const after = await getDoc(doc(as(ADMIN), 'designs', 'p1'));
const kept = after.data().printImageUrl === PRINT && Number(after.data().printSide) === 2400;
console.log((kept ? 'PASS' : 'FAIL') + ' | نسخة الطباعة فضلت في المستند بعد الاعتماد');
if (!kept) failed++;
n++;

console.log('---');
console.log('rules file:', rulesFile, '| passed:', n, '| failed:', failed);
await env.cleanup();
process.exit(failed ? 1 : 0);
