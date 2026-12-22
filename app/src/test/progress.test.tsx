import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { answerQuiz, clickNav, playLab, renderApp } from './helpers'

const ring = (c: HTMLElement) => c.querySelector('.pn svg text')?.textContent
const xp = (c: HTMLElement) => c.querySelector('.pn b')?.textContent

describe('starting state (a new guest)', () => {
  it('shows 0% progress, 0 XP and all three achievements locked', async () => {
    const { user, container } = renderApp('/dashboard')
    expect(ring(container)).toBe('0%')
    expect(xp(container)).toBe('0 XP')
    const badges = container.querySelectorAll('.bdg')
    expect(badges).toHaveLength(3)
    badges.forEach((b) => {
      expect(b).not.toHaveClass('on')
      expect(b).toHaveTextContent('Locked')
    })
    expect(user).toBeDefined()
  })
})

describe('roadmap tasks, progress and points', () => {
  it('completing a task updates the roadmap counter, the dashboard ring, the XP and the next step', async () => {
    const { user, container } = renderApp('/roadmap/net')
    expect(screen.getByText('0/6')).toBeInTheDocument()
    await user.click(screen.getAllByRole('checkbox')[0])
    expect(screen.getByText('1/6')).toBeInTheDocument()
    await clickNav(user, container, 'Dashboard')
    expect(ring(container)).toBe('17%') // 1 of 6 tasks
    expect(xp(container)).toBe('20 XP')
    expect(container).toHaveTextContent('Core terms & tools') // the next unfinished task
  })

  it('awards XP only once per task, however many times it is toggled (decision D4)', async () => {
    const { user, container } = renderApp('/roadmap/net')
    const first = screen.getAllByRole('checkbox')[0]
    await user.click(first) // done
    await user.click(first) // undone
    await user.click(first) // done again
    expect(first).toHaveAttribute('aria-checked', 'true')
    await clickNav(user, container, 'Dashboard')
    expect(xp(container)).toBe('20 XP')
  })

  it('finishing both tasks of a stage gives the stage bonus once and unlocks the achievement', async () => {
    const { user, container } = renderApp('/roadmap/net')
    const tasks = screen.getAllByRole('checkbox')
    await user.click(tasks[0])
    await user.click(tasks[1])
    expect(container.querySelector('.toast')).toHaveTextContent('Stage complete')
    // un-check and re-check: no second bonus
    await user.click(tasks[1])
    await user.click(tasks[1])
    await clickNav(user, container, 'Dashboard')
    expect(xp(container)).toBe('140 XP') // 20 + 20 + 100
    const stage = Array.from(container.querySelectorAll('.bdg')).find((b) =>
      b.textContent?.includes('Stage complete'),
    )
    expect(stage).toHaveClass('on')
    expect(stage).toHaveTextContent('Unlocked')
  })

  it('XP always equals the sum of what was earned (tasks in two different tracks)', async () => {
    const { user, container } = renderApp('/roadmap/net')
    await user.click(screen.getAllByRole('checkbox')[0])
    await user.click(screen.getByRole('button', { name: 'Web Development' }))
    await user.click(screen.getAllByRole('checkbox')[0])
    await user.click(screen.getAllByRole('checkbox')[2])
    await clickNav(user, container, 'Dashboard')
    expect(xp(container)).toBe('60 XP') // three tasks x 20, no stage finished
  })

  it("keeps each track's progress when switching tracks and coming back", async () => {
    const { user } = renderApp('/roadmap/net')
    await user.click(screen.getAllByRole('checkbox')[0])
    await user.click(screen.getByRole('button', { name: 'Web Development' }))
    expect(screen.getByText('0/6')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Networking' }))
    expect(screen.getByText('1/6')).toBeInTheDocument()
  })

  it('all six tasks done shows the finished state on the dashboard', async () => {
    const { user, container } = renderApp('/roadmap/net')
    for (const task of screen.getAllByRole('checkbox')) await user.click(task)
    await clickNav(user, container, 'Dashboard')
    expect(ring(container)).toBe('100%')
    expect(container).toHaveTextContent('🎉')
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

  it('the track in the URL becomes the current track (direct visit, then Dashboard)', async () => {
    const { user, container } = renderApp('/roadmap/web')
    await clickNav(user, container, 'Dashboard')
    expect(within(container).getAllByRole('heading', { level: 3 })[0]).toHaveTextContent(
      'Web Development',
    )
  })
})

describe('achievements', () => {
  it('"First discovery" unlocks after the quiz, with +50 XP', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, [0, 0, 0, 0, 0, 0])
    expect(container.querySelector('.toast')).toHaveTextContent('First discovery unlocked')
    await clickNav(user, container, 'Dashboard')
    expect(xp(container)).toBe('50 XP')
    const badge = Array.from(container.querySelectorAll('.bdg')).find((b) =>
      b.textContent?.includes('First discovery'),
    )
    expect(badge).toHaveClass('on')
  })

  it('"First lab" unlocks after the lab, with +75 XP, and replaying does not pay again', async () => {
    const { user, container } = renderApp('/labs')
    await user.click(screen.getByRole('button', { name: 'Try the lab' }))
    await playLab(user, container, [1, 0, 0])
    expect(screen.getByText(/\/3/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await playLab(user, container, [1, 0, 0])
    await clickNav(user, container, 'Dashboard')
    expect(xp(container)).toBe('75 XP')
    const badge = Array.from(container.querySelectorAll('.bdg')).find((b) =>
      b.textContent?.includes('First lab'),
    )
    expect(badge).toHaveClass('on')
  })

  it('a locked achievement says how to unlock it instead of claiming it is unlocked', async () => {
    const { container } = renderApp('/dashboard')
    expect(container).not.toHaveTextContent('unlocked')
    expect(container).toHaveTextContent('Locked · Finish the interest quiz')
  })
})
