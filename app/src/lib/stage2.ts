import { STAGE2_QUESTIONS, STAGE2_TOTAL } from '../data/stage2'
import { TRACKS } from '../data/tracks'
import type { Stage2State } from '../types'

/**
 * Scoring for stage 2 (approved specification, section "طريقة الحساب", with the verdict rule changed
 * by the doctor's requirement).
 *
 * 1. Every choice credits ONE track, +1, and only a track that came out of stage 1 can score.
 *    A choice pointing outside the three adds nothing.
 * 2. No cosine, no coding penalty, no reuse of the stage-1 vector. Stage 1 keeps its own result and
 *    its displayed fit index; this only narrows the three.
 * 3. Stage 2 always resolves to exactly ONE track. A tie in points is broken on the stage-1 fit
 *    index, highest first; if that ties too, on the track's order in the catalog. The same answers
 *    therefore always give the same single track, whatever order the three arrive in.
 * 4. Only questions from the families the three span are served. A question whose family none of the
 *    three belongs to credits tracks that cannot score, so every student would answer it the same way
 *    and nothing would move. One family gives two questions, two give four, three give six.
 */
export type Stage2Answer = number | null

/** The three tracks as stage 1 left them: the id, and the fit index shown next to it. */
export interface Stage2Track {
  id: string
  p: number
}

const CATEGORY_OF = new Map(TRACKS.map((track) => [track.id, track.cat]))

/** The families the three tracks span. */
export function stage2Families(top: readonly string[]): string[] {
  const families = new Set<string>()
  for (const id of top) {
    const category = CATEGORY_OF.get(id)
    if (category) families.add(category)
  }
  return [...families]
}

/** The questions that can actually move the result for these three: 2, 4 or 6 of them. */
export function stage2QuestionsFor(top: readonly string[]) {
  const families = new Set(stage2Families(top))
  return STAGE2_QUESTIONS.filter((question) => families.has(question.family))
}

/** One empty answer slot per served question. */
export const emptyStage2Answers = (top: readonly string[]): Stage2Answer[] =>
  Array.from({ length: stage2QuestionsFor(top).length }, () => null)

const CATALOG_ORDER = new Map(TRACKS.map((track, i) => [track.id, i]))
/** A track that is not in the catalog sorts last; it can still win, it just never wins a tie. */
const catalogRank = (id: string): number => CATALOG_ORDER.get(id) ?? Number.MAX_SAFE_INTEGER

export interface Stage2Tally {
  /** Points per track, in the order the three were given (the stage-1 order). */
  points: { id: string; pts: number }[]
  /** How many of the served questions could score for these three. */
  scorable: number
  /** How many questions were served. */
  served: number
  /** The single track stage 2 settles on. Always set once there is at least one track. */
  winner: string | null
  complete: boolean
}

/**
 * `top` is the three stage-1 tracks in the order they are shown, and `answers` holds one entry per
 * served question. Answers may be partial: an unanswered question simply adds nothing, which is what
 * the stop-partway path needs.
 */
export function scoreStage2(top: readonly Stage2Track[], answers: readonly Stage2Answer[]): Stage2Tally {
  const questions = stage2QuestionsFor(top.map((t) => t.id))
  const pts = new Map<string, number>(top.map((t) => [t.id, 0]))
  const fit = new Map(top.map((t) => [t.id, t.p]))
  let scorable = 0

  questions.forEach((question, q) => {
    const choice = answers[q]
    if (choice === null || choice === undefined) return
    const option = question.options[choice]
    if (!option) return // an answer that is not one of this question's options scores nothing
    if (!pts.has(option.track)) return // only the three can score
    pts.set(option.track, (pts.get(option.track) ?? 0) + 1)
    scorable += 1
  })

  const points = top.map((t) => ({ id: t.id, pts: pts.get(t.id) ?? 0 }))
  const ranked = [...points].sort(
    (a, b) =>
      b.pts - a.pts || // most points first
      (fit.get(b.id) ?? 0) - (fit.get(a.id) ?? 0) || // then the stage-1 fit index, highest first
      catalogRank(a.id) - catalogRank(b.id), // then the catalog order, so the same answers always agree
  )
  const answered = answers.filter((a) => a !== null && a !== undefined).length
  const complete = questions.length > 0 && answered === questions.length

  return { points, scorable, served: questions.length, winner: ranked[0]?.id ?? null, complete }
}

/** The points as they are stored next to the three (track id -> points). */
export function pointsRecord(tally: Stage2Tally): Record<string, number> {
  return Object.fromEntries(tally.points.map((p) => [p.id, p.pts]))
}

/** The saved state for a stage 2 that has just been answered. */
export function stage2State(
  top: readonly Stage2Track[],
  answers: readonly Stage2Answer[],
  status: Stage2State['status'],
): Stage2State {
  return { answers: [...answers], status, points: pointsRecord(scoreStage2(top, answers)) }
}

/** The first served question with no answer yet, or -1 when all of them are answered. */
export function nextStage2Question(answers: readonly Stage2Answer[]): number {
  return answers.findIndex((a) => a === null || a === undefined)
}

export { STAGE2_TOTAL }
