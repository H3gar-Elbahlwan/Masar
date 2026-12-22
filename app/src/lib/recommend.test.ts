import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/content'
import { TRACKS } from '../data/tracks'
import { normalise, recommend, sharesOf, type ScoredTrack } from './recommend'
import catalogCases from './recommend.catalog.cases.json'
import legacy from './recommend.legacy.cases.json'

/** 729 sample answer sheets: the first six of the 12 questions take every combination of the 3 options, the rest stay on option A. */
const allCombinations = Array.from({ length: 729 }, (_, c) => {
  const answers: number[] = []
  let v = c
  for (let i = 0; i < QUESTIONS.length; i++) {
    answers.push(v % 3)
    v = Math.floor(v / 3)
  }
  return answers
})

describe('recommendation engine: regression snapshot of the legacy cases (regenerated from the current engine, no longer prototype parity, see decision C6 in DECISION_LOG)', () => {
  it.each(legacy.cases)('matches the regression snapshot of the current engine for $name', ({ answers, expected }) => {
    const result = recommend(answers, legacy.tracks as ScoredTrack[])
    expect(result.u).toEqual(expected.u)
    expect(result.top).toEqual(expected.top)
  })
})

describe('recommendation engine on the 19-track catalog', () => {
  it.each(catalogCases.cases)('matches the regression snapshot $name', ({ answers, expected }) => {
    const result = recommend(answers)
    expect(result.u).toEqual(expected.u)
    expect(result.top).toEqual(expected.top)
  })

  it('always returns three distinct, existing tracks, best first, with a compatibility percentage of 0..100', () => {
    const ids = new Set(TRACKS.map((t) => t.id))
    for (const answers of allCombinations) {
      const { top } = recommend(answers)
      expect(top).toHaveLength(3)
      expect(new Set(top.map((r) => r.id)).size).toBe(3)
      top.forEach((r, i) => {
        expect(ids.has(r.id)).toBe(true)
        expect(r.p).toBeGreaterThanOrEqual(0)
        expect(r.p).toBeLessThanOrEqual(100)
        expect(r.dims).toHaveLength(3)
        expect(r.shares).toHaveLength(6)
        if (i > 0) expect(top[i - 1].p).toBeGreaterThanOrEqual(r.p)
      })
    }
  })

  it('gives every one of the six dimensions a share, and the six add up to 100', () => {
    for (const answers of allCombinations.slice(0, 300)) {
      for (const rec of recommend(answers).top) {
        expect(rec.shares).toHaveLength(6)
        expect(rec.shares.reduce((sum, x) => sum + x, 0)).toBe(100) // exact, not nearly
        rec.shares.forEach((share) => {
          expect(share).toBeGreaterThanOrEqual(0)
          expect(share).toBeLessThanOrEqual(100)
        })
        // The three kept as the strongest really are the three largest shares.
        const sorted = [...rec.shares].sort((a, b) => b - a)
        rec.dims.forEach((dim, k) => expect(rec.shares[dim]).toBe(sorted[k]))
      }
    }
  })

  it('rounds the shares so they still add up to 100, whatever the remainders are', () => {
    expect(sharesOf([1, 1, 1, 0, 0, 0], 3)).toEqual([34, 33, 33, 0, 0, 0])
    expect(sharesOf([1, 1, 1, 1, 1, 1], 6).reduce((a, b) => a + b, 0)).toBe(100)
    expect(sharesOf([0, 0, 0, 0, 0, 0], 0)).toEqual([0, 0, 0, 0, 0, 0])
    expect(sharesOf([5, 0, 0, 0, 0, 0], 5)).toEqual([100, 0, 0, 0, 0, 0])
  })

  it('is deterministic', () => {
    const answers = [2, 0, 1, 2, 0, 1]
    expect(recommend(answers)).toEqual(recommend(answers))
  })

  it('does not produce NaN for a single answer', () => {
    const { u, top } = recommend([0])
    expect(u.every((x) => Number.isFinite(x))).toBe(true)
    top.forEach((r) => expect(Number.isFinite(r.p)).toBe(true))
  })

  it('throws a clear error for an empty answers array', () => {
    expect(() => recommend([])).toThrow(/answers is empty/)
  })

  it('throws a clear error for an answer index that does not exist', () => {
    expect(() => recommend([4])).toThrow(/question 1 only has options 0 to 3/)
    expect(() => recommend([0, -1])).toThrow(/answer 2 is -1/)
    expect(() => recommend([0.5])).toThrow(RangeError)
    expect(() => recommend([Number.NaN])).toThrow(RangeError)
  })

  it('throws a clear error when there are more answers than questions', () => {
    expect(() => recommend(Array.from({ length: QUESTIONS.length + 1 }, () => 0))).toThrow(/only \d+ questions/)
  })
})

describe('ranking uses the raw score, not the rounded percentage', () => {
  /** The raw shape score for one track, computed here so the order can be checked independently. */
  const rawFor = (answers: readonly number[], id: string) => {
    const u = Array.from({ length: 6 }, () => 0)
    answers.forEach((choice, q) => QUESTIONS[q].options[choice].w.forEach((w, j) => (u[j] += w)))
    const un = normalise(u)
    const mean = (v: readonly number[]) => v.reduce((s, x) => s + x, 0) / (v.length || 1)
    const cu = un.map((x) => x - mean(un))
    const v = TRACKS.find((tr) => tr.id === id)!.v
    const cv = v.map((x) => x - mean(v))
    const dot = cv.reduce((s, w, j) => s + w * cu[j], 0)
    const den = (Math.hypot(...cu) || 1) * (Math.hypot(...cv) || 1)
    return (dot / den) * 100
  }

  it('orders the three by their real score, and only then rounds what it shows', () => {
    for (const answers of allCombinations) {
      const { top } = recommend(answers)
      const raw = top.map((r) => rawFor(answers, r.id))
      expect(raw[0]).toBeGreaterThanOrEqual(raw[1])
      expect(raw[1]).toBeGreaterThanOrEqual(raw[2])
      expect(top.map((r) => r.p)).toEqual(raw.map((x) => Math.max(0, Math.min(100, Math.round(x)))))
    }
  })

  it('never shows a lower percentage above a higher one', () => {
    for (const c of allCombinations.slice(0, 200)) {
      const { top } = recommend(c)
      expect(top[0].p).toBeGreaterThanOrEqual(top[1].p)
      expect(top[1].p).toBeGreaterThanOrEqual(top[2].p)
    }
  })
})

describe('machine learning is a distinct, reachable track', () => {
  const cosine = (a: readonly number[], b: readonly number[]) => a.reduce((s, x, i) => s + x * b[i], 0) / (Math.hypot(...a) * Math.hypot(...b))
  const ml = TRACKS.find((t) => t.id === 'ml')!
  it('is not a copy of ds, ai or sw', () => {
    // O*NET makes ml and ds almost the same profile (cosine 0.998): the occupations behind them overlap
    // heavily. The point of this test is that they are still different vectors, so the engine can tell them
    // apart at all, and that ml is reachable (tested below). It is not a claim that they are far apart.
    for (const id of ['ds', 'ai', 'sw']) {
      const other = TRACKS.find((t) => t.id === id)!.v
      expect(ml.v, id).not.toEqual(other)
      expect(cosine(ml.v, other), id).toBeLessThan(1)
    }
  })
  it('asks for a coding level that is inside the range answers can express', () => {
    expect(ml.c).toBeGreaterThan(0)
    expect(ml.c).toBeLessThanOrEqual(100)
  })
  it('appears in the top 3 for some random answer sheets', () => {
    let seed = 99
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    let hits = 0
    for (let n = 0; n < 4000; n++) if (recommend(Array.from({ length: QUESTIONS.length }, () => Math.floor(rnd() * 3))).top.some((r) => r.id === 'ml')) hits++
    expect(hits).toBeGreaterThan(0)
  })
})
