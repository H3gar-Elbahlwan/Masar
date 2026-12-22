import { describe, expect, it } from 'vitest'
import { INTEREST_ITEMS, TASK_ITEMS } from '../data/bank'
import { scoreInterest, scoreTask, TASK_REORDER_WINDOW } from '../lib/assess'

const answers = (pattern: number[]) => INTEREST_ITEMS.map((_, i) => pattern[i % pattern.length])

describe('scoring the new assessment', () => {
  it('is deterministic and returns three distinct tracks', () => {
    const a = scoreInterest(answers([0, 1, 2]))
    const b = scoreInterest(answers([0, 1, 2]))
    expect(a.top).toEqual(b.top)
    expect(a.top).toHaveLength(3)
    expect(new Set(a.top.map((t) => t.id)).size).toBe(3)
  })

  it('never shows both of a duplicate pair', () => {
    for (let seed = 0; seed < 200; seed++) {
      const a = scoreInterest(INTEREST_ITEMS.map((_, i) => (seed * (i + 3)) % 3))
      const ids = a.top.map((t) => t.id)
      expect(ids.includes('sw') && ids.includes('mobile')).toBe(false)
    }
  })

  it('treats "none of these" as no information, and lowers confidence', () => {
    const full = scoreInterest(answers([0, 1, 2]))
    const partly = scoreInterest(INTEREST_ITEMS.map((_, i) => (i < 6 ? [0, 1, 2][i % 3] : 3)))
    expect(partly.confidence.passedOn).toBe(6)
    expect(partly.confidence.level).not.toBe('high')
    expect(full.confidence.passedOn).toBe(0)
    // passing on an item adds no weight to any dimension
    expect(partly.u.reduce((s, x) => s + x, 0)).toBeLessThan(full.u.reduce((s, x) => s + x, 0))
  })

  it('reports low confidence when the two halves of the answers disagree', () => {
    // first six answers pull one way, the last six the opposite way
    const conflicted = scoreInterest(INTEREST_ITEMS.map((_, i) => (i < 6 ? 0 : 2)))
    const steady = scoreInterest(INTEREST_ITEMS.map(() => 0))
    expect(conflicted.confidence.agreement).toBeLessThan(steady.confidence.agreement)
    expect(conflicted.confidence.level).not.toBe('high')
  })

  it('lets part B reorder a near tie, and never overturn a clear lead', () => {
    const top = [
      { id: 'net', p: 70, raw: 70, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
      { id: 'cloud', p: 68, raw: 68, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
      { id: 'soc', p: 40, raw: 40, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
    ]
    // inside the window: votes for cloud put it first
    const near = scoreTask(top, [0, 0], 'security') // B1a targets net, cloud; B2a targets soc, pen
    expect(near.order[0].id).toBe('net')
    // a near tie is reordered when one track alone gets a vote (B2a targets soc)
    const nearSoc = [
      { id: 'net', p: 70, raw: 70, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
      { id: 'soc', p: 66, raw: 66, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
      { id: 'cloud', p: 30, raw: 30, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
    ]
    const moved = scoreTask(nearSoc, [null, 0], 'security')
    expect(moved.votes[0].id).toBe('soc')
    expect(moved.order[0].id).toBe('soc')
    // outside the window: a big part-A lead is never overturned, whatever the votes say
    const bigLead = [
      { id: 'net', p: 90, raw: 90, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
      { id: 'cloud', p: 40, raw: 40, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
      { id: 'soc', p: 20, raw: 20, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
    ]
    const far = scoreTask(bigLead, [2, 2], 'security')
    expect(far.order[0].id).toBe('net')
    expect(TASK_REORDER_WINDOW).toBeLessThan(90 - 40)
  })

  it('only counts votes for tracks inside the cluster', () => {
    const top = [
      { id: 'net', p: 70, raw: 70, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
      { id: 'cloud', p: 68, raw: 68, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
      { id: 'ds', p: 60, raw: 60, dims: [0, 1, 2], shares: [20, 20, 20, 20, 10, 10] },
    ]
    const r = scoreTask(top, [0, 0], 'data')
    expect(r.votes.every((v) => v.id !== 'net' && v.id !== 'cloud')).toBe(true)
    expect(TASK_ITEMS.filter((i) => i.cluster === 'data').length).toBe(2)
  })
})
