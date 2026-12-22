// Arabic display names for the master file, where the file itself has none.
// Nothing here changes the data: it is only text the pages show in Arabic mode.
// Rule (owner's decision): the English technical name stays the label, and a short natural Arabic
// line sits under it. Track and phase names that the file already has in Arabic are never overridden.
import type { Phase, Track } from './types'

/** Short Arabic name per master track id. Only the six tracks whose `name_ar` is null are needed here. */
export const TRACK_AR: Readonly<Record<string, string>> = {
  net: 'هندسة الشبكات',
  cloud: 'الحوسبة السحابية',
  devops: 'ديف أوبس',
  sec: 'أمن الشبكات',
  soc: 'محلل SOC (الفريق الأزرق)',
  pentest: 'اختبار الاختراق',
}

/** Arabic name per phase id, for every phase whose `name_ar` is empty but whose English name exists. */
export const PHASE_AR: Readonly<Record<string, string>> = {
  // net: the source gives numbers only ("1.0 ..."), so the number stays in the name
  'net.phase.none.1.0-network-infrastructure-and-connectiv': '1.0 البنية التحتية للشبكات والاتصال',
  'net.phase.none.2.0-switching-and-network-access-25': '2.0 السويتشنج والوصول للشبكة',
  'net.phase.none.3.0-ip-routing-20': '3.0 توجيه IP',
  'net.phase.none.4.0-network-services-and-security-20': '4.0 خدمات الشبكة والأمان',
  'net.phase.none.5.0-ai-and-network-operations-and-manage': '5.0 الذكاء الاصطناعي وعمليات الشبكة وإدارتها',
  'net.phase.none.core-350-401-encor': 'الأساسي: 350-401 ENCOR',
  'net.phase.none.concentration-choose-one': 'التخصص (اختر واحد)',
  'net.phase.none.1.0-network-infrastructure-30': '1.0 البنية التحتية للشبكة',
  'net.phase.none.2.0-software-defined-infrastructure-25': '2.0 البنية التحتية المعرّفة بالبرمجيات',
  'net.phase.none.3.0-transport-technologies-and-solutions': '3.0 تقنيات النقل وحلولها',
  'net.phase.none.4.0-infrastructure-security-and-services': '4.0 أمن البنية التحتية وخدماتها',
  'net.phase.none.5.0-infrastructure-automation-and-progra': '5.0 أتمتة البنية التحتية والبرمجة',

  'cloud.phase.prereq': 'متطلبات المسار (كانت المرحلة 0 في المصدر)',

  'devops.phase.1': 'لينكس وBash',
  'devops.phase.2': 'الشبكات لديف أوبس',
  'devops.phase.3': 'Git وGitHub',
  'devops.phase.4': 'بايثون',
  'devops.phase.5': 'دوكر والحاويات',
  'devops.phase.6': 'CI/CD',
  'devops.phase.7': 'الكلاود (من غير تكلفة)',
  'devops.phase.8': 'البنية التحتية كود',
  'devops.phase.9': 'كوبرنيتس',
  'devops.phase.10': 'المراقبة',
  'devops.phase.11': 'DevSecOps',

  'sec.phase.prereq': 'متطلبات المسار (المرحلة 0B في المصدر): أساسيات الأمان',
  'sec.phase.1': 'أساسيات الفايروول',
  'sec.phase.2': 'إدارة فايروول المؤسسات (FortiGate)',
  'sec.phase.3': 'VPN والاتصال الآمن',
  'sec.phase.4': 'تقسيم الشبكة والتحكم في الوصول',
  'sec.phase.5': 'IDS/IPS ومنع التهديدات',
  'sec.phase.6': 'مراقبة الأمان والإدارة المركزية',
  'sec.phase.7': 'التوافر العالي والتصميم الآمن للمؤسسة',
  'sec.phase.8': 'أمن الشبكات المتقدم',
  'sec.phase.9': 'أتمتة أمن الشبكات',
  'sec.phase.10': 'مشروع التخرج والاستعداد للوظيفة',

  'soc.phase.1': 'أساسيات الأمن السيبراني وSOC',
  'soc.phase.2': 'لوجات نظام التشغيل ومراقبة الأجهزة',
  'soc.phase.3': 'أساسيات SIEM وتحليل اللوجات',
  'soc.phase.4': 'كشف التهديدات وMITRE ATT&CK',
  'soc.phase.5': 'فرز التنبيهات والتحقيق',
  'soc.phase.6': 'مراقبة أمن الشبكة',
  'soc.phase.7': 'الاستجابة للحوادث وأساسيات البرمجيات الخبيثة',
  'soc.phase.8': 'استخبارات التهديدات والبحث عنها (مستوى تعريفي)',
  'soc.phase.9': 'أتمتة SOC وأساسيات الكلاود (مستوى تعريفي)',
  'soc.phase.10': 'مشروع SOC L1 والاستعداد للوظيفة',

  'uiux.phase.1': 'مقدمة',
  'uiux.phase.2': 'أساسيات التصميم',
  'uiux.phase.3': 'بحث تجربة المستخدم',
  'uiux.phase.4': 'عملية تصميم التجربة',
  'uiux.phase.5': 'فيجما',
  'uiux.phase.6': 'واجهات وتجربة متقدمة',
  'uiux.phase.7': 'تطبيق عملي',

  'gd.phase.1': 'أساسيات التصميم',
  'gd.phase.2': 'نظرية الألوان والخطوط',
  'gd.phase.3': 'أدوبي فوتوشوب',
  'gd.phase.4': 'أدوبي إليستريتور',
  'gd.phase.5': 'الهوية البصرية ومشاريع عملية',

  'dm.phase.1': 'أساسيات التسويق الرقمي',
  'dm.phase.2': 'استراتيجية التسويق وأبحاث السوق',
  'dm.phase.3': 'SEO والتسويق بالسوشيال ميديا',
  'dm.phase.4': 'الإعلانات المدفوعة وإدارة الحملات',
  'dm.phase.5': 'تحليلات التسويق والتحسين',

  'mobile.phase.1': 'أساسيات Dart',
  'mobile.phase.2': 'Flutter والواجهات',
  'mobile.phase.3': 'إدارة الحالة وقواعد البيانات المحلية',
  'mobile.phase.4': 'الباك إند وAPIs',
  'mobile.phase.5': 'الاختبار والنشر',
}

const clean = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null)

/** True when the text contains at least one Arabic letter. */
export const hasArabic = (v: string | null | undefined): boolean => !!v && /[\u0600-\u06FF]/.test(v)

/** The Arabic name of a track: the file's own text first, then the short name written here. */
export function trackAr(t: Pick<Track, 'id' | 'name_ar'>): string | null {
  return clean(t.name_ar) ?? TRACK_AR[t.id] ?? null
}

/** The English name of a track, as the label that stays in place in both languages. */
export function trackEn(t: Pick<Track, 'id' | 'name_en'>): string {
  return clean(t.name_en) ?? t.id
}

/** The Arabic name of a phase: the file's own text first, then the name written here. */
export function phaseAr(p: Pick<Phase, 'id' | 'name_ar'>): string | null {
  return clean(p.name_ar) ?? PHASE_AR[p.id] ?? null
}

/** The English name of a phase, if the file has one. */
export function phaseEn(p: Pick<Phase, 'name_en'>): string | null {
  return clean(p.name_en)
}
