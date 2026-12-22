import type { SupabaseClient } from '@supabase/supabase-js'
import { LOCAL_KEY } from './progressModel'
import { RESULT_LOCAL_KEY } from './resultModel'
import { SAVED_KEY } from './savedModel'
import { XP_LOCAL_KEY } from './xpModel'
import type { MzKey } from './mzText'

/**
 * Deleting the account for real.
 *
 * The browser cannot delete a Supabase auth user: only the service_role key can, and that key must
 * never be shipped to a browser. So the delete happens on the server, in one of two ways:
 *
 *   1. the Edge Function `delete-account` (supabase/functions/delete-account), which uses the
 *      service_role key to remove the caller's rows and then auth.admin.deleteUser. This is the
 *      supported path, and the one that actually deletes the login.
 *   2. the SQL function `delete_my_account()`, which removes the caller's rows and the auth row
 *      itself. Older projects have a version of it that returns nothing, which proves nothing, so
 *      only a version that reports how many users it removed counts as a delete.
 *
 * Nothing is reported as deleted unless the server confirmed it. A delete that cannot be confirmed
 * leaves the session alone and says so: a false "your account was deleted" is the bug this replaces.
 */
export type DeleteOutcome =
  | { ok: true; via: 'function' | 'rpc' }
  | { ok: false; key: Extract<MzKey, 'notReady' | 'deleteUnavailable' | 'deleteFailed'> }

/** The device copies of the student's own data. They are merged into the next account, so they go too. */
export const DEVICE_KEYS = [RESULT_LOCAL_KEY, LOCAL_KEY, SAVED_KEY, XP_LOCAL_KEY] as const

export function clearDeviceCopies(): void {
  for (const key of DEVICE_KEYS) {
    try {
      window.localStorage.removeItem(key)
    } catch {
      /* storage can be blocked: then there is nothing here to remove */
    }
  }
}

const MISSING = new Set(['PGRST202', '404'])
const missing = (error: unknown): boolean => {
  const e = error as { code?: string; status?: number; context?: { status?: number } } | null
  if (!e) return false
  return MISSING.has(String(e.code ?? '')) || e.status === 404 || e.context?.status === 404
}

type FunctionReply = { confirmed: true } | { confirmed: false; notDeployed: boolean }

/** Calls the Edge Function. A function that is not deployed at all is told apart from one that failed. */
async function callDeleteFunction(client: SupabaseClient): Promise<FunctionReply> {
  try {
    const { data, error } = await client.functions.invoke('delete-account', { method: 'POST' })
    if (!error && (data as { deleted?: boolean } | null)?.deleted === true) return { confirmed: true }
    return { confirmed: false, notDeployed: missing(error) }
  } catch {
    return { confirmed: false, notDeployed: true } // no functions endpoint at all
  }
}

export async function deleteAccountEverywhere(
  client: SupabaseClient | null,
  clearDevice: () => void = clearDeviceCopies,
): Promise<DeleteOutcome> {
  if (!client) return { ok: false, key: 'notReady' }

  // 1. The server-side function, which can delete the auth user.
  const viaFunction = await callDeleteFunction(client)
  if (viaFunction.confirmed) {
    clearDevice()
    await client.auth.signOut()
    return { ok: true, via: 'function' }
  }

  // 2. The SQL function. It must say how many auth users it removed: 0 means nothing was deleted.
  const { data, error } = await client.rpc('delete_my_account')
  const removed = typeof data === 'number' ? data : Number.NaN
  if (!error && removed >= 1) {
    clearDevice()
    await client.auth.signOut()
    return { ok: true, via: 'rpc' }
  }

  // Nothing confirmed a delete, so nothing is reported as deleted and the session stays as it was.
  const rpcMissing = missing(error) || (!error && Number.isNaN(removed)) // an old void function proves nothing
  return { ok: false, key: viaFunction.notDeployed || rpcMissing ? 'deleteUnavailable' : 'deleteFailed' }
}
