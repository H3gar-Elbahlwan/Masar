import { createContext, useContext } from 'react'
import type { Model } from './model'

export const MasterContext = createContext<Model | null>(null)

export function useMaster(): Model {
  const m = useContext(MasterContext)
  if (!m) throw new Error('useMaster outside MasarRoot')
  return m
}
