import { useCallback, useEffect, useState } from 'react'
import { parseSaved, SAVED_KEY, serializeSaved } from '../lib/savedModel'
import { supabase } from '../lib/supabase'
import { useAuth } from './authContext'

type Ids = ReadonlySet<string>
const EMPTY: Ids = new Set()

const readLocal = (isKnown: (id: string) => boolean): Ids => {
  try { return parseSaved(window.localStorage.getItem(SAVED_KEY), isKnown) } catch { return new Set() }
}
const writeLocal = (ids: Ids) => { try { window.localStorage.setItem(SAVED_KEY, serializeSaved(ids)) } catch { /* blocked storage: kept in memory only */ } }

/**
 * Saved opportunities. Signed out: kept on this device. Signed in: kept in `saved_opportunities`
 * (Row Level Security: own rows only). The first sign-in moves the device copy into the account once.
 */
export function useSaved(isKnown: (id: string) => boolean) {
  const { user, ready } = useAuth()
  const uid = user?.id ?? null
  const [local, setLocal] = useState<Ids>(() => readLocal(isKnown))
  const [remote, setRemote] = useState<{ uid: string; ids: Ids } | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!ready || !supabase || !uid) return
    const client = supabase
    let live = true
    ;(async () => {
      try {
        const { data, error: e } = await client.from('saved_opportunities').select('opportunity_id')
        if (e) throw e
        const ids = new Set<string>((data ?? []).map((r: { opportunity_id: string }) => r.opportunity_id))
        const device = readLocal(isKnown)
        const missing = [...device].filter((id) => !ids.has(id))
        if (missing.length) {
          const { error: e2 } = await client.from('saved_opportunities').upsert(missing.map((opportunity_id) => ({ user_id: uid, opportunity_id })), { onConflict: 'user_id,opportunity_id', ignoreDuplicates: true })
          if (e2) throw e2
          missing.forEach((id) => ids.add(id))
        }
        try { window.localStorage.removeItem(SAVED_KEY) } catch { /* ignore */ }
        if (live) { setRemote({ uid, ids }); setError(false) }
      } catch {
        if (live) setError(true)
      }
    })()
    return () => { live = false }
  }, [ready, uid, isKnown])

  const accountIds = uid && remote?.uid === uid ? remote.ids : null
  const saved: Ids = uid ? (accountIds ?? EMPTY) : local

  const toggle = useCallback((id: string) => {
    if (!isKnown(id)) return
    const next = new Set(saved)
    const adding = !next.has(id)
    if (adding) next.add(id); else next.delete(id)
    if (uid && supabase) {
      if (!accountIds) return // account data not loaded yet
      setRemote({ uid, ids: next })
      const q = supabase.from('saved_opportunities')
      const req = adding ? q.upsert({ user_id: uid, opportunity_id: id }, { onConflict: 'user_id,opportunity_id', ignoreDuplicates: true }) : q.delete().eq('user_id', uid).eq('opportunity_id', id)
      req.then(({ error: e }: { error: unknown }) => setError(!!e))
    } else {
      setLocal(next)
      writeLocal(next)
    }
  }, [saved, uid, accountIds, isKnown])

  return { saved, toggle, mode: uid ? ('account' as const) : ('device' as const), error }
}
