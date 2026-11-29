import { describe, expect, it } from 'vitest'
import type { Opportunity } from '../types'
import {
  buildSampleOpportunities,
  daysLeft,
  daysLeftLabel,
  openOpportunities,
  toISODate,
} from './opportunities'
import { SAMPLE_OPPORTUNITIES } from '../data/opportunities'
import { TRACK_IDS } from '../data/tracks'

const today = new Date(2030, 5, 15, 12, 0) // 15 June 2030, noon

const make = (id: string, deadline: string): Opportunity => ({
  id,
  title: [id, id],
  org: ['Org', 'جهة'],
  type: 'tr',
  gov: 'all',
  track: 'net',
  deadline,
  sample: true,
})

describe('days left are computed from the deadline date', () => {
  it('counts calendar days', () => {
    expect(daysLeft('2030-06-15', today)).toBe(0)
    expect(daysLeft('2030-06-16', today)).toBe(1)
    expect(daysLeft('2030-06-14', today)).toBe(-1)
    expect(daysLeft('2030-07-01', today)).toBe(16) // across a month boundary
  })

  it('does not depend on the time of day', () => {
    expect(daysLeft('2030-06-16', new Date(2030, 5, 15, 0, 1))).toBe(1)
    expect(daysLeft('2030-06-16', new Date(2030, 5, 15, 23, 59))).toBe(1)
  })

  it('produces a readable label', () => {
    const t = (key: string, o?: Record<string, string | number>) => (o ? `${key}:${o.count}` : key)
    expect(daysLeftLabel(0, t)).toBe('dl0')
    expect(daysLeftLabel(5, t)).toBe('daysLeft:5')
  })
})

describe('open opportunities', () => {
  it('hides expired items and sorts by nearest deadline', () => {
    const list = [
      make('c', '2030-06-30'),
      make('old', '2030-06-14'),
      make('a', '2030-06-16'),
      make('b', '2030-06-15'),
    ]
    expect(openOpportunities(list, today).map((o) => o.id)).toEqual(['b', 'a', 'c'])
  })

  it('moves with the calendar: the same list shows fewer items later', () => {
    const list = [make('x', '2030-06-20')]
    expect(openOpportunities(list, new Date(2030, 5, 20)).length).toBe(1) // last day
    expect(openOpportunities(list, new Date(2030, 5, 21)).length).toBe(0) // expired
  })
})

describe('sample opportunities are clearly demonstration data', () => {
  const list = buildSampleOpportunities(today)

  it('are all flagged as samples, have no links, and reference real tracks', () => {
    expect(list).toHaveLength(SAMPLE_OPPORTUNITIES.length)
    for (const o of list) {
      expect(o.sample).toBe(true)
      expect(TRACK_IDS).toContain(o.track)
      expect(o.title[0].startsWith('Sample')).toBe(true)
      expect(Object.keys(o)).not.toContain('url')
    }
  })

  it('have deadlines relative to today, never expired at creation', () => {
    list.forEach((o, i) => {
      expect(daysLeft(o.deadline, today)).toBe(SAMPLE_OPPORTUNITIES[i].inDays)
      expect(o.deadline).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })
    expect(toISODate(new Date(2030, 0, 5))).toBe('2030-01-05')
  })
})
