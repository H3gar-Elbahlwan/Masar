import { Navigate, useNavigate } from 'react-router'
import Bar from '../components/Bar'
import RadarChart from '../components/RadarChart'
import { DN } from '../data/content'
import { useApp } from '../state/context'

export default function Results() {
  const { t, x, result, trackName, setTid } = useApp()
  const navigate = useNavigate()
  if (!result) return <Navigate to="/discover" replace />

  // The explanation is built here from stored dimension codes, so it follows the current language (D2).
  const why = (dims: readonly number[]) => t('why', { a: x(DN[dims[0]]), b: x(DN[dims[1]]) })

  return (
    <div className="wrap nar">
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{t('top3')}</h1>
      {result.top.map((rec, i) => (
        <div className="pn" key={rec.id}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h3>
              <span className="num" style={{ color: 'var(--brt)' }}>
                0{i + 1}
              </span>{' '}
              {trackName(rec.id)}
            </h3>
            <b>
              {rec.p}% <span className="mu sm">{t('mt')}</span>
            </b>
          </div>
          <Bar p={rec.p} />
          <p className="mu sm">{why(rec.dims)}</p>
          <button
            className="btn g"
            onClick={() => {
              setTid(rec.id)
              navigate(`/tracks/${rec.id}`)
            }}
          >
            {t('open')}
          </button>
        </div>
      ))}
      <div className="pn">
        <h3>{t('prof')}</h3>
        <RadarChart values={result.u} />
      </div>
      <p className="note">{t('note')}</p>
      <button className="btn g" onClick={() => navigate('/discover')}>
        {t('again')}
      </button>
    </div>
  )
}
