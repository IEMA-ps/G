# ملفات قواعد Firestore — الفهرس والترتيب

كل الملفات دي في جذر الريبو. القاعدة: اللي بيتنشر على السيرفر **ملف كامل واحد** بس. الفراجمنت مرجع للتغيير، مش بيتنشر لوحده.

- **على السيرفر دلوقتي:** `firestore.v40.full.rules`
- **جاهزة للنشر:** `firestore.v42.full.rules` (تحل محل v41)
- **آخر نسخة جاهزة للمراجعة:** `firestore.v307.full.rules` (تحل محل v306، وماتنشرش قبل «نفذ»)

## النشر والرجوع

1. انشر الملف الكامل مرة واحدة من Firebase Console → Firestore → Rules.
2. راجع التطبيق: الكروت اللي محتاجة النسخة الجديدة بتبطّل تقول «محتاج قواعد».
3. الرجوع: انشر النسخة الكاملة السابقة زي ما هي.
4. الفراجمنتس متسجلة هنا للمرجع بس.

## الفهرس

| الملف | النوع | الحالة | ملاحظة |
|---|---|---|---|
| `firestore.admin-report.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.customer-cancel.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.marketer-offer.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.marketer-personal.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.member-ban.rules.fragment` | فراجمنت/إعداد | راجعها قبل الاستخدام |  |
| `firestore.more-types.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.multi-store.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.shared-catalog.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.slot-capacity.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.store-map.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.support-chat.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.trainer-type.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v11.rules.txt` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v12.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v13.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v14.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v15.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v16.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v17.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v18.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v19.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v20.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v23.academy-admin.fragment.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v24.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v26.academy-subs.fragment.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v26.full.rules` | كاملة | منشورة (قبل v27) | أول ملف كامل فيه بلوك الأكاديمية |
| `firestore.v27.full.rules` | كاملة | منشورة (قبل v28) | قفل الخصوصية الكبير |
| `firestore.v27.privacy-lockdown.fragment.rules` | فراجمنت/إعداد | راجعها قبل الاستخدام |  |
| `firestore.v28.full.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v28.provider-students.fragment.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v29.full.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v29.provider-paid-until.fragment.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v30.full.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v30.provider-exams.fragment.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v31.full.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v31.public-profiles.fragment.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v32.full.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v32.guest-browse.fragment.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v33.full.rules` | كاملة | منشورة (قبل v40) | الأساس اللي v40 و v41 بنوا عليه |
| `firestore.v33.provider-reads.fragment.rules` | فراجمنت | منشورة ضمن النسخة الكاملة اللي بعدها |  |
| `firestore.v34.provider-attendance.fragment.rules` | فراجمنت | منشورة ضمن v40 |  |
| `firestore.v35.provider-guardians.fragment.rules` | فراجمنت | منشورة ضمن v40 |  |
| `firestore.v36.provider-groups.fragment.rules` | فراجمنت | منشورة ضمن v40 |  |
| `firestore.v37.provider-notes.fragment.rules` | فراجمنت | منشورة ضمن v40 |  |
| `firestore.v38.provider-waitlist.fragment.rules` | فراجمنت | منشورة ضمن v40 |  |
| `firestore.v39.provider-income.fragment.rules` | فراجمنت | منشورة ضمن v40 |  |
| `firestore.v40.provider-helper-code.fragment.rules` | فراجمنت | منشورة ضمن v40 |  |
| `firestore.v41.academy-notes.fragment.rules` | فراجمنت | جاهزة للنشر (مش منشورة) |  |
| `firestore.v41.academy-waitlist.fragment.rules` | فراجمنت | جاهزة للنشر (مش منشورة) |  |
| `firestore.v47.queue.fragment.rules` | فراجمنت (مرجع) | اتدمج في firestore.v47.full.rules واتجرب على المحاكي - مش محتاج ينشر لوحده |  |
| `firestore.v41.full.rules` | كاملة | جاهزة للنشر (مش منشورة) | v40 + academyWaitlist + academyNotes |
| `firestore.v42.full.rules` | كاملة | جاهزة للنشر (مش منشورة) | v40 + academyWaitlist + academyNotes (مشددة) + teamIds للكوتش |
| `firestore.v43.full.rules` | كاملة | جاهزة للنشر (مش منشورة) | v42 + تفعيل العميل بعد 60 دقيقة + الإداري يأكد حضور الكباتن + تغيير دور الطاقم |
| `firestore.v44.full.rules` | كاملة | جاهزة للنشر (مش منشورة) | v43 + الرد التلقائي للتاجر (autoReply) + النسخة العامة تقبل autoReply ومش مجبرة على الرقم |
| `firestore.v45.full.rules` | كاملة | متجاوَزة بـ v46 (منشورة) | v44 + أرقام التاجر الخاصة (merchantPrivate للتاجر والإدارة بس، وmerchantWa بـget بس لأي مسجل دخول) |
| `firestore.v46.full.rules` | كاملة | جاهزة للنشر (مش منشورة) | v45 + صفحة انضمام الفريق (teamInvites بالكود، teamJoins لموظفي المحل) وحد الموظفين (teamCounts وstaffLimit، الافتراضي 2) |
| `firestore.v47.full.rules` | كاملة | جاهزة للنشر (مش منشورة) — متجربة على المحاكي | v46 + مقدم الخدمة يلغي حجز مقبول (CANCELLED) + طابور الكرسي (queueDays وqueueTickets وqueueNames وqueueChairs، والنقل بين الكراسي) |
| `firestore.v48.full.rules` | كاملة | جاهزة للنشر (مش منشورة) — متجربة على المحاكي | v47 + الحلاق الشغال في محل بكود فريق (كرسي ACTIVE) بيشتغل تحت باقة المحل من غير باقة لحسابه (chairProvider) |
| `firestore.v49.full.rules` | كاملة | جاهزة للنشر (مش منشورة) — متجربة على المحاكي | v48 + صاحب المحل يعيّن نفسه حلاق: اسم كرسيه (chairName) وظهوره في قائمة الحلاقين (chairActive) على مستند المحل |
| `firestore.v50.full.rules` | كاملة | جاهزة للنشر (مش منشورة) — متجربة على المحاكي | v49 + مدير المحل (shops.managerId + managesShop في كتابة الطوابير وقبول الحلاقين) + مدفوعات الزباين (queuePayments، لصاحب المحل والمدير بس) |
| `firestore.v51.full.rules` | كاملة | جاهزة للنشر (مش منشورة) — متجربة على المحاكي (٥٠ فحص) | v50 + قسم «شغل»: jobs (إعلانات: نوع/عنوان/منطقة/وصف بس، بتتراجع من الإدارة)، jobApplications (تقدّم من غير رسالة)، jobReports (بلاغات للإدارة بس) |
| `firestore.v52.full.rules` | كاملة | جاهزة للنشر (مش منشورة) — متجربة على المحاكي | v51 + حضور الحلاق: queueChairs.presence (here أو away) |
| `firestore.v62.full.rules` | كاملة | جاهزة للنشر (مش منشورة) | v61 + حضور وانصراف الطاقم: staffShifts (سجل لكل كرسي في اليوم) — الحلاق بيسجل لنفسه، وصاحب المحل والمدير لأي كرسي في محلهم |
| `firestore.v62.staff-attendance.fragment.rules` | فراجمنت | مرجع للتغيير بس | بلوك staffShifts لوحده |
| `firestore.v63.full.rules` | كاملة | جاهزة للنشر بعد v62 (مش منشورة) | v62 + طابور المحل يبان للزائر (قراءة عامة لـqueueChairs وqueueDays + الحقل name) + الزبون الجاي المحل (الحقل walkIn في queueTickets ومجموعة queueWalkIns للاسم والرقم لصاحب المحل والمدير بس) |
| `firestore.v63.queue-public.fragment.rules` | فراجمنت | مرجع للتغيير بس | بلوك queueDays وqueueChairs بعد التعديل |
| `firestore.v65.full.rules` | كاملة | جاهزة للنشر (بتحل محل v64) | v64 + «الدفع عند الأدمن» لكل محل لوحده: دالة waived() + شرط waived(m) في orderingAllowed وacLive وsvcProvider (وchairProvider بياخدها من svcProvider). الحقل merchants/{id}.subWaived (+subWaivedUntil) بيكتبه الأدمن، ومش بيمسح subEndsAt الأصلي |
| `firestore.v8.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `firestore.v9.proposed.rules` | مقترح قديم | متجاوَز — متستخدمهاش | اتعوّض بنسخة كاملة أحدث |
| `marketer-program.rules.fragment` | فراجمنت/إعداد | راجعها قبل الاستخدام |  |
| `points-emulator.open.rules` | إعداد اختبار محلي | للتطوير بس | مش بينشر على Firestore |

## الجديد في كل نسخة كاملة

| النسخة | الجديد |
|---|---|
| v26 | academySubs |
| v27 | قفل الخصوصية |
| v28 | providerStudents |
| v29 | paidUntil |
| v30 | providerExams + examSubmissions + examPublic |
| v31 | publicMerchantProfiles |
| v32 | guest-browse |
| v33 | قراءات مقدمي الخدمة |
| v40 | providerHelperCodes + providerHelpers |
| v41 | academyWaitlist + academyNotes (جاهزة) |
| v42 | v41 + تضييق academyNotes + teamIds (متجاوَزة بنسخة v43) |
| v43 | v42 + تفعيل العميل بعد 60 دقيقة من الانتظار + الإداري يأكد حضور الكباتن في أي وقت + المالك يغيّر دور الطاقم + البروفايل العام بيتشال لما المتجر يخرج من ACTIVE أو يتحذف (هي اللي تتنشر) |
| v44 | v43 + الرد التلقائي للتاجر ومقدم الخدمة، والرقم والواتساب اختياريين في البروفايل العام |
| v45 | v44 + أرقام التاجر الخاصة: merchantPrivate (تاجر + إدارة) وmerchantWa (get بس، بدون list) |
| v46 | v45 + teamInvites (get بس بالكود، اسم النشاط بس) وteamJoins وteamCounts، وموافقة أي موظف (كرسي/مساعد/طاقم/موظف محل) لازم تزوّد العدّاد ومايعديش staffLimit. بتشتغل بس لما settings/app.teamJoinEnabled = true |
| v47 | v46 + مقدم الخدمة يقدر يلغي حجز مقبول (status=CANCELLED)، + طابور الكرسي: queueDays (عدّاد اليوم) وqueueTickets (تذاكر من غير أسماء، قراءة لأي مسجّل) وqueueNames (الاسم للزبون نفسه والحلاق صاحب الكرسي وصاحب المحل) وqueueChairs (استراحة/تجهيز)، والنقل لكرسي تاني بتذكرة جديدة عليها movedFrom. الميزة مقفولة بـ settings/app.queueEnabled |
| v55 | v54 + إصلاح عدّاد الطابور: أي زبون مسجّل يزوّد عدّاد اليوم مع تذكرته في نفس العملية (كان صاحب المحل بس، فالزبون التاني في نفس اليوم كان بياخد Permission denied) |
| v56 | v55 المنشور + كود إحالة المندوب: courierCodes (نسخة كود مستقلة عن أكواد المسوقين referralCodes/MK-) وcourierReferralPayouts (المشرف العام بيدخل المبلغ بنفسه ويحدد مستحق/مدفوع)، وكود المندوب في memberRequests، وحقول الربط على سجل المتجر (courierId/courierName/courierCode/courierSince). مفيش أي تراجع في إصلاح الطابور |
| v61 | v59 (queuePayouts) + حقول إعلانات الشغل: لينك التقديم الخارجي `jobs.applyUrl` (https لحد 200 حرف) والمحافظة `jobs.gov` — تراكمي، بيشيل v59 وv60 |
| v62 | v61 + حضور وانصراف الطاقم: staffShifts لكل كرسي في اليوم (inAt/outAt/minutes)، الحلاق بيسجل لنفسه وصاحب المحل والمدير لأي كرسي، وساعات الشهر بتتحسب من السجلات دي |
| v63 | v62 + طابور المحل للزائر (قراءة عامة لـqueueChairs بحالة الكرسي واسم الحلاق، وqueueDays عدّاد اليوم) + الزبون الجاي المحل: الحقل walkIn في queueTickets ومجموعة queueWalkIns (اسم ورقم تليفون، لصاحب المحل والمدير والإدارة بس). queueNames وqueuePayments زي ما هما |

> بيتحدّث مع كل نسخة. التيست `rules-index.test.mjs` بيتأكد إن كل ملف قواعد في الريبو مذكور هنا.
| `firestore.v66.full.rules` | كاملة | منشور — النسخة المعتمدة | = v64 + إعفاء اشتراك لمحل واحد (`merchants.subWaived/subWaivedUntil/subWaivedAt/subWaivedBy`) + حقول انتهاء الوظايف (`jobs.expiresAt/days/extendedAt`). **v65 ملغي وممنوع يتحفظ أو ينشر.** |
| `firestore.v69.full.rules` | كاملة | جاهز للمراجعة — ماتنشرش قبل «نفذ» | = v68 + قراءة `categories` للزائر (get/list) عشان دوائر الأقسام في صفحة المتجر العامة. تراكمي، وبيشيل v67 وv68. |
| `firestore.v68.full.rules` | كاملة | جاهز للمراجعة — ماتنشرش قبل «نفذ» | = v66 + `temporarilyClosed` في النسخة العامة للمتجر (الزائر يشوف إن المحل مقفول) + تسجيل `temporarilyClosedAt/By/ByName` لمفاتيح صاحب النشاط + إصلاح v67 (`publicMatches` بيقارن `subEndsAt/subPlanType` بـ`get()`). **v67 ملغي — v68 بيشيله.** |
| `firestore.v303.jobs-employer.fragment.rules` | فراجمنت | مرجع للتغيير — ماتنشرش لوحدها | حقول صاحب العمل في `jobs`: company/salary/requirements |
| `firestore.v304.marketer-leads.fragment.rules` | فراجمنت | مرجع للتغيير — ماتنشرش لوحدها | بلوك `marketerLeadSheets` (شيت ليدز المسوق — مساعد النشر ٢) |
| `firestore.v304.full.rules` | كاملة | متجاوَزة بـv305 | = v303 + `marketerLeadSheets` (شيت ليدز كل مسوق في مستند واحد: المسوق يقرا ويكتب شيت نفسه، والأدمن يقرا الكل للمتابعة). تراكمي، ومفيش تغيير في أي مجموعة تانية. |
| `firestore.v305.marketer-direct.fragment.rules` | فراجمنت | مرجع للتغيير — ماتنشرش لوحدها | دالة `validAppointment`: السماح بـ`mode = DIRECT` (تعيين مباشر من الأدمن من غير شرط ٥ طلبات ومن غير سبب استثناء) |
| `firestore.v305.full.rules` | كاملة | متجاوَزة بـv306 | = v304 + التعيين المباشر (`mode = DIRECT`) في `marketerAppointments`. `TARGET` و`EXCEPTION` لسه مقبولين لنسخ التطبيق القديمة. تراكمي، ومفيش تغيير في أي مجموعة تانية. |
| `firestore.v306.full.rules` | كاملة | متجاوَزة بـv307 | = v305 + صفتين لحساب واحد: تاجر/مندوب + مسوق (`users.marketer`). الحقول الجديدة محمية زي `role`، و`marketerAccount()` بتخلي شغل المسوق (السحب، شيت الليدز، كود المسوق) شغال للحساب بصفتين، والتعيين بيقبل تاجر/مندوب من غير ما دوره يتغيّر. تراكمي، ومفيش تغيير في أي مجموعة تانية. |
| `firestore.v307.full.rules` | كاملة | جاهزة للمراجعة — ماتنشرش قبل «نفذ» | = v306 + أكواد المسوّقين القصيرة: الكود الجديد ٦ حروف/أرقام زي كود الدعوة، والقديم `MK-`+معرّف الحساب لسه شغال. `referralCodes`: القراءة بالكود لأي مسجل زي الأول، وسرد المجموعة لإدارة الموقع بس، وصاحب الحساب بيعمل نسخة كوده القصير لما يطابق `users.referralCode`. تراكمي، ومفيش تغيير في أي مجموعة تانية. |
| `firestore.v312.full.rules` | كاملة | جاهزة للمراجعة — ماتنشرش قبل «نفذ» | = v311 + محادثات الدعم: `supportThreads/{uid}` ورسايلها في `msgs`. المستخدم بيقرا ويكتب في thread بتاعه بس، والأدمن في الكل. تراكمي، ومفيش تغيير في أي مجموعة تانية. |
| `firestore.v311.full.rules` | كاملة | جاهزة للمراجعة — ماتنشرش قبل «نفذ» | = v310 + صورة إعلان الشغل `jobs.imageUrl` (لينك https قصير أو صورة data URL لحد 160000 حرف، والأدمن بس بيحددها). **v310 = v309 + قراءة التصميم المعتمد للكل عشان صفحة «بصمة» تفتح للزوار — الاتنين متضمنين في v311.** تراكمي، ومفيش تغيير في أي مجموعة تانية. |
| `firestore.v308.full.rules` | كاملة | جاهزة للمراجعة — ماتنشرش قبل «نفذ» | = v307 + قسم المصممين: مجموعتين جديدتين `designers` (تسجيل المصمم وموافقة الإدارة على حسابه) و`publicDesigners` (الصفحة العامة `/d/<code>` بحقول آمنة بس)، و`designs` بيقبل `description` و`sizesWanted` من المصمم و`designerShare` (حصة المصمم لكل قطعة) من الأدمن. تراكمي، ومفيش تغيير في أي مجموعة تانية. |
| `firestore.v303.full.rules` | كاملة | جاهزة للنشر بعد «نفذ» | = v302 + حقول صاحب العمل في `jobs` (company/salary/requirements). تراكمي، ومفيش تغيير في أي مجموعة تانية. |
| `firestore.v299.full.rules` | كاملة | ملغية — ماتنشرش | اتلغت قبل النشر (كانت بتحسب نص قيمة المنتجات في الطلب) |
| `firestore.v300.full.rules` | كاملة | متجاوَزة بـv301 | = v297 + عربون بيدخله الأدمن لكل تصميم وتأكيد تحصيله |
| `firestore.v301.full.rules` | كاملة | متجاوَزة بـv302 | = v300 + مقاسات التصميم (الأدمن بيحدد المقاسات وسعر كل مقاس) |
| `firestore.v302.full.rules` | كاملة | النسخة اللي قبل v303 | = v301 + حقول نسخة الطباعة + سعر وعربون الهودي لوحدهم |
| `firestore.v53.job-alerts.fragment.rules` | فراجمنت | مرجع للتغيير | تنبيهات الشغل jobAlerts (اتضمنت في النسخ الكاملة بعدها) |
| `firestore.v54.full.rules` | كاملة | تراكمي (راجع أول سطور الملف) | = v52 + v53 (تنبيهات الشغل) + الحلاق يقرا مدفوعات كرسيه + commissionPct في shops |
| `firestore.v56.full.rules` | كاملة | تراكمي (راجع أول سطور الملف) | = v55 + إصلاح عدّاد الطابور + كود إحالة المندوب (courierCodes وcourierReferralPayouts) |
| `firestore.v57.full.rules` | كاملة | ملغية — ماتنشرش | موظف الطلبات (orderStaff) — اتعوّضت بـv58 |
| `firestore.v58.full.rules` | كاملة | تراكمي (راجع أول سطور الملف) | موظف الطلبات من غير أي إذن على الطلبات: orderStaffInvites + orderStaff + orderStaffFeed + orderStaffActions |
| `firestore.v59.full.rules` | كاملة | تراكمي (راجع أول سطور الملف) | = v58 + queuePayouts (سجل «تم التسليم» لكشف كل حلاق في شهر) |
| `firestore.v59.payouts.fragment.rules` | فراجمنت | مرجع للتغيير | بلوك queuePayouts (تصفية الحلاقين) |
| `firestore.v61.full.rules` | كاملة | تراكمي (راجع أول سطور الملف) | = v59 + applyUrl (https لحد 200) و gov في jobs |
| `firestore.v61.jobs-fields.fragment.rules` | فراجمنت | مرجع للتغيير | تعديل jobBase: applyUrl + gov |
| `firestore.v64.full.rules` | كاملة | تراكمي (راجع أول سطور الملف) | تراكمي بيشيل v63 (طابور المحل للزائر + queueWalkIns) وv62 (staffShifts) وv61 (applyUrl/gov) |

| `firestore.v322.full.rules` | كاملة | جاهز للمراجعة — ماتنشرش قبل «نفذ» | = v321 + `publicStoreMedia` (صور المتاجر في مستند منفصل): قراءة `get/list` عامة زي `publicMerchantProfiles`، والكتابة لصاحب المتجر أو الإدارة على `logoUrl/coverUrl/coverMobileUrl` بس، بصيغة https أو `data:image/(png|jpeg|webp)`. بتحل الـ403 اللي كان بيرجّع `/store-icon` و`/store-manifest` وصفحة المتجر للبروفايل. تراكمي، ومفيش تغيير في أي مجموعة تانية. |
| `firestore.store-commission.fragment.rules` | فراجمنت | مرجع للتغيير — ماتنشرش لوحده | سجل عمولة المسوّق على طلبات متاجر الموقع: مجموعة `storeOrderCommissions` بس (المسوّق يقرا سجله، السوبر يكتب الحالة `CREDITED`، مفيش حذف). اتضمنت في النسخ الكاملة بعدها. |
| `firestore.v313.full.rules` | كاملة | متجاوَزة — تراكمي (راجع أول سطور الملف) | نسخة كاملة سابقة؛ أحدث نسخة جاهزة للمراجعة هي `firestore.v322.full.rules`. |
| `firestore.v314.full.rules` | كاملة | متجاوَزة — تراكمي (راجع أول سطور الملف) | نسخة كاملة سابقة؛ أحدث نسخة جاهزة للمراجعة هي `firestore.v322.full.rules`. |
| `firestore.v315.full.rules` | كاملة | متجاوَزة — تراكمي (راجع أول سطور الملف) | نسخة كاملة سابقة؛ أحدث نسخة جاهزة للمراجعة هي `firestore.v322.full.rules`. |
| `firestore.v316.full.rules` | كاملة | متجاوَزة — تراكمي (راجع أول سطور الملف) | نسخة كاملة سابقة؛ أحدث نسخة جاهزة للمراجعة هي `firestore.v322.full.rules`. |
| `firestore.v320.full.rules` | كاملة | متجاوَزة — تراكمي (راجع أول سطور الملف) | نسخة كاملة سابقة؛ أحدث نسخة جاهزة للمراجعة هي `firestore.v322.full.rules`. |
| `firestore.v320.tg-groups.fragment.rules` | فراجمنت | مرجع للتغيير — ماتنشرش لوحده | جزء اتضمن في النسخ الكاملة بعده. |
| `firestore.v321.full.rules` | كاملة | متجاوَزة — تراكمي (راجع أول سطور الملف) | نسخة كاملة سابقة؛ أحدث نسخة جاهزة للمراجعة هي `firestore.v322.full.rules`. |
| `firestore.v321.platform-store-sub.fragment.rules` | فراجمنت | مرجع للتغيير — ماتنشرش لوحده | جزء اتضمن في النسخ الكاملة بعده. |
