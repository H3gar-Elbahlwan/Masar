import { Link } from 'react-router'
import { displayCounts, displayTrackName, trackProgress } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

export default function PathsList() {
  const m = useMaster()
  const { t, lang } = useMz()
  const { completed } = useProgress()
  const c = displayCounts(m)
  const counts = m.master.counts as Record<string, { cards: number }>
  return (
    <>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{t('paths')}</h1>
      <p className="mu">{t('pathsSummary', { tracks: c.tracks, cards: c.cards, sources: c.sources, modules: c.sharedModules, gaps: c.gaps })}</p>
      <SaveBanner />
      <div className="mz-grid">
        {m.master.tracks.map((tr) => {
          const p = trackProgress(m, tr.id, completed)
          return (
            <Link key={tr.id} to={`/paths/${tr.id}`} className="pn mz-tile">
              <h3 dir="auto">{displayTrackName(tr, lang)}</h3>
              <span className="mu sm">{t('pathMeta', { cards: counts[tr.id]?.cards ?? tr.cards.length, phases: tr.phases.length })}</span>
              <div className="bar" aria-hidden="true">{p.percent > 0 && <i style={{ width: `${p.percent}%`, animation: 'none' }} />}</div>
              <span className="sm"><bdi>{t('ofTotal', { done: p.done, total: p.total, pct: p.percent })}</bdi></span>
            </Link>
          )
        })}
      </div>
    </>
  )
}
