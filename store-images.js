// صور منتجات محفوظة كملفات على الموقع بدل data URL كبير.
// ليه: رد /store-data بيقص أي صورة أطول من MAX_INLINE_IMAGE_CHARS، فمنتجات «ايما ستور» كانت بتظهر من غير صور.
// الملفات في img/stores/iema/ — نسخة مضغوطة (360 بكسل، جودة 70) من نفس الصور، والأصل في فايرستور ما اتلمسش.
export const MAX_INLINE_IMAGE_CHARS = 20000;

export const PRODUCT_IMAGE_FILES = {
  "prod_3318d103-2007-4f75-bdf2-fb297dde4e83": "/img/stores/iema/prod_3318d103-2007-4f75-bdf2-fb297dde4e83.jpg",
  "prod_wuilt_01": "/img/stores/iema/prod_wuilt_01.jpg",
  "prod_wuilt_03": "/img/stores/iema/prod_wuilt_03.jpg",
  "prod_wuilt_04": "/img/stores/iema/prod_wuilt_04.jpg",
  "prod_wuilt_05": "/img/stores/iema/prod_wuilt_05.jpg",
  "prod_wuilt_06": "/img/stores/iema/prod_wuilt_06.jpg",
  "prod_wuilt_07": "/img/stores/iema/prod_wuilt_07.jpg",
  "prod_wuilt_08": "/img/stores/iema/prod_wuilt_08.jpg",
  "prod_wuilt_09": "/img/stores/iema/prod_wuilt_09.jpg",
  "prod_wuilt_10": "/img/stores/iema/prod_wuilt_10.jpg",
  "prod_wuilt_11": "/img/stores/iema/prod_wuilt_11.jpg",
  "prod_wuilt_12": "/img/stores/iema/prod_wuilt_12.jpg",
  "prod_wuilt_13": "/img/stores/iema/prod_wuilt_13.jpg",
  "prod_wuilt_14": "/img/stores/iema/prod_wuilt_14.jpg",
  "prod_wuilt_15": "/img/stores/iema/prod_wuilt_15.jpg",
  "prod_wuilt_16": "/img/stores/iema/prod_wuilt_16.jpg",
  "prod_wuilt_17": "/img/stores/iema/prod_wuilt_17.jpg",
  "prod_wuilt_18": "/img/stores/iema/prod_wuilt_18.jpg",
  "prod_wuilt_19": "/img/stores/iema/prod_wuilt_19.jpg",
  "prod_wuilt_20": "/img/stores/iema/prod_wuilt_20.jpg",
  "prod_wuilt_21": "/img/stores/iema/prod_wuilt_21.jpg",
  "prod_wuilt_22": "/img/stores/iema/prod_wuilt_22.jpg",
  "prod_wuilt_23": "/img/stores/iema/prod_wuilt_23.jpg",
  "prod_wuilt_24": "/img/stores/iema/prod_wuilt_24.jpg",
  "prod_wuilt_25": "/img/stores/iema/prod_wuilt_25.jpg",
  "prod_wuilt_26": "/img/stores/iema/prod_wuilt_26.jpg",
};

// بنختار الصورة اللي تتعرض: رابط https زي ما هو، data URL قصير زي ما هو،
// ولو الصورة data URL طويل (بيتقص) بنستخدم نسخة الملف المضغوطة لو موجودة.
export function productImageUrl(raw, id) {
  const img = String(raw == null ? "" : raw);
  if (!img) return "";
  if (/^https:\/\//.test(img)) return img;
  if (img && img.length <= MAX_INLINE_IMAGE_CHARS) return img;
  return PRODUCT_IMAGE_FILES[String(id || "")] || "";
}
