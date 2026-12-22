import type { MzKey } from '../../lib/mzText'
import type { ArabicCoverage, IsFree } from '../../data/master/types'

export const freeKey = (v: IsFree): MzKey => (v === true ? 'free_true' : v === 'partial' ? 'free_partial' : v === false ? 'free_false' : 'free_unknown')
export const coverageKey = (c: ArabicCoverage): MzKey => `cov_${c}` as MzKey

/** Only http and https links become links. The href is the URL exactly as written in the master. */
export function safeUrl(u: string | null | undefined): string | null {
  if (!u) return null
  try {
    const p = new URL(u).protocol
    return p === 'https:' || p === 'http:' ? u : null
  } catch {
    return null
  }
}
