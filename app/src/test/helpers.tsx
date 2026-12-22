import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect } from 'vitest'
import { MemoryRouter } from 'react-router'
import AppRoutes from '../app/AppRoutes'
import type { OpportunitiesStore } from '../lib/opportunitiesRepo'
import { AdminOverrideContext } from '../state/adminContext'
import { AppProvider } from '../state/AppProvider'
import { OpportunitiesContext } from '../state/opportunitiesContext'
import { getNavigate } from './navigateStore'
import NavigateProbe from './NavigateProbe'

// Labels that are no longer in the menu but still have a route (used by tests that need to reach them).
const OFF_MENU_ROUTES: Record<string, string> = { Roadmap: '/discover', المسار: '/discover' }

export type User = ReturnType<typeof userEvent.setup>

/** Renders the whole app at a URL. `store` injects the Radar data layer; `isAdmin` forces the admin answer. */
export function renderApp(
  route = '/',
  options: { store?: OpportunitiesStore | null; isAdmin?: boolean } = {},
) {
  const user = userEvent.setup()
  const utils = render(
    <MemoryRouter initialEntries={[route]}>
      <AppProvider>
        <AdminOverrideContext.Provider value={options.isAdmin ?? null}>
          <OpportunitiesContext.Provider value={options.store ?? null}>
            <NavigateProbe />
            <AppRoutes />
          </OpportunitiesContext.Provider>
        </AdminOverrideContext.Provider>
      </AppProvider>
    </MemoryRouter>,
  )
  return { user, ...utils }
}

/** Clicks an item of the desktop side navigation by its visible label. The items are real links. */
export async function clickNav(user: User, container: HTMLElement, label: string | RegExp) {
  const side = container.querySelector('.side') as HTMLElement
  const link = within(side).queryByRole('link', { name: label })
  if (link) return user.click(link)
  const to = typeof label === 'string' ? OFF_MENU_ROUTES[label] : undefined
  const navigate = getNavigate()
  if (!to || !navigate) throw new Error(`No side menu item for ${String(label)}`)
  await act(async () => navigate(to))
}

/** Waits for a lazily loaded screen to render (every page is its own chunk). */
export const firstHeading = () => screen.findByRole('heading', { level: 1 }, { timeout: 5000 })

export async function answerQuiz(user: User, container: HTMLElement, choices: number[]) {
  // The screen is loaded lazily, and the test opens on an intro card, so wait for whichever
  // control comes first: the start button, or the answers of a test that is already running.
  await waitFor(() => {
    const ready =
      screen.queryByRole('button', { name: /^(Start the test|ابدأ الاختبار)$/ }) !== null ||
      container.querySelectorAll('.opt').length > 0
    expect(ready).toBe(true)
  })
  const start = screen.queryByRole('button', { name: /^(Start the test|ابدأ الاختبار)$/ })
  if (start) await user.click(start)
  for (const choice of choices) {
    await waitFor(() => expect(container.querySelectorAll('.opt').length).toBeGreaterThan(choice))
    await user.click(container.querySelectorAll<HTMLButtonElement>('.opt')[choice])
  }
}

/** Plays the networking lab. `choices` = option index per step (1 is the correct one in steps 1 and 2). */
export async function playLab(user: User, container: HTMLElement, choices: number[]) {
  for (const [i, choice] of choices.entries()) {
    await user.click(container.querySelectorAll<HTMLButtonElement>('.opt')[choice])
    await user.click(screen.getByRole('button', { name: i === 2 ? 'See result' : 'Next' }))
  }
}

export const dashboardText = (container: HTMLElement) => container.textContent ?? ''
