// Opportunity Radar rules (pure, no imports). An item is shown only if it passes every check below.
export type OppType = 'internship' | 'scholarship' | 'program'
export const OPP_TYPES: readonly OppType[] = ['internship', 'scholarship', 'program']

export interface Opportunity {
  id: string
  title: string
  organization: string
  type: OppType
  country: string
  /** master track ids; may be empty for an item that fits every track */
  tracks: string[]
  /** YYYY-MM-DD, or null when the organization states no fixed deadline */
  deadline: string | null
  /** the organization's own page, https only */
  official_url: string
  /** YYYY-MM-DD, the day a person last opened the official page */
  last_checked: string
}

export const STALE_AFTER_DAYS = 60

const DATE = /^\d{4}-\d{2}-\d{2}$/
export function isDate(v: unknown): v is string {
  if (typeof v !== 'string' || !DATE.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}
export const todayISO = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000)

const str = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max

/** Splits raw seed rows into the ones that pass and a list of reasons for the ones that do not. Nothing is repaired or guessed. */
export function validateOpportunities(raw: readonly unknown[], trackIds: ReadonlySet<string>, today: string) {
  const valid: Opportunity[] = []
  const errors: string[] = []
  const seen = new Set<string>()
  raw.forEach((r, i) => {
    const o = r as Record<string, unknown>
    const label = typeof o?.id === 'string' ? o.id : `#${i}`
    const bad = (why: string) => errors.push(`${label}: ${why}`)
    if (!o || typeof o !== 'object') return bad('not an object')
    if (typeof o.id !== 'string' || !/^[a-z0-9][a-z0-9-]{2,60}$/.test(o.id)) return bad('id must be lowercase letters, digits and dashes')
    if (seen.has(o.id)) return bad('duplicate id')
    if (!str(o.title, 200)) return bad('title missing')
    if (!str(o.organization, 200)) return bad('organization missing')
    if (!OPP_TYPES.includes(o.type as OppType)) return bad('type must be internship, scholarship or program')
    if (!str(o.country, 60)) return bad('country missing')
    if (!Array.isArray(o.tracks) || !o.tracks.every((t) => typeof t === 'string' && trackIds.has(t))) return bad('tracks must be known master track ids')
    if (o.deadline !== null && !isDate(o.deadline)) return bad('deadline must be YYYY-MM-DD or null')
    let url: URL
    try { url = new URL(String(o.official_url)) } catch { return bad('official_url is not a valid URL') }
    if (url.protocol !== 'https:') return bad('official_url must be https')
    if (!isDate(o.last_checked)) return bad('last_checked must be YYYY-MM-DD')
    if (o.last_checked > today) return bad('last_checked is in the future')
    seen.add(o.id)
    valid.push({ id: o.id, title: o.title.trim(), organization: o.organization.trim(), type: o.type as OppType, country: o.country.trim(), tracks: o.tracks as string[], deadline: o.deadline as string | null, official_url: String(o.official_url), last_checked: o.last_checked })
  })
  return { valid, errors }
}

export type DeadlineState = 'none' | 'open' | 'closed'
export function deadlineState(o: Pick<Opportunity, 'deadline'>, today: string): DeadlineState {
  if (o.deadline === null) return 'none'
  return o.deadline < today ? 'closed' : 'open'
}
export const daysLeft = (o: Pick<Opportunity, 'deadline'>, today: string) => (o.deadline === null ? null : daysBetween(today, o.deadline))
export const isStale = (o: Pick<Opportunity, 'last_checked'>, today: string) => daysBetween(o.last_checked, today) > STALE_AFTER_DAYS

export type DeadlineFilter = 'all' | 'open' | 'd30' | 'closed' | 'none'
export interface Filters { track: string; country: string; type: string; deadline: DeadlineFilter; savedOnly: boolean }
export const DEFAULT_FILTERS: Filters = { track: '', country: '', type: '', deadline: 'open', savedOnly: false }

export function filterOpportunities(list: readonly Opportunity[], f: Filters, saved: ReadonlySet<string>, today: string): Opportunity[] {
  return list
    .filter((o) => (!f.track || o.tracks.length === 0 || o.tracks.includes(f.track)) && (!f.country || o.country === f.country) && (!f.type || o.type === f.type))
    .filter((o) => {
      const s = deadlineState(o, today)
      if (f.deadline === 'open') return s === 'open' || s === 'none'
      if (f.deadline === 'closed') return s === 'closed'
      if (f.deadline === 'none') return s === 'none'
      if (f.deadline === 'd30') return s === 'open' && (daysLeft(o, today) ?? 99) <= 30
      return true
    })
    .filter((o) => !f.savedOnly || saved.has(o.id))
    .sort((a, b) => (a.deadline ?? '9999-12-31').localeCompare(b.deadline ?? '9999-12-31') || a.title.localeCompare(b.title))
}
