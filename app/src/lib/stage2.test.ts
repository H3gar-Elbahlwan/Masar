import { describe, expect, it } from 'vitest'
import { STAGE2_QUESTIONS, type Stage2Question } from '../data/stage2'
import { TRACK_IDS, TRACKS } from '../data/tracks'
import {
  emptyStage2Answers,
  nextStage2Question,
  pointsRecord,
  scoreStage2,
  stage2Families,
  stage2QuestionsFor,
  stage2State,
  type Stage2Track,
} from './stage2'

/** The option index in this question that credits `track`, or 0 when it has no such option. */
const pick = (question: Stage2Question, track: string): number => {
  const k = question.options.findIndex((o) => o.track === track)
  return k < 0 ? 0 : k
}
/** An option in this question that credits a track outside the three, or 0 when every option is inside. */
const outside = (question: Stage2Question, top: readonly string[]): number => {
  const k = question.options.findIndex((o) => !top.includes(o.track))
  return k < 0 ? 0 : k
}
const three = (ids: readonly string[], p: readonly number[]): Stage2Track[] => ids.map((id, i) => ({ id, p: p[i] }))
/** One answer per served question. */
const answersFor = (top: readonly string[], choose: (question: Stage2Question, q: number) => number) =>
  stage2QuestionsFor(top).map((question, q) => choose(question, q))

const CAT_OF = new Map(TRACKS.map((track) => [track.id, track.cat]))

describe('stage 2 data', () => {
  it('has twelve questions with exactly four options each', () => {
    expect(STAGE2_QUESTIONS).toHaveLength(12)
    for (const question of STAGE2_QUESTIONS) {
      expect(question.options).toHaveLength(4)
      expect(question.prompt[0].length).toBeGreaterThan(0)
      expect(question.prompt[1].length).toBeGreaterThan(0)
    }
  })

  it('credits a real track in the question\'s own family with every option', () => {
    for (const question of STAGE2_QUESTIONS) {
      for (const option of question.options) {
        expect(TRACK_IDS).toContain(option.track)
        expect(CAT_OF.get(option.track)).toBe(question.family) // the credits stay inside the family
      }
    }
  })

  it('credits all nineteen tracks, none fewer than twice', () => {
    const seen = new Map<string, number>()
    for (const question of STAGE2_QUESTIONS) for (const option of question.options) seen.set(option.track, (seen.get(option.track) ?? 0) + 1)
    expect([...seen.keys()].sort()).toEqual([...TRACK_IDS].sort()) // no track is unreachable
    // The option slots named in the specification, note 5.
    expect(Object.fromEntries([...seen].sort())).toEqual({
      ai: 2, cc: 3, cloud: 3, data: 2, devops: 2, ds: 2, gd: 3, mg: 2, ml: 2, mobile: 2,
      mkt: 2, net: 3, nsec: 3, pen: 2, soc: 3, sw: 3, ux: 3, ve: 3, web: 3,
    })
  })

  it('has six families of two questions each', () => {
    const perFamily = new Map<string, number>()
    for (const question of STAGE2_QUESTIONS) perFamily.set(question.family, (perFamily.get(question.family) ?? 0) + 1)
    expect([...perFamily.values()]).toEqual([2, 2, 2, 2, 2, 2])
  })
})

describe('which questions are served', () => {
  it('serves only the families the three span: two questions for one, four for two, six for three', () => {
    expect(stage2Families(['web', 'sw', 'mobile'])).toEqual(['programming'])
    expect(stage2QuestionsFor(['web', 'sw', 'mobile'])).toHaveLength(2)
    expect(stage2QuestionsFor(['web', 'sw', 'net'])).toHaveLength(4)
    expect(stage2QuestionsFor(['web', 'net', 'data'])).toHaveLength(6)
  })

  it('never serves a question whose family none of the three belongs to', () => {
    const top = ['web', 'sw', 'mobile']
    for (const question of stage2QuestionsFor(top)) expect(question.family).toBe('programming')
    // The data family is not in the three, so none of its questions is asked.
    expect(stage2QuestionsFor(top).some((q) => q.family === 'data-ai')).toBe(false)
  })

  it('gives one empty slot per served question', () => {
    expect(emptyStage2Answers(['web', 'sw', 'mobile'])).toHaveLength(2)
    expect(emptyStage2Answers(['web', 'net', 'data'])).toHaveLength(6)
    expect(emptyStage2Answers(['web', 'sw', 'mobile']).every((a) => a === null)).toBe(true)
  })
})

describe('stage 2 scoring', () => {
  const top = three(['web', 'sw', 'mobile'], [80, 70, 60]) // one family, so two questions are served
  const ids = ['web', 'sw', 'mobile']

  it('credits one point per choice, to the track that choice names', () => {
    const answers = answersFor(ids, (question, q) => pick(question, q === 0 ? 'web' : 'sw'))
    const tally = scoreStage2(top, answers)
    expect(tally.served).toBe(2)
    expect(tally.points).toEqual([
      { id: 'web', pts: 1 },
      { id: 'sw', pts: 1 },
      { id: 'mobile', pts: 0 },
    ])
    expect(tally.scorable).toBe(2)
  })

  it('only lets the three score: a choice outside them adds nothing at all', () => {
    // web, net and data span three families, so six questions are served.
    const spread = three(['web', 'net', 'data'], [80, 70, 60])
    const answers = answersFor(['web', 'net', 'data'], (question, q) => (q === 0 ? pick(question, 'web') : outside(question, ['web', 'net', 'data'])))
    const tally = scoreStage2(spread, answers)
    expect(tally.served).toBe(6)
    expect(tally.scorable).toBe(1) // only the web choice counted
    expect(tally.points.map((p) => p.id)).toEqual(['web', 'net', 'data']) // nothing outside the three is reported
  })

  it('settles on the track with the most points', () => {
    const answers = answersFor(ids, (question) => pick(question, 'mobile'))
    const tally = scoreStage2(top, answers)
    expect(tally.winner).toBe('mobile')
    expect(tally.complete).toBe(true)
  })

  it('always settles on exactly one track, even when the points are level', () => {
    const answers = answersFor(ids, (question, q) => pick(question, q === 0 ? 'web' : 'sw'))
    const tally = scoreStage2(top, answers)
    expect(tally.points.map((p) => p.pts)).toEqual([1, 1, 0]) // a real tie on points
    expect(tally.winner).toBe('web') // broken on the stage-1 fit index: 80 beats 70
  })

  it('breaks a points tie on the stage-1 fit index, highest first', () => {
    const answers = answersFor(ids, (question, q) => pick(question, q === 0 ? 'sw' : 'web'))
    // The same 1-1 tie as above, with the fit index pointing the other way.
    const tally = scoreStage2(three(['web', 'sw', 'mobile'], [60, 90, 55]), answers)
    expect(tally.points.map((p) => p.pts)).toEqual([1, 1, 0])
    expect(tally.winner).toBe('sw')
  })

  it('breaks a tie in points and fit index on the catalog order, so the answer never depends on chance', () => {
    const answers = answersFor(ids, (question, q) => pick(question, q === 0 ? 'web' : 'sw'))
    const level = three(['sw', 'web', 'mobile'], [70, 70, 60]) // same fit index for both leaders
    expect(scoreStage2(level, answers).winner).toBe('sw') // sw comes before web in the catalog
    // The same three, listed the other way round, must settle on the same track.
    expect(scoreStage2(three(['web', 'sw', 'mobile'], [70, 70, 60]), answers).winner).toBe('sw')
  })

  it('gives the same winner for the same answers every time', () => {
    const spread = ['web', 'net', 'data']
    const answers = answersFor(spread, (question, q) => pick(question, spread[q % 3]))
    const first = scoreStage2(three(spread, [80, 70, 60]), answers).winner
    const second = scoreStage2(three(spread, [80, 70, 60]), answers).winner
    expect(first).toBe(second)
    expect(first).not.toBeNull()
    // And the order the three are presented in does not change the verdict either.
    expect(scoreStage2(three(['data', 'net', 'web'], [60, 70, 80]), answers).winner).toBe(first)
  })

  it('scores a half-finished stage 2 without calling it complete', () => {
    const answers = emptyStage2Answers(ids)
    answers[0] = pick(stage2QuestionsFor(ids)[0], 'mobile')
    const tally = scoreStage2(top, answers)
    expect(tally.complete).toBe(false)
    expect(tally.points.find((p) => p.id === 'mobile')?.pts).toBe(1)
    expect(tally.winner).toBe('mobile') // a stopped run still has a tally; the page decides what to show
  })

  it('ignores an answer that is not one of the question options', () => {
    const answers = emptyStage2Answers(ids)
    answers[0] = 9
    const tally = scoreStage2(top, answers)
    expect(tally.scorable).toBe(0)
    expect(tally.points.every((p) => p.pts === 0)).toBe(true)
  })
})

describe('stage 2 progress', () => {
  it('points at the first unanswered question, and at nothing when every served question is answered', () => {
    const ids = ['web', 'sw', 'mobile']
    const answers = emptyStage2Answers(ids)
    expect(nextStage2Question(answers)).toBe(0)
    answers[0] = 1
    expect(nextStage2Question(answers)).toBe(1)
    expect(nextStage2Question(answersFor(ids, () => 0))).toBe(-1)
  })

  it('saves the three with their points next to them', () => {
    const ids = ['web', 'sw', 'mobile']
    const top = three(ids, [80, 70, 60])
    const answers = answersFor(ids, (question) => pick(question, 'web'))
    const state = stage2State(top, answers, 'stopped')
    expect(state.status).toBe('stopped')
    expect(state.answers).toHaveLength(2)
    expect(state.points).toEqual(pointsRecord(scoreStage2(top, answers)))
    expect(state.points).toEqual({ web: 2, sw: 0, mobile: 0 })
  })
})
