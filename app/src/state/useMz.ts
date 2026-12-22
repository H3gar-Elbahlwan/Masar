import { useCallback } from 'react'
import { mz, type MzKey, type MzLang } from '../lib/mzText'
import { useApp } from './context'

/** Text of the MASAR pages in the language chosen in the top bar. */
export function useMz() {
  const { lang } = useApp()
  const l: MzLang = lang === 'ar' ? 'ar' : 'en'
  const t = useCallback((key: MzKey, vars?: Record<string, string | number>) => mz(l, key, vars), [l])
  return { lang: l, t }
}
