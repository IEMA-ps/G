// فحص ساكن لملف v43 النهائي (بعد تعديل إسلام): الفرق عن v42 محدود ومحدد.
// (1) العميل اللي في الانتظار يتفعّل لوحده بعد ٦٠ دقيقة (لو الإدارة ماحظرتوش). المتجر زي ما هو: موافقة الأدمن.
// (2) الإداري يأكد حضور الكباتن في أي وقت. (3) المالك يغيّر دور الطاقم.
// (4) الحقول الاختيارية في coachRecords بـ.get() عشان إنشاء سجل الإداري مايفشلش من غير selfAt.
// (5) البروفايل العام بيتشال لما المتجر يخرج من ACTIVE أو يتحذف — والحذف متاح للإداري كمان مش السوبر بس.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const v42 = fs.readFileSync('./firestore.v42.full.rules', 'utf8');
const v43 = fs.readFileSync('./firestore.v43.full.rules', 'utf8');
const body = s => s.split('\n').filter(l => !l.trim().startsWith('//') && l.trim());

const a = body(v42), b = body(v43);
const count = arr => { const m = new Map(); for (const l of arr) m.set(l, (m.get(l) || 0) + 1); return m; };
const A = count(a), B = count(b);
const removed = [], added = [];
for (const [l, n] of A) { const d = n - (B.get(l) || 0); for (let i = 0; i < d; i++) removed.push(l.trim()); }
for (const [l, n] of B) { const d = n - (A.get(l) || 0); for (let i = 0; i < d; i++) added.push(l.trim()); }
assert.ok(removed.length <= 12, 'اتحذف أسطر كتير من v42: ' + removed.join(' | '));
assert.ok(added.length <= 20, 'أضيف أسطر كتير: ' + added.join(' | '));
const okChanged = l => /acInWin|data\.get\('(self|selfAt|confirmed|confirmedBy|confirmedAt)'|data\.confirmed|data\.self|hasOnly\(\['active','teamIds'|teamIds\.size\(\) <= 30|role in \['coach','admin'\]|publicMerchantProfiles|isSuper\(\) \|\| isAdmin\(\)|hasAny\(\['role'\]\)|waitlisted|banned|waitlistedAt|loyaltyPoints/.test(l);
const okPublicDelete = l => /^allow delete: if isSuper\(\)( \|\| isAdmin\(\))?;$/.test(l.trim());
for (const l of [...removed, ...added]) assert.ok(okChanged(l) || okPublicDelete(l), 'سطر اتغيّر برا النطاق: ' + l);

// (1) تفعيل العميل — ومفيش تفعيل تلقائي للتاجر
assert.ok(v43.includes("resource.data.get('waitlistedAt',0) + 3600000 <= request.time.toMillis()"), 'شرط الستين دقيقة للعميل');
assert.ok(v43.includes("resource.data.get('waitlisted',false) == true"), 'العميل كان في الانتظار');
assert.ok(v43.includes("request.resource.data.get('waitlisted',false) == false"), 'وبيشيل العلامة');
assert.ok(v43.includes("resource.data.get('banned',false) != true"), 'المحظور مايتفعّلش');
assert.ok(v43.includes("request.auth.uid == uid && only(['waitlisted'])"), 'حقل واحد وبس وحسابه هو');
assert.equal(/registeredAt \+ 3600000/.test(v43), false, 'مفيش تفعيل تلقائي للتاجر');

// (5) البروفايل العام: الحذف للإداري كمان
const pmBlock = v43.slice(v43.indexOf('match /publicMerchantProfiles/{mid}'), v43.indexOf('match /deliveryAgents/{id}'));
assert.ok(/allow delete: if isSuper\(\) \|\| isAdmin\(\);/.test(pmBlock), 'حذف البروفايل العام متاح للإداري');

// (2) الإداري يأكد في أي وقت: النافذة باقية للكابتن والمالك بس
const blk = (s) => { const i = s.indexOf('match /coachRecords/{rid}'); const j = s.indexOf('\n      match /', i + 10); return s.slice(i, j < 0 ? undefined : j); };
const c43 = blk(v43);
assert.equal((blk(v42).match(/acInWin\(/g) || []).length, 5, 'v42: 5 شروط نافذة');
assert.equal((c43.match(/acInWin\(/g) || []).length, 3, 'v43: النافذة في الكابتن (2) والمالك (1) بس');
assert.ok(!/acAdmin\(request\.resource\.data\.academyId\)[\s\S]{0,300}?acInWin\(/.test(c43), 'فرع الإداري مفيهوش نافذة');
assert.ok(/acCoach\(resource\.data\.academyId\)[\s\S]{0,400}?acInWin\(/.test(c43), 'الكابتن لسه جوه النافذة');
assert.ok(/ownsMerchant\(resource\.data\.academyId\)[\s\S]{0,600}acInWin\(resource\.data\) \|\| request\.resource\.data\.ownerEdited == true/.test(c43), 'المالك زي ما هو');

// (3) تغيير الدور من المالك
assert.ok(v43.includes("hasOnly(['active','teamIds','role'])"), 'الدور مسموح في تحديث الطاقم');
assert.ok(v43.includes("request.resource.data.role in ['coach','admin']"), 'الدور في الحدود المسموحة');
assert.ok(v43.includes("getAfter(/databases/$(database)/documents/staffInvites/$(request.resource.data.code)).data.usedBy == request.auth.uid"), 'الانضمام بالكود زي ما هو');

// (4) الحقول الاختيارية بـ.get()
assert.ok(v43.includes("request.resource.data.get('selfAt',null)"), 'selfAt اختياري');
assert.ok(v43.includes("request.resource.data.get('confirmedAt',null)"), 'confirmedAt اختياري');

// اللي مش في الملف: قفل list على البروفايلات العامة (بيكسر تصفح الزوار)
const listLine = s => (s.match(/allow list: if true; \/\/ v31[^\n]*/) || [''])[0];
assert.equal(listLine(v43), listLine(v42), 'publicMerchantProfiles list زي v42 (مفتوح)');
assert.ok(fs.readFileSync('./guest-browse.js', 'utf8').includes("collection(db,'publicMerchantProfiles')"), 'تصفح الزوار بيعمل list — عشان كده ممنوع نقفلها');

// ملف v43 مذكور في RULES.md
assert.ok(fs.readFileSync('./RULES.md', 'utf8').includes('firestore.v43.full.rules'), 'v43 مذكور في RULES.md');
