import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import OpportunityDetails from '../components/masar/OpportunityDetails'
import type { Opportunity } from '../lib/radar'
import { AppProvider } from '../state/AppProvider'

afterEach(cleanup)

// Fixture only: the real seed file stays empty.
const item: Opportunity = {
  id: 'example-one', title: 'Example Network Internship', organization: 'Example Org', type: 'internship', country: 'Egypt', tracks: ['net'],
  deadline: '2026-12-20', official_url: 'https://example.org/apply', last_checked: '2026-12-01', level: 'beginner', mode: 'hybrid',
  city: 'Cairo', duration_text: '8 weeks', summary: 'A short summary of the internship.', requirements: ['Year 3 student', 'Basic networking'],
}
const setup = () => {
  const user = userEvent.setup()
  render(<MemoryRouter><AppProvider><OpportunityDetails o={item} today="2026-12-04" /></AppProvider></MemoryRouter>)
  return { user, trigger: screen.getByRole('button', { name: 'Details' }) }
}

describe('opportunity details dialog', () => {
  it('opens with every field, labelled for screen readers, and focus moves inside', async () => {
    const { user, trigger } = setup()
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Example Network Internship' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog.contains(document.activeElement)).toBe(true)
    for (const text of ['A short summary of the internship.', 'Year 3 student', 'Basic networking', '8 weeks', 'Beginner', 'Hybrid', 'Cairo', /20 Dec 2026/, /1 Dec 2026/]) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
    const link = screen.getByRole('link', { name: 'Official page' })
    expect(link).toHaveAttribute('href', 'https://example.org/apply')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  it('closes with Escape and returns focus to the button that opened it', async () => {
    const { user, trigger } = setup()
    await user.click(trigger)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('closes with the Close button and also returns focus', async () => {
    const { user, trigger } = setup()
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('keeps Tab inside the dialog', async () => {
    const { user, trigger } = setup()
    await user.click(trigger)
    const dialog = screen.getByRole('dialog')
    for (let i = 0; i < 5; i++) {
      await user.tab()
      expect(dialog.contains(document.activeElement)).toBe(true)
    }
  })
})
