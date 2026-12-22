import { describe, expect, it } from 'vitest'
import { readableCandidate, readableText } from './readable'

describe('readable master values', () => {
  it('keeps text as it is', () => expect(readableText('abc')).toBe('abc'))
  it('never returns [object Object]', () => {
    for (const v of [{ a: 1 }, [{ a: { b: 'x' } }], { url: 'u', status: 's' }, null, undefined]) expect(readableText(v)).not.toContain('[object Object]')
  })
  it('writes an object as key: value pairs', () => expect(readableText({ url: 'https://x.org', status: 'candidate' })).toBe('url: https://x.org; status: candidate'))
  it('writes a candidate as url, status and note', () => {
    expect(readableCandidate({ url: 'https://x.org/p', status: 'candidate' })).toBe('https://x.org/p (candidate)')
    expect(readableCandidate({ url: 'https://x.org/p', status: 'candidate', note: 'only titles' })).toBe('https://x.org/p (candidate) - only titles')
    expect(readableCandidate('https://x.org/p')).toBe('https://x.org/p')
  })
  it('falls back to readable text for an unknown object shape', () => expect(readableCandidate({ title: 'T' })).toBe('title: T'))
})
