// رقم نسخة كاش الـservice worker — التستات القديمة كانت بتقارنه بنطاق ثابت (v1xx)
// فبقت تفشل لما الرقم كبر. بنقراه رقم وبنقارنه بحد أدنى بدل ما نحبس الرقم في نطاق.
export function cacheVersion(src) {
  const m = /CACHE='alababak-services-v(\d+)'/.exec(String(src || ''));
  return m ? Number(m[1]) : 0;
}
