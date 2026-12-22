import { useState } from 'react'
import { useNavigate } from 'react-router'
import Bar from '../components/Bar'
import { QUESTIONS } from '../data/content'
import { useApp } from '../state/context'
import { useMz } from '../state/useMz'
import { useSavedResult } from '../state/useSavedResult'

export default function Quiz() {
  const { t, x, quiz, pickAnswer, quizBack } = useApp()
  const navigate = useNavigate()
  const mz = useMz()
  const { save } = useSavedResult()
  const [started, setStarted] = useState(false)
  const question = QUESTIONS[quiz.i]
  const total = QUESTIONS.length
  if (!started && quiz.i === 0 && quiz.answers.length === 0)
    return (
      <div className="wrap nar">
        <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{mz.t('passionTitle')}</h1>
        <p>{mz.t('passionIntro', { n: total })}</p>
        <p className="mu sm">{mz.t('passionBasis')}</p>
        <button className="btn" onClick={() => setStarted(true)}>{mz.t('passionStart')}</button>
      </div>
    )
  return (
    <div className="wrap nar">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="mu sm">
          {t('q')} {quiz.i + 1}/{total}
        </span>
      </div>
      <Bar p={((quiz.i + 1) / total) * 100} />
      <div className="qa" key={quiz.i} style={{ marginTop: 24 }}>
        <h2>{x(question.prompt)}</h2>
        {question.options.map((option, k) => (
          <button
            className="opt"
            key={k}
            onClick={() => {
              const finished = pickAnswer(k)
              if (!finished) return
              // The result is kept now: in the account when signed in, on this device otherwise.
              const answers = [...quiz.answers]
              answers[quiz.i] = k
              save({ answers, u: [...finished.u], top: finished.top.map((r) => ({ id: r.id, p: r.p, dims: [...r.dims], shares: [...r.shares] })) })
              navigate('/results')
            }}
          >
            <b>{'ABC'[k]}</b>
            {x(option.label)}
          </button>
        ))}
      </div>
      {quiz.i > 0 && (
        <button className="ic" onClick={quizBack}>
          {t('back')}
        </button>
      )}
    </div>
  )
}
