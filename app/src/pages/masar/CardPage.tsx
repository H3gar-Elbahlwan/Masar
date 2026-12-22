import { Link, useParams } from 'react-router'
import { displayTrackName } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import CardView from '../../components/masar/CardView'
import { useMz } from '../../state/useMz'
import SaveBanner from './SaveBanner'

export default function CardPage() {
  const { cardId = '' } = useParams()
  const m = useMaster()
  const { t, lang } = useMz()
  const card = m.cards.get(cardId)
  if (!card) return <div className="pn">{t('notFoundCard')} <Link to="/paths">{t('errBack')}</Link></div>
  const tr = m.tracks.get(card.track)
  const mod = card.kind === 'shared_reference' ? m.modules.get(card.shared_module ?? m.refToModule.get(card.id) ?? '') : undefined
  return (
    <>
      <p className="sm"><Link to="/paths">{t('paths')}</Link>{tr && <> / <Link to={`/paths/${tr.id}`} dir="auto">{displayTrackName(tr, lang)}</Link></>}</p>
      <SaveBanner />
      {mod && <div className="mz-note">{t('sharedRef')} <Link to={`/modules/${mod.id}`} dir="auto">{mod.title}</Link>. {t('sharedRefTail')}</div>}
      <CardView card={card} />
    </>
  )
}
