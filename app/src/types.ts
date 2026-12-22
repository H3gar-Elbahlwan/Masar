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
  /** Stable id from the bank, so a stored answer always means the same option. */
  id?: string
  label: Bi
  w: readonly number[] // RIASEC weights [R, I, A, S, E, C]
  coding?: number // coding affinity 0..1 (only on the coding question)
}

export interface QuizQuestion {
  /** Stable id from the bank, so a stored answer always means the same item. */
  id?: string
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

export interface Recommendation {
  id: string // track id
  p: number // compatibility percentage, 0..100
  dims: readonly number[] // the three dimensions that carried the match, strongest first
  shares: readonly number[] // all six dimensions' share of the match, in percent, adding up to 100
}

export interface QuizResult {
  u: readonly number[] // user RIASEC vector
  top: readonly Recommendation[]
}

/** Stage 2 of the Passion test: it only narrows the three; stage 1 keeps its own scoring. */
export type Stage2Status = 'in-progress' | 'stopped' | 'done'

export interface Stage2State {
  answers: (number | null)[] // one entry per stage-2 question, null while unanswered
  status: Stage2Status
  points: Record<string, number> // points next to the three, by track id
}

/** One option of a part-A item: what it says, and the six interest weights it carries. */
export interface BankOption {
  /** Stable id, never reused: results and tests refer to options by this, not by position. */
  id: string
  ar: string
  en: string
  /** Weights over [practical, analytical, creative, social, driven, organized]. */
  w: number[]
}

/** A part-A item: a scenario with a decision in it. */
export interface BankItem {
  id: string
  prompt: { ar: string; en: string }
  options: readonly BankOption[]
}

/** One option of a part-B item: it names the tracks it points at instead of scoring dimensions. */
export interface TaskOption {
  id: string
  ar: string
  en: string
  targets: readonly string[]
}

/** A part-B item: asked only inside a cluster, and only it can separate near-identical tracks. */
export interface TaskItem {
  id: string
  cluster: string
  prompt: { ar: string; en: string }
  options: readonly TaskOption[]
}
