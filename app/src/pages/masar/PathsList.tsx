import { Link } from 'react-router'
import { displayCounts, displayTrackName, trackProgress } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

export default function PathsList() {
  const m = useMaster()
  const { completed } = useProgress()
  const c = displayCounts(m)
  const counts = m.master.counts as Record<string, { cards: number }>
  return (
    <>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>المسارات</h1>
      <p className="mu">{c.tracks} مسار، {c.cards} كارت، {c.sources} مصدر، {c.sharedModules} وحدات مشتركة. الرقم {c.gaps} ده عدد سجلات الفجوات، مش عدد الكروت اللي فيها فجوة.</p>
      <SaveBanner />
      <div className="mz-grid">
        {m.master.tracks.map((t) => {
          const p = trackProgress(m, t.id, completed)
          return (
            <Link key={t.id} to={`/paths/${t.id}`} className="pn mz-tile">
              <h3>{displayTrackName(t)}</h3>
              <span className="mu sm">{counts[t.id]?.cards ?? t.cards.length} كارت · {t.phases.length} مرحلة</span>
              <div className="bar" aria-hidden="true"><i style={{ width: `${p.percent}%` }} /></div>
              <span className="sm">{p.done} من {p.total} ({p.percent}%)</span>
            </Link>
          )
        })}
      </div>
    </>
  )
}
