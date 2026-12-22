// Dates written for people, in the language they are reading. The data keeps ISO dates (YYYY-MM-DD);
// only the display is formatted, and an unreadable value is shown exactly as it came (never guessed).
import type { Lang } from '../types'

const LOCALE: Record<Lang, string> = { en: 'en-GB', ar: 'ar-EG' }

/** "2026-12-05" -> "5 Dec 2026" (en) or "٥ ديسمبر ٢٠٢٦" (ar). Returns the input when it is not a valid date. */
export function fmtDate(lang: Lang, iso: string | null | undefined): string {
  if (!iso) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim())
  if (!m) return iso
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  if (Number.isNaN(d.getTime())) return iso
  try {
    return new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d)
  } catch {
    return iso
  }
}
