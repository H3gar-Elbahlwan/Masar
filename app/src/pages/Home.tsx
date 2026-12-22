import { useNavigate } from 'react-router'
import Bar from '../components/Bar'
import RouteHero from '../components/RouteHero'
import { HOW_STEPS } from '../data/content'
import { TRACKS } from '../data/tracks'
import { useReveal } from '../lib/useReveal'
import { useApp } from '../state/context'
import { useMz } from '../state/useMz'

export default function Home() {
  const { t, x } = useApp()
  const mz = useMz()
  const navigate = useNavigate()
  const ref = useReveal()
  const byCoding = [...TRACKS].sort((a, b) => a.c - b.c)
  return (
    <div className="wrap" ref={ref}>
      <section className="hero">
        <div>
          <span className="tag">{t('tag')}</span>
          <h1>{t('h1')}</h1>
          <p className="lead">{t('lead')}</p>
          <div className="row">
            <button className="btn" onClick={() => navigate('/discover')}>
              {t('start')}
            </button>
            <button className="btn g" onClick={() => navigate('/explore')}>
              {t('exp')}
            </button>
          </div>
          <p className="sm mu">{t('opt')}</p>
        </div>
        <RouteHero />
      </section>
      <section data-r style={{ marginTop: 40 }}>
        <h2>{mz.t('startTitle')}</h2>
        <div className="mz-steps">
          <div className="pn">
            <span className="tag">01</span>
            <h3>{mz.t('step1t')}</h3>
            <p className="mu sm">{mz.t('step1d')}</p>
            <button className="btn" onClick={() => navigate('/paths')}>{mz.t('step1b')}</button>
          </div>
          <div className="pn">
            <span className="tag">02</span>
            <h3>{mz.t('step2t')}</h3>
            <p className="mu sm">{mz.t('step2d')}</p>
          </div>
          <div className="pn">
            <span className="tag">03</span>
            <h3>{mz.t('step3t')}</h3>
            <p className="mu sm">{mz.t('step3d')}</p>
            <button className="btn g" onClick={() => navigate('/account')}>{mz.t('step3b')}</button>
          </div>
        </div>
      </section>
      <section data-r style={{ marginTop: 50 }}>
        <h2>{t('nc')}</h2>
        <p className="mu">{t('nc2')}</p>
        {byCoding.map((track) => (
          <div className="cl" key={track.id}>
            <span>{x(track.n)}</span>
            <Bar p={track.c} />
            <b className="sm">{track.c}%</b>
          </div>
        ))}
      </section>
      <section data-r style={{ marginTop: 40 }}>
        <h2>{t('how')}</h2>
        <div className="g2">
          {HOW_STEPS.map((step, i) => (
            <div className="pn" key={i}>
              <span className="tag">0{i + 1}</span>
              <h3>{x([step[0], step[1]])}</h3>
              <p className="mu sm">{x([step[2], step[3]])}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
