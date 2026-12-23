// صفحة كورس المسوقين: تفتح بكود المسوق بس، ومش ظاهرة في أي قائمة.
// كل درس له مدة بالثواني، والملف بيتجاب من الوركر بعد ما يتأكد من كود المسوق والعدّاد.
// الفيديوهات مش بتتحمّل من مسار مكشوف: الصفحة بتطلب تذكرة من الوركر بعد التأكد من الكود والعدّاد.
export const durLabel = s => { const t = Math.max(0, Math.round(Number(s) || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
// علامة مائية ثابتة (overlay) باسم المشترك ورقمه. مش محروقة في الفيديو، فهي بتنبّه اللي بيصوّر
// الشاشة إن النسخة بتاعته — مش حماية: اللي عايز ينسخ الفيديو هينسخه بأي برنامج تسجيل.
export const markLabel = (who) => {
  const name = String((who && who.name) || '').trim();
  const phone = String((who && who.phone) || '').trim();
  if (!name && !phone) return 'مشترك على بابك';
  return [name, phone].filter(Boolean).join(' · ');
};
// مشغل بيتحط في الصفحة بس لما المسوق يدوس تشغيل: قبل كده مفيش أي طلب على الفيديو.
// nofullscreen معناها إننا بنعمل ملء الشاشة بنفسنا على الغلاف، عشان العلامة المائية تفضل ظاهرة.
export const playerHTML = (url, left, limit, who) => `<div class="vwrap">
    <video class="vplay" controls autoplay playsinline preload="none" disablepictureinpicture controlslist="nodownload nofullscreen noplaybackrate noremoteplayback" src="${esc(url)}"></video>
    <div class="vmark">${esc(markLabel(who))}</div>
    <button class="vfull" type="button" aria-label="ملء الشاشة">⛶</button>
  </div>
  <div class="vmeta">متبقي ${left} من ${limit}</div>`;
export const DAYS = [
  {day: 'اليوم الأول — البداية', lessons: [
    {id: 'l1', title: 'إيه هو على بابك', lines: ['فكرة المنصة: العميل بيطلب من متجر منطقته، وإحنا بنوصّل.', 'إنت بتجيب التاجر، والمنصة بتكمّل الباقي.'], dur: 31},
    {id: 'l2', title: 'دور المسوق بالظبط', lines: ['بتوصل للمحل، بتشرح الفايدة، وبتمسك التسجيل.', 'العمولة بتتحسب من الطلبات المسلّمة بعد التسليم.'], dur: 38}
  ]},
  {day: 'اليوم التاني — الكلام مع التاجر', lessons: [
    {id: 'l3', title: 'أول ٣٠ ثانية', lines: ['ابدأ بسؤال عن المحل مش بعرض.', 'اسمع المشكلة قبل ما تتكلم عن الحل.'], dur: 30},
    {id: 'l4', title: 'الاعتراضات الشائعة', lines: ['«أنا عندي زباين» و«مش محتاج» — إزاي ترد من غير جدال.', 'اعرض تجربة متجر شغّال في نفس منطقته.'], dur: 31}
  ]},
  {day: 'اليوم التالت — التسجيل خطوة بخطوة', lessons: [
    {id: 'l5', title: 'بيانات المحل الصح', lines: ['اسم المتجر، المنطقة، التليفون — من غير رقم غلط.', 'الصور والمنتجات بتتظبط بعد كده، مش دلوقتي.'], dur: 25},
    {id: 'l6', title: 'كود التسجيل بتاعك', lines: ['كل تاجر يسجّل بكودك، وإلا مش هيتحسب لك.', 'تأكد إن الكود اتكتب صح قبل ما تسيبه.'], dur: 29}
  ]},
  {day: 'اليوم الرابع — بعد التسجيل', lessons: [
    {id: 'l7', title: 'متابعة أول طلب', lines: ['أول طلب هو اللي بيقنع التاجر.', 'تابع معاه لحد التسليم الأول.'], dur: 29},
    {id: 'l8', title: 'حل المشاكل من غير تصعيد', lines: ['المشكلة اللي بتحلها بنفسك بتكسب ثقة.', 'اللي محتاج إدارة، ابعتها بسرعة ومن غير لف.'], dur: 31},
    {id: 'l9', title: 'شغل الحي والزيارات', lines: ['خط سير يومي بسيط بيوفر وقت.', 'الزيارة التانية أهم من الأولى.'], dur: 29}
  ]},
  {day: 'اليوم الخامس — الفلوس والتقارير', lessons: [
    {id: 'l10', title: 'أرقامك في لوحة المسوق', lines: ['شوف شغلك وتجارك وأرباحك من مكان واحد.', 'راجع أرقامك كل أسبوع، مش كل يوم.'], dur: 30},
    {id: 'l11', title: 'خطة الشهر الأول', lines: ['حدد عدد زيارات يومي وعدد تجار في الأسبوع.', 'قيس، وعدّل الخطة على اللي بيشتغل.'], dur: 36}
  ]}
];
export const VIEW_LIMIT = 3;
export const limitFor = (id, extra) => VIEW_LIMIT + Math.max(0, Number((extra && extra[id]) || 0));
export const LESSONS_BY_ID = DAYS.reduce((m,d)=>{ d.lessons.forEach(l=>{ m[l.id]=l; }); return m; }, {});
export const TOTAL_LESSONS = DAYS.reduce((n, d) => n + d.lessons.length, 0);

export const CSS = `
:root{--brand:#C9401D;--ink:#1E1713;--soft:#6B5B52;--line:#EADFD5;--paper:#FFF8EE;--card:#fff}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:Cairo,system-ui,-apple-system,sans-serif;line-height:1.7}
header{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line);background:#fff}
header img{width:38px;height:38px;border-radius:10px}
main{max-width:720px;margin:0 auto;padding:18px 16px 60px}
.gate{background:#fff;border:1px solid var(--line);border-radius:18px;padding:22px;text-align:center;margin-top:26px}
.gate h1{font-size:20px;margin:6px 0 6px}
.gate p{font-size:13.5px;color:var(--soft);margin:0 0 16px}
.gate input{width:100%;padding:14px;border:1px solid var(--line);border-radius:12px;font-family:inherit;font-size:16px;text-align:center;letter-spacing:1px;direction:ltr}
.gate button{margin-top:12px;width:100%;padding:14px;border:0;border-radius:12px;background:var(--brand);color:#fff;font-family:inherit;font-size:15px;font-weight:700}
.err{color:#B42318;font-size:13px;margin-top:10px;min-height:18px}
.day{margin:18px 0 6px;font-size:13px;font-weight:800;color:var(--brand)}
.lesson{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:12px}
.lesson h3{font-size:15px;margin:0 0 6px}
.lesson p{font-size:13px;color:var(--soft);margin:0 0 10px}
.vid{background:#F3ECE5;border:1px dashed #D8C8BB;border-radius:12px;padding:18px;text-align:center;font-size:12.5px;color:var(--soft)}
.vid.locked{background:#FBEAE7;border-color:#E7B7AE;color:#8A2D1C;font-weight:700}
.vid .play{border:0;background:var(--brand);color:#fff;border-radius:10px;padding:10px 18px;font-family:inherit;font-size:13.5px;font-weight:700}
.vid .vplay{display:block;width:100%;max-height:72vh;border-radius:12px;background:#000;margin:0 auto}
@media(min-width:760px){.vid .vplay{max-width:min(100%,520px);max-height:none}}
.vid.playing{padding:0;border:0;background:transparent}
.vwrap{position:relative;display:block;margin:0 auto;width:100%;max-width:min(100%,520px);line-height:0}
.vwrap .vplay{display:block;width:100%}
.vmark{position:absolute;left:8px;bottom:8px;max-width:78%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:4px 9px;border-radius:8px;background:rgba(0,0,0,.45);color:#fff;font-size:11.5px;font-weight:700;line-height:1.6;direction:ltr;pointer-events:none;user-select:none;-webkit-user-select:none;opacity:.85}
.vfull{position:absolute;right:8px;top:8px;border:0;border-radius:8px;background:rgba(0,0,0,.45);color:#fff;font-size:15px;line-height:1.2;padding:4px 9px;cursor:pointer}
.vwrap:fullscreen{max-width:none;width:100%;height:100%;background:#000}
.vwrap:fullscreen .vplay{width:100%;height:100vh;max-height:100vh}
.vwrap:fullscreen .vmark{font-size:16px;left:16px;bottom:16px}
.vmeta{font-size:11.5px;color:var(--soft);margin-top:8px}
footer{text-align:center;font-size:12px;color:var(--soft);padding:24px 16px}
`;

export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function gateHTML() {
  return `<div class="gate">
    <h1>كورس المسوقين</h1>
    <p>ادخل كود المسوق بتاعك عشان تفتح الكورس.</p>
    <input id="courseCode" placeholder="كود المسوق" autocomplete="off" autocapitalize="characters">
    <button id="courseOpen" type="button">افتح الكورس</button>
    <div class="err" id="courseErr"></div>
  </div>`;
}

export function courseHTML(doneIds = [], views = {}, extra = {}) {
  const done = new Set(doneIds);
  return `<h2 style="font-size:18px;margin:14px 0 4px">الكورس — ${TOTAL_LESSONS} درس</h2>
  <p style="font-size:13px;color:var(--soft);margin:0 0 6px">كل فيديو بيفتح ${VIEW_LIMIT} مرات (والإدارة تقدر تزوّد). اتفرّج وعلّم على الدرس لما تخلص.</p>
  ${DAYS.map(d => `<div class="day">${esc(d.day)}</div>` + d.lessons.map(l => lessonHTML(l, done.has(l.id), Number(views[l.id] || 0), limitFor(l.id, extra))).join('')).join('')}`;
}

export function lessonHTML(l, isDone, used, limit = VIEW_LIMIT) {
  const left = Math.max(0, limit - used);
  const locked = left <= 0;
  const meta = l.dur ? durLabel(l.dur) + ' · ' : '';
  return `<div class="lesson" data-lesson="${esc(l.id)}">
    <h3>${esc(l.title)}</h3>
    <p>${l.lines.map(esc).join('<br>')}</p>
    ${locked
      ? `<div class="vid locked">خلصت مرات المشاهدة المتاحة للدرس ده</div>`
      : `<div class="vid"><button type="button" class="play" data-play="${esc(l.id)}">▶ شغّل الدرس</button><div class="vmeta">${meta}متبقي ${left} من ${limit}</div></div>`}
    <label style="display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13px">
      <input type="checkbox" data-done="${esc(l.id)}" ${isDone ? 'checked' : ''}> خلّصت الدرس
    </label>
  </div>`;
}
