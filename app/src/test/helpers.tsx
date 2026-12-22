import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { MemoryRouter, useNavigate } from 'react-router'
import AppRoutes from '../app/AppRoutes'
import { AppProvider } from '../state/AppProvider'
import type { Opportunity } from '../types'

let navigateProbe: ((to: string) => void) | null = null
/** Lets tests reach pages that are no longer in the side menu (Discover, Radar). */
function Probe() {
  const navigate = useNavigate()
  useEffect(() => {
    navigateProbe = navigate
  }, [navigate])
  return null
}
const REMOVED_FROM_MENU: Record<string, string> = { Discover: '/discover', اكتشف: '/discover', Radar: '/opportunities', الفرص: '/opportunities' }

export type User = ReturnType<typeof userEvent.setup>

/** Renders the whole app at a URL. `now` fixes "today" for deadline tests. */
export function renderApp(
  route = '/',
  options: { now?: Date; opportunities?: readonly Opportunity[] } = {},
) {
  const user = userEvent.setup()
  const utils = render(
    <MemoryRouter initialEntries={[route]}>
      <AppProvider now={options.now} opportunities={options.opportunities}>
        <Probe />
        <AppRoutes />
      </AppProvider>
    </MemoryRouter>,
  )
  return { user, ...utils }
}

/** Clicks an item of the desktop side navigation by its visible label. */
export async function clickNav(user: User, container: HTMLElement, label: string | RegExp) {
  const side = container.querySelector('.side') as HTMLElement
  const button = within(side).queryByRole('button', { name: label })
  if (button) return user.click(button)
  const to = typeof label === 'string' ? REMOVED_FROM_MENU[label] : undefined
  if (!to || !navigateProbe) throw new Error(`No side menu item for ${String(label)}`)
  await act(async () => navigateProbe?.(to))
}

export async function answerQuiz(user: User, container: HTMLElement, choices: number[]) {
  for (const choice of choices) {
    const options = container.querySelectorAll<HTMLButtonElement>('.opt')
    await user.click(options[choice])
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
