import { SAMPLE_OPPORTUNITIES, SAMPLE_ORGANIZATION } from '../data/opportunities'
import type { Opportunity } from '../types'

const DAY_MS = 86_400_000

/** Local calendar date as YYYY-MM-DD. */
export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Whole calendar days from `today` to the deadline date (0 = the deadline is today, negative = expired).
 * Both dates are compared as calendar days, so the time of day never changes the result.
 */
export function daysLeft(deadline: string, today: Date): number {
  const [y, m, d] = deadline.split('-').map(Number)
  const end = Date.UTC(y, m - 1, d)
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((end - start) / DAY_MS)
}

/** Opportunities that are still open today, nearest deadline first. */
export function openOpportunities(list: readonly Opportunity[], today: Date): Opportunity[] {
  return list
    .filter((o) => daysLeft(o.deadline, today) >= 0)
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.id.localeCompare(b.id))
}

/** Builds the demonstration list with deadlines relative to `today`. All entries are flagged `sample`. */
export function buildSampleOpportunities(today: Date): Opportunity[] {
  return SAMPLE_OPPORTUNITIES.map((s) => ({
    id: s.id,
    title: s.title,
    org: SAMPLE_ORGANIZATION,
    type: s.type,
    gov: s.gov,
    track: s.track,
    deadline: toISODate(
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + s.inDays),
    ),
    sample: true,
  }))
}

/** "8 days left", "Last day" (today) in the current language. */
export function daysLeftLabel(
  days: number,
  t: (key: string, options?: Record<string, string | number>) => string,
): string {
  return days === 0 ? t('dl0') : t('daysLeft', { count: days })
}
