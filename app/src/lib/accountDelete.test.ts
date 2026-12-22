import type { SupabaseClient } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it } from 'vitest'
import { clearDeviceCopies, deleteAccountEverywhere, DEVICE_KEYS } from './accountDelete'

type Reply = { data: unknown; error: unknown }
const NOT_DEPLOYED = { data: null, error: { message: 'Failed to send a request', context: { status: 404 } } }

/** A stand-in for the browser client: it records what the delete path called, in order. */
function fakeClient(replies: { fn?: () => Promise<Reply>; rpc?: () => Promise<Reply> }) {
  const calls: string[] = []
  const client = {
    functions: {
      invoke: async (name: string) => {
        calls.push(`invoke:${name}`)
        return replies.fn ? replies.fn() : NOT_DEPLOYED
      },
    },
    rpc: async (name: string) => {
      calls.push(`rpc:${name}`)
      return replies.rpc ? replies.rpc() : { data: null, error: { message: 'not found', code: 'PGRST202' } }
    },
    auth: {
      signOut: async () => {
        calls.push('signOut')
        return { error: null }
      },
    },
  } as unknown as SupabaseClient
  return { client, calls }
}

beforeEach(() => window.localStorage.clear())

describe('deleting the account', () => {
  it('uses the server function and signs out only after the server confirmed it', async () => {
    const { client, calls } = fakeClient({ fn: async () => ({ data: { deleted: true }, error: null }) })
    let cleared = false
    const outcome = await deleteAccountEverywhere(client, () => {
      cleared = true
    })
    expect(outcome).toEqual({ ok: true, via: 'function' })
    expect(calls).toEqual(['invoke:delete-account', 'signOut'])
    expect(cleared).toBe(true)
  })

  it('falls back to the SQL function when the function is not deployed, and needs its row count', async () => {
    const { client, calls } = fakeClient({ fn: async () => NOT_DEPLOYED, rpc: async () => ({ data: 1, error: null }) })
    const outcome = await deleteAccountEverywhere(client, () => {})
    expect(outcome).toEqual({ ok: true, via: 'rpc' })
    expect(calls).toEqual(['invoke:delete-account', 'rpc:delete_my_account', 'signOut'])
  })

  it('reports a failure, and keeps the session, when the SQL function removed nothing', async () => {
    const { client, calls } = fakeClient({
      fn: async () => ({ data: { deleted: false }, error: null }),
      rpc: async () => ({ data: 0, error: null }),
    })
    let cleared = false
    const outcome = await deleteAccountEverywhere(client, () => {
      cleared = true
    })
    expect(outcome).toEqual({ ok: false, key: 'deleteFailed' })
    expect(calls).not.toContain('signOut') // the account is still there, so the student stays signed in
    expect(cleared).toBe(false) // and their data is still on this device
  })

  it('never claims success from the old SQL function that reports nothing', async () => {
    const { client, calls } = fakeClient({
      fn: async () => NOT_DEPLOYED,
      rpc: async () => ({ data: null, error: null }), // the 0005 version returns void: no proof either way
    })
    const outcome = await deleteAccountEverywhere(client, () => {})
    expect(outcome).toEqual({ ok: false, key: 'deleteUnavailable' })
    expect(calls).not.toContain('signOut')
  })

  it('says plainly that nothing was deleted when no server path exists at all', async () => {
    const { client, calls } = fakeClient({
      fn: async () => {
        throw new Error('no functions endpoint')
      },
    })
    const outcome = await deleteAccountEverywhere(client, () => {})
    expect(outcome).toEqual({ ok: false, key: 'deleteUnavailable' })
    expect(calls).not.toContain('signOut')
  })

  it('does nothing at all without an account system', async () => {
    const outcome = await deleteAccountEverywhere(null, () => {})
    expect(outcome).toEqual({ ok: false, key: 'notReady' })
  })
})

describe('the device copies', () => {
  it('removes the student\'s own data from this browser, so a new account cannot inherit it', () => {
    for (const key of DEVICE_KEYS) window.localStorage.setItem(key, '{"v":1}')
    window.localStorage.setItem('masar.lang', 'ar') // a display preference, not the student's data
    clearDeviceCopies()
    for (const key of DEVICE_KEYS) expect(window.localStorage.getItem(key)).toBeNull()
    expect(window.localStorage.getItem('masar.lang')).toBe('ar')
  })
})
