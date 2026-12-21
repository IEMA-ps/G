// متجر «بصمة» التابع للموقع: متجر مستقل للتصميمات، زي «فكرة» و«إيما».
// التصميمات بتفضل في مجموعة designs (مصدر واحد للحقيقة، من غير تكرار)، والمتجر بيعرضها على صفحته
// وعلى اللينك القصير /s/basma. المتجر نفسه مستند في merchants بعلامة platformStore (اشتراك دائم وظهور
// لكل المحافظات ولكل الزوار) + علامة designsStore (صفحته بتعرض تصميمات المصممين مش منتجات عادية).
import { mockupFor, priceFor, sizeList, colorsForDisplay } from './designs.js';

// ٢١٠٠-٠١-٠١: نهاية اشتراك المتجر التابع للموقع (عمليًا دائم) — لازم تبقى في المستقبل عشان المتجر يبقى قابل للطلب.
export const SITE_STORE_SUB_ENDS_AT = 4102444800000;
export const BASMA = {
  id: 'merch_basma',
  // storeToken('merch_basma') بنفس ترميز store-sharing.js — مكتوب هنا عشان يتحسب من غيره في الاختبارات.
  token: 'ibWVyY2hfYmFzbWE',
  link: '/s/basma',
  name: 'بصمة',
  activityType: 'دعاية وإعلان ومطبوعات',
  description: 'بصمة — تصميمات مصممين على هودي وتيشيرت. اختار التصميم، واطلبه مطبوع على القطعة اللي تحبها.',
  address: 'المحافظة: القاهرة | المنطقة: وسط البلد',
  openTime: '09:00',
  closeTime: '23:00',
  // اللوجو المختار (الختم): القرص البرتقالي والبصمة محفورة جواه + اسم «بصمة».
  logo: 'https://3alababk.com/img/basma-logo.png',
};
// الاسم اللاتيني في اللينك القصير → اسم المتجر. /s/basma بيتبعت بـ301 على /s/basma~<token> في _redirects.
export const BASMA_ALIAS = {basma: BASMA.name};
export const isBasmaStore = m => !!m && (m.designsStore === true || String((m && m.businessName) || '').trim() === BASMA.name);
// مستند المتجر: نفس شكل متجر «فكرة» بالحرف (متجر تابع للموقع + اشتراك دائم، من غير حساب تاجر).
export function basmaStoreDoc(now = Date.now(), by = null) {
  return {
    businessName: BASMA.name,
    activityType: BASMA.activityType,
    description: BASMA.description,
    address: BASMA.address,
    status: 'ACTIVE',
    platformStore: true,
    designsStore: true,
    ownerId: null,
    managerName: 'إدارة على بابك',
    openTime: BASMA.openTime,
    closeTime: BASMA.closeTime,
    closedDays: [5], // زي فكرة: إجازة الجمعة
    minOrderAmount: 0,
    commissionPercent: null,
    rating: 4.8,
    totalOrdersCount: 0,
    subscriptionModel: 'MERCHANT_V2',
    subPlanType: 'ORDERING',
    subPlanId: 'ordering_12m_v2',
    subPlanName: 'باقة الطلبات',
    // اشتراك دائم فعليًا (متجر تابع للموقع): تاريخ بعيد بدل صفر، لأن بوابة الطلب ونسخة المتجر
    // العامة بيعتمدوا على subEndsAt في المستقبل عشان المتجر يبقى قابل للطلب وبروفايله العام يتكتب.
    subEndsAt: SITE_STORE_SUB_ENDS_AT,
    subOrderCommissionPercent: 2,
    subTermsVersion: '1',
    subWaived: true,
    subWaivedAt: now,
    subWaivedBy: by,
    subWaivedUntil: 0,
    temporarilyClosed: false,
    registeredAt: now,
    email: '',
    logoUrl: BASMA.logo,
    coverUrl: '',
    categoryIds: '',
    googleMapsUrl: '',
  };
}
// النسخة العامة اللي صفحة الزائر بتقراها. الحقول محدودة بقواعد publicMerchantProfiles،
// وكل قيمة لازم تطابق مستند المتجر نفسه (زي businessName/address/status/subEndsAt).
export function basmaPublicProfile(store, publishedAt = Date.now()) {
  const s = store || {};
  return {
    id: BASMA.id,
    businessName: s.businessName || BASMA.name,
    description: s.description || BASMA.description,
    address: s.address || BASMA.address,
    activityType: s.activityType || BASMA.activityType,
    openTime: s.openTime || BASMA.openTime,
    closeTime: s.closeTime || BASMA.closeTime,
    status: s.status || 'ACTIVE',
    subEndsAt: Number(s.subEndsAt) || 0,
    subPlanType: s.subPlanType || 'ORDERING',
    temporarilyClosed: false,
    platformStore: true,
    googleMapsUrl: '',
    coverUrl: s.coverUrl || '',
    logoUrl: s.logoUrl || '',
    publishedAt: Number(publishedAt) || Date.now(),
  };
}
// منتجات التصميمات (design_*) بتاعة فكرة: بتظهر في متجر بصمة بس، ومش بتظهر في فكرة خالص.
// المنتج نفسه بيفضل موجود وشغال (الطلب والتقديم بيعتمدوا عليه) — اللي بيتغيّر هو مين بيعرضه.
export const isDesignProduct = p => !!(p && p.designId);
export const storeVisibleProducts = (products, {basma = false} = {}) => (products || []).filter(p => p && (basma || !p.designId));
const designKey = d => String((d && d.id) || '').replace(/[^A-Za-z0-9_-]/g, '');
export const basmaHoodieId = d => 'design_' + designKey(d) + '_hoodie';
export const basmaTeeId = d => 'design_' + designKey(d);
// التصميم المعتمد بس اللي له سعر بيظهر في المتجر — نفس شرط صفحة بصمة.
export const basmaDesigns = list => (list || []).filter(d => d && d.status === 'APPROVED' && Number(d.hoodiePrice || d.price) > 0);
// صورة التصميم اللي تتعرض: الموك أب على الهودي الأول (التصميم بيتطبع على قطعة)،
// وبعدها صورة التصميم المسطحة لو مفيش موك أب. الهودي هو الافتراضي في متجر بصمة.
export const designImage = (d, garment = 'hoodie') => mockupFor(d && d.id, garment) || String((d && d.imageUrl) || '');
// كل اللي بطاقة التصميم محتاجاه: صورة الهودي، سعره، والمقاسات والألوان المتاحة للهودي.
// الهودي هو الافتراضي لأن التصميم بيتباع مطبوع على قطعة، والهودي اللي في الصور.
export function designView(d, colors = []) {
  return {
    image: designImage(d, 'hoodie'),
    price: Number(priceFor(d, 'hoodie')) || 0,
    sizes: sizeList(d),
    colors: colorsForDisplay(colors).map(c => c.label),
    garment: 'هودي',
  };
}
export function basmaItem(d) {
  return {
    id: basmaHoodieId(d),
    designId: designKey(d),
    title: String((d && d.title) || 'تصميم'),
    designer: String((d && d.designerName) || ''),
    price: Number(d && (d.hoodiePrice || d.price)) || 0,
    productId: basmaHoodieId(d),
    teeId: basmaTeeId(d),
    image: designImage(d),
  };
}
export const basmaItems = list => basmaDesigns(list).map(basmaItem);
// نفس التصميمات بشكل منتجات لصفحة المتجر العامة (/store-data) — نفس حقول المنتجات اللي الصفحة بترسمها.
export function basmaStoreProducts(list) {
  return basmaItems(list).map(it => ({
    id: it.id, title: it.title, price: it.price, oldPrice: 0, flashPrice: 0, flashEndsAt: 0,
    categoryId: 'cat_designs_hoodie', imageUrl: it.image, soldCount: 0, options: [], createdAt: 0,
  }));
}
