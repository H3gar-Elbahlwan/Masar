import { describe, expect, it } from 'vitest'
import { CLUSTERS, DIMENSIONS, INTEREST_ITEMS, TASK_ITEMS, UNSURE_OPTION } from '../data/bank'
import { TRACKS } from '../data/tracks'

const ARABIC = /[\u0600-\u06FF]/

describe('the assessment bank', () => {
  it('has twelve interest items and eight task items, with stable unique ids', () => {
    expect(INTEREST_ITEMS).toHaveLength(12)
    expect(TASK_ITEMS).toHaveLength(8)
    const ids = [...INTEREST_ITEMS.flatMap((i) => [i.id, ...i.options.map((o) => o.id)]), ...TASK_ITEMS.flatMap((i) => [i.id, ...i.options.map((o) => o.id)])]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('carries the same total weight on every dimension, so no dimension is favoured', () => {
    const totals = [0, 1, 2, 3, 4, 5].map((d) => INTEREST_ITEMS.reduce((s, item) => s + item.options.reduce((a, o) => a + o.w[d], 0), 0))
    expect(totals).toEqual(new Array(6).fill(36))
    expect(DIMENSIONS).toHaveLength(6)
  })

  it('keeps item mass comparable, so no item is much louder than another', () => {
    // the shapes vary on purpose (2 to 4 on the dominant dimension, two or three dimensions per option),
    // which is where the resolution comes from; what must not vary is the total a whole item carries.
    const masses = INTEREST_ITEMS.map((item) => item.options.reduce((s, o) => s + o.w.reduce((a, b) => a + b, 0), 0))
    expect(Math.max(...masses) - Math.min(...masses)).toBeLessThanOrEqual(9)
  })

  it('varies option shapes: dominant weights of 2 to 4, and two or three dimensions per option', () => {
    const shapes = INTEREST_ITEMS.flatMap((item) => item.options.filter((o) => o.w.some((w) => w > 0)).map((o) => {
      const loaded = o.w.filter((w) => w > 0)
      return { n: loaded.length, max: Math.max(...loaded) }
    }))
    expect(new Set(shapes.map((s) => s.n))).toEqual(new Set([2, 3]))
    expect(Math.max(...shapes.map((s) => s.max))).toBe(4)
    expect(Math.min(...shapes.map((s) => s.max))).toBeGreaterThanOrEqual(2)
  })

  it('offers the fourth option on every item, and it scores nothing', () => {
    for (const item of INTEREST_ITEMS) {
      const last = item.options[item.options.length - 1]
      expect(last.ar, item.id).toBe(UNSURE_OPTION.ar)
      expect(last.en, item.id).toBe(UNSURE_OPTION.en)
      expect(last.w, item.id).toEqual(new Array(6).fill(0))
      expect(item.options).toHaveLength(4)
    }
  })

  it('is bilingual everywhere, with the Arabic written as source', () => {
    expect(UNSURE_OPTION.ar).toMatch(ARABIC)
    for (const item of [...INTEREST_ITEMS, ...TASK_ITEMS]) {
      expect(item.prompt.ar, item.id).toMatch(ARABIC)
      expect(item.prompt.en.trim().length, item.id).toBeGreaterThan(0)
      for (const option of item.options) {
        expect(option.ar, option.id).toMatch(ARABIC)
        expect(option.en.trim().length, option.id).toBeGreaterThan(0)
      }
    }
  })

  it('points every task option at real tracks inside its own cluster', () => {
    const ids = new Set(TRACKS.map((t) => t.id))
    for (const item of TASK_ITEMS) {
      const cluster = (CLUSTERS as Record<string, readonly string[]>)[item.cluster]
      expect(cluster, item.id).toBeDefined()
      for (const option of item.options) {
        expect(option.targets.length, option.id).toBeGreaterThan(0)
        for (const target of option.targets) {
          expect(ids.has(target), `${option.id} -> ${target}`).toBe(true)
          expect((cluster as readonly string[]).includes(target), `${option.id} -> ${target}`).toBe(true)
        }
      }
    }
  })

  it('covers every track with a cluster that has at least two task items', () => {
    const covered = new Set<string>(Object.values(CLUSTERS).flat())
    expect(covered.size).toBe(TRACKS.length)
    for (const id of TRACKS.map((t) => t.id)) expect(covered.has(id), id).toBe(true)
    for (const [name, tracks] of Object.entries(CLUSTERS)) {
      expect(TASK_ITEMS.filter((i) => i.cluster === name).length, name).toBeGreaterThanOrEqual(2)
      expect(tracks.length).toBeGreaterThan(1)
    }
  })
})
