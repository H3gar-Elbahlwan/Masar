import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { OpportunitiesStore } from '../lib/opportunitiesRepo'

/** The store the Radar, the dashboard block and the admin screen read from. null = no database connection. */
export const OpportunitiesContext = createContext<OpportunitiesStore | null>(null)

export type ItemsStatus = 'loading' | 'ready' | 'error' | 'off'

export function useOpportunityItems(): { status: ItemsStatus; items: unknown[]; reload: () => void } {
  const store = useContext(OpportunitiesContext)
  const [version, setVersion] = useState(0)
  const [state, setState] = useState<{ status: 'loading' | 'ready' | 'error'; items: unknown[] }>({ status: 'loading', items: [] })
  useEffect(() => {
    if (!store) return
    let live = true
    store
      .list()
      .then((items) => live && setState({ status: 'ready', items }))
      .catch(() => live && setState({ status: 'error', items: [] }))
    return () => {
      live = false
    }
  }, [store, version])
  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return store ? { ...state, reload } : { status: 'off', items: [], reload }
}
