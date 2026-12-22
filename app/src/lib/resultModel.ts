// The saved Passion test result. Kept on the device, and in the account when the student is signed in,
// so opening /results later shows the result instead of sending them back to the start.
import { QUESTIONS } from '../data/content.ts'
import { recommend } from './recommend'
import { stage2QuestionsFor } from './stage2'
import type { Stage2State, Stage2Status } from '../types'

export const RESULT_LOCAL_KEY = 'masar.result.v1'

export interface SavedResult {
  answers: number[]
  u: number[]
  top: { id: string; p: number; dims: number[]; shares: number[] }[]
  /** Stage 2 (narrowing the three to one). Absent until the student takes it. */
  s2?: Stage2State | null
}

export function serializeResult(r: SavedResult): string {
  return JSON.stringify({ v: 1, ...r })
}

/** Reads a stored result. Anything malformed or from another question set is dropped, never shown. */
export function parseResult(text: string | null): SavedResult | null {
  if (!text) return null
  try {
    const data = JSON.parse(text) as Record<string, unknown>
    const answers = data.answers
    const u = data.u
    const top = data.top
    if (!Array.isArray(answers) || answers.length === 0 || answers.length > QUESTIONS.length) return null
    if (!answers.every((a, i) => Number.isInteger(a) && a >= 0 && a < QUESTIONS[i].options.length)) return null
    if (!Array.isArray(u) || u.length !== 6 || !u.every((x) => typeof x === 'number' && Number.isFinite(x))) return null
    if (!Array.isArray(top) || top.length === 0 || top.length > 3) return null
    const rows = top.map((r) => {
      const row = r as Record<string, unknown>
      const dims = row.dims
      const shares = row.shares
      if (typeof row.id !== 'string' || typeof row.p !== 'number') return null
      if (!Array.isArray(dims) || dims.length < 2 || dims.length > 3) return null
      if (!dims.every((d) => Number.isInteger(d) && d >= 0 && d < 6)) return null
      if (!Array.isArray(shares) || shares.length !== 6 || !shares.every((s) => typeof s === 'number' && Number.isFinite(s))) return null
      return { id: row.id, p: row.p, dims: dims as number[], shares: shares as number[] }
    })
    if (rows.some((r) => r === null)) return null
    let parsed = rows as SavedResult['top']
    // A result saved before the O*NET engine carries the old two-dimension shape. The score it holds
    // was made by a different rule, so it is rebuilt from the answers rather than shown as it was.
    if (parsed.some((r) => r.dims.length !== 3 || r.shares.length !== 6)) {
      parsed = recommend(answers as number[]).top.map((r) => ({ id: r.id, p: r.p, dims: [...r.dims], shares: [...r.shares] }))
    }
    // The stage-2 questions depend on the families the three span, so the top is what validates them.
    return { answers: answers as number[], u: u as number[], top: parsed, s2: parseStage2(data.s2, parsed.map((r) => r.id)) }
  } catch {
    return null
  }
}

const STATUSES: readonly Stage2Status[] = ['in-progress', 'stopped', 'done']

/**
 * Stage 2 state is validated on its own: a broken stage 2 drops only the narrowing, never the result
 * of stage 1, so a bad row can never send the student back to the first question.
 */
export function parseStage2(value: unknown, top: readonly string[]): Stage2State | null {
  if (!value || typeof value !== 'object') return null
  const s2 = value as Record<string, unknown>
  const answers = s2.answers
  const questions = stage2QuestionsFor(top)
  if (!Array.isArray(answers) || answers.length !== questions.length) return null
  const ok = answers.every((a, i) => a === null || (Number.isInteger(a) && a >= 0 && a < questions[i].options.length))
  if (!ok) return null
  if (typeof s2.status !== 'string' || !STATUSES.includes(s2.status as Stage2Status)) return null
  const points = s2.points
  if (!points || typeof points !== 'object' || Array.isArray(points)) return null
  const clean: Record<string, number> = {}
  for (const [id, pts] of Object.entries(points as Record<string, unknown>)) {
    if (typeof pts !== 'number' || !Number.isFinite(pts) || pts < 0) return null
    clean[id] = pts
  }
  return { answers: answers as (number | null)[], status: s2.status as Stage2Status, points: clean }
}

export function readDeviceResult(): SavedResult | null {
  try {
    return parseResult(window.localStorage.getItem(RESULT_LOCAL_KEY))
  } catch {
    return null
  }
}

export function writeDeviceResult(r: SavedResult): void {
  try {
    window.localStorage.setItem(RESULT_LOCAL_KEY, serializeResult(r))
  } catch {
    /* storage can be blocked: the result then lives in this visit only */
  }
}

/**
 * The row in the database uses columns `answers`, `u`, `top` and `s2`. The `s2` column comes from
 * migration 0007; until it is run, `toLegacyRow` is the copy that still writes, so a student on
 * another device or a cleared browser keeps their narrowing once the column exists.
 */
export function toRow(userId: string, r: SavedResult) {
  return { user_id: userId, answers: r.answers, u: r.u, top: r.top, s2: r.s2 ?? null }
}

/** The row as it was before migration 0007: the columns that have always existed. */
export function toLegacyRow(userId: string, r: SavedResult) {
  return { user_id: userId, answers: r.answers, u: r.u, top: r.top }
}

/**
 * Reads a row back. `s2` is absent on rows written before migration 0007 and on any row from a table
 * that does not have the column yet, so it goes through the same validation as the device copy and
 * drops only the narrowing, never stage 1.
 */
export function fromRow(row: Record<string, unknown>): SavedResult | null {
  return parseResult(JSON.stringify({ answers: row.answers, u: row.u, top: row.top, s2: row.s2 ?? null }))
}

type ResultLike = { answers?: readonly number[]; top: readonly { id: string }[]; s2?: Stage2State | null }

const stage2Rank = (r: ResultLike): number =>
  r.s2?.status === 'done' ? 3 : r.s2?.status === 'stopped' ? 2 : r.s2?.status === 'in-progress' ? 1 : 0

/** Same stage-1 run: the same answers and the same three, in the same order. */
function sameStage1(a: ResultLike, b: ResultLike): boolean {
  const sa = a.answers ?? []
  const sb = b.answers ?? []
  if (sa.length !== sb.length || sa.some((v, i) => v !== sb[i])) return false
  if (a.top.length !== b.top.length) return false
  return a.top.every((row, i) => row.id === b.top[i].id)
}

/**
 * Which of the two copies of the result to show: the one held in memory for this visit, or the saved
 * one. The saved copy wins only when it belongs to the same stage-1 run and carries a later stage 2,
 * so a narrowing is never shown over a newer run of the test.
 */
export function latestResult<T extends ResultLike>(inMemory: T | null, saved: T | null): T | null {
  if (!inMemory) return saved
  if (!saved) return inMemory
  if (!sameStage1(inMemory, saved)) return inMemory
  return stage2Rank(saved) > stage2Rank(inMemory) ? saved : inMemory
}
