import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/content'
import { TRACKS } from '../data/tracks'
import { recommend, type ScoredTrack } from './recommend'
import catalogCases from './recommend.catalog.cases.json'
import legacy from './recommend.legacy.cases.json'

/** Every possible answer sheet: 3 options for each of the 6 questions = 729 combinations. */
const allCombinations = Array.from({ length: 729 }, (_, c) => {
  const answers: number[] = []
  let v = c
  for (let i = 0; i < QUESTIONS.length; i++) {
    answers.push(v % 3)
    v = Math.floor(v / 3)
  }
  return answers
})

describe('recommendation engine: approved-prototype parity (decision C6)', () => {
  it.each(legacy.cases)('reproduces the prototype result for $name', ({ answers, expected }) => {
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

  it('always returns three distinct, existing tracks, best first, with a fit index of 40..97', () => {
    const ids = new Set(TRACKS.map((t) => t.id))
    for (const answers of allCombinations) {
      const { top } = recommend(answers)
      expect(top).toHaveLength(3)
      expect(new Set(top.map((r) => r.id)).size).toBe(3)
      top.forEach((r, i) => {
        expect(ids.has(r.id)).toBe(true)
        expect(r.p).toBeGreaterThanOrEqual(40)
        expect(r.p).toBeLessThanOrEqual(97)
        expect(r.dims).toHaveLength(2)
        if (i > 0) expect(top[i - 1].p).toBeGreaterThanOrEqual(r.p)
      })
    }
  })

  it('is deterministic', () => {
    const answers = [2, 0, 1, 2, 0, 1]
    expect(recommend(answers)).toEqual(recommend(answers))
  })

  it('comfort with code moves the ranking toward coding-heavy tracks', () => {
    const codingLevel = (answers: number[]) => {
      const byId = new Map(TRACKS.map((t) => [t.id, t.c]))
      const top = recommend(answers).top
      return top.reduce((sum, r) => sum + (byId.get(r.id) ?? 0), 0) / top.length
    }
    let excited = 0
    let drained = 0
    for (let c = 0; c < 243; c++) {
      const base = [
        c % 3,
        Math.floor(c / 3) % 3,
        Math.floor(c / 9) % 3,
        Math.floor(c / 27) % 3,
        Math.floor(c / 81) % 3,
      ]
      excited += codingLevel([...base, 0]) // "Excited" about writing code
      drained += codingLevel([...base, 2]) // "Drained" by writing code
    }
    expect(excited).toBeGreaterThan(drained)
  })

  it('does not produce NaN when there are no answers yet', () => {
    const { u, top } = recommend([])
    expect(u).toEqual([0, 0, 0, 0, 0, 0])
    top.forEach((r) => expect(Number.isFinite(r.p)).toBe(true))
  })
})
