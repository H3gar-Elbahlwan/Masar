import { Link } from 'react-router'
import { displayTrackName, nextCard, trackProgress } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { useAuth } from '../../state/authContext'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

export default function ProgressPage() {
  const m = useMaster()
  const { t, lang } = useMz()
  const { user, displayName } = useAuth()
  const { completed, mode } = useProgress()
  const started = m.master.tracks.map((tr) => ({ tr, p: trackProgress(m, tr.id, completed), next: nextCard(m, tr.id, completed) })).filter((r) => r.p.done > 0)
  return (
    <>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{user && displayName ? t('hi', { name: displayName }) : t('dashTitle')}</h1>
      <p className="mu">{mode === 'account' ? t('savedAccount') : t('savedDevice')} {t('finishedN', { n: completed.size })}</p>
      <SaveBanner />
      <p><Link className="btn g" to="/opportunities">{t('radarLink')}</Link></p>
      {started.length === 0 && <div className="pn">{t('nothingYet')} <Link to="/paths">{t('pickPath')}</Link></div>}
      {started.map(({ tr, p, next }) => (
        <div key={tr.id} className="pn">
          <h3><Link to={`/paths/${tr.id}`} dir="auto">{displayTrackName(tr, lang)}</Link></h3>
          <div className="bar" aria-hidden="true">{p.percent > 0 && <i style={{ width: `${p.percent}%`, animation: 'none' }} />}</div>
          <p className="sm"><bdi>{t('ofTotal', { done: p.done, total: p.total, pct: p.percent })}</bdi> · {t('hoursOf', { a: p.hoursDone, b: p.hoursTotal })}</p>
          {next && <Link className="btn g" to={`/cards/${next}`}>{t('nextCard')}</Link>}
        </div>
      ))}
    </>
  )
}
