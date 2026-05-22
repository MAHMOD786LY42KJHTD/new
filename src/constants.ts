export const CAT_ICONS: Record<string, string> = {
  'أكل': '🍔',
  'مواصلات': '🚗',
  'تسوق': '🛍️',
  'صحة': '💊',
  'ترفيه': '🎮',
  'فواتير': '🧾',
  'تعليم': '📚',
  'ملابس': '👔',
  'منزل': '🏠',
  'اتصالات': '📱',
  'رياضة': '⚽',
  'سفر': '✈️',
  'هدايا': '🎁',
  'ادخار': '💰',
  'أخرى': '📦',
};

export const CAT_COLORS: Record<string, string> = {
  'أكل': '#f59e0b',
  'مواصلات': '#3b82f6',
  'تسوق': '#ec4899',
  'صحة': '#22c55e',
  'ترفيه': '#8b5cf6',
  'فواتير': '#ef4444',
  'تعليم': '#06b6d4',
  'ملابس': '#f97316',
  'منزل': '#84cc16',
  'اتصالات': '#6366f1',
  'رياضة': '#14b8a6',
  'سفر': '#0ea5e9',
  'هدايا': '#d946ef',
  'ادخار': '#10b981',
  'أخرى': '#9ca3af',
};

export const WAL_COLORS: Record<string, string> = {
  'wahda': '#60a5fa',
  'naqdw': '#fbbf24',
  'emergency': '#a78bfa',
  'shamal': '#4ade80',
};

export const MONTHS = [
  'يناير','فبراير','مارس','أبريل','مايو','يونيو',
  'يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'
];

export const CURRENCIES = [
  { code: 'LYD', symbol: 'د.ل', name: 'الدينار الليبي' },
  { code: 'SAR', symbol: 'ر.س', name: 'الريال السعودي' },
  { code: 'AED', symbol: 'د.إ', name: 'الدرهم الإماراتي' },
  { code: 'EGP', symbol: 'ج.م', name: 'الجنيه المصري' },
  { code: 'USD', symbol: '$', name: 'الدولار الأمريكي' },
  { code: 'EUR', symbol: '€', name: 'اليورو' },
  { code: 'GBP', symbol: '£', name: 'الجنيه الإسترليني' },
  { code: 'TND', symbol: 'د.ت', name: 'الدينار التونسي' },
  { code: 'MAD', symbol: 'د.م', name: 'الدرهم المغربي' },
];

export const NOTIF_TIPS = [
  'سجّل مصاريفك اليومية للحفاظ على ميزانيتك 💰',
  'ادخار 20% من راتبك يصنع فرقاً كبيراً في المستقبل 🌟',
  'تجنب الإنفاق العاطفي - فكّر قبل الشراء 🤔',
  'ضع هدفاً للادخار هذا الشهر وحافظ عليه 🎯',
  'الاستثمار في نفسك أفضل استثمار على الإطلاق 📚',
  'راجع مصاريفك الأسبوعية لتبقى على المسار الصحيح 📊',
  'الادخار الصغير المنتظم يتحول إلى ثروة كبيرة ✨',
  'هل سجّلت مصاريف اليوم؟ لا تنسَ! ✍️',
  'خصص جزءاً من راتبك لصندوق الطوارئ 🛡️',
  'قارن أسعار المنتجات قبل الشراء لتوفير المال 💡',
];

export const DEFAULT_WALLET_NAMES = {
  wahda: { name: 'مصرف الوحدة', desc: 'الحساب البنكي الرئيسي', icon: '🏦' },
  naqdw: { name: 'نقد يومي', desc: 'مصاريف يومية', icon: '💵' },
  emergency: { name: 'ظرف الطوارئ', desc: 'نقد احتياطي', icon: '🪣' },
  shamal: { name: 'محفظة الادخار + الاستثمار', desc: 'ادخار وتنمية المال', icon: '🌱' },
};

export const PAYMENT_METHODS_LOCAL = [
  { id: 'mobi', name: 'موبي كاش', icon: '📱', country: 'ليبيا' },
  { id: 'tadawul', name: 'تداول', icon: '💳', country: 'ليبيا' },
  { id: 'wahda_pay', name: 'مصرف الوحدة', icon: '🏦', country: 'ليبيا' },
  { id: 'sahel', name: 'مصرف الصحاري', icon: '🏧', country: 'ليبيا' },
];

export const PAYMENT_METHODS_INTL = [
  { id: 'visa', name: 'Visa', icon: '💳', country: 'دولي' },
  { id: 'mastercard', name: 'Mastercard', icon: '💳', country: 'دولي' },
  { id: 'paypal', name: 'PayPal', icon: '🅿️', country: 'دولي' },
  { id: 'stcpay', name: 'STC Pay', icon: '📲', country: 'السعودية' },
  { id: 'mada', name: 'مدى', icon: '🏧', country: 'السعودية' },
];
