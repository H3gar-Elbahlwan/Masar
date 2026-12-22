import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import AppRoutes from '../app/AppRoutes'
import { AppProvider } from '../state/AppProvider'
import type { Opportunity } from '../types'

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
        <AppRoutes />
      </AppProvider>
    </MemoryRouter>,
  )
  return { user, ...utils }
}

/** Clicks an item of the desktop side navigation by its visible label. */
export async function clickNav(user: User, container: HTMLElement, label: string | RegExp) {
  const side = container.querySelector('.side') as HTMLElement
  await user.click(within(side).getByRole('button', { name: label }))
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
