import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/content'
import { trackById } from '../data/tracks'
import { recommend } from '../lib/recommend'
import { RESULT_LOCAL_KEY, serializeResult } from '../lib/resultModel'
import { scoreStage2, stage2Families, stage2QuestionsFor } from '../lib/stage2'
import type { Stage2Status } from '../types'
import { answerQuiz, firstHeading, renderApp, type User } from './helpers'

/** A full stage-1 answer sheet: the given choices repeated to cover every question. */
const sheet = (choices: number[]) => Array.from({ length: QUESTIONS.length }, (_, i) => choices[i % choices.length])

/**
 * A stage-1 sheet whose top three span `n` families, so stage 2 serves 2, 4 or 6 questions.
 * Searched in a fixed order, so the same sheet is picked on every run.
 */
function sheetSpanning(n: number): number[] {
  for (let len = 1; len <= 4; len++) {
    for (let code = 0; code < 3 ** len; code++) {
      const base: number[] = []
      let rest = code
      for (let i = 0; i < len; i++) {
        base.push(rest % 3)
        rest = Math.floor(rest / 3)
      }
      const answers = sheet(base)
      if (stage2Families(recommend(answers).top.map((r) => r.id)).length === n) return answers
    }
  }
  throw new Error(`no answer sheet spans ${n} families`)
}

const name = (id: string) => trackById(id)?.n[0] ?? id
const offered = () => screen.queryByRole('button', { name: 'Narrow them to one' })
/** The numbered results: after stage 2 there must be exactly one. */
const numbered = (container: HTMLElement) =>
  [...container.querySelectorAll('.pn h3')].filter((h) => h.querySelector('.num')).map((h) => h.textContent ?? '')

/** Answers stage 2 with one option index per served question. The last click leaves for the results page. */
async function answerStage2(user: User, container: HTMLElement, choices: readonly number[], total = choices.length) {
  for (const [q, choice] of choices.entries()) {
    await waitFor(() => expect(screen.getByText(`Question ${q + 1} of ${total}`)).toBeInTheDocument())
    await user.click(container.querySelectorAll<HTMLButtonElement>('.opt')[choice])
  }
}

/** Puts a saved result in the device copy, the way the app stores one. */
function seed(s2: { answers: (number | null)[]; status: Stage2Status; points: Record<string, number> }, topOrder?: string[]) {
  const answers = sheet([0, 1, 2])
  const { u } = recommend(answers)
  const p: Record<string, number> = { web: 80, sw: 78, mobile: 70 }
  const order = topOrder ?? ['web', 'sw', 'mobile']
  const top = order.map((id, i) => ({ id, p: p[id], dims: i === 0 ? [0, 1, 2] : [1, 2, 0], shares: i === 0 ? [50, 30, 20, 0, 0, 0] : [40, 40, 20, 0, 0, 0] }))
  window.localStorage.setItem(RESULT_LOCAL_KEY, serializeResult({ answers, u: [...u], top, s2 }))
}

describe('stage 2 of the Passion test', () => {
  it('is offered after the three, and declining keeps the three', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, sheet([0, 1, 2]))
    expect(await firstHeading()).toHaveTextContent('Passion test: your top 3 paths')
    expect(screen.getByRole('heading', { name: 'Your top 3 paths' })).toBeInTheDocument()
    expect(screen.getByText(/A few more questions, deeper in the technical side/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Keep my three' }))
    expect(offered()).not.toBeInTheDocument()
    expect(numbered(container)).toHaveLength(3) // the three are untouched
    expect(screen.queryByText('Your closest path')).not.toBeInTheDocument()
  })

  it('asks only the questions that can score, and counts them honestly', async () => {
    const { user, container } = renderApp('/discover')
    const answers = sheetSpanning(1) // the three sit in one family: two questions can move anything
    await answerQuiz(user, container, answers)
    await firstHeading()
    await user.click(screen.getByRole('button', { name: 'Narrow them to one' }))
    expect(await screen.findByText('Question 1 of 2')).toBeInTheDocument()
    expect(container.querySelectorAll('.opt')).toHaveLength(4) // four options, letters A to D
    expect(screen.queryByText('Question 1 of 12')).not.toBeInTheDocument()
  })

  it('asks six questions when the three span three families', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, sheetSpanning(3))
    await firstHeading()
    await user.click(screen.getByRole('button', { name: 'Narrow them to one' }))
    expect(await screen.findByText('Question 1 of 6')).toBeInTheDocument()
  })

  it('can be stopped partway: the three stay, and the narrowing resumes where it stopped', async () => {
    const { user, container } = renderApp('/discover')
    const answers = sheetSpanning(3) // six questions, so there is a question 3 to come back to
    await answerQuiz(user, container, answers)
    await firstHeading()
    await user.click(screen.getByRole('button', { name: 'Narrow them to one' }))
    await answerStage2(user, container, [0, 1], 6) // two of the six, then stop

    await user.click(screen.getByRole('button', { name: 'Stop here and keep my three' }))
    expect(
      await screen.findByText('Your three are still saved. You can narrow them any time from this page.'),
    ).toBeInTheDocument()
    expect(numbered(container)).toHaveLength(3)
    expect(screen.queryByText('Your closest path')).not.toBeInTheDocument()

    // Picking it up again starts at question 3, not at the beginning, and stage 1 is not repeated.
    await user.click(screen.getByRole('button', { name: 'Narrow them to one' }))
    expect(await screen.findByText('Question 3 of 6')).toBeInTheDocument()
  })

  it('shows only the narrowed track after stage 2, with the other two gone', async () => {
    const { user, container } = renderApp('/discover')
    const answers = sheet([0, 1, 2])
    await answerQuiz(user, container, answers)
    await firstHeading()
    const top = recommend(answers).top
    // Credit the stage-1 leader wherever the question offers it.
    const choices = stage2QuestionsFor(top.map((r) => r.id)).map((q) =>
      Math.max(0, q.options.findIndex((o) => o.track === top[0].id)),
    )
    const winner = scoreStage2(top, choices).winner
    expect(winner).not.toBeNull()

    await user.click(screen.getByRole('button', { name: 'Narrow them to one' }))
    await answerStage2(user, container, choices)

    expect(await screen.findByText('Your closest path')).toBeInTheDocument()
    expect(numbered(container)).toHaveLength(1) // one result, not three
    expect(numbered(container)[0]).toContain(name(winner as string))
    // The verdict is one path: the other two are not listed, and the three-way comparison is gone.
    expect(screen.queryByText('The other two are close to you.')).not.toBeInTheDocument()
    const secondary = top.filter((rec) => rec.id !== winner).map((rec) => name(rec.id))
    for (const other of secondary) expect(container.textContent).not.toContain(other)
    expect(screen.queryByText('Not sure? Compare the three.')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Keep my three' })).not.toBeInTheDocument()
  })

  it('keeps the three cards and the comparison before stage 2 is taken', async () => {
    const { user, container } = renderApp('/discover')
    await answerQuiz(user, container, sheet([0, 1, 2]))
    await firstHeading()
    expect(numbered(container)).toHaveLength(3)
    expect(screen.queryByText('Your closest path')).not.toBeInTheDocument()
    expect(screen.getByText('Not sure? Compare the three.')).toBeInTheDocument()
    expect(offered()).toBeInTheDocument()
  })

  it('settles a tie on exactly one track, and the same answers always give the same one', async () => {
    // web and sw are level on points; the higher stage-1 fit index decides.
    seed({ answers: [0, 2], status: 'done', points: { web: 1, sw: 1, mobile: 0 } })
    const first = renderApp('/results')
    expect(await firstHeading()).toHaveTextContent('Passion test: your closest path')
    expect(screen.getByText('Your closest path')).toBeInTheDocument()
    expect(numbered(first.container)).toHaveLength(1)
    expect(numbered(first.container)[0]).toContain(name('web'))
    expect(screen.queryByText('Two co-leaders')).not.toBeInTheDocument()
    expect(screen.queryByText(/fit you about equally/)).not.toBeInTheDocument()
    // The displayed number is still stage 1's fit index, not the stage-2 points.
    expect(first.container.textContent).toContain('80%')
    first.unmount()

    // The same answers, with the three listed in a different order, settle on the same track.
    seed({ answers: [0, 2], status: 'done', points: { web: 1, sw: 1, mobile: 0 } }, ['sw', 'web', 'mobile'])
    const second = renderApp('/results')
    expect(await firstHeading()).toHaveTextContent('Passion test: your closest path')
    expect(numbered(second.container)).toHaveLength(1)
    expect(numbered(second.container)[0]).toContain(name('web'))
  })

  it('keeps the narrowing after a reload', async () => {
    const { user, container, unmount } = renderApp('/discover')
    const answers = sheet([0, 1, 2])
    await answerQuiz(user, container, answers)
    await firstHeading()
    const top = recommend(answers).top
    const choices = stage2QuestionsFor(top.map((r) => r.id)).map((q) =>
      Math.max(0, q.options.findIndex((o) => o.track === top[0].id)),
    )
    const winner = scoreStage2(top, choices).winner as string
    await user.click(screen.getByRole('button', { name: 'Narrow them to one' }))
    await answerStage2(user, container, choices)
    expect(await screen.findByText('Your closest path')).toBeInTheDocument()
    unmount()

    const second = renderApp('/results')
    expect(await firstHeading()).toHaveTextContent('Passion test: your closest path')
    expect(screen.getByText('Your closest path')).toBeInTheDocument()
    expect(numbered(second.container)).toHaveLength(1)
    expect(numbered(second.container)[0]).toContain(name(winner))
  })
})
