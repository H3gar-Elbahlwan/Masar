import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import TrackCompare from '../components/TrackCompare'
import { QUESTIONS } from '../data/content'
import master from '../data/master/masar-master-merged.json'
import { toMasterTrackId } from '../data/trackIds'
import { TRACK_PROFILES } from '../data/trackProfiles'
import { TRACKS } from '../data/tracks'
import { recommend } from '../lib/recommend'
import { AppProvider } from '../state/AppProvider'
import { answerQuiz, firstHeading, renderApp } from './helpers'

afterEach(cleanup)

describe('Passion test: question structure', () => {
  it('has 20 questions, each with 3 options and 6 weights', () => {
    expect(QUESTIONS).toHaveLength(20)
    for (const q of QUESTIONS) {
      expect(q.options).toHaveLength(3)
      for (const o of q.options) expect(o.w).toHaveLength(6)
    }
  })
  it('is bilingual everywhere, and every option weights at least two dimensions', () => {
    for (const q of QUESTIONS) {
      expect(q.prompt[0].trim().length).toBeGreaterThan(0)
      expect(q.prompt[1].trim().length).toBeGreaterThan(0)
      for (const o of q.options) {
        expect(o.label[0].trim().length).toBeGreaterThan(0)
        expect(o.label[1].trim().length).toBeGreaterThan(0)
        expect(o.w.filter((w) => w > 0).length).toBeGreaterThanOrEqual(2)
      }
    }
  })
  it('has exactly one comfort-with-code question with a level on each of its 3 options', () => {
    const coding = QUESTIONS.filter((q) => q.options.some((o) => o.coding !== undefined))
    expect(coding).toHaveLength(1)
    expect(coding[0].options.every((o) => typeof o.coding === 'number')).toBe(true)
  })
  it('never names a track in a question or an option, so it cannot be gamed', () => {
    const names = TRACKS.flatMap((t) => [t.n[0], t.n[1]]).map((n) => n.toLowerCase())
    const texts = QUESTIONS.flatMap((q) => [q.prompt[0], q.prompt[1], ...q.options.flatMap((o) => [o.label[0], o.label[1]])]).map((s) => s.toLowerCase())
    for (const text of texts) for (const name of names) expect(text.includes(name), `"${text}" contains "${name}"`).toBe(false)
  })
})

// One answer sheet per track (A, B or C for each of the 20 questions) that puts the track in the top 3.
// Regenerated for the shape-based engine: each sheet is the best rank found for that track.
// mobile shares its O*NET weights with sw by design, so it reaches the top 3 beside sw but never above it.
const PATTERNS: Record<string, string> = {
  sw: 'CAABAAAAAAACABBBABCC',
  web: 'CAACAACBCCACCBABACCB',
  net: 'AABBAAAACCABAAACCABA',
  cloud: 'BAACCAAAAAAAAAAAAAAA',
  devops: 'CAACBBAACCACAABBBAAB',
  nsec: 'BABCAAAAAAAAAAAAAAAA',
  soc: 'BBBCABBCCCBBAAABAAAA',
  pen: 'CBAABACABCACABABAACA',
  data: 'AABABAAACAACABABBBAB',
  ds: 'CCABAAAABCABCAABAACC',
  ai: 'CABABAAABCAAACCBAACB',
  ml: 'AAABBACACABBABABBABC',
  ux: 'ACCBABCBBCACCBACACCB',
  gd: 'BCCBBAAABBCBCCCAACAC',
  mg: 'BAABABAAAABCCBACCCCC',
  ve: 'ABCBBABACAACBCBCBCCA',
  cc: 'BACBBAACCCBBCACCCBCC',
  mkt: 'BCBCCBACCCBBAAAABBAA',
}

// mobile is absent on purpose: it carries the same O*NET profile as sw, and the engine keeps one of a
// duplicate pair, so sw represents both.
const REACHABLE = TRACKS.map((t) => t.id).filter((id) => id !== 'mobile')

describe('Passion test: every distinct track can reach the top 3', () => {
  it('has a pattern for each distinct track', () => expect(Object.keys(PATTERNS).sort()).toEqual(REACHABLE.sort()))
  it('never shows two tracks that carry the same profile', () => {
    // Software and Mobile are the only identical pair in the catalog: they must never share a top three.
    for (let seed = 1; seed <= 400; seed++) {
      const answers = QUESTIONS.map((_, i) => (seed * (i + 7)) % 3)
      const ids = recommend(answers).top.map((r) => r.id)
      expect(ids.includes('sw') && ids.includes('mobile')).toBe(false)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
  it.each(Object.entries(PATTERNS))('%s', (id, letters) => {
    const answers = [...letters].map((c) => 'ABC'.indexOf(c))
    expect(answers).toHaveLength(QUESTIONS.length)
    expect(recommend(answers).top.map((r) => r.id)).toContain(id)
  })
})

describe('Passion test: no track dominates random answers', () => {
  // After the option-weight rebalance the six dimensions carry equal total load and the spread is much wider
  // than it was straight after the O*NET swap: over these 20,000 sheets the highest share is gd at 40%, then
  // cc 40%, mg 30%, pen 27%, and everything else below. The guard is back at 45%.
  it('keeps every track under 45% of the top 3 results over 20,000 seeded random answer sheets', () => {
    let seed = 12345
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    const N = 20000
    const count = new Map<string, number>()
    for (let n = 0; n < N; n++) {
      const answers = Array.from({ length: QUESTIONS.length }, () => Math.floor(rnd() * 3))
      for (const r of recommend(answers).top) count.set(r.id, (count.get(r.id) ?? 0) + 1)
    }
    for (const [id, c] of count) expect(c / N, id).toBeLessThanOrEqual(0.45)
  })
})

describe('track profiles', () => {
  const pair = (p: readonly [string, string]) => {
    expect(p[0].trim().length).toBeGreaterThan(0)
    expect(p[1].trim().length).toBeGreaterThan(0)
  }
  it('every master track has a profile in both languages', () => {
    for (const t of master.tracks) {
      const p = TRACK_PROFILES[t.id]
      expect(p, t.id).toBeDefined()
      pair(p.what_it_is); pair(p.work_environment); pair(p.people_love); pair(p.people_struggle)
      expect(p.a_day.length).toBeGreaterThanOrEqual(3)
      expect(p.a_day.length).toBeLessThanOrEqual(4)
      p.a_day.forEach(pair)
      for (const v of Object.values(p.env)) pair(v)
    }
  })
  it('every quiz track id maps to a master track that has a profile', () => {
    for (const t of TRACKS) expect(TRACK_PROFILES[toMasterTrackId(t.id)], t.id).toBeDefined()
  })
  it('describes sec as the master does: network security with firewalls, VPN and IDS/IPS', () => {
    const sec = JSON.stringify(TRACK_PROFILES.sec).toLowerCase()
    for (const word of ['firewall', 'vpn', 'ids/ips']) expect(sec).toContain(word)
    expect(sec).not.toContain('policy')
  })
  it('contains no money, job-market or company claims in the texts', () => {
    const all = JSON.stringify(TRACK_PROFILES)
    expect(/\$|salary|salaries|راتب|رواتب|google|microsoft|amazon/i.test(all)).toBe(false)
  })
})

// The compare table has a visually hidden label in its corner cell, so its header row has 4 th[scope=col]: that corner plus the 3 tracks.
const trackHeaders = (container: HTMLElement) => [...container.querySelectorAll('table thead th[scope="col"]')].filter((th) => !th.querySelector('.sr'))

describe('compare view', () => {
  it('renders the three tracks as columns with the six rows, and as three stacked cards', () => {
    const { container } = render(
      <MemoryRouter>
        <AppProvider>
          <TrackCompare ids={['net', 'cloud', 'devops']} />
        </AppProvider>
      </MemoryRouter>,
    )
    expect(screen.getByText('Not sure? Compare the three.')).toBeInTheDocument()
    expect(container.querySelectorAll('table thead th[scope="col"]')).toHaveLength(4) // 3 tracks + the hidden corner label
    expect(trackHeaders(container)).toHaveLength(3) // the three track columns
    expect(container.querySelectorAll('table tbody tr')).toHaveLength(6)
    expect(container.querySelectorAll('.cmp-cards article')).toHaveLength(3)
    for (const row of ['Work environment', 'Alone or team', 'Pace', 'Creative or analytical', 'On-call or shifts', 'Biggest challenge'])
      expect(container.querySelector('table tbody')?.textContent).toContain(row)
  })
  it('shows a profile card and the compare view under the three results', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, [...PATTERNS.net].map((c) => 'ABC'.indexOf(c)))
    expect(await firstHeading()).toHaveTextContent('Passion test: your top 3 paths')
    expect(container.querySelectorAll('[data-testid="track-profile"]')).toHaveLength(3)
    expect(trackHeaders(container)).toHaveLength(3) // the three track columns (the hidden corner cell is not counted)
    expect(screen.getAllByText('A general description of the role, not a promise about any specific job.')).toHaveLength(3)
  })
})

describe('Labs is gone from the product', () => {
  it('has no Labs entry in the side navigation', () => {
    const { container } = renderApp('/')
    const side = container.querySelector('.side') as HTMLElement
    const labels = [...side.querySelectorAll('a')].map((a) => a.textContent)
    expect(labels).toContain('Passion test')
    expect(labels.some((l) => /lab/i.test(l ?? ''))).toBe(false)
  })
  it('has no Labs entry in the bottom bar', () => {
    const { container } = renderApp('/')
    // One menu is in the page at a time: the side menu on wide screens, the bottom bar on phones.
    const menus = [...container.querySelectorAll('.side, nav.bot')]
    expect(menus).toHaveLength(1)
    for (const menu of menus) expect(/lab/i.test(menu.textContent ?? '')).toBe(false)
  })
  it.each(['/labs', '/labs/networking'])('%s is a 404 page', (route) => {
    renderApp(route)
    expect(screen.queryByText('Taster Labs')).toBeNull()
    expect(screen.queryByText('Networking: No Internet')).toBeNull()
  })
  it('has no lab button on a track page', () => {
    renderApp('/tracks/net')
    expect(screen.queryByRole('button', { name: /lab/i })).toBeNull()
  })
})
