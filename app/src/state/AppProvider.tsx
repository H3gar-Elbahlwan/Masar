import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { QUESTIONS } from '../data/content'
import { TRACKS } from '../data/tracks'
import { SUPPORTED_LANGUAGES, translate, type TranslateOptions } from '../lib/i18n'
import { loadPreference, savePreference } from '../lib/preferences'
import { buildSampleOpportunities } from '../lib/opportunities'
import { recommend } from '../lib/recommend'
import type { Bi, Lang, Opportunity, QuizResult, Theme } from '../types'
import { AppContext, type AppValue, type OppFilters } from './context'
import { XP } from './xp'

const TRACK_BY_ID = new Map(TRACKS.map((track) => [track.id, track]))

export function AppProvider({
  children,
  now,
  opportunities: injected,
}: {
  children: ReactNode
  /** "Today". Defaults to the real date; tests pass a fixed date. */
  now?: Date
  /** Opportunity list. Defaults to the SAMPLE list; real data will be injected here later (M13). */
  opportunities?: readonly Opportunity[]
}) {
  const [today] = useState(() => now ?? new Date())
  const [lang, setLang] = useState<Lang>(() => loadPreference('lang', SUPPORTED_LANGUAGES, 'en'))
  const [theme, setTheme] = useState<Theme>(() =>
    loadPreference<Theme>('theme', ['dark', 'light'], 'dark'),
  )
  const [tid, setTid] = useState('net')
  const [tidChosen, setTidChosen] = useState(false) // 'net' is only the starting default until a track is picked
  const [xp, setXp] = useState(0)
  const [badges, setBadges] = useState<Record<string, true>>({})
  const [done, setDone] = useState<Record<string, true>>({})
  const [quiz, setQuiz] = useState({ i: 0, answers: [] as number[] })
  const [result, setResult] = useState<QuizResult | null>(null)
  const [lab, setLab] = useState({
    step: 0,
    answers: [] as number[],
    enjoyed: null as string | null,
  })
  const [opp, setOppState] = useState<OppFilters>({ ty: 'all', gov: 'all', q: '' })
  const [toast, setToast] = useState<{ key: string | null; on: boolean }>({ key: null, on: false })
  const opportunities = useMemo(
    () => injected ?? buildSampleOpportunities(today),
    [injected, today],
  )

  // Remembers which XP/badges were already granted, so repeating an action never pays twice (decision D4).
  const granted = useRef(new Set<string>())
  const toastTimer = useRef<number | undefined>(undefined)

  // The <html> element carries language, direction and theme (the CSS depends on them).
  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    root.dataset.theme = theme
    savePreference('lang', lang)
    savePreference('theme', theme)
  }, [lang, theme])

  const x = useCallback((pair: Bi) => pair[lang === 'ar' ? 1 : 0], [lang])
  const t = useCallback(
    (key: string, options?: TranslateOptions) => translate(lang, key, options),
    [lang],
  )
  const trackName = useCallback(
    (trackId: string) => {
      const track = TRACK_BY_ID.get(trackId)
      return track ? x(track.n) : trackId
    },
    [x],
  )

  // Toast messages are stored as translation KEYS, so a visible toast follows a language switch.
  const showToast = useCallback((key: string) => {
    setToast({ key, on: true })
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast((s) => ({ ...s, on: false })), 2200)
  }, [])

  const award = useCallback(
    (badge: string, toastKey: string | null, points: number) => {
      if (granted.current.has(`badge:${badge}`)) return
      granted.current.add(`badge:${badge}`)
      setBadges((b) => ({ ...b, [badge]: true }))
      setXp((v) => v + points)
      if (toastKey) showToast(toastKey)
    },
    [showToast],
  )

  const value = useMemo<AppValue>(
    () => ({
      session: { kind: 'guest' },
      lang,
      theme,
      tid,
      tidChosen,
      xp,
      badges,
      done,
      quiz,
      result,
      lab,
      opp,
      today,
      opportunities,
      toast,
      t,
      x,
      trackName,
      toggleLang: () => setLang((l) => (l === 'ar' ? 'en' : 'ar')),
      toggleTheme: () => setTheme((th) => (th === 'dark' ? 'light' : 'dark')),
      setTid: (trackId) => {
        if (TRACK_BY_ID.has(trackId)) {
          setTid(trackId)
          setTidChosen(true)
        }
      },
      pickAnswer: (choice) => {
        const answers = [...quiz.answers]
        answers[quiz.i] = choice
        if (quiz.i < QUESTIONS.length - 1) {
          setQuiz({ i: quiz.i + 1, answers })
          return false
        }
        setResult(recommend(answers))
        setQuiz({ i: 0, answers: [] }) // a new run starts fresh (decision D3)
        award('quiz', 'bfq', XP.quiz)
        return true
      },
      quizBack: () => setQuiz((q) => ({ ...q, i: Math.max(0, q.i - 1) })),
      labPick: (choice) => {
        if (lab.answers[lab.step] !== undefined) return
        const answers = [...lab.answers]
        answers[lab.step] = choice
        setLab({ ...lab, answers })
      },
      labNext: () => {
        if (lab.step === 2) {
          setLab({ ...lab, step: 3 })
          award('lab', 'bfl', XP.lab)
        } else {
          setLab({ ...lab, step: lab.step + 1 })
        }
      },
      labReset: () => setLab({ step: 0, answers: [], enjoyed: null }),
      setEnjoyed: (value) => setLab((l) => ({ ...l, enjoyed: value })),
      toggleTask: (trackId, stage, task) => {
        const key = `${trackId}${stage}${task}`
        if (done[key]) {
          setDone((d) => {
            const next = { ...d }
            delete next[key]
            return next
          })
          return
        }
        setDone((d) => ({ ...d, [key]: true }))
        if (!granted.current.has(`task:${key}`)) {
          granted.current.add(`task:${key}`)
          setXp((v) => v + XP.task)
        }
        if (done[`${trackId}${stage}${1 - task}`]) {
          showToast('sdone')
          award('stg', null, XP.stage)
        }
      },
      setOpp: (patch) => setOppState((o) => ({ ...o, ...patch })),
    }),
    [
      lang,
      theme,
      tid,
      tidChosen,
      xp,
      badges,
      done,
      quiz,
      result,
      lab,
      opp,
      today,
      opportunities,
      toast,
      t,
      x,
      trackName,
      award,
      showToast,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
