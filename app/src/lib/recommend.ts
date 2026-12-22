import { QUESTIONS } from '../data/content.ts'
import { TRACKS } from '../data/tracks.ts'
import type { QuizResult, Track } from '../types.ts'

/**
 * Recommendation engine: a rule-based weighted sum over O*NET interest weights.
 *
 * 1. Add up the RIASEC weights of the chosen options -> the student's vector `u`.
 * 2. Normalise `u` to 0..1 by dividing by its largest dimension, so every dimension is on the same
 *    footing and the contributions below can be compared with each other.
 * 3. For each track, score = the sum over the six dimensions of (student dimension x that track's
 *    O*NET weight). The weights are in src/data/tracks.ts, derived from O*NET 31.0 (see the note
 *    there and docs/onet-weights-report.md).
 * 4. The compatibility percentage is that sum divided by the sum of the track's own weights, times
 *    100: how much of what this track asks for the student's interests actually cover. It is an
 *    honest 0..100, not a probability.
 * 5. Every dimension keeps its own contribution (student x weight). All six shares are stored with the
 *    result and they add up to 100 (largest-remainder rounding, so the arithmetic is exact). The three
 *    largest are also kept in order, and the explanation sentence is built from them rather than from a
 *    fixed template.
 *
 * The percentage is a computed interest-compatibility figure: it is not an O*NET score, and it is not a
 * prediction of success. It is deliberately not shown as a caveat line in the interface (Hagar, this round);
 * the method is documented here and in STATE.md for whoever reads the source.
 *
 * The ranking compares the SHAPE of the interest profile, not the size of the match: the student's
 * normalised vector and each track's O*NET weights are centred on their own mean, and the track's score
 * is the cosine between the two centred vectors, shown on 0..100. Two students who both lean practical
 * but lean practical in different places are told apart, and a track whose profile is a copy of another
 * track's profile stops scoring the same. Measured on all 531,441 answer sheets, this takes top-two
 * display ties from 38.6% to 8.1% and the median gap from 0.65 to 6.5 points.
 *
 * The percentages are a shape-similarity figure, not a share of anything: 100 means the two profiles
 * point the same way, 50 means unrelated, 0 means opposed. It is not an O*NET score and not a
 * prediction. There is no coding penalty anywhere in the scoring.
 */
export type ScoredTrack = Pick<Track, 'id' | 'v'>

const DIMENSIONS = 6

/** Shares that add up to 100 exactly, by largest remainder. An empty match gives all zeros. */
export function sharesOf(contributions: readonly number[], total: number): number[] {
  if (total <= 0) return contributions.map(() => 0)
  const exact = contributions.map((c) => (c / total) * 100)
  const out = exact.map((x) => Math.floor(x))
  let left = 100 - out.reduce((sum, x) => sum + x, 0)
  const order = exact
    .map((x, j) => [x - Math.floor(x), j] as const)
    .sort((a, b) => b[0] - a[0] || a[1] - b[1])
  for (let k = 0; left > 0; k++, left--) out[order[k % order.length][1]] += 1
  return out
}

/** The student's vector on a 0..1 scale, by its largest dimension. An all-zero vector stays zero. */
export function normalise(u: readonly number[]): number[] {
  const max = Math.max(0, ...u.map((x) => Math.abs(x)))
  return max > 0 ? u.map((x) => x / max) : u.map(() => 0)
}

export function recommend(answers: readonly number[], tracks: readonly ScoredTrack[] = TRACKS): QuizResult {
  // Fail loudly on input that cannot be scored, instead of a vague "cannot read properties of undefined" later.
  if (answers.length === 0) throw new Error('recommend(): answers is empty, there is nothing to score')
  if (answers.length > QUESTIONS.length) {
    throw new RangeError(`recommend(): ${answers.length} answers were given but there are only ${QUESTIONS.length} questions`)
  }
  answers.forEach((choice, q) => {
    const count = QUESTIONS[q].options.length
    if (!Number.isInteger(choice) || choice < 0 || choice >= count) {
      throw new RangeError(`recommend(): answer ${q + 1} is ${String(choice)}, but question ${q + 1} only has options 0 to ${count - 1}`)
    }
  })

  const u = Array.from({ length: DIMENSIONS }, () => 0)
  answers.forEach((choice, q) => {
    QUESTIONS[q].options[choice].w.forEach((weight, j) => {
      u[j] += weight
    })
  })
  const un = normalise(u)
  // Shape, not size: the student's vector and each track's weights are centred on their own mean, so what
  // is compared is where the interests sit relative to each other, not how high they are overall.
  const meanOf = (v: readonly number[]) => v.reduce((sum, x) => sum + x, 0) / (v.length || 1)
  const centred = (v: readonly number[]) => {
    const m = meanOf(v)
    return v.map((x) => x - m)
  }
  const cu = centred(un)
  const cuNorm = Math.hypot(...cu)

  const top = tracks
    .map((track) => {
      const cv = centred(track.v)
      const cvNorm = Math.hypot(...cv)
      const dot = cv.reduce((sum, weight, j) => sum + weight * cu[j], 0)
      const cos = cuNorm > 0 && cvNorm > 0 ? dot / (cuNorm * cvNorm) : 0
      // The share of the match each dimension carries: the student's centred emphasis against the weight
      // O*NET gives this occupation, so the two numbers shown next to each dimension multiply to it.
      const parts = track.v.map((weight, j) => Math.abs(cu[j] * weight))
      const score = parts.reduce((sum, part) => sum + part, 0)
      // What is shown is clamped to 0..100, but what is ranked is the cosine itself: clamping before sorting
      // made every negative score equal, so students whose profile points away from most of the catalog had
      // their three paths ordered by catalog position instead of by how close they actually were.
      const shown = Math.max(0, Math.min(100, cos * 100))
      // All six shares of the match, adding up to 100, plus the three dimensions that carried it.
      const ranked = parts
        .map((contribution, j) => ({ contribution, j }))
        .sort((a, b) => b.contribution - a.contribution || a.j - b.j)
      return {
        id: track.id,
        key: cv.map((x) => x.toFixed(6)).join(','),
        p: Math.round(shown),
        raw: cos * 100,
        dims: ranked.slice(0, 3).map((r) => r.j),
        shares: sharesOf(parts, score),
      }
    })
    .sort((a, b) => b.raw - a.raw)
    // Two tracks can carry the same O*NET profile (Software and Mobile do). Showing both would look like a
    // bug and would waste a slot, so the duplicate is dropped and the next distinct track takes its place.
    .filter((row, _i, all) => all.findIndex((other) => other.key === row.key) === all.indexOf(row))
    .slice(0, 3)
    .map(({ id, p, dims, shares }) => ({ id, p, dims, shares }))

  return { u, top }
}
