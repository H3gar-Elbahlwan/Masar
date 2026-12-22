import { useCallback, useEffect, useState } from 'react'
import { fromRow, readDeviceResult, toRow, writeDeviceResult, type SavedResult } from '../lib/resultModel'
import { supabase } from '../lib/supabase'
import { useAuth } from './authContext'

/**
 * The saved Passion test result: the account when signed in, this device otherwise.
 * The device copy is uploaded once on the first sign-in, so a result taken before signing up is not lost.
 */
export function useSavedResult() {
  const { user, ready } = useAuth()
  const uid = user?.id ?? null
  const [device, setDevice] = useState<SavedResult | null>(readDeviceResult)
  const [account, setAccount] = useState<{ uid: string; result: SavedResult | null } | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!ready || !supabase || !uid) return
    const client = supabase
    let live = true
    ;(async () => {
      try {
        const { data, error: e } = await client.from('quiz_results').select('answers, u, top').maybeSingle()
        if (e) throw e
        const found = data ? fromRow(data as Record<string, unknown>) : null
        if (!found && device) await client.from('quiz_results').upsert(toRow(uid, device), { onConflict: 'user_id' })
        if (live) setAccount({ uid, result: found ?? device })
      } catch {
        if (live) setError(true)
      }
    })()
    return () => {
      live = false
    }
  }, [ready, uid, device])

  const saved: SavedResult | null = uid ? (account?.uid === uid ? account.result : null) : device

  const save = useCallback(
    (result: SavedResult) => {
      writeDeviceResult(result)
      // The device copy is the value this hook reports from now on: a guest has no other copy, and the
      // results page reads the narrowing (stage 2) from here.
      setDevice(result)
      if (!uid || !supabase) return
      setAccount({ uid, result })
      supabase
        .from('quiz_results')
        .upsert(toRow(uid, result), { onConflict: 'user_id' })
        .then(({ error: e }: { error: unknown }) => setError(!!e))
    },
    [uid],
  )

  return { saved, save, mode: uid ? ('account' as const) : ('device' as const), error }
}
