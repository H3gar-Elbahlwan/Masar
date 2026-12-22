import type { ArabicCoverage, IsFree, LevelClass, VerificationStatus } from '../../data/master/types'

export const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  verified: 'متحقق منه',
  partial: 'تحقق جزئي',
  candidate: 'مرشح (لسه متراجعش)',
  rejected: 'مرفوض',
  unreachable: 'الرابط مش بيفتح',
}
export const LEVEL_LABEL: Record<LevelClass, string> = { required: 'أساسي', background: 'خلفية', optional: 'اختياري' }
export const COVERAGE_LABEL: Record<ArabicCoverage, string> = {
  full: 'مصدر عربي كامل',
  partial: 'مصدر عربي جزئي',
  none: 'مفيش مصدر عربي متحقق منه للكارت ده',
  not_rated: 'التغطية العربية لسه ماتقيّمتش',
}
export const FREE_LABEL = (v: IsFree) => (v === true ? 'مجاني' : v === 'partial' ? 'مجاني جزئياً' : v === false ? 'مش مجاني' : 'مش مؤكد إنه مجاني')

/** Only http and https links are ever rendered as links. */
export function safeUrl(u: string | null | undefined): string | null {
  if (!u) return null
  try {
    const x = new URL(u)
    return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : null
  } catch {
    return null
  }
}
