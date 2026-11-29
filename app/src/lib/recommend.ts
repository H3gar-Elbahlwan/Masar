import { QUESTIONS } from '../data/content'
import { TRACKS } from '../data/tracks'
import type { QuizResult, Track } from '../types'

/**
 * Recommendation engine (authoritative implementation, decision C6).
 *
 * 1. Add up the RIASEC weights of the chosen options -> user vector `u`.
 * 2. Compare `u` with each track's profile using cosine similarity.
 * 3. Subtract a penalty when the user's comfort with code differs from the track's coding level.
 * 4. Rescale to a readable "fit index" (40..97) and keep the top 3.
 *
 * The fit index is NOT a probability. It is only a relative ranking aid.
 * The track list is a parameter so the same function can be checked against the approved prototype's
 * original six tracks (see recommend.legacy.cases.json) and run on the full catalog.
 */
export const PENALTY_LAMBDA = 0.25

export type ScoredTrack = Pick<Track, 'id' | 'c' | 'v'>

export function recommend(
  answers: readonly number[],
  tracks: readonly ScoredTrack[] = TRACKS,
): QuizResult {
  const u = [0, 0, 0, 0, 0, 0]
  let coding = 0.5 // default when the coding question is missing

  answers.forEach((choice, q) => {
    const option = QUESTIONS[q].options[choice]
    option.w.forEach((weight, j) => {
      u[j] += weight
    })
    if (option.coding !== undefined) coding = option.coding
  })

  const userNorm = Math.hypot(...u) || 1

  const top = tracks
    .map((track) => {
      const dot = track.v.reduce((sum, value, j) => sum + value * u[j], 0)
      const cosine = dot / (Math.hypot(...track.v) * userNorm)
      const match = cosine - PENALTY_LAMBDA * Math.abs(coding - track.c / 100)
      const p = Math.round(Math.max(40, Math.min(97, ((match - 0.25) / 0.7) * 100)))
      // The two RIASEC dimensions that contribute most to this match (used to explain the result).
      const dims = track.v
        .map((value, j) => [value * u[j], j] as const)
        .sort((a, b) => b[0] - a[0])
        .slice(0, 2)
        .map(([, j]) => j)
      return { id: track.id, p, dims }
    })
    .sort((a, b) => b.p - a.p)
    .slice(0, 3)

  return { u, top }
}
