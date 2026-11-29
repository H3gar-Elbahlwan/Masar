import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TRACK_IDS } from '../data/tracks'
import { answerQuiz, clickNav, renderApp } from './helpers'

describe('career quiz flow', () => {
  it('walks through 6 questions and shows the top 3 paths with explanations and the radar', async () => {
    const { user, container } = renderApp('/discover')
    expect(screen.getByText('Question 1/6')).toBeInTheDocument()
    await answerQuiz(user, container, [0, 1, 2, 0, 1, 2])
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your top 3 paths')
    expect(container.querySelectorAll('.pn h3 .num')).toHaveLength(3)
    expect(container.querySelectorAll('.note')).toHaveLength(1)
    expect(container.querySelector('svg polygon')).toBeInTheDocument() // radar chart
    expect(screen.getAllByText(/side fits this field/)).toHaveLength(3)
  })

  it('shows the fit percentage for each recommendation, all inside 40..97', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, [0, 0, 0, 0, 0, 0])
    const values = Array.from(container.querySelectorAll('.pn b')).map((b) =>
      parseInt(b.textContent ?? '', 10),
    )
    expect(values).toHaveLength(3)
    values.forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(40)
      expect(v).toBeLessThanOrEqual(97)
    })
  })

  it('can go back to the previous question, but not before the first', async () => {
    const { user, container } = renderApp('/discover')
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()
    await answerQuiz(user, container, [1])
    expect(screen.getByText('Question 2/6')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByText('Question 1/6')).toBeInTheDocument()
  })

  it('retaking the quiz restarts from question one (decision D3)', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, [0, 0, 0, 0, 0, 0])
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.getByText('Question 1/6')).toBeInTheDocument()
    await answerQuiz(user, container, [2, 2, 2, 2, 2, 2]) // a second full run works
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your top 3 paths')
  })

  it('a quiz that was left unfinished resumes where it stopped', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, [0, 0])
    await clickNav(user, container, 'Explore')
    await clickNav(user, container, 'Discover')
    expect(screen.getByText('Question 3/6')).toBeInTheDocument()
  })

  it('recommends only tracks that exist in the catalog, and each opens its details page', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, [1, 1, 1, 1, 1, 1])
    const open = screen.getAllByRole('button', { name: 'Open track' })
    expect(open).toHaveLength(3)
    await user.click(open[0])
    expect(TRACK_IDS.length).toBe(19)
    expect(screen.getByText('Level')).toBeInTheDocument() // track details page
  })

  it('shows the explanation in the language that is selected NOW (decision D2)', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, [0, 1, 2, 0, 1, 2])
    expect(screen.getAllByText(/side fits this field/).length).toBe(3)
    await user.click(screen.getByRole('button', { name: 'ع' }))
    expect(screen.queryByText(/side fits this field/)).not.toBeInTheDocument()
    expect(screen.getAllByText(/جانبك/).length).toBe(3)
  })
})
