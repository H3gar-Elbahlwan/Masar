// Opportunity Radar rules (pure). An item is shown only if it passes every check below.
import { toMasterTrackId } from '../data/trackIds.ts'

export type OppType = 'internship' | 'scholarship' | 'program'
export const OPP_TYPES: readonly OppType[] = ['internship', 'scholarship', 'program']

export type Level = 'beginner' | 'intermediate' | 'advanced'
export const LEVELS: readonly Level[] = ['beginner', 'intermediate', 'advanced']
export type Mode = 'onsite' | 'online' | 'hybrid'
export const MODES: readonly Mode[] = ['onsite', 'online', 'hybrid']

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
  level: Level
  mode: Mode
  city?: string
  duration_text?: string
  /** what the organization asks of applicants; may be empty */
  requirements: string[]
  summary?: string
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

/**
 * Every rule an item must pass, for ONE item, collecting ALL the failures (in a fixed order). `value` is set only when there are none.
 * `seen` holds ids already taken, to refuse a duplicate. Nothing is repaired or guessed.
 */
export function checkOpportunity(raw: unknown, trackIds: ReadonlySet<string>, today: string, seen: ReadonlySet<string> = new Set()): { problems: string[]; value?: Opportunity } {
  if (!raw || typeof raw !== 'object') return { problems: ['not an object'] }
  const o = raw as Record<string, unknown>
  const problems: string[] = []
  if (typeof o.id !== 'string' || !/^[a-z0-9][a-z0-9-]{2,60}$/.test(o.id)) problems.push('id must be lowercase letters, digits and dashes')
  else if (seen.has(o.id)) problems.push('duplicate id')
  if (!str(o.title, 200)) problems.push('title missing')
  if (!str(o.organization, 200)) problems.push('organization missing')
  if (!OPP_TYPES.includes(o.type as OppType)) problems.push('type must be internship, scholarship or program')
  if (!str(o.country, 60)) problems.push('country missing')
  if (!Array.isArray(o.tracks) || !o.tracks.every((t) => typeof t === 'string' && trackIds.has(t))) problems.push('tracks must be known master track ids')
  if (o.deadline !== null && !isDate(o.deadline)) problems.push('deadline must be YYYY-MM-DD or null')
  try {
    if (new URL(String(o.official_url)).protocol !== 'https:') problems.push('official_url must be https')
  } catch {
    problems.push('official_url is not a valid URL')
  }
  if (!isDate(o.last_checked)) problems.push('last_checked must be YYYY-MM-DD')
  else if (o.last_checked > today) problems.push('last_checked is in the future')
  if (!LEVELS.includes(o.level as Level)) problems.push('level must be beginner, intermediate or advanced')
  if (!MODES.includes(o.mode as Mode)) problems.push('mode must be onsite, online or hybrid')
  const optional = (v: unknown, max: number) => v === undefined || v === null || str(v, max)
  if (!optional(o.city, 100)) problems.push('city must be a short text when present')
  if (!optional(o.duration_text, 100)) problems.push('duration_text must be a short text when present')
  if (!optional(o.summary, 600)) problems.push('summary must be a text of at most 600 characters when present')
  if (!Array.isArray(o.requirements) || o.requirements.length > 20 || !o.requirements.every((x) => str(x, 200))) problems.push('requirements must be a list (may be empty) of short texts')
  if (problems.length > 0) return { problems }
  return {
    problems,
    value: {
      id: o.id as string, title: (o.title as string).trim(), organization: (o.organization as string).trim(), type: o.type as OppType, country: (o.country as string).trim(),
      tracks: o.tracks as string[], deadline: o.deadline as string | null, official_url: String(o.official_url), last_checked: o.last_checked as string,
      level: o.level as Level, mode: o.mode as Mode, requirements: (o.requirements as string[]).map((x) => x.trim()),
      ...(typeof o.city === 'string' ? { city: o.city.trim() } : {}),
      ...(typeof o.duration_text === 'string' ? { duration_text: o.duration_text.trim() } : {}),
      ...(typeof o.summary === 'string' ? { summary: o.summary.trim() } : {}),
    },
  }
}

/** Splits raw rows into the ones that pass and one reason (the first failure) for each one that does not. */
export function validateOpportunities(raw: readonly unknown[], trackIds: ReadonlySet<string>, today: string) {
  const valid: Opportunity[] = []
  const errors: string[] = []
  const seen = new Set<string>()
  raw.forEach((r, i) => {
    const id = (r as { id?: unknown } | null)?.id
    const label = typeof id === 'string' && id !== '' ? id : `#${i}` // an empty id used to print as ": ..."
    const { problems, value } = checkOpportunity(r, trackIds, today, seen)
    if (value) {
      seen.add(value.id)
      valid.push(value)
    } else errors.push(`${label}: ${problems[0]}`)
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
export interface Filters { q: string; track: string; country: string; type: string; mode: string; deadline: DeadlineFilter; savedOnly: boolean }
export const DEFAULT_FILTERS: Filters = { q: '', track: '', country: '', type: '', mode: '', deadline: 'open', savedOnly: false }

/**
 * The master track the student is known to be on, or '' when nothing is known.
 * A track the student picked wins; otherwise the best match of the quiz; 'net' alone (the app default) does not count.
 */
export function knownTrack(input: { tid: string; tidChosen: boolean; quizTop?: string | null }, masterIds: ReadonlySet<string>): string {
  const pick = input.tidChosen ? input.tid : input.quizTop ?? ''
  if (!pick) return ''
  const id = toMasterTrackId(pick)
  return masterIds.has(id) ? id : ''
}

const norm = (v: string) => v.trim().toLowerCase()

/** Filters, then sorts: items for the known track first (only when a track is known), then nearest deadline. */
export function filterOpportunities(list: readonly Opportunity[], f: Filters, saved: ReadonlySet<string>, today: string, fitTrack = ''): Opportunity[] {
  const q = norm(f.q)
  return list
    .filter((o) => !q || norm(o.title).includes(q) || norm(o.organization).includes(q))
    .filter((o) => (!f.track || o.tracks.length === 0 || o.tracks.includes(f.track)) && (!f.country || o.country === f.country) && (!f.type || o.type === f.type) && (!f.mode || o.mode === f.mode))
    .filter((o) => {
      const s = deadlineState(o, today)
      if (f.deadline === 'open') return s === 'open' || s === 'none'
      if (f.deadline === 'closed') return s === 'closed'
      if (f.deadline === 'none') return s === 'none'
      if (f.deadline === 'd30') return s === 'open' && (daysLeft(o, today) ?? 99) <= 30
      return true
    })
    .filter((o) => !f.savedOnly || saved.has(o.id))
    .sort((a, b) => fitRank(a, fitTrack) - fitRank(b, fitTrack) || (a.deadline ?? '9999-12-31').localeCompare(b.deadline ?? '9999-12-31') || a.title.localeCompare(b.title))
}

export const fitsTrack = (o: Pick<Opportunity, 'tracks'>, fitTrack: string) => !!fitTrack && o.tracks.includes(fitTrack)
const fitRank = (o: Pick<Opportunity, 'tracks'>, fitTrack: string) => (fitsTrack(o, fitTrack) ? 0 : 1)

/** The nearest open items whose tracks include the given track. Empty when no track is known or nothing matches. */
export function nearestForTrack(list: readonly Opportunity[], track: string, today: string, n = 2): Opportunity[] {
  if (!track) return []
  return filterOpportunities(list, DEFAULT_FILTERS, new Set(), today, track).filter((o) => fitsTrack(o, track)).slice(0, n)
}
