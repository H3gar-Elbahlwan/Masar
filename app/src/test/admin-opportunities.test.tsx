import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { MasterContext } from '../data/master/masterContext'
import master from '../data/master/masar-master-merged.json'
import { buildModel } from '../data/master/model'
import type { Master } from '../data/master/types'
import { memoryStore, type OpportunitiesStore } from '../lib/opportunitiesRepo'
import AdminOpportunitiesPage from '../pages/masar/AdminOpportunitiesPage'
import { AdminOverrideContext } from '../state/adminContext'
import { AppProvider } from '../state/AppProvider'
import { OpportunitiesContext } from '../state/opportunitiesContext'
import { renderApp } from './helpers'

afterEach(cleanup)
const model = buildModel(master as unknown as Master)
const row = (id: string, title: string) => ({
  id, title, organization: 'Example Org', type: 'internship', country: 'Egypt', tracks: ['net'], deadline: null,
  official_url: `https://example.org/${id}`, last_checked: '2026-12-01', level: 'beginner', mode: 'online', requirements: [],
})

function setup(store: OpportunitiesStore, isAdmin = true) {
  const user = userEvent.setup()
  const view = render(
    <MemoryRouter>
      <AppProvider>
        <AdminOverrideContext.Provider value={isAdmin}>
          <OpportunitiesContext.Provider value={store}>
            <MasterContext.Provider value={model}>
              <AdminOpportunitiesPage />
            </MasterContext.Provider>
          </OpportunitiesContext.Provider>
        </AdminOverrideContext.Provider>
      </AppProvider>
    </MemoryRouter>,
  )
  return { user, ...view }
}

describe('admin: opportunities', () => {
  it('shows nothing but a notice to someone who is not an admin', () => {
    setup(memoryStore([row('one-a', 'Item A')]), false)
    expect(screen.getByRole('alert')).toHaveTextContent('admins only')
    expect(screen.queryByText('Item A')).toBeNull()
  })

  it('lists the items of the data layer', async () => {
    setup(memoryStore([row('one-a', 'Item A'), row('two-b', 'Item B')]))
    expect(await screen.findByText('Item A')).toBeInTheDocument()
    expect(screen.getByText('Item B')).toBeInTheDocument()
    expect(screen.getByText('2 items')).toBeInTheDocument()
  })

  it('deletes only after a second, explicit confirmation', async () => {
    const store = memoryStore([row('one-a', 'Item A')])
    const { user } = setup(store)
    await screen.findByText('Item A')
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(await store.list()).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Confirm delete' }))
    expect(await store.list()).toHaveLength(0)
  })

  it('refuses an item that fails the validator and shows why, without saving it', async () => {
    const store = memoryStore([])
    const { user } = setup(store)
    await user.click(screen.getByRole('button', { name: 'Add an item' }))
    await user.type(screen.getByLabelText(/^Id/), 'new-item')
    await user.type(screen.getByLabelText('Title'), 'New item')
    await user.type(screen.getByLabelText('Organization'), 'Example Org')
    await user.type(screen.getByLabelText('Country'), 'Egypt')
    await user.type(screen.getByLabelText(/Official link/), 'http://example.org/insecure')
    await user.click(screen.getByLabelText('No fixed deadline'))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('official_url must be https')
    expect(await store.list()).toHaveLength(0)
  })

  it('lists every failure at once, with no row label in front, even for an empty id', async () => {
    const store = memoryStore([])
    const { user } = setup(store)
    await user.click(screen.getByRole('button', { name: 'Add an item' }))
    await user.type(screen.getByLabelText(/Official link/), 'http://example.org')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    const alert = await screen.findByRole('alert')
    const lines = within(alert).getAllByRole('listitem').map((li) => li.textContent ?? '')
    expect(lines.length).toBeGreaterThanOrEqual(5) // id, title, organization, country, link, deadline (not set) and more
    expect(lines).toContain('id must be lowercase letters, digits and dashes')
    expect(lines).toContain('official_url must be https')
    expect(lines.some((l) => l.startsWith(':') || l.startsWith('#'))).toBe(false)
    expect(await store.list()).toHaveLength(0)
  })

  it('adds a valid item, and edits it', async () => {
    const store = memoryStore([])
    const { user } = setup(store)
    await user.click(screen.getByRole('button', { name: 'Add an item' }))
    await user.type(screen.getByLabelText(/^Id/), 'new-item')
    await user.type(screen.getByLabelText('Title'), 'New item')
    await user.type(screen.getByLabelText('Organization'), 'Example Org')
    await user.type(screen.getByLabelText('Country'), 'Egypt')
    await user.type(screen.getByLabelText(/Official link/), 'https://example.org/apply')
    await user.click(screen.getByLabelText('No fixed deadline'))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Saved.')).toBeInTheDocument()
    expect((await store.list()) as unknown[]).toHaveLength(1)

    await user.click(await screen.findByRole('button', { name: 'Edit' }))
    const title = screen.getByLabelText('Title')
    await user.clear(title)
    await user.type(title, 'Renamed')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Renamed')).toBeInTheDocument()
  })

  it('does not let a new item reuse an existing id', async () => {
    const store = memoryStore([row('taken-id', 'Item A')])
    const { user } = setup(store)
    await screen.findByText('Item A')
    await user.click(screen.getByRole('button', { name: 'Add an item' }))
    await user.type(screen.getByLabelText(/^Id/), 'taken-id')
    await user.type(screen.getByLabelText('Title'), 'Other')
    await user.type(screen.getByLabelText('Organization'), 'Example Org')
    await user.type(screen.getByLabelText('Country'), 'Egypt')
    await user.type(screen.getByLabelText(/Official link/), 'https://example.org/x')
    await user.click(screen.getByLabelText('No fixed deadline'))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('already exists')
  })
})

describe('admin entry in the navigation', () => {
  it('is shown to admins only', () => {
    const admin = renderApp('/', { isAdmin: true })
    expect(within(admin.container.querySelector('.side') as HTMLElement).getByRole('link', { name: 'Admin' })).toBeInTheDocument()
    admin.unmount()
    const other = renderApp('/', { isAdmin: false })
    expect(within(other.container.querySelector('.side') as HTMLElement).queryByRole('link', { name: 'Admin' })).toBeNull()
  })
})
