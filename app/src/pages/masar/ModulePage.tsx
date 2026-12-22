import { Link, useParams } from 'react-router'
import { displayTrackName, moduleDone } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { CardRow } from '../../components/masar/parts'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

export default function ModulePage() {
  const { moduleId = '' } = useParams()
  const m = useMaster()
  const { completed } = useProgress()
  const mod = m.modules.get(moduleId)
  if (!mod) return <div className="pn">الوحدة دي مش موجودة. <Link to="/paths">ارجع للمسارات</Link></div>
  const owner = m.tracks.get(mod.owner_track)
  const done = moduleDone(m, mod.id, completed)
  return (
    <>
      <p className="sm"><Link to="/paths">المسارات</Link></p>
      <h1 style={{ fontSize: 'clamp(1.8rem,4.5vw,2.8rem)' }}>{mod.title}</h1>
      <p>وحدة مشتركة. {done ? 'خلصتها، وبتظهر متحققة في كل مسار بيستخدمها.' : 'التقدم فيها بيتسجل مرة واحدة وبيظهر في كل مسار بيستخدمها.'}</p>
      {owner && <p className="sm">المالك: <Link to={`/paths/${owner.id}`}>{displayTrackName(owner)}</Link></p>}
      <p className="sm">المسارات اللي بتستخدمها: {mod.used_by.map((id) => { const t = m.tracks.get(id); return <Link key={id} to={`/paths/${id}`} className="chip">{t ? displayTrackName(t) : id}</Link> })}</p>
      <SaveBanner />
      <ul className="mz-list pn">
        {mod.content_card_ids.map((id) => { const c = m.cards.get(id); return c ? <CardRow key={id} m={m} card={c} done={completed.has(id)} /> : null })}
      </ul>
    </>
  )
}
