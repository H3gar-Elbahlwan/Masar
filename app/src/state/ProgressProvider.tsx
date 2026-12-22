import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useMaster } from '../data/master/masterContext'
import { emptyRow, LOCAL_KEY, mergeForSync, parseLocal, serializeLocal, type ProgressRow } from '../lib/progressModel'
import { loadProgress, saveCard } from '../lib/progressRepo'
import { supabase } from '../lib/supabase'
import { useAuth } from './authContext'
import { ProgressContext, type ProgressValue } from './progressContext'

type Rows = Map<string, ProgressRow>
const EMPTY: Rows = new Map()

function readLocal(isKnown: (id: string) => boolean): Rows {
  try {
    return parseLocal(window.localStorage.getItem(LOCAL_KEY), isKnown)
  } catch {
    return new Map()
  }
}
function writeLocal(rows: Rows) {
  try {
    window.localStorage.setItem(LOCAL_KEY, serializeLocal(rows))
  } catch {
    /* storage can be blocked: progress then lives in memory for this visit only */
  }
}
function clearLocal() {
  try {
    window.localStorage.removeItem(LOCAL_KEY)
  } catch {
    /* ignore */
  }
}

/**
 * Signed out (or no Supabase keys): progress is kept on this device.
 * Signed in: progress lives in the account. On first sign-in the device copy is merged in once, then removed.
 */
export default function ProgressProvider({ children }: { children: ReactNode }) {
  const { cards } = useMaster()
  const { user, ready } = useAuth()
  const isKnown = useCallback((id: string) => cards.has(id), [cards])
  const [local, setLocal] = useState<Rows>(() => readLocal(isKnown))
  const [remote, setRemote] = useState<{ uid: string; rows: Rows } | null>(null)
  const [syncError, setSyncError] = useState(false)
  const uid = user?.id ?? null

  useEffect(() => {
    if (!ready || !supabase || !uid) return
    const client = supabase
    let live = true
    ;(async () => {
      try {
        const rows = await loadProgress(client)
        const remoteMap: Rows = new Map(rows.map((r) => [r.card_id, r]))
        const { merged, toSave } = mergeForSync(readLocal(isKnown), remoteMap)
        for (const r of toSave) if (!(await saveCard(client, uid, r.card_id, r, isKnown))) throw new Error('save_failed')
        clearLocal()
        if (live) {
          setRemote({ uid, rows: merged })
          setSyncError(false)
        }
      } catch {
        if (live) setSyncError(true)
      }
    })()
    return () => {
      live = false
    }
  }, [ready, uid, isKnown])

  const accountRows = uid && remote?.uid === uid ? remote.rows : null
  const rows: Rows = uid ? (accountRows ?? EMPTY) : local
  const mode: ProgressValue['mode'] = uid ? 'account' : 'device'

  const setCard = useCallback<ProgressValue['setCard']>(
    (cardId, patch) => {
      if (!isKnown(cardId)) return
      const next: Rows = new Map(rows)
      next.set(cardId, { ...(rows.get(cardId) ?? emptyRow(cardId)), ...patch })
      if (uid && supabase) {
        if (!accountRows) return // account data not loaded yet: do not overwrite it
        setRemote({ uid, rows: next })
        saveCard(supabase, uid, cardId, patch, isKnown).then((ok) => setSyncError(!ok))
      } else {
        setLocal(next)
        writeLocal(next)
      }
    },
    [rows, uid, accountRows, isKnown],
  )

  const value = useMemo<ProgressValue>(
    () => ({ rows, completed: new Set([...rows.values()].filter((r) => r.done).map((r) => r.card_id)), mode, syncError, setCard }),
    [rows, mode, syncError, setCard],
  )
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
