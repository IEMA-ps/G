// صفحة كورس المسوقين: تفتح بكود المسوق بس، ومش ظاهرة في أي قائمة.
// الفيديوهات لسه مش جاهزة: كل درس له videoUrl فاضي، ولما تجهز بيتحط هنا أو من مجموعة courseVideos.
export const VIDEO_BASE = ''; // مثال: 'https://www.youtube.com/embed/'
export const DAYS = [
  {day: 'اليوم الأول — البداية', lessons: [
    {id: 'l1', title: 'إيه هو على بابك', lines: ['فكرة المنصة: العميل بيطلب من متجر منطقته، وإحنا بنوصّل.', 'إنت بتجيب التاجر، والمنصة بتكمّل الباقي.'], videoUrl: ''},
    {id: 'l2', title: 'دور المسوق بالظبط', lines: ['بتوصل للمحل، بتشرح الفايدة، وبتمسك التسجيل.', 'العمولة بتتحسب من الطلبات المسلّمة بعد التسليم.'], videoUrl: ''}
  ]},
  {day: 'اليوم التاني — الكلام مع التاجر', lessons: [
    {id: 'l3', title: 'أول ٣٠ ثانية', lines: ['ابدأ بسؤال عن المحل مش بعرض.', 'اسمع المشكلة قبل ما تتكلم عن الحل.'], videoUrl: ''},
    {id: 'l4', title: 'الاعتراضات الشائعة', lines: ['«أنا عندي زباين» و«مش محتاج» — إزاي ترد من غير جدال.', 'اعرض تجربة متجر شغّال في نفس منطقته.'], videoUrl: ''}
  ]},
  {day: 'اليوم التالت — التسجيل خطوة بخطوة', lessons: [
    {id: 'l5', title: 'بيانات المحل الصح', lines: ['اسم المتجر، المنطقة، التليفون — من غير رقم غلط.', 'الصور والمنتجات بتتظبط بعد كده، مش دلوقتي.'], videoUrl: ''},
    {id: 'l6', title: 'كود التسجيل بتاعك', lines: ['كل تاجر يسجّل بكودك، وإلا مش هيتحسب لك.', 'تأكد إن الكود اتكتب صح قبل ما تسيبه.'], videoUrl: ''}
  ]},
  {day: 'اليوم الرابع — بعد التسجيل', lessons: [
    {id: 'l7', title: 'متابعة أول طلب', lines: ['أول طلب هو اللي بيقنع التاجر.', 'تابع معاه لحد التسليم الأول.'], videoUrl: ''},
    {id: 'l8', title: 'حل المشاكل من غير تصعيد', lines: ['المشكلة اللي بتحلها بنفسك بتكسب ثقة.', 'اللي محتاج إدارة، ابعتها بسرعة ومن غير لف.'], videoUrl: ''},
    {id: 'l9', title: 'شغل الحي والزيارات', lines: ['خط سير يومي بسيط بيوفر وقت.', 'الزيارة التانية أهم من الأولى.'], videoUrl: ''}
  ]},
  {day: 'اليوم الخامس — الفلوس والتقارير', lessons: [
    {id: 'l10', title: 'أرقامك في لوحة المسوق', lines: ['شوف شغلك وتجارك وأرباحك من مكان واحد.', 'راجع أرقامك كل أسبوع، مش كل يوم.'], videoUrl: ''},
    {id: 'l11', title: 'خطة الشهر الأول', lines: ['حدد عدد زيارات يومي وعدد تجار في الأسبوع.', 'قيس، وعدّل الخطة على اللي بيشتغل.'], videoUrl: ''}
  ]}
];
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
.vid{background:#F3ECE5;border:1px dashed #D8C8BB;border-radius:12px;padding:22px;text-align:center;font-size:12.5px;color:var(--soft)}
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

export function courseHTML(doneIds = []) {
  const done = new Set(doneIds);
  return `<h2 style="font-size:18px;margin:14px 0 4px">الكورس — ${TOTAL_LESSONS} درس</h2>
  <p style="font-size:13px;color:var(--soft);margin:0 0 6px">اتفرّج على الدرس، وعلّم عليه لما تخلص.</p>
  ${DAYS.map(d => `<div class="day">${esc(d.day)}</div>` + d.lessons.map(l => `
    <div class="lesson" data-lesson="${esc(l.id)}">
      <h3>${esc(l.title)}</h3>
      <p>${l.lines.map(esc).join('<br>')}</p>
      ${l.videoUrl
        ? `<div class="vid"><a href="${esc(l.videoUrl)}" target="_blank" rel="noopener">شوف الفيديو</a></div>`
        : `<div class="vid">الفيديو لسه مش جاهز — هيتحط هنا</div>`}
      <label style="display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13px">
        <input type="checkbox" data-done="${esc(l.id)}" ${done.has(l.id) ? 'checked' : ''}> خلّصت الدرس
      </label>
    </div>`).join('')).join('')}`;
}
