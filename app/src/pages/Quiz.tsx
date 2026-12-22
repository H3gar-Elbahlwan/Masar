import { useState } from 'react'
import { useNavigate } from 'react-router'
import Bar from '../components/Bar'
import { QUESTIONS } from '../data/content'
import { latestResult } from '../lib/resultModel'
import { useApp } from '../state/context'
import { useMz } from '../state/useMz'
import { useSavedResult } from '../state/useSavedResult'

export default function Quiz() {
  const { t, x, quiz, pickAnswer, quizBack, result, trackName } = useApp()
  const navigate = useNavigate()
  const mz = useMz()
  const { save, saved } = useSavedResult()
  const [started, setStarted] = useState(false)
  const question = QUESTIONS[quiz.i]
  const total = QUESTIONS.length
  // The same saved result the dashboard and the results page read, so the three screens cannot disagree.
  const done = latestResult(result, saved)
  // A returning student sees her result, not an empty test. Only "Retake" starts again from question one.
  if (!started && quiz.i === 0 && quiz.answers.length === 0 && done)
    return (
      <div className="wrap nar">
        <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{mz.t('passionTitle')}</h1>
        <div className="pn">
          <h2 style={{ fontSize: '1.2rem' }}>{t('qDoneTitle')}</h2>
          <p>{t('qDoneBody')}</p>
          <ul className="done-list">
            {(done.s2?.status === 'done' ? done.top.slice(0, 1) : done.top).map((rec) => (
              <li key={rec.id}>
                <span>{trackName(rec.id)}</span>
                <b>
                  {rec.p}% <span className="mu sm">{t('mt')}</span>
                </b>
              </li>
            ))}
          </ul>
          <p className="row">
            <button className="btn" onClick={() => navigate('/results')}>{t('qDoneSee')}</button>
            <button className="btn g" onClick={() => setStarted(true)}>{t('qDoneRetake')}</button>
          </p>
        </div>
      </div>
    )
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
            <b>{'ABCD'[k]}</b>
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
