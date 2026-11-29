/** A text in two languages: [English, Arabic]. Same shape as the prototype's pairs. */
export type Bi = readonly [string, string]
export type Lang = 'en' | 'ar'
export type Theme = 'dark' | 'light'

export interface Category {
  id: string
  n: Bi
}

export interface Track {
  id: string // short id used in URLs and state (e.g. 'net')
  slug: string // catalog slug (TRACK_CATALOG.md), used as the database key later
  cat: string // category id
  n: Bi // name
  d: Bi // description
  c: number // coding percentage
  wk: number // estimated weeks
  df: 0 | 1 | 2 // difficulty index into DIFF (0 beginner, 1 intermediate, 2 advanced)
  sk: readonly string[] // skills
  v: readonly number[] // RIASEC profile [R, I, A, S, E, C]
}

export interface QuizOption {
  label: Bi
  w: readonly number[] // RIASEC weights [R, I, A, S, E, C]
  coding?: number // coding affinity 0..1 (only on the coding question)
}

export interface QuizQuestion {
  prompt: Bi
  options: readonly QuizOption[]
}

export interface LabOption {
  label: Bi
  correct: boolean
  feedback: Bi
}

export interface LabStep {
  terminal?: string
  prompt: Bi
  options: readonly LabOption[]
}

export type OpportunityType = 'in' | 'tr' | 'sc' | 'ev'

/** One opportunity. `sample: true` means demonstration data, NOT a real program. */
export interface Opportunity {
  id: string
  title: Bi
  org: Bi
  type: OpportunityType
  gov: string // governorate key, or 'all' for nationwide/online
  track: string // track id
  deadline: string // ISO date YYYY-MM-DD; the "days left" count is always computed from it
  sample: boolean
}

export interface Recommendation {
  id: string // track id
  p: number // fit index
  dims: readonly number[] // indexes of the two strongest RIASEC dimensions behind the match
}

export interface QuizResult {
  u: readonly number[] // user RIASEC vector
  top: readonly Recommendation[]
}
