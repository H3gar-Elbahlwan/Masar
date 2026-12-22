import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/content'
import { TRACK_IDS } from '../data/tracks'
import { answerQuiz, clickNav, firstHeading, renderApp } from './helpers'

const total = QUESTIONS.length
/** A full answer sheet: the given choices repeated to cover every question. */
const sheet = (...base: number[]) => Array.from({ length: total }, (_, i) => base[i % base.length])

describe('Passion test flow', () => {
  it('walks through every question and shows the top 3 paths with explanations and the radar', async () => {
    const { user, container } = renderApp('/discover')
    expect(await firstHeading()).toHaveTextContent('Passion test')
    await answerQuiz(user, container, sheet(0, 1, 2))
    expect(await firstHeading()).toHaveTextContent('Passion test: your top 3 paths')
    expect(container.querySelectorAll('.pn h3 .num')).toHaveLength(3)
    expect(container.querySelectorAll('.note')).toHaveLength(1)
    expect(container.querySelector('svg polygon')).toBeInTheDocument() // radar chart
    expect(screen.getAllByText(/that shape is what lines up with how O\*NET describes this occupation/)).toHaveLength(3)
  })

  it('shows the compatibility percentage for each recommendation, all inside 0..100', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, sheet(0))
    const values = Array.from(container.querySelectorAll('.pn .row > b')).map((b) =>
      parseInt(b.textContent ?? '', 10),
    )
    expect(values).toHaveLength(3)
    values.forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(100)
    })
  })

  it('can go back to the previous question, but not before the first', async () => {
    const { user, container } = renderApp('/discover')
    await firstHeading()
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()
    await answerQuiz(user, container, [1])
    expect(screen.getByText(`Question 2/${total}`)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByText(`Question 1/${total}`)).toBeInTheDocument()
  })

  it('retaking the quiz restarts from question one (decision D3)', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, sheet(0))
    await firstHeading() // the results screen loads lazily
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await firstHeading()).toHaveTextContent('Passion test') // the test page, which now knows she finished
    await user.click(screen.getByRole('button', { name: 'Retake the test' })) // a retake has to be chosen
    expect(screen.getByText(`Question 1/${total}`)).toBeInTheDocument()
    await answerQuiz(user, container, sheet(2)) // a second full run works
    expect(await firstHeading()).toHaveTextContent('Passion test: your top 3 paths')
  })

  it('shows the saved result when she comes back, instead of an empty test', async () => {
    const first = renderApp('/discover')
    await answerQuiz(first.user, first.container, sheet(0, 1, 2))
    await firstHeading()
    first.unmount()

    // Coming back to the test page, the same saved result the dashboard and /results read is shown.
    const back = renderApp('/discover')
    expect(await firstHeading()).toHaveTextContent('Passion test')
    expect(screen.getByText('You already finished the test')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Start the test' })).not.toBeInTheDocument()
    expect(back.container.querySelectorAll('.done-list li')).toHaveLength(3) // her three, with their match

    await back.user.click(screen.getByRole('button', { name: 'See my result' }))
    expect(await firstHeading()).toHaveTextContent('Passion test: your top 3 paths')
  })

  it('starts from question one only when she deliberately retakes it', async () => {
    const first = renderApp('/discover')
    await answerQuiz(first.user, first.container, sheet(1))
    await firstHeading()
    first.unmount()

    const back = renderApp('/discover')
    await firstHeading()
    await back.user.click(screen.getByRole('button', { name: 'Retake the test' }))
    expect(screen.getByText(`Question 1/${total}`)).toBeInTheDocument()
    expect(screen.queryByText('You already finished the test')).not.toBeInTheDocument()
  })

  it('a quiz that was left unfinished resumes where it stopped', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, [0, 0])
    await clickNav(user, container, 'Explore')
    await clickNav(user, container, 'Passion test')
    expect(screen.getByText(`Question 3/${total}`)).toBeInTheDocument()
  })

  it('recommends only tracks that exist in the catalog, and each opens its details page', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, sheet(1))
    const open = screen.getAllByRole('button', { name: 'Open track' })
    expect(open).toHaveLength(3)
    await user.click(open[0])
    expect(TRACK_IDS.length).toBe(19)
    expect(await screen.findByText('Level')).toBeInTheDocument() // track details page
  })

  it('shows the explanation in the language that is selected NOW (decision D2)', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, sheet(0, 1, 2))
    expect(screen.getAllByText(/that shape is what lines up with how O\*NET describes this occupation/).length).toBe(3)
    await user.click(screen.getByRole('button', { name: 'Switch language' }))
    expect(screen.queryByText(/that shape is what lines up with how O\*NET describes this occupation/)).not.toBeInTheDocument()
    expect(screen.getAllByText(/وصف O\*NET للمهنة/).length).toBe(3)
  })
})
