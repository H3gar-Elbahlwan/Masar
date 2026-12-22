import { Link } from 'react-router'
import { displayCounts, isVisibleSource, pathCardCount, trackLabel, trackProgress, trackSubtitle } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

export default function PathsList() {
  const m = useMaster()
  const { t, lang } = useMz()
  const { completed } = useProgress()
  const c = displayCounts(m)
  // Rejected and unreachable sources are not counted in a number the visitor reads.
  const visibleSources = [...m.sources.values()].filter(isVisibleSource).length
  return (
    <>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{t('paths')}</h1>
      <p className="mu">{t('pathsSummary', { tracks: c.tracks, cards: c.cards, sources: visibleSources, modules: c.sharedModules, gaps: c.gaps })}</p>
      <SaveBanner />
      <div className="mz-grid">
        {m.master.tracks.map((tr) => {
          const p = trackProgress(m, tr.id, completed)
          return (
            <Link key={tr.id} to={`/paths/${tr.id}`} className="pn mz-tile">
              <h2 dir="auto">{trackLabel(tr)}</h2>
              {lang === 'ar' && trackSubtitle(tr) && <span className="mz-sub" dir="auto">{trackSubtitle(tr)}</span>}
              <span className="mu sm">{t('pathMeta', { cards: pathCardCount(m, tr.id), phases: tr.phases.length })}</span>
              <div className="bar" aria-hidden="true">{p.percent > 0 && <i style={{ width: `${p.percent}%`, animation: 'none' }} />}</div>
              <span className="sm"><bdi>{t('ofTotal', { done: p.done, total: p.total, pct: p.percent })}</bdi></span>
            </Link>
          )
        })}
      </div>
    </>
  )
}
