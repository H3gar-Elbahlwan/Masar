import { Link, useParams } from 'react-router'
import { displayTrackName } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import CardView from '../../components/masar/CardView'
import SaveBanner from './SaveBanner'

export default function CardPage() {
  const { cardId = '' } = useParams()
  const m = useMaster()
  const card = m.cards.get(cardId)
  if (!card) return <div className="pn">الكارت ده مش موجود. <Link to="/paths">ارجع للمسارات</Link></div>
  const t = m.tracks.get(card.track)
  const mod = card.kind === 'shared_reference' ? m.modules.get(card.shared_module ?? m.refToModule.get(card.id) ?? '') : undefined
  return (
    <>
      <p className="sm"><Link to="/paths">المسارات</Link>{t && <> / <Link to={`/paths/${t.id}`}>{displayTrackName(t)}</Link></>}</p>
      <SaveBanner />
      {mod && <div className="mz-note">الكارت ده مرجع للوحدة المشتركة <Link to={`/modules/${mod.id}`}>{mod.title}</Link>. التقدم بيتسجل هناك مرة واحدة.</div>}
      <CardView card={card} />
    </>
  )
}
