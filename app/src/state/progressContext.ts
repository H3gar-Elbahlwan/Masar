import { createContext, useContext } from 'react'
import type { ProgressRow } from '../lib/progressModel'

export interface ProgressValue {
  rows: ReadonlyMap<string, ProgressRow>
  completed: ReadonlySet<string>
  /** 'account' = saved in Supabase, 'device' = saved only in this browser */
  mode: 'account' | 'device'
  syncError: boolean
  setCard: (cardId: string, patch: Partial<Omit<ProgressRow, 'card_id'>>) => void
}

export const ProgressContext = createContext<ProgressValue | null>(null)

export function useProgress(): ProgressValue {
  const v = useContext(ProgressContext)
  if (!v) throw new Error('useProgress outside MasarRoot')
  return v
}
