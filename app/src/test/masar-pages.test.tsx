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
import { AppProvider } from '../state/AppProvider'
import ProgressProvider from '../state/ProgressProvider'
import { clickNav, renderApp } from './helpers'

const model = buildModel(master as unknown as Master)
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

  it.each([
    ['net.a-5.2', 'https://u.cisco.com/tutorials/ccna-agentic-ai-network-operations-explain-role-select-prompt-28461', '(candidate)'],
    ['devops.top-08-01-02', 'https://www.youtube.com/playlist?list=PLv_TZxHG2SSrht1Te-WPgtw1vv3o0hqNP', 'Ahmed Zaky'],
  ])('shows gap candidates that are objects in the master as readable text: %s', (id, url, extra) => {
    const { container } = render(page(`/cards/${id}`))
    const text = container.textContent ?? ''
    expect(text).toContain(url)
    expect(text).toContain(extra)
    expect(text).not.toContain('[object Object]')
  })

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

  it('shows one gaps line per path and no gap box above the phases', () => {
    const { container } = render(page('/paths/net'))
    expect(container.querySelectorAll('details.mz-gaps').length).toBeLessThanOrEqual(1)
    expect(container.querySelectorAll(':scope > .mz-gap').length).toBe(0)
  })
})

describe('language and navigation', () => {
  it('has a 3-item top bar and the six menu items, English first', async () => {
    const { container } = renderApp('/')
    expect(container.querySelectorAll('.top .row button').length).toBe(3)
    const side = container.querySelector('.side') as HTMLElement
    expect([...side.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Home', 'Explore', 'Paths', 'Labs', 'Roadmap', 'Dashboard'])
    expect(document.documentElement.dir).toBe('ltr')
  })

  it('switches the MASAR pages to Arabic RTL and back', async () => {
    const { user, container } = renderApp('/paths/net')
    expect(await screen.findByText('Start here')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'ع' }))
    expect(document.documentElement.dir).toBe('rtl')
    expect(await screen.findByText('ابدأ من هنا')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'EN' }))
    expect(document.documentElement.dir).toBe('ltr')
    expect(screen.getByText('Start here')).toBeInTheDocument()
    await clickNav(user, container, 'Paths')
    expect(await screen.findByRole('heading', { level: 1, name: 'Paths' })).toBeInTheDocument()
  })

  it('the home page shows the three steps', () => {
    renderApp('/')
    expect(screen.getByText('Start in 3 steps')).toBeInTheDocument()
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
    expect(await screen.findByText(/You finished 1 cards/)).toBeInTheDocument()
  })

  it('Radar shows an honest empty state while the seed file has no verified items, and no invented links', async () => {
    const { container } = renderApp('/opportunities')
    expect(await screen.findByTestId('radar-empty')).toBeInTheDocument()
    expect(container.querySelectorAll('a[href^="http"]').length).toBe(0)
  })
})
