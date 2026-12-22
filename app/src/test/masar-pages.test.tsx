import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import CardView from '../components/masar/CardView'
import { MasterContext } from '../data/master/masterContext'
import master from '../data/master/masar-master-merged.json'
import { buildModel, orderedPhases } from '../data/master/model'
import type { Master } from '../data/master/types'
import CardPage from '../pages/masar/CardPage'
import PathPage from '../pages/masar/PathPage'
import RadarPage, { RadarView } from '../pages/masar/RadarPage'
import seed from '../data/radar/opportunities.seed.json'
import { memoryStore } from '../lib/opportunitiesRepo'
import { validateOpportunities } from '../lib/radar'
import { AppProvider } from '../state/AppProvider'
import ProgressProvider from '../state/ProgressProvider'
import { clickNav, renderApp } from './helpers'

const model = buildModel(master as unknown as Master)
// Fixtures for the data layer. They live here, not in the seed file.
const fixture = (id: string, title: string, tracks: string[]) => ({
  id, title, organization: 'Example Org', type: 'internship', country: 'Egypt', tracks, deadline: '2099-12-31',
  official_url: `https://example.org/${id}`, last_checked: '2026-12-01', level: 'beginner', mode: 'online', requirements: [],
})
const fixtures = [fixture('fixture-one', 'Fixture One', ['net']), fixture('fixture-two', 'Fixture Two', ['web']), fixture('fixture-three', 'Fixture Three', [])]
afterEach(cleanup)

const providers = (children: React.ReactNode, route = '/') => (
  <MemoryRouter initialEntries={[route]}>
    <AppProvider>
      <MasterContext.Provider value={model}>
        <ProgressProvider>{children}</ProgressProvider>
      </MasterContext.Provider>
    </AppProvider>
  </MemoryRouter>
)
const page = (route: string) =>
  providers(
    <Routes>
      <Route path="/paths/:trackId" element={<PathPage />} />
      <Route path="/cards/:cardId" element={<CardPage />} />
    </Routes>,
    route,
  )

function expectCleanPage(container: HTMLElement) {
  expect(screen.queryByTestId('mz-error')).toBeNull()
  expect(container.textContent ?? '').not.toContain('[object Object]')
  for (const a of container.querySelectorAll<HTMLAnchorElement>('a[href^="http"]')) {
    expect(a.target).toBe('_blank')
    expect(a.rel).toContain('noopener')
    expect(a.rel).toContain('noreferrer')
  }
}

describe('MASAR pages render without errors', () => {
  it('renders every card of the master (the crash was a source whose channel is an object)', () => {
    const first = [...model.cards.values()][0]
    const view = render(providers(<CardView card={first} />))
    for (const card of model.cards.values()) {
      view.rerender(providers(<CardView card={card} />))
      expect(view.container.querySelector('h1'), card.id).not.toBeNull()
      expectCleanPage(view.container)
    }
  }, 120_000)

  // A field value is lowercase snake_case (paid_lab, source_id, optional_outside_path) and must never reach a page.
  // Uppercase names are content: SQL functions (ROW_NUMBER) and channel names (MR_GRD | MOHAMED ALI).
  it('prints no lowercase snake_case field value anywhere a visitor can see', () => {
    const bad = (t: string) => t.match(/\b[a-z0-9]+(?:_[a-z0-9]+)+\b/g) ?? []
    for (const track of model.tracks.values()) {
      const p = render(page(`/paths/${track.id}`))
      expect(bad(p.container.textContent ?? ''), track.id).toEqual([])
      p.unmount()
    }
    for (const card of model.cards.values()) {
      const v = render(providers(<CardView card={card} />))
      expect(bad(v.container.textContent ?? ''), card.id).toEqual([])
      v.unmount()
    }
  }, 120_000)

  it('renders the card page that used to be blank', () => {
    const { container } = render(page('/cards/devops.top-01-01-01'))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Linux basics and command line')
    expectCleanPage(container)
  })

  it.each(master.tracks.map((t) => t.id))('opens the path page and its first card: %s', (id) => {
    const track = model.tracks.get(id)!
    const path = render(page(`/paths/${id}`))
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expectCleanPage(path.container)
    expect(path.container.querySelectorAll('details.mz-phase').length).toBe(track.phases.length)
    expect(path.container.querySelectorAll('details.mz-phase[open]').length).toBe(1) // only the first phase is open
    path.unmount()
    const firstId = orderedPhases(track)[0].card_ids[0]
    const card = render(page(`/cards/${firstId}`))
    expectCleanPage(card.container)
  })

  // The gap and audit notes are internal build records: the data keeps them, the visitor UI never shows them.
  it('shows no gap or audit surface on a path page', () => {
    const { container } = render(page('/paths/net'))
    expect(container.querySelectorAll('details.mz-gaps').length).toBe(0)
    expect(container.querySelectorAll('.mz-gap').length).toBe(0)
    expect(container.textContent ?? '').not.toMatch(/Gaps in this path|Path gap|Phase gap|Has a gap/)
  })

  it('shows no gap panel on a card that has gap records', () => {
    for (const id of ['mg.p0-01', 'ds.p1-01', 'net.a-5.2']) {
      const { container, unmount } = render(page(`/cards/${id}`))
      expect(container.querySelectorAll('.mz-gap').length, id).toBe(0)
      expect(container.querySelectorAll('[role=note]').length, id).toBe(0)
      unmount()
    }
  })
})

describe('language and navigation', () => {
  it('has a 3-item top bar and the six menu items as links, English first', async () => {
    const { container } = renderApp('/')
    await screen.findByRole('heading', { level: 1 })
    expect(container.querySelectorAll('.top .row > button, .top .row > a').length).toBe(3)
    const side = container.querySelector('.side') as HTMLElement
    expect([...side.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Home', 'Explore', 'Paths', 'Passion test', 'Radar', 'Dashboard'])
    expect(document.documentElement.dir).toBe('ltr')
  })

  it('switches the MASAR pages to Arabic RTL and back', async () => {
    const { user, container } = renderApp('/paths/net')
    expect(await screen.findByText('Start here')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Switch language' }))
    expect(document.documentElement.dir).toBe('rtl')
    expect(await screen.findByText('ابدأ من هنا')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'تغيير اللغة' }))
    expect(document.documentElement.dir).toBe('ltr')
    expect(screen.getByText('Start here')).toBeInTheDocument()
    await clickNav(user, container, 'Paths')
    expect(await screen.findByRole('heading', { level: 1, name: 'Paths' })).toBeInTheDocument()
  })

  it('the home page shows the three steps', async () => {
    renderApp('/')
    expect(await screen.findByText('Start in 3 steps')).toBeInTheDocument()
  })
})

describe('Dashboard (the MASAR progress page) and Radar', () => {
  it('/dashboard is the new progress page and the old M2 dashboard is gone', async () => {
    renderApp('/dashboard')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.queryByText('Welcome')).toBeNull()
    expect(screen.getByRole('link', { name: 'Opportunity Radar' })).toBeInTheDocument()
  })

  it('/progress redirects to /dashboard', async () => {
    renderApp('/progress')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
  })

  it('finishing a card shows up on the dashboard (saved on this device without an account)', async () => {
    const { user, container } = renderApp('/cards/net.f01')
    await user.click(await screen.findByRole('checkbox', { name: /I finished this card/ }))
    await clickNav(user, container, 'Dashboard')
    expect(await screen.findByText(/You finished 1 card\./)).toBeInTheDocument()
  })

  it('/opportunities shows the items of the data layer, each with an official https link', async () => {
    const store = memoryStore([...fixtures, { ...fixture('fixture-bad', 'Fixture Not Valid', ['net']), official_url: 'http://example.org/insecure' }])
    const { user } = renderApp('/opportunities', { store })
    expect(await screen.findByRole('search')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText(/Deadline/), 'all') // the default filter hides items whose deadline has passed
    const links = screen.getAllByRole('link', { name: 'Official page' })
    expect(links).toHaveLength(fixtures.length)
    for (const a of links) {
      expect(a.getAttribute('href')?.startsWith('https://')).toBe(true)
      expect(a).toHaveAttribute('target', '_blank')
    }
    expect(screen.queryByText('Fixture Not Valid')).toBeNull() // a row that fails the validator is never shown
  })

  it('Radar says so when there is no database connection', () => {
    // No store in the context means there is no database at all, which is the state a build without Supabase
    // keys runs in. The page is driven directly here because the app root picks its store from the environment:
    // with keys in a local .env there is a real connection, so a render through the root would assert the
    // database's contents, not this. The store the root chooses is covered by the data-layer tests above.
    const { container } = render(providers(<RadarPage />))
    expect(screen.getByTestId('radar-off')).toBeInTheDocument()
    expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0) // nothing invented to link to
  })

  it('Radar shows an honest empty state for an empty list, and no links', () => {
    const { container } = render(providers(<RadarView items={[]} />))
    expect(screen.getByTestId('radar-empty')).toBeInTheDocument()
    expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0)
  })

  it('the seed file is still valid input for the table (all 13 items pass the validator)', () => {
    const items = (seed as { items: unknown[] }).items
    expect(items).toHaveLength(13)
    expect(validateOpportunities(items, new Set(model.tracks.keys()), '2099-01-01').errors).toEqual([])
  })
})
