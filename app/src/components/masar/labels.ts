import type { MzKey } from '../../lib/mzText'
import type { ArabicCoverage, IsFree } from '../../data/master/types'

export const freeKey = (v: IsFree): MzKey => (v === true ? 'free_true' : v === 'partial' ? 'free_partial' : v === false ? 'free_false' : 'free_unknown')
export const coverageKey = (c: ArabicCoverage): MzKey => `cov_${c}` as MzKey

/** The kinds an optional record can have. The raw value is a field value, never a word for a reader. */
const KIND_KEY: Readonly<Record<string, MzKey>> = {
  paid_lab: 'k_paid_lab', free_lab: 'k_free_lab', lab_platform: 'k_lab_platform', certification: 'k_certification',
  course: 'k_course', video: 'k_video', book: 'k_book', docs: 'k_docs',
}

/** A label must not say we could not check the thing. These two kinds are described by what they are. */
const KIND_PLAIN: Readonly<Record<string, string>> = {
  paid_or_unverified: 'Paid',
  free_alternate_or_unverified: 'Free alternate',
}
export const kindKey = (kind: string | null | undefined): MzKey | null => (kind ? KIND_KEY[kind] ?? null : null)

/** Sentence case, never title case: "Paid software or certification", not "Paid Software Or Certification". */
const PROPER = new Set(['english', 'arabic', 'azure', 'aws', 'gcp', 'sql', 'python', 'github', 'javascript'])
export const sentenceCase = (v: string): string => {
  const words = v.replace(/[_-]+/g, ' ').trim().toLowerCase().split(/\s+/).filter(Boolean)
  return words
    .map((w, i) => (PROPER.has(w) ? w[0].toUpperCase() + w.slice(1) : i === 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ')
}

/** The label for a kind: a mapped key, a plain override, or sentence case. Underscores never reach a page. */
export const kindLabel = (kind: string | null | undefined): { key: MzKey | null; text: string | null } => {
  if (!kind) return { key: null, text: null }
  const key = KIND_KEY[kind]
  if (key) return { key, text: null }
  return { key: null, text: KIND_PLAIN[kind] ?? sentenceCase(kind) }
}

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
