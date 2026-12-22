import { createContext, useContext } from 'react'
import type { Achievement } from '../lib/xpModel'

export interface XpValue {
  /** XP already awarded, from the account when signed in and from this device otherwise. */
  xp: number
  /** The awards behind the number, so a second award of the same item can never happen. */
  items: ReadonlySet<string>
  achievements: Achievement[]
  /** 'account' = saved in Supabase, 'device' = saved only in this browser */
  mode: 'account' | 'device'
}

export const XpContext = createContext<XpValue | null>(null)

export function useXp(): XpValue {
  const v = useContext(XpContext)
  if (!v) throw new Error('useXp outside MasarRoot')
  return v
}
