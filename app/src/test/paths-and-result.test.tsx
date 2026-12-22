import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/content'
import master from '../data/master/masar-master-merged.json'
import { buildModel, pathCardCount, trackLabel } from '../data/master/model'
import type { Master } from '../data/master/types'
import { answerQuiz, firstHeading, renderApp } from './helpers'

const model = buildModel(master as unknown as Master)

/** The number in front of the given word, from a piece of copy like "48 cards · 6 phases". */
function numberOf(text: string, unit: string) {
  const m = new RegExp(`(\\d[\\d,]*) ${unit}`).exec(text)
  if (!m) throw new Error(`no "${unit}" number in "${text}"`)
  return Number(m[1].replace(/,/g, ''))
}

/** The three recommended tracks as shown on the results page. */
const recommended = (root: HTMLElement) =>
  [...root.querySelectorAll('.pn h3')].filter((h) => h.querySelector('.num')).map((h) => h.textContent)

describe('path totals come from one list', () => {
  it('every path tile shows the number of cards that path actually holds', async () => {
    const { container } = renderApp('/paths')
    await firstHeading()
    // Keyed by the path name: the tiles and the data are not guaranteed to be in the same order.
    const shown: Record<string, number> = {}
    for (const tile of container.querySelectorAll('.mz-tile')) {
      const name = tile.querySelector('h2')?.textContent ?? ''
      // The meta line only, so a track name ending in a digit cannot be read as part of the count.
      shown[name] = numberOf(tile.querySelector('.mu.sm')?.textContent ?? '', 'cards')
    }
    const expected: Record<string, number> = {}
    for (const tr of model.master.tracks) expected[trackLabel(tr)] = pathCardCount(model, tr.id)
    expect(shown).toEqual(expected)
  })

  it('the header count, the progress total and the cards listed agree on one path page', async () => {
    const { container } = renderApp('/paths/net')
    await firstHeading()
    const lead = container.querySelector('p.lead')?.textContent ?? ''
    const listed = container.querySelectorAll('li.mz-node').length
    const progress = [...container.querySelectorAll('.sm')].map((n) => n.textContent ?? '').find((t) => / of \d+ \(/.test(t)) ?? ''
    const track = model.master.tracks.find((tr) => tr.id === 'net')
    const phaseCards = new Set((track?.phases ?? []).flatMap((ph) => ph.card_ids)).size

    expect(listed).toBe(phaseCards) // one row per card in the phases
    expect(numberOf(lead, 'cards')).toBe(pathCardCount(model, 'net')) // the header counts the whole path
    expect(Number(/of (\d+)/.exec(progress)?.[1])).toBe(pathCardCount(model, 'net')) // and so does the progress line
  })
})

describe('the saved Passion test result', () => {
  it('is still there after a reload, so the results page opens on its own', async () => {
    const { user, container, unmount } = renderApp('/discover')
    await answerQuiz(user, container, QUESTIONS.map(() => 1))
    expect(await firstHeading()).toHaveTextContent('Passion test: your top 3 paths')
    const before = recommended(container)
    expect(before).toHaveLength(3)
    unmount()

    const second = renderApp('/results')
    expect(await firstHeading()).toHaveTextContent('Passion test: your top 3 paths')
    expect(recommended(second.container)).toEqual(before)
    expect(screen.getAllByText(/that shape is what lines up with how O\*NET describes this occupation/)).toHaveLength(3)
  })
})
