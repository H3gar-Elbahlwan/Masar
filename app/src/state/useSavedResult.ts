import { useCallback, useEffect, useState } from 'react'
import { readDeviceResult, writeDeviceResult, type SavedResult } from '../lib/resultModel'
import { selectResultRow, upsertResultRow } from '../lib/resultRow'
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
        const { result: found, error: e } = await selectResultRow(client)
        if (e) throw new Error('quiz_results could not be read')
        // A result taken before signing up is uploaded once, so it is not lost on the next device.
        if (!found && device) await upsertResultRow(client, uid, device)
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
      // Keeps the narrowing in the account when the s2 column exists, and saves stage 1 only when it
      // does not, so the result is never lost to a missing column.
      void upsertResultRow(supabase, uid, result).then(({ error: e }) => setError(e))
    },
    [uid],
  )

  return { saved, save, mode: uid ? ('account' as const) : ('device' as const), error }
}
