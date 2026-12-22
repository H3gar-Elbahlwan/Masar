import { describe, expect, it } from 'vitest'
import { candidateFromForm, emptyForm, formFromRow } from './opportunityForm'
import { validateOpportunities } from './radar'

const TRACKS = new Set(['net', 'web'])
const TODAY = '2026-12-04'
const filled = () => ({ ...emptyForm(TODAY), id: 'example-one', title: 'T', organization: 'O', country: 'Egypt', tracks: ['net'], official_url: 'https://example.org/a', deadline: '2026-12-20' })
const check = (f: ReturnType<typeof filled>) => validateOpportunities([candidateFromForm(f)], TRACKS, TODAY)

describe('admin form uses the same validator as the Radar', () => {
  it('accepts a complete form', () => expect(check(filled()).errors).toEqual([]))
  it('leaves empty optional fields out, so they never fail as empty strings', () => {
    const c = candidateFromForm(filled())
    expect('city' in c || 'duration_text' in c || 'summary' in c).toBe(false)
    expect(c.requirements).toEqual([])
  })
  it('splits requirements one per line and drops blank lines', () => {
    expect(candidateFromForm({ ...filled(), requirements: ' A \n\n B ' }).requirements).toEqual(['A', 'B'])
  })
  it('turns "no fixed deadline" into null', () => {
    expect(check({ ...filled(), noDeadline: true, deadline: '' }).errors).toEqual([])
    expect(candidateFromForm({ ...filled(), noDeadline: true }).deadline).toBeNull()
  })
  it.each([
    ['an http link', { official_url: 'http://example.org' }],
    ['no link', { official_url: '' }],
    ['a deadline that is not a date', { deadline: 'soon' }],
    ['an unknown track', { tracks: ['nope'] }],
    ['a last check in the future', { last_checked: '2027-01-01' }],
    ['a bad id', { id: 'Bad Id' }],
  ])('rejects %s', (_n, patch) => expect(check({ ...filled(), ...patch }).errors).toHaveLength(1))
  it('reads a database row back into the form', () => {
    const f = formFromRow({ id: 'x-1', title: 'T', deadline: null, tracks: ['net'], requirements: ['A', 'B'], city: null })
    expect(f).toMatchObject({ id: 'x-1', noDeadline: true, tracks: ['net'], requirements: 'A\nB', city: '' })
  })
})
