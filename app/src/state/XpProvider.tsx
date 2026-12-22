import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { pathCardIds, phaseCardIds, orderedPhases, trackProgress } from '../data/master/model'
import { useMaster } from '../data/master/masterContext'
import { supabase } from '../lib/supabase'
import { achievements, itemsFromProgress, missingItems, parseXp, serializeXp, xpTotal, XP_LOCAL_KEY } from '../lib/xpModel'
import { awardXp, loadXp } from '../lib/xpRepo'
import { useApp } from './context'
import { useAuth } from './authContext'
import { useProgress } from './progressContext'
import { XpContext, type XpValue } from './xpContext'

const readDevice = (): Set<string> => {
  try {
    return parseXp(window.localStorage.getItem(XP_LOCAL_KEY))
  } catch {
    return new Set()
  }
}
const writeDevice = (items: ReadonlySet<string>) => {
  try {
    window.localStorage.setItem(XP_LOCAL_KEY, serializeXp(items))
  } catch {
    /* storage can be blocked: XP then lives in this visit only */
  }
}

/**
 * XP and achievements. The items are derived from the progress the student already has (a finished card,
 * a finished lab, a finished phase, a finished passion test), so the same work cannot be paid twice:
 * an item's key is its whole identity, and the database primary key (user_id, item) refuses a repeat.
 */
export default function XpProvider({ children }: { children: ReactNode }) {
  const m = useMaster()
  const { rows, completed } = useProgress()
  const { user, ready } = useAuth()
  const app = useApp()
  const uid = user?.id ?? null
  const [device, setDevice] = useState<Set<string>>(readDevice)
  const [account, setAccount] = useState<{ uid: string; items: Set<string> } | null>(null)

  // Signed in: the account is the record. The device copy is moved in once, then the account is used.
  useEffect(() => {
    if (!ready || !supabase || !uid) return
    const client = supabase
    let live = true
    ;(async () => {
      try {
        const saved = new Set(await loadXp(client))
        const deviceCopy = readDevice()
        const toMove = [...deviceCopy].filter((item) => !saved.has(item))
        if (toMove.length) {
          await awardXp(client, uid, toMove)
          toMove.forEach((item) => saved.add(item))
        }
        if (live) setAccount({ uid, items: saved })
      } catch {
        /* the account copy could not be read: the page still works from the device copy */
      }
    })()
    return () => {
      live = false
    }
  }, [ready, uid])

  const items: ReadonlySet<string> = uid && account?.uid === uid ? account.items : device
  const loaded = !uid || account?.uid === uid

  const finishedPhases = useMemo(() => {
    const out: { trackId: string; phaseId: string }[] = []
    for (const t of m.tracks.values())
      for (const ph of orderedPhases(t)) {
        const ids = phaseCardIds(m, ph)
        if (ids.length > 0 && ids.every((id) => completed.has(id))) out.push({ trackId: t.id, phaseId: ph.id })
      }
    return out
  }, [m, completed])

  const finishedPaths = useMemo(
    () => [...m.tracks.values()].filter((t) => pathCardIds(m, t.id).length > 0 && trackProgress(m, t.id, completed).percent === 100).length,
    [m, completed],
  )

  const earned = useMemo(
    () => itemsFromProgress(rows, finishedPhases, app.result !== null),
    [rows, finishedPhases, app.result],
  )

  const award = useCallback(
    (missing: string[]) => {
      const next = new Set(items)
      missing.forEach((item) => next.add(item))
      if (uid && supabase) {
        setAccount({ uid, items: next })
        void awardXp(supabase, uid, missing)
      } else {
        setDevice(next)
        writeDevice(next)
      }
    },
    [items, uid],
  )

  useEffect(() => {
    if (!loaded) return
    const missing = missingItems(earned, items)
    if (missing.length > 0) award(missing)
  }, [earned, items, loaded, award])

  const value = useMemo<XpValue>(
    () => ({
      xp: xpTotal(items),
      items,
      achievements: achievements(items, finishedPaths),
      mode: uid ? 'account' : 'device',
    }),
    [items, finishedPaths, uid],
  )

  return <XpContext.Provider value={value}>{children}</XpContext.Provider>
}
