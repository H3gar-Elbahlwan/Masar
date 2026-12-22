import { describe, expect, it } from 'vitest'
import ar from '../locales/ar.json'
import en from '../locales/en.json'
import { CATEGORIES, TRACKS } from './tracks'

/** The 19 approved tracks, in catalog order (docs/TRACK_CATALOG.md section 1). */
const APPROVED_SLUGS = [
  'software-development',
  'web-development',
  'mobile-development',
  'computer-networking',
  'cloud-computing',
  'devops',
  'network-security',
  'soc-analysis',
  'penetration-testing',
  'data-analysis',
  'data-science',
  'artificial-intelligence',
  'machine-learning',
  'ui-ux-design',
  'graphic-design',
  'motion-graphics',
  'video-editing',
  'content-creation',
  'digital-marketing',
]

describe('track catalog (all 19 approved tracks)', () => {
  it('contains exactly the approved tracks, in order', () => {
    expect(TRACKS.map((t) => t.slug)).toEqual(APPROVED_SLUGS)
  })

  it('has unique ids and slugs, and keeps the ids used in existing URLs', () => {
    expect(new Set(TRACKS.map((t) => t.id)).size).toBe(19)
    expect(new Set(TRACKS.map((t) => t.slug)).size).toBe(19)
    for (const id of ['net', 'web', 'data', 'ux', 'mkt'])
      expect(TRACKS.some((t) => t.id === id)).toBe(true)
  })

  it('groups the tracks into the 6 approved categories (3, 3, 3, 4, 3, 3)', () => {
    expect(CATEGORIES).toHaveLength(6)
    const counts = CATEGORIES.map((c) => TRACKS.filter((t) => t.cat === c.id).length)
    expect(counts).toEqual([3, 3, 3, 4, 3, 3])
  })

  it('gives every track complete data in both languages', () => {
    for (const t of TRACKS) {
      expect(t.n[0].trim()).not.toBe('')
      expect(t.n[1].trim()).not.toBe('')
      expect(t.d[0].trim()).not.toBe('')
      expect(t.d[1].trim()).not.toBe('')
      expect(t.v).toHaveLength(6)
      // O*NET weights rescaled onto 0..100 (see the note in tracks.ts).
      t.v.forEach((value) => {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(100)
      })
      expect(t.c).toBeGreaterThanOrEqual(0)
      expect(t.c).toBeLessThanOrEqual(100)
      expect(t.wk).toBeGreaterThan(0)
      expect([0, 1, 2]).toContain(t.df)
      expect(t.sk.length).toBeGreaterThanOrEqual(5)
    }
  })
})

describe('interface translations', () => {
  const enKeys = Object.keys(en).sort()
  const arKeys = Object.keys(ar).sort()

  it('has the same keys in English and Arabic', () => {
    expect(arKeys).toEqual(enKeys)
  })

  it('has no empty strings and keeps interpolation placeholders consistent', () => {
    const placeholders = (s: string) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join(',')
    for (const key of enKeys) {
      const e = (en as Record<string, string>)[key]
      const a = (ar as Record<string, string>)[key]
      expect(e.trim(), `en.${key}`).not.toBe('')
      expect(a.trim(), `ar.${key}`).not.toBe('')
      expect(placeholders(a), `placeholders of ${key}`).toBe(placeholders(e))
    }
  })
})
