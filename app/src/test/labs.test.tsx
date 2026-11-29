import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { playLab, renderApp } from './helpers'

describe('taster labs', () => {
  it('offers one working lab and two disabled "coming soon" placeholders', () => {
    renderApp('/labs')
    expect(screen.getAllByRole('button', { name: 'Coming soon' })).toHaveLength(2)
    screen.getAllByRole('button', { name: 'Coming soon' }).forEach((b) => expect(b).toBeDisabled())
    expect(screen.getByRole('button', { name: 'Try the lab' })).toBeEnabled()
  })

  it('marks the right and the wrong answer, locks the step, and shows feedback', async () => {
    const { user, container } = renderApp('/labs')
    await user.click(screen.getByRole('button', { name: 'Try the lab' }))
    const options = () => container.querySelectorAll<HTMLButtonElement>('.opt')
    await user.click(options()[0]) // wrong
    expect(options()[0]).toHaveClass('bad')
    expect(options()[1]).toHaveClass('good')
    options().forEach((o) => expect(o).toBeDisabled())
    expect(container.querySelector('.fb')).toHaveTextContent('Too drastic')
    await user.click(options()[2]) // locked: ignored
    expect(options()[2]).not.toHaveClass('bad')
  })

  it('scores the lab and lets the learner retry', async () => {
    const { user, container } = renderApp('/labs')
    await user.click(screen.getByRole('button', { name: 'Try the lab' }))
    await playLab(user, container, [1, 0, 0]) // 1 step wrong... see below
    // Step 1 correct (index 1), step 2 correct (index 0), step 3 correct (index 0) => 3/3
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('3/3')
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.getByText('Networking: No Internet')).toBeInTheDocument()
    await playLab(user, container, [0, 1, 1]) // all wrong
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('0/3')
  })

  it('records how the learner felt and offers the Networking roadmap', async () => {
    const { user, container } = renderApp('/labs')
    await user.click(screen.getByRole('button', { name: 'Try the lab' }))
    await playLab(user, container, [1, 0, 0])
    await user.click(screen.getByRole('button', { name: 'Somewhat' }))
    expect(screen.getByRole('button', { name: 'Somewhat' })).toHaveClass('on')
    await user.click(screen.getByRole('button', { name: 'Start roadmap' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Networking')
  })
})
