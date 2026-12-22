import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import Bar from '../components/Bar'
import { latestResult } from '../lib/resultModel'
import {
  emptyStage2Answers,
  nextStage2Question,
  stage2QuestionsFor,
  stage2State,
  type Stage2Answer,
} from '../lib/stage2'
import { useApp } from '../state/context'
import { useMz } from '../state/useMz'
import { useSavedResult } from '../state/useSavedResult'

/**
 * Stage 2 of the Passion test: 12 questions that narrow the top three to one.
 *
 * Optional throughout. "Stop here and keep my three" keeps the three and saves what was answered so
 * far, so the narrowing can be picked up again from the results page without redoing stage 1.
 */
export default function Stage2Page() {
  const { t, x, result } = useApp()
  const navigate = useNavigate()
  const mz = useMz()
  const { saved, save } = useSavedResult()
  const current = latestResult(result, saved)
  // The answers are derived on every render, not captured once at mount: the saved result can arrive a
  // moment after the page opens (the account loads asynchronously), and an array captured before that
  // would look finished and send the student straight back to the results.
  const [picked, setPicked] = useState<Stage2Answer[] | null>(null)

  if (!current) return <Navigate to="/discover" replace />
  const ids = current.top.map((rec) => rec.id)
  const served = stage2QuestionsFor(ids)
  const stored = current.s2?.answers
  const answers = picked ?? (stored && stored.length === served.length ? stored : emptyStage2Answers(ids))
  const at = nextStage2Question(answers)
  if (at === -1) return <Navigate to="/results" replace /> // all twelve answered: the results page has the outcome

  const total = served.length
  const base = {
    answers: [...current.answers],
    u: [...current.u],
    top: current.top.map((rec) => ({ id: rec.id, p: rec.p, dims: [...rec.dims], shares: [...rec.shares] })),
  }
  const question = served[at]

  const pick = (choice: number) => {
    const next = [...answers]
    next[at] = choice
    setPicked(next)
    const last = at === total - 1
    save({ ...base, s2: stage2State(current.top, next, last ? 'done' : 'in-progress') })
    if (last) navigate('/results')
  }

  const stop = () => {
    save({ ...base, s2: stage2State(current.top, answers, 'stopped') })
    navigate('/results')
  }

  return (
    <div className="wrap nar">
      <h1 style={{ fontSize: 'clamp(1.6rem,4vw,2.4rem)' }}>{mz.t('passionNav')}</h1>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="mu sm" aria-live="polite">
          {t('s2Progress', { n: at + 1, total })}
        </span>
      </div>
      <Bar p={((at + 1) / total) * 100} />
      <div className="qa" key={at} style={{ marginTop: 24 }}>
        <h2>{x(question.prompt)}</h2>
        {question.options.map((option, k) => (
          <button className="opt" key={k} onClick={() => pick(k)}>
            <b>{'ABCD'[k]}</b>
            {x(option.label)}
          </button>
        ))}
      </div>
      <button className="btn g" onClick={stop}>
        {t('s2Stop')}
      </button>
    </div>
  )
}
