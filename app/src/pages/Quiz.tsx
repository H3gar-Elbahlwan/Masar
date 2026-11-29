import { useNavigate } from 'react-router'
import Bar from '../components/Bar'
import { QUESTIONS } from '../data/content'
import { useApp } from '../state/context'

export default function Quiz() {
  const { t, x, quiz, pickAnswer, quizBack } = useApp()
  const navigate = useNavigate()
  const question = QUESTIONS[quiz.i]
  const total = QUESTIONS.length
  return (
    <div className="wrap nar">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="mu sm">
          {t('q')} {quiz.i + 1}/{total}
        </span>
        <span className="sm mu">{t('opt')}</span>
      </div>
      <Bar p={((quiz.i + 1) / total) * 100} />
      <div className="qa" key={quiz.i} style={{ marginTop: 24 }}>
        <h2>{x(question.prompt)}</h2>
        {question.options.map((option, k) => (
          <button
            className="opt"
            key={k}
            onClick={() => {
              if (pickAnswer(k)) navigate('/results')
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
