import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TRACKS } from '../data/tracks'
import { clickNav, renderApp } from './helpers'

describe('routing: direct navigation works for every route', () => {
  const routes: [string, () => void][] = [
    [
      '/',
      () =>
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
          'Discover your direction',
        ),
    ],
    [
      '/explore',
      () => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Explore tracks'),
    ],
    [
      '/tracks/net',
      () => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Networking'),
    ],
    ['/discover', () => expect(screen.getByText('Question 1/6')).toBeInTheDocument()],
    [
      '/labs',
      () => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Taster Labs'),
    ],
    [
      '/labs/networking',
      () => expect(screen.getByText('Networking: No Internet')).toBeInTheDocument(),
    ],
    [
      '/roadmap',
      () => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Networking'),
    ],
    [
      '/roadmap/net',
      () => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Networking'),
    ],
    [
      '/roadmap/web',
      () => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Web Development'),
    ],
    [
      '/opportunities',
      () => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Radar'),
    ],
    [
      '/dashboard',
      () => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Welcome'),
    ],
  ]
  it.each(routes)('%s', (route, check) => {
    renderApp(route)
    check()
  })

  it('/results without a finished quiz redirects to the quiz', () => {
    renderApp('/results')
    expect(screen.getByText('Question 1/6')).toBeInTheDocument()
  })
})

describe('routing: unknown routes show a proper 404 page (decision D5)', () => {
  it.each(['/does-not-exist', '/tracks/unknown', '/roadmap/unknown', '/labs/other'])(
    '%s',
    (route) => {
      renderApp(route)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('404')
      expect(screen.getByText('Page not found')).toBeInTheDocument()
    },
  )

  it('offers a way back home', async () => {
    const { user, container } = renderApp('/nope')
    await user.click(
      within(container.querySelector('main') as HTMLElement).getByRole('button', { name: 'Home' }),
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Discover your direction')
  })
})

describe('all 19 tracks are reachable and consistent across Explore, Details and Roadmap', () => {
  it('lists 19 tracks on Explore', () => {
    const { container } = renderApp('/explore')
    expect(container.querySelectorAll('.trow')).toHaveLength(19)
  })

  it('shows 19 track tabs on the Roadmap', () => {
    const { container } = renderApp('/roadmap')
    expect(container.querySelectorAll('.row .chip')).toHaveLength(19)
  })

  it.each(TRACKS.map((t) => [t.id, t.n[0]] as const))(
    '%s has a details page and a roadmap',
    (id, name) => {
      const details = renderApp(`/tracks/${id}`)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(name)
      details.unmount()
      renderApp(`/roadmap/${id}`)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(name)
      expect(screen.getAllByRole('checkbox')).toHaveLength(6)
    },
  )

  it('opens a track from Explore', async () => {
    const { user, container } = renderApp('/explore')
    await user.click(container.querySelectorAll<HTMLButtonElement>('.trow')[8]) // Penetration Testing
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Penetration Testing')
  })
})

describe('no fake interactions', () => {
  it('the only disabled buttons in the whole app are the "coming soon" labs', () => {
    const routes = [
      '/',
      '/explore',
      '/tracks/net',
      '/discover',
      '/labs',
      '/roadmap',
      '/opportunities',
      '/dashboard',
    ]
    for (const route of routes) {
      const { container, unmount } = renderApp(route)
      const disabled = Array.from(container.querySelectorAll('button:disabled'))
      if (route === '/labs') expect(disabled).toHaveLength(2)
      else expect(disabled).toHaveLength(0)
      unmount()
    }
  })

  it('has no external links anywhere (nothing fabricated)', () => {
    for (const route of ['/', '/explore', '/roadmap', '/opportunities', '/dashboard']) {
      const { container, unmount } = renderApp(route)
      expect(container.querySelectorAll('a[href]')).toHaveLength(0)
      unmount()
    }
  })

  it('highlights the current section in the navigation', async () => {
    const { user, container } = renderApp('/')
    const side = container.querySelector('.side') as HTMLElement
    expect(within(side).getByRole('button', { name: 'Home' })).toHaveClass('on')
    await clickNav(user, container, 'Dashboard')
    expect(within(side).getByRole('button', { name: 'Dashboard' })).toHaveClass('on')
    expect(within(side).getByRole('button', { name: 'Home' })).not.toHaveClass('on')
  })
})
