import { useNavigate } from 'react-router'
import Bar from '../components/Bar'
import { LAB_STEPS } from '../data/content'
import { useApp } from '../state/context'

export default function LabPlayer() {
  const { t, x, lab, labPick, labNext, labReset, setEnjoyed, setTid } = useApp()
  const navigate = useNavigate()

  // Step 3 (after the last question) is the result screen.
  if (lab.step >= LAB_STEPS.length) {
    const score = lab.answers.filter((a, i) => LAB_STEPS[i].options[a].correct).length
    return (
      <div className="wrap nar">
        <h1 style={{ fontSize: '2.4rem' }}>{score}/3 ✓</h1>
        <div className="pn">
          <h3>{t('eq')}</h3>
          {(
            [
              ['yes', 'Y'],
              ['sw', 'S'],
              ['no', 'N'],
            ] as const
          ).map(([label, value]) => (
            <button
              key={value}
              className={`chip${lab.enjoyed === value ? ' on' : ''}`}
              onClick={() => setEnjoyed(value)}
            >
              {t(label)}
            </button>
          ))}
        </div>
        <div className="row">
          <button
            className="btn"
            onClick={() => {
              setTid('net')
              navigate('/roadmap/net')
            }}
          >
            {t('sr')}
          </button>
          <button className="btn g" onClick={labReset}>
            {t('again')}
          </button>
        </div>
      </div>
    )
  }

  const step = LAB_STEPS[lab.step]
  const answer = lab.answers[lab.step]
  const answered = answer !== undefined
  return (
    <div className="wrap nar">
      <span className="tag">{t('ln')}</span>
      <div className="row" style={{ margin: '10px 0' }}>
        <span className="mu sm">{lab.step + 1}/3</span>
        <span style={{ flex: 1 }}>
          <Bar p={((lab.step + 1) / 3) * 100} />
        </span>
      </div>
      {step.terminal && <div className="term">{step.terminal}</div>}
      <div className="qa" key={lab.step}>
        <h2>{x(step.prompt)}</h2>
        {step.options.map((option, k) => (
          <button
            key={k}
            className={`opt ${answered ? (option.correct ? 'good' : answer === k ? 'bad' : '') : ''}`}
            disabled={answered}
            onClick={() => labPick(k)}
          >
            <b>{'ABC'[k]}</b>
            {x(option.label)}
          </button>
        ))}
      </div>
      {answered && (
        <>
          <div className="fb">{x(step.options[answer].feedback)}</div>
          <button className="btn" onClick={labNext}>
            {lab.step === 2 ? t('fin') : t('nx')}
          </button>
        </>
      )}
    </div>
  )
}
