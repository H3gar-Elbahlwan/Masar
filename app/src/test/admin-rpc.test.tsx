import type { SupabaseClient } from '@supabase/supabase-js'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MasterContext } from '../data/master/masterContext'
import master from '../data/master/masar-master-merged.json'
import { buildModel } from '../data/master/model'
import type { Master } from '../data/master/types'
import { clearAdminCache } from '../lib/adminCache'
import { memoryStore } from '../lib/opportunitiesRepo'
import AdminOpportunitiesPage from '../pages/masar/AdminOpportunitiesPage'
import { AppProvider } from '../state/AppProvider'
import { AuthContext } from '../state/authContext'
import { OpportunitiesContext } from '../state/opportunitiesContext'
import { SupabaseContext } from '../state/supabaseContext'
import { useAdminStatus } from '../state/useIsAdmin'

// These tests do NOT use the test override: they go through the real supabase.rpc('is_admin') call of the hook, with a fake client.
beforeEach(() => clearAdminCache())
afterEach(cleanup)

const model = buildModel(master as unknown as Master)
const fakeClient = (reply: { data: unknown; error: unknown }, calls: string[]) =>
  ({ rpc: (name: string) => (calls.push(name), Promise.resolve(reply)) }) as unknown as SupabaseClient
const auth = (user: { id: string; email: string | null } | null) => ({ ready: true, user, displayName: '', setDisplayName: () => {} })

function Probe() {
  return <p data-testid="status">{useAdminStatus()}</p>
}
const withClient = (client: SupabaseClient | null, user: { id: string; email: string | null } | null, children: React.ReactNode) => (
  <AuthContext.Provider value={auth(user)}>
    <SupabaseContext.Provider value={client}>{children}</SupabaseContext.Provider>
  </AuthContext.Provider>
)
const U1 = { id: 'user-1', email: null }

describe('is_admin through the real rpc call', () => {
  it('calls rpc("is_admin") once for two components, says "loading" first, then "admin"', async () => {
    const calls: string[] = []
    render(withClient(fakeClient({ data: true, error: null }, calls), U1, <><Probe /><Probe /></>))
    expect(screen.getAllByTestId('status').map((n) => n.textContent)).toEqual(['loading', 'loading'])
    await waitFor(() => expect(screen.getAllByTestId('status').map((n) => n.textContent)).toEqual(['admin', 'admin']))
    expect(calls).toEqual(['is_admin'])
  })

  it('answers "not-admin" when the database says false', async () => {
    const calls: string[] = []
    render(withClient(fakeClient({ data: false, error: null }, calls), U1, <Probe />))
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('not-admin'))
  })

  it('remembers the answer for the session: a second mount does not ask again', async () => {
    const calls: string[] = []
    const client = fakeClient({ data: true, error: null }, calls)
    const first = render(withClient(client, U1, <Probe />))
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('admin'))
    first.unmount()
    render(withClient(client, U1, <Probe />))
    expect(screen.getByTestId('status')).toHaveTextContent('admin') // immediately, no "loading"
    expect(calls).toEqual(['is_admin'])
  })

  it('does not cache a failed question: it counts as not admin now and is asked again next time', async () => {
    const calls: string[] = []
    const client = fakeClient({ data: null, error: { code: '500' } }, calls)
    const first = render(withClient(client, U1, <Probe />))
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('not-admin'))
    first.unmount()
    render(withClient(client, U1, <Probe />))
    await waitFor(() => expect(calls).toHaveLength(2))
  })

  it('does not ask at all for a signed-out visitor', () => {
    const calls: string[] = []
    render(withClient(fakeClient({ data: true, error: null }, calls), null, <Probe />))
    expect(screen.getByTestId('status')).toHaveTextContent('not-admin')
    expect(calls).toEqual([])
  })

  it('the admin screen shows a loading state while it waits, and never "admins only" for a real admin', async () => {
    const calls: string[] = []
    render(
      <MemoryRouter>
        <AppProvider>
          {withClient(
            fakeClient({ data: true, error: null }, calls),
            U1,
            <OpportunitiesContext.Provider value={memoryStore([])}>
              <MasterContext.Provider value={model}>
                <AdminOpportunitiesPage />
              </MasterContext.Provider>
            </OpportunitiesContext.Provider>,
          )}
        </AppProvider>
      </MemoryRouter>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Checking your access...')
    expect(screen.queryByText('This page is for admins only.')).toBeNull()
    expect(await screen.findByRole('heading', { level: 1, name: 'Manage opportunities' })).toBeInTheDocument()
    expect(calls).toEqual(['is_admin'])
  })
})
