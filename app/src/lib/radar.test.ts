import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, checkOpportunity, daysLeft, deadlineState, filterOpportunities, fitsTrack, isStale, knownTrack, nearestForTrack, validateOpportunities, type Filters, type Opportunity } from './radar'
import { parseSaved, serializeSaved } from './savedModel'

const TRACKS = new Set(['net', 'web', 'swdev'])
const TODAY = '2026-12-04'
// Fixtures live here only. The seed file stays empty.
const good = {
  id: 'example-one', title: 'T', organization: 'O', type: 'internship', country: 'Egypt', tracks: ['net'], deadline: '2026-12-20',
  official_url: 'https://example.org/apply', last_checked: '2026-12-01', level: 'beginner', mode: 'online', requirements: [],
}

describe('radar validation (nothing is repaired or guessed)', () => {
  it('accepts a complete item with only the required new fields', () => {
    const r = validateOpportunities([good], TRACKS, TODAY)
    expect(r.errors).toEqual([])
    expect(r.valid[0]).toMatchObject({ level: 'beginner', mode: 'online', requirements: [] })
    expect(r.valid[0].city).toBeUndefined()
  })
  it('accepts and keeps the optional fields', () => {
    const full = { ...good, city: ' Cairo ', duration_text: '8 weeks', summary: 'Short text.', requirements: ['Year 3 student', 'Basic networking'] }
    const r = validateOpportunities([full], TRACKS, TODAY)
    expect(r.errors).toEqual([])
    expect(r.valid[0]).toMatchObject({ city: 'Cairo', duration_text: '8 weeks', summary: 'Short text.', requirements: ['Year 3 student', 'Basic networking'] })
  })
  it.each([
    ['no official link', { ...good, official_url: '' }],
    ['http link', { ...good, official_url: 'http://example.org' }],
    ['no last_checked', { ...good, last_checked: undefined }],
    ['last_checked in the future', { ...good, last_checked: '2027-01-01' }],
    ['impossible deadline date', { ...good, deadline: '2026-02-31' }],
    ['deadline in the wrong format', { ...good, deadline: '20/12/2026' }],
    ['unknown track', { ...good, tracks: ['nope'] }],
    ['unknown type', { ...good, type: 'job' }],
    ['bad id', { ...good, id: 'Bad Id' }],
    ['missing level', { ...good, level: undefined }],
    ['unknown level', { ...good, level: 'expert' }],
    ['missing mode', { ...good, mode: undefined }],
    ['unknown mode', { ...good, mode: 'remote' }],
    ['requirements not a list', { ...good, requirements: 'none' }],
    ['requirements with an empty text', { ...good, requirements: [''] }],
    ['city that is not a text', { ...good, city: 5 }],
  ])('rejects %s', (_n, item) => {
    const r = validateOpportunities([item], TRACKS, TODAY)
    expect(r.valid).toHaveLength(0)
    expect(r.errors).toHaveLength(1)
  })
  it('keeps only the first of two items with the same id', () => {
    expect(validateOpportunities([good, good], TRACKS, TODAY).valid).toHaveLength(1)
  })
  it('allows no fixed deadline (null)', () => {
    expect(validateOpportunities([{ ...good, deadline: null }], TRACKS, TODAY).valid).toHaveLength(1)
  })
})

describe('checking one item reports every failure at once', () => {
  it('lists all the problems of a bad item, in a fixed order', () => {
    const { problems, value } = checkOpportunity({ ...good, id: '', official_url: 'http://example.org', deadline: 'soon', level: 'expert' }, TRACKS, TODAY)
    expect(value).toBeUndefined()
    expect(problems).toEqual([
      'id must be lowercase letters, digits and dashes',
      'deadline must be YYYY-MM-DD or null',
      'official_url must be https',
      'level must be beginner, intermediate or advanced',
    ])
  })
  it('returns the cleaned value and no problems for a good item', () => {
    const r = checkOpportunity({ ...good, title: '  T  ' }, TRACKS, TODAY)
    expect(r.problems).toEqual([])
    expect(r.value?.title).toBe('T')
  })
  it('refuses an id that is already taken', () => {
    expect(checkOpportunity(good, TRACKS, TODAY, new Set(['example-one'])).problems).toEqual(['duplicate id'])
  })
  it('keeps one reason per rejected row in validateOpportunities, and never prints an empty label', () => {
    const r = validateOpportunities([{ ...good, id: '' }, { ...good, id: 'ok-item' }, 5], TRACKS, TODAY)
    expect(r.valid).toHaveLength(1)
    expect(r.errors).toEqual(['#0: id must be lowercase letters, digits and dashes', '#2: not an object'])
  })
})

describe('radar filters, search, reset and fit', () => {
  const mk = (id: string, deadline: string | null, extra: Partial<Opportunity> = {}): Opportunity => ({ ...(good as unknown as Opportunity), id, deadline, ...extra })
  const list = [
    mk('aaa-open', '2026-12-10', { title: 'Network Internship', organization: 'Acme Telecom' }),
    mk('bbb-far', '2027-03-01', { tracks: ['web'], country: 'Germany', mode: 'onsite', title: 'Web Program', organization: 'Globex' }),
    mk('ccc-past', '2026-11-01', { title: 'Old One' }),
    mk('ddd-none', null, { type: 'scholarship', mode: 'hybrid', title: 'Cloud Scholarship', organization: 'Initech', tracks: ['net', 'web'] }),
  ]
  const ids = (f: Partial<Filters>, saved = new Set<string>(), fit = '') => filterOpportunities(list, { ...DEFAULT_FILTERS, ...f }, saved, TODAY, fit).map((o) => o.id)

  it('by default hides closed items and sorts by nearest deadline', () => expect(ids({})).toEqual(['aaa-open', 'bbb-far', 'ddd-none']))
  it('filters by track, country, type, deadline and saved', () => {
    expect(ids({ track: 'web' })).toEqual(['bbb-far', 'ddd-none'])
    expect(ids({ country: 'Germany' })).toEqual(['bbb-far'])
    expect(ids({ type: 'scholarship' })).toEqual(['ddd-none'])
    expect(ids({ deadline: 'd30' })).toEqual(['aaa-open'])
    expect(ids({ deadline: 'closed' })).toEqual(['ccc-past'])
    expect(ids({ deadline: 'none' })).toEqual(['ddd-none'])
    expect(ids({ deadline: 'all', savedOnly: true }, new Set(['bbb-far']))).toEqual(['bbb-far'])
  })
  it('searches title and organization, trimmed and case-insensitive', () => {
    expect(ids({ q: '  NETWORK ' })).toEqual(['aaa-open'])
    expect(ids({ q: 'globex' })).toEqual(['bbb-far'])
    expect(ids({ q: 'scholar', deadline: 'all' })).toEqual(['ddd-none'])
    expect(ids({ q: 'nothing matches this' })).toEqual([])
    expect(ids({ q: '   ' })).toEqual(['aaa-open', 'bbb-far', 'ddd-none'])
  })
  it('filters by mode, and mode combines with search', () => {
    expect(ids({ mode: 'onsite' })).toEqual(['bbb-far'])
    expect(ids({ mode: 'hybrid' })).toEqual(['ddd-none'])
    expect(ids({ mode: 'online' })).toEqual(['aaa-open'])
    expect(ids({ mode: 'online', q: 'globex' })).toEqual([])
  })
  it('restores the default list after a reset', () => {
    const touched: Filters = { ...DEFAULT_FILTERS, q: 'globex', mode: 'onsite', track: 'web', deadline: 'closed', savedOnly: true }
    expect(filterOpportunities(list, touched, new Set(), TODAY)).toEqual([])
    const reset = { ...DEFAULT_FILTERS }
    expect(reset).toEqual({ q: '', track: '', country: '', type: '', mode: '', deadline: 'open', savedOnly: false })
    expect(filterOpportunities(list, reset, new Set(), TODAY).map((o) => o.id)).toEqual(['aaa-open', 'bbb-far', 'ddd-none'])
  })
  it('puts items for the known track first, and leaves the order alone when no track is known', () => {
    expect(ids({}, new Set(), 'web')).toEqual(['bbb-far', 'ddd-none', 'aaa-open'])
    expect(ids({}, new Set(), '')).toEqual(['aaa-open', 'bbb-far', 'ddd-none'])
    expect(fitsTrack(list[1], 'web')).toBe(true)
    expect(fitsTrack(list[1], '')).toBe(false)
  })
  it('knows the track from a picked track or the quiz, never from the default alone', () => {
    expect(knownTrack({ tid: 'net', tidChosen: false }, TRACKS)).toBe('')
    expect(knownTrack({ tid: 'net', tidChosen: true }, TRACKS)).toBe('net')
    expect(knownTrack({ tid: 'net', tidChosen: false, quizTop: 'sw' }, TRACKS)).toBe('swdev')
    expect(knownTrack({ tid: 'web', tidChosen: true, quizTop: 'sw' }, TRACKS)).toBe('web')
    expect(knownTrack({ tid: 'x', tidChosen: true }, TRACKS)).toBe('')
  })
  it('picks the two nearest open items for the known track, and nothing without a track or a match', () => {
    expect(nearestForTrack(list, 'net', TODAY).map((o) => o.id)).toEqual(['aaa-open', 'ddd-none'])
    expect(nearestForTrack(list, 'net', TODAY, 1).map((o) => o.id)).toEqual(['aaa-open'])
    expect(nearestForTrack(list, '', TODAY)).toEqual([])
    expect(nearestForTrack(list, 'swdev', TODAY)).toEqual([])
    expect(nearestForTrack([list[2]], 'net', TODAY)).toEqual([]) // closed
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
