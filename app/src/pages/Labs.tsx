import { useNavigate } from 'react-router'
import { useApp } from '../state/context'

/** Lab catalog. Only the Networking lab exists in the prototype; the others are placeholders. */
export default function Labs() {
  const { t, trackName, labReset } = useApp()
  const navigate = useNavigate()
  return (
    <div className="wrap">
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{t('lt')}</h1>
      <p className="lead">{t('ld')}</p>
      <div className="g2">
        <div className="pn">
          <span className="tag">{trackName('net')}</span>
          <h3>{t('ln')}</h3>
          <p className="mu sm">{t('labMeta', { count: 3, min: 10 })}</p>
          <button
            className="btn"
            onClick={() => {
              labReset()
              navigate('/labs/networking')
            }}
          >
            {t('try')}
          </button>
        </div>
        {['soc', 'data'].map((id) => (
          <div className="pn" style={{ opacity: 0.55 }} key={id}>
            <span className="tag">{trackName(id)}</span>
            <h3>—</h3>
            <button className="btn" disabled>
              {t('soon')}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
