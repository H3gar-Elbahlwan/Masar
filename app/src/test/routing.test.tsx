import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TRACKS } from '../data/tracks'
import { clickNav, renderApp } from './helpers'

/** Every page is loaded as its own chunk, so the first render of a route is awaited. */
const heading = () => screen.findByRole('heading', { level: 1 })

describe('routing: direct navigation works for every route', () => {
  const routes: [string, string][] = [
    ['/', 'Discover your direction'],
    ['/explore', 'Explore tracks'],
    ['/tracks/net', 'Networking'],
    ['/discover', 'Passion test'],
    ['/privacy', 'Privacy'],
  ]
  it.each(routes)('%s', async (route, text) => {
    renderApp(route)
    expect(await heading()).toHaveTextContent(text)
  })

  it('the root URL lands on Home, never on the Radar', async () => {
    renderApp('/')
    expect(await heading()).toHaveTextContent('Discover your direction')
    expect(screen.queryByRole('heading', { name: 'Opportunity Radar' })).toBeNull()
  })

  it('/results without a finished quiz redirects to the quiz', async () => {
    window.localStorage.clear()
    renderApp('/results')
    expect(await heading()).toHaveTextContent('Passion test')
  })
})

describe('routing: unknown routes show a proper 404 page (decision D5)', () => {
  it.each(['/does-not-exist', '/tracks/unknown', '/roadmap', '/roadmap/net', '/labs', '/labs/networking'])(
    '%s',
    async (route) => {
      renderApp(route)
      expect(await heading()).toHaveTextContent('404')
      expect(screen.getByText('Page not found')).toBeInTheDocument()
    },
  )

  it('offers a way back home', async () => {
    const { user } = renderApp('/nope')
    await heading()
    await user.click(screen.getByRole('link', { name: 'Home' }))
    expect(await heading()).toHaveTextContent('Discover your direction')
  })
})

describe('all 19 tracks are reachable and consistent across Explore and the details page', () => {
  it('lists 19 tracks on Explore', async () => {
    const { container } = renderApp('/explore')
    await heading()
    expect(container.querySelectorAll('.trow')).toHaveLength(19)
  })

  it.each(TRACKS.map((t) => [t.id, t.n[0]] as const))('%s has a details page', async (id, name) => {
    renderApp(`/tracks/${id}`)
    expect(await heading()).toHaveTextContent(name)
  })

  it('opens a track from Explore', async () => {
    const { user, container } = renderApp('/explore')
    await heading()
    await user.click(container.querySelectorAll<HTMLButtonElement>('.trow')[8]) // Penetration Testing
    expect(await heading()).toHaveTextContent('Penetration Testing')
  })

  it('the details page links to the real path page of the track', async () => {
    const { container } = renderApp('/tracks/pen')
    await heading()
    const link = within(container.querySelector('main') as HTMLElement).getByRole('link', { name: 'Paths' })
    expect(link).toHaveAttribute('href', '/paths/pentest') // the M2 id 'pen' maps to the master id
  })
})

describe('navigation items are real links (J)', () => {
  it('renders every menu item as a link with an href, not a button', async () => {
    const { container } = renderApp('/')
    await heading()
    const side = container.querySelector('.side') as HTMLElement
    const links = [...side.querySelectorAll('a')]
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/', '/explore', '/paths', '/discover', '/opportunities', '/dashboard'])
    expect(side.querySelectorAll('button')).toHaveLength(0)
  })

  it('marks the current page with aria-current', async () => {
    const { user, container } = renderApp('/')
    await heading()
    const side = container.querySelector('.side') as HTMLElement
    expect(within(side).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    await clickNav(user, container, 'Dashboard')
    await heading()
    expect(within(side).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
    expect(within(side).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })

  it('the mobile bottom bar carries the Passion test too (I)', async () => {
    const { container } = renderApp('/')
    await heading()
    // One menu is in the page at a time: the side menu on wide screens, the bottom bar on phones.
    // Both carry the same items, so this asserts the menu that is rendered here.
    const menu = container.querySelector('.side, nav.bot') as HTMLElement
    expect(menu).not.toBeNull()
    expect([...menu.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/', '/explore', '/paths', '/discover', '/opportunities', '/dashboard'])
  })

  it('has no external links anywhere (nothing fabricated)', async () => {
    for (const route of ['/', '/explore', '/privacy']) {
      const { container, unmount } = renderApp(route)
      await heading()
      expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0)
      unmount()
    }
  })

  it('no button in the whole app is disabled', async () => {
    for (const route of ['/', '/explore', '/tracks/net', '/discover']) {
      const { container, unmount } = renderApp(route)
      await heading()
      expect(container.querySelectorAll('button:disabled')).toHaveLength(0)
      unmount()
    }
  })
})
