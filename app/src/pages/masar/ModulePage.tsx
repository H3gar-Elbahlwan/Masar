import { Link, useParams } from 'react-router'
import { displayTrackName, moduleDone } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { CardRow } from '../../components/masar/parts'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

export default function ModulePage() {
  const { moduleId = '' } = useParams()
  const m = useMaster()
  const { t, lang } = useMz()
  const { completed } = useProgress()
  const mod = m.modules.get(moduleId)
  if (!mod) return <div className="pn">{t('notFoundModule')} <Link to="/paths">{t('errBack')}</Link></div>
  const owner = m.tracks.get(mod.owner_track)
  return (
    <>
      <p className="sm"><Link to="/paths">{t('paths')}</Link></p>
      <h1 style={{ fontSize: 'clamp(1.8rem,4.5vw,2.8rem)' }} dir="auto">{mod.title}</h1>
      <p>{t('moduleIntro')} {moduleDone(m, mod.id, completed) ? t('moduleDone') : t('moduleOpen')}</p>
      {owner && <p className="sm">{t('owner')}: <Link to={`/paths/${owner.id}`} dir="auto">{displayTrackName(owner, lang)}</Link></p>}
      <p className="sm">{t('usedBy')}: {mod.used_by.map((id) => { const x = m.tracks.get(id); return <Link key={id} to={`/paths/${id}`} className="chip" dir="auto">{x ? displayTrackName(x, lang) : id}</Link> })}</p>
      <SaveBanner />
      <ol className="mz-road pn">
        {mod.content_card_ids.map((id) => { const c = m.cards.get(id); return c ? <CardRow key={id} m={m} card={c} done={completed.has(id)} /> : null })}
      </ol>
    </>
  )
}
