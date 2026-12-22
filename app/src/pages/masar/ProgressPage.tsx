import { Link } from 'react-router'
import { displayTrackName, nextCard, trackProgress } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { useAuth } from '../../state/authContext'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

export default function ProgressPage() {
  const m = useMaster()
  const { user, displayName } = useAuth()
  const { completed, mode } = useProgress()
  const rows = m.master.tracks.map((t) => ({ t, p: trackProgress(m, t.id, completed), next: nextCard(m, t.id, completed) }))
  const started = rows.filter((r) => r.p.done > 0)
  return (
    <>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{user && displayName ? `أهلاً يا ${displayName}` : 'تقدمي'}</h1>
      <p className="mu">{mode === 'account' ? 'تقدمك محفوظ في حسابك.' : 'تقدمك محفوظ على الجهاز ده بس.'} خلصت {completed.size} كارت.</p>
      <SaveBanner />
      {started.length === 0 && <div className="pn">لسه ما بدأتش أي كارت. <Link to="/paths">اختار مسار</Link></div>}
      {started.map(({ t, p, next }) => (
        <div key={t.id} className="pn">
          <h3><Link to={`/paths/${t.id}`}>{displayTrackName(t)}</Link></h3>
          <div className="bar" aria-hidden="true"><i style={{ width: `${p.percent}%` }} /></div>
          <p className="sm">{p.done} من {p.total} ({p.percent}%) · {p.hoursDone} من {p.hoursTotal} ساعة</p>
          {next && <Link className="btn g" to={`/cards/${next}`}>الكارت الجاي</Link>}
        </div>
      ))}
    </>
  )
}
