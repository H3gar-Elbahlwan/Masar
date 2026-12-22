import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from './helpers'

// The old M2 dashboard (progress ring, XP, achievement badges) was removed: the Dashboard is now the
// MASAR progress page (src/pages/masar/ProgressPage.tsx, tested in masar-pages.test.tsx).
// These tests keep the roadmap checklist behaviour.
describe('roadmap tasks', () => {
  it('completing a task updates the roadmap counter', async () => {
    const { user } = renderApp('/roadmap/net')
    expect(screen.getByText('0/6')).toBeInTheDocument()
    await user.click(screen.getAllByRole('checkbox')[0])
    expect(screen.getByText('1/6')).toBeInTheDocument()
  })

  it('finishing both tasks of a stage shows the stage toast', async () => {
    const { user, container } = renderApp('/roadmap/net')
    const tasks = screen.getAllByRole('checkbox')
    await user.click(tasks[0])
    await user.click(tasks[1])
    expect(container.querySelector('.toast')).toHaveTextContent('Stage complete')
  })

  it("keeps each track's progress when switching tracks and coming back", async () => {
    const { user } = renderApp('/roadmap/net')
    await user.click(screen.getAllByRole('checkbox')[0])
    await user.click(screen.getByRole('button', { name: 'Web Development' }))
    expect(screen.getByText('0/6')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Networking' }))
    expect(screen.getByText('1/6')).toBeInTheDocument()
  })

  it('task rows can be used with the keyboard', async () => {
    const { user } = renderApp('/roadmap/net')
    const task = screen.getAllByRole('checkbox')[0]
    task.focus()
    await user.keyboard(' ')
    expect(task).toHaveAttribute('aria-checked', 'true')
    await user.keyboard('{Enter}')
    expect(task).toHaveAttribute('aria-checked', 'false')
  })
})
