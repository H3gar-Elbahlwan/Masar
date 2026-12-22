import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, daysLeft, deadlineState, filterOpportunities, isStale, validateOpportunities, type Opportunity } from './radar'
import { parseSaved, serializeSaved } from './savedModel'

const TRACKS = new Set(['net', 'web'])
const TODAY = '2026-12-04'
const good = { id: 'example-one', title: 'T', organization: 'O', type: 'internship', country: 'Egypt', tracks: ['net'], deadline: '2026-12-20', official_url: 'https://example.org/apply', last_checked: '2026-12-01' }

describe('radar validation (nothing is repaired or guessed)', () => {
  it('accepts a complete item', () => {
    const r = validateOpportunities([good], TRACKS, TODAY)
    expect(r.errors).toEqual([])
    expect(r.valid).toHaveLength(1)
  })
  it.each([
    ['no official link', { ...good, official_url: '' }],
    ['http link', { ...good, official_url: 'http://example.org' }],
    ['no last_checked', { ...good, last_checked: undefined }],
    ['last_checked in the future', { ...good, last_checked: '2027-01-01' }],
    ['impossible date', { ...good, deadline: '2026-02-31' }],
    ['unknown track', { ...good, tracks: ['nope'] }],
    ['unknown type', { ...good, type: 'job' }],
    ['bad id', { ...good, id: 'Bad Id' }],
  ])('rejects %s', (_n, item) => {
    const r = validateOpportunities([item], TRACKS, TODAY)
    expect(r.valid).toHaveLength(0)
    expect(r.errors).toHaveLength(1)
  })
  it('rejects a duplicate id', () => {
    expect(validateOpportunities([good, good], TRACKS, TODAY).valid).toHaveLength(1)
  })
  it('allows no fixed deadline (null)', () => {
    expect(validateOpportunities([{ ...good, deadline: null }], TRACKS, TODAY).valid).toHaveLength(1)
  })
})

describe('radar filters and dates', () => {
  const mk = (id: string, deadline: string | null, extra: Partial<Opportunity> = {}): Opportunity => ({ ...(good as Opportunity), id, deadline, ...extra })
  const list = [mk('aaa-open', '2026-12-10'), mk('bbb-far', '2027-03-01', { tracks: ['web'], country: 'Germany' }), mk('ccc-past', '2026-11-01'), mk('ddd-none', null, { type: 'scholarship' })]
  const ids = (f: Partial<typeof DEFAULT_FILTERS>, saved = new Set<string>()) => filterOpportunities(list, { ...DEFAULT_FILTERS, ...f }, saved, TODAY).map((o) => o.id)

  it('by default hides closed items and sorts by nearest deadline', () => expect(ids({})).toEqual(['aaa-open', 'bbb-far', 'ddd-none']))
  it('filters by track, country, type, deadline and saved', () => {
    expect(ids({ track: 'web' })).toEqual(['bbb-far'])
    expect(ids({ country: 'Germany' })).toEqual(['bbb-far'])
    expect(ids({ type: 'scholarship' })).toEqual(['ddd-none'])
    expect(ids({ deadline: 'd30' })).toEqual(['aaa-open'])
    expect(ids({ deadline: 'closed' })).toEqual(['ccc-past'])
    expect(ids({ deadline: 'none' })).toEqual(['ddd-none'])
    expect(ids({ deadline: 'all', savedOnly: true }, new Set(['bbb-far']))).toEqual(['bbb-far'])
  })
  it('computes days left from the dates, and marks old checks as stale', () => {
    expect(daysLeft(list[0], TODAY)).toBe(6)
    expect(deadlineState(list[2], TODAY)).toBe('closed')
    expect(isStale({ last_checked: '2026-09-01' }, TODAY)).toBe(true)
    expect(isStale({ last_checked: '2026-12-01' }, TODAY)).toBe(false)
  })
})

describe('saved items on the device', () => {
  it('round trips and drops bad data and unknown ids', () => {
    const back = parseSaved(serializeSaved(new Set(['a-1', 'zzz'])), (id) => id === 'a-1')
    expect([...back]).toEqual(['a-1'])
    expect(parseSaved('not json', () => true).size).toBe(0)
    expect(parseSaved('{"ids":5}', () => true).size).toBe(0)
  })
})
