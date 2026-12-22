import { createContext, useContext } from 'react'
import type { Bi, Lang, QuizResult, Theme } from '../types'
import type { SavedResult } from '../lib/resultModel'
import type { TranslateOptions } from '../lib/i18n'

/** Who is using the app. Only guests exist until authentication arrives (M6). */
export type Session = { kind: 'guest' }

/** Everything the screens can read or do. Lives in memory only (persistence comes with the backend). */
export interface AppValue {
  session: Session
  lang: Lang
  theme: Theme
  tid: string // current track id
  tidChosen: boolean // true once the student picked a track (tid starts as a default)
  xp: number
  badges: Record<string, true>
  done: Record<string, true> // completed roadmap tasks, key = trackId + stage + task
  quiz: { i: number; answers: number[] }
  result: SavedResult | null
  lab: { step: number; answers: number[]; enjoyed: string | null }
  toast: { key: string | null; on: boolean }
  t: (key: string, options?: TranslateOptions) => string
  x: (pair: Bi) => string
  trackName: (trackId: string) => string
  toggleLang: () => void
  toggleTheme: () => void
  setTid: (trackId: string) => void
  /** Returns the finished result, or null while questions remain. The page opens the results when it gets one. */
  pickAnswer: (choice: number) => QuizResult | null
  quizBack: () => void
  labPick: (choice: number) => void
  labNext: () => void
  labReset: () => void
  setEnjoyed: (value: string) => void
  toggleTask: (trackId: string, stage: number, task: number) => void
}

export const AppContext = createContext<AppValue | null>(null)

export function useApp(): AppValue {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside <AppProvider>')
  return value
}
