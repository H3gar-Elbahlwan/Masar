import { describe, expect, it } from 'vitest'
import { latestResult, parseResult, serializeResult, type SavedResult } from './resultModel'
import type { Stage2State } from '../types'

const base = (id: string) => ({
  answers: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  u: [1, 2, 3, 4, 5, 6],
  top: [
    { id, p: 80, dims: [0, 1, 2], shares: [50, 30, 20, 0, 0, 0] },
    { id: 'sw', p: 70, dims: [1, 2, 0], shares: [20, 45, 35, 0, 0, 0] },
    { id: 'net', p: 60, dims: [0, 2, 1], shares: [40, 0, 40, 0, 20, 0] },
  ],
})
const s2 = (status: Stage2State['status'], first = 0): Stage2State => ({
  answers: [first, null, null, null], // web, sw and net span two families: four questions are served
  status,
  points: { web: 1, sw: 0, net: 0 },
})

describe('a saved result with stage 2', () => {
  it('reads the narrowing back, points and all', () => {
    const saved = parseResult(serializeResult({ ...base('web'), s2: s2('done') }))
    expect(saved?.s2?.status).toBe('done')
    expect(saved?.s2?.points).toEqual({ web: 1, sw: 0, net: 0 })
    expect(saved?.s2?.answers).toHaveLength(4)
  })

  it('still reads a result saved before stage 2 existed', () => {
    const saved = parseResult(serializeResult(base('web')))
    expect(saved?.top).toHaveLength(3)
    expect(saved?.s2 ?? null).toBeNull()
  })

  it('drops a broken stage 2 but keeps the stage-1 result', () => {
    const broken = { answers: [0], status: 'done', points: {} } // one answer instead of four
    const saved = parseResult(serializeResult({ ...base('web'), s2: broken as unknown as Stage2State }))
    expect(saved?.top).toHaveLength(3)
    expect(saved?.s2 ?? null).toBeNull()
    const wrongStatus = { ...s2('done'), status: 'almost' as unknown as Stage2State['status'] }
    expect(parseResult(serializeResult({ ...base('web'), s2: wrongStatus }))?.s2 ?? null).toBeNull()
    const wrongPoints = { ...s2('done'), points: { web: 'three' as unknown as number } }
    expect(parseResult(serializeResult({ ...base('web'), s2: wrongPoints }))?.s2 ?? null).toBeNull()
  })
})

describe('which copy of the result to show', () => {
  it('shows the narrowing when the saved copy belongs to the same run', () => {
    const inMemory = base('web')
    const saved = { ...base('web'), s2: s2('stopped') }
    expect(latestResult(inMemory, saved)).toBe(saved)
  })

  it('never shows an old narrowing over a new run of the test', () => {
    const fresh = { ...base('data'), answers: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] }
    const old = { ...base('web'), s2: s2('done') }
    expect(latestResult(fresh, old)).toBe(fresh)
  })

  it('keeps the result in memory when nothing better is saved', () => {
    const inMemory = { ...base('web'), s2: s2('done') } as SavedResult
    const saved = base('web')
    expect(latestResult(inMemory, saved)).toBe(inMemory)
    expect(latestResult(inMemory, null)).toBe(inMemory)
    expect(latestResult(null, saved)).toBe(saved)
    expect(latestResult(null, null)).toBeNull()
  })
})
