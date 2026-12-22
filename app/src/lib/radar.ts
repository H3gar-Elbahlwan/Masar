// Opportunity Radar rules (pure, no imports). An item is shown only if it passes every check below.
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
    if (!LEVELS.includes(o.level as Level)) return bad('level must be beginner, intermediate or advanced')
    if (!MODES.includes(o.mode as Mode)) return bad('mode must be onsite, online or hybrid')
    const optional = (v: unknown, max: number) => v === undefined || v === null || str(v, max)
    if (!optional(o.city, 100)) return bad('city must be a short text when present')
    if (!optional(o.duration_text, 100)) return bad('duration_text must be a short text when present')
    if (!optional(o.summary, 600)) return bad('summary must be a text of at most 600 characters when present')
    if (!Array.isArray(o.requirements) || o.requirements.length > 20 || !o.requirements.every((x) => str(x, 200))) return bad('requirements must be a list (may be empty) of short texts')
    seen.add(o.id)
    valid.push({
      id: o.id, title: o.title.trim(), organization: o.organization.trim(), type: o.type as OppType, country: o.country.trim(),
      tracks: o.tracks as string[], deadline: o.deadline as string | null, official_url: String(o.official_url), last_checked: o.last_checked,
      level: o.level as Level, mode: o.mode as Mode, requirements: (o.requirements as string[]).map((x) => x.trim()),
      ...(typeof o.city === 'string' ? { city: o.city.trim() } : {}),
      ...(typeof o.duration_text === 'string' ? { duration_text: o.duration_text.trim() } : {}),
      ...(typeof o.summary === 'string' ? { summary: o.summary.trim() } : {}),
    })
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

/** M2 uses short ids for six tracks that the master names differently. Pairs checked by name and slug. */
const M2_TO_MASTER: Record<string, string> = { sw: 'swdev', nsec: 'sec', pen: 'pentest', ux: 'uiux', ve: 'video', mkt: 'dm' }

/**
 * The master track the student is known to be on, or '' when nothing is known.
 * A track the student picked wins; otherwise the best match of the quiz; 'net' alone (the app default) does not count.
 */
export function knownTrack(input: { tid: string; tidChosen: boolean; quizTop?: string | null }, masterIds: ReadonlySet<string>): string {
  const pick = input.tidChosen ? input.tid : input.quizTop ?? ''
  if (!pick) return ''
  const id = M2_TO_MASTER[pick] ?? pick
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
