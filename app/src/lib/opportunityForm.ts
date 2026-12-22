// The admin form <-> an Opportunity candidate. Pure: the candidate goes through validateOpportunities, the same validator the Radar uses.
export interface OppForm {
  id: string
  title: string
  organization: string
  type: string
  country: string
  tracks: string[]
  noDeadline: boolean
  deadline: string
  official_url: string
  last_checked: string
  level: string
  mode: string
  city: string
  duration_text: string
  /** one requirement per line */
  requirements: string
  summary: string
}

export const emptyForm = (today: string): OppForm => ({
  id: '', title: '', organization: '', type: 'internship', country: '', tracks: [], noDeadline: false, deadline: '',
  official_url: '', last_checked: today, level: 'beginner', mode: 'online', city: '', duration_text: '', requirements: '', summary: '',
})

const text = (v: unknown) => (typeof v === 'string' ? v : '')

export function formFromRow(row: Record<string, unknown>): OppForm {
  return {
    id: text(row.id), title: text(row.title), organization: text(row.organization), type: text(row.type) || 'internship', country: text(row.country),
    tracks: Array.isArray(row.tracks) ? row.tracks.filter((x): x is string => typeof x === 'string') : [],
    noDeadline: row.deadline === null || row.deadline === undefined, deadline: text(row.deadline),
    official_url: text(row.official_url), last_checked: text(row.last_checked), level: text(row.level) || 'beginner', mode: text(row.mode) || 'online',
    city: text(row.city), duration_text: text(row.duration_text), summary: text(row.summary),
    requirements: Array.isArray(row.requirements) ? row.requirements.filter((x): x is string => typeof x === 'string').join('\n') : '',
  }
}

/** Empty optional fields are left out, so an empty string can never reach the validator as "present". */
export function candidateFromForm(f: OppForm): Record<string, unknown> {
  const trimmed = (s: string) => s.trim()
  return {
    id: trimmed(f.id), title: trimmed(f.title), organization: trimmed(f.organization), type: f.type, country: trimmed(f.country), tracks: f.tracks,
    deadline: f.noDeadline ? null : trimmed(f.deadline), official_url: trimmed(f.official_url), last_checked: trimmed(f.last_checked),
    level: f.level, mode: f.mode,
    requirements: f.requirements.split('\n').map(trimmed).filter(Boolean),
    ...(trimmed(f.city) ? { city: trimmed(f.city) } : {}),
    ...(trimmed(f.duration_text) ? { duration_text: trimmed(f.duration_text) } : {}),
    ...(trimmed(f.summary) ? { summary: trimmed(f.summary) } : {}),
  }
}
