import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Opportunity } from '../types'
import { clickNav, renderApp } from './helpers'

const NOW = new Date(2030, 5, 15, 12, 0)
const plusDays = (n: number) => new Date(2030, 5, 15 + n, 12, 0)

describe('guest mode', () => {
  it('greets a new visitor with "Welcome" (not "Welcome back") and explains guest mode', () => {
    renderApp('/dashboard')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Welcome 👋$/)
    expect(screen.getByText(/Guest mode/)).toBeInTheDocument()
  })

  it('needs no account: every screen is usable and there is no login or sign-up', () => {
    for (const route of [
      '/',
      '/explore',
      '/discover',
      '/roadmap',
      '/opportunities',
      '/dashboard',
    ]) {
      const { container, unmount } = renderApp(route)
      expect(container.textContent).not.toMatch(/log ?in|sign ?up|password/i)
      unmount()
    }
  })
})

describe('dashboard data consistency', () => {
  it('shows the current track, 0 XP and the first task as the next step at the start', () => {
    const { container } = renderApp('/dashboard')
    expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent('Networking')
    expect(container.querySelector('.pn b')).toHaveTextContent('0 XP')
    expect(screen.getByText('What is Networking?')).toBeInTheDocument()
  })

  it('"Start roadmap" opens the roadmap of the current track', async () => {
    const { user, container } = renderApp('/roadmap/web')
    await clickNav(user, container, 'Dashboard')
    await user.click(screen.getByRole('button', { name: 'Start roadmap' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Web Development')
  })
})

describe('opportunities are clearly sample data and countdowns come from deadlines', () => {
  it('marks the data as sample on the dashboard and on the Radar page', async () => {
    const { user, container } = renderApp('/dashboard', { now: NOW })
    expect(screen.getByText('Sample data for the prototype only.')).toBeInTheDocument()
    await clickNav(user, container, 'Radar')
    expect(screen.getByText('Sample data for the prototype only.')).toBeInTheDocument()
    container.querySelectorAll('.pn h3').forEach((h) => expect(h.textContent).toMatch(/^Sample ·/))
  })

  it('computes "days left" from the deadline and today\'s date', () => {
    renderApp('/dashboard', { now: NOW })
    // Networking samples: +8 days and +9 days
    expect(screen.getByText('8 days left')).toBeInTheDocument()
    expect(screen.getByText('9 days left')).toBeInTheDocument()
  })

  it('the countdown moves as the calendar moves, and expired items disappear', () => {
    // Fixed, absolute deadlines (not relative to "today"), so only the current date changes between renders.
    const fixed: Opportunity[] = [
      {
        id: 'a',
        title: ['Sample A', 'نموذج أ'],
        org: ['Org', 'جهة'],
        type: 'tr',
        gov: 'all',
        track: 'net',
        deadline: '2030-06-23',
        sample: true,
      },
      {
        id: 'b',
        title: ['Sample B', 'نموذج ب'],
        org: ['Org', 'جهة'],
        type: 'tr',
        gov: 'all',
        track: 'net',
        deadline: '2030-06-24',
        sample: true,
      },
    ]
    const day1 = renderApp('/dashboard', { now: NOW, opportunities: fixed })
    expect(screen.getByText('8 days left')).toBeInTheDocument()
    expect(screen.getByText('9 days left')).toBeInTheDocument()
    day1.unmount()
    const day3 = renderApp('/dashboard', { now: plusDays(2), opportunities: fixed })
    expect(screen.getByText('6 days left')).toBeInTheDocument()
    expect(screen.getByText('7 days left')).toBeInTheDocument()
    day3.unmount()
    const lastDay = renderApp('/dashboard', { now: plusDays(8), opportunities: fixed })
    expect(screen.getByText('Last day')).toBeInTheDocument() // deadline is today
    lastDay.unmount()
    renderApp('/dashboard', { now: plusDays(9), opportunities: fixed })
    expect(screen.queryByText('Sample A')).not.toBeInTheDocument() // expired yesterday
    expect(screen.getByText('Last day')).toBeInTheDocument() // B is due today
  })

  it('lists the nearest deadline first', async () => {
    const { user, container } = renderApp('/opportunities', { now: NOW })
    const days = Array.from(container.querySelectorAll('.pn .chip'))
      .map((c) => c.textContent ?? '')
      .filter((t) => /days left|Last day/.test(t))
      .map((t) => parseInt(t, 10))
    expect(days.length).toBeGreaterThan(3)
    expect(days).toEqual([...days].sort((a, b) => a - b))
    expect(user).toBeDefined()
  })

  it('filters by type, governorate (nationwide included) and search text', async () => {
    const { user, container } = renderApp('/opportunities', { now: NOW })
    expect(container.querySelectorAll('.pn')).toHaveLength(8)
    await user.click(screen.getByRole('button', { name: 'Events' }))
    expect(container.querySelectorAll('.pn')).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'All' }))
    await user.selectOptions(screen.getByRole('combobox'), 'Beheira')
    expect(container.querySelectorAll('.pn')).toHaveLength(4) // 2 in Beheira + 2 nationwide
    await user.selectOptions(screen.getByRole('combobox'), 'all')
    await user.type(screen.getByRole('textbox'), 'marketing')
    expect(container.querySelectorAll('.pn')).toHaveLength(1)
  })
})
