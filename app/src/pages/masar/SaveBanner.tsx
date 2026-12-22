import { Link } from 'react-router'
import { accountsEnabled } from '../../lib/supabase'
import { useAuth } from '../../state/authContext'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'

/** Appears once there is something to save (first finished card) and the student has no account. */
export default function SaveBanner() {
  const { t } = useMz()
  const { user } = useAuth()
  const { rows, syncError } = useProgress()
  if (syncError) return <div className="mz-note" role="alert">{t('syncError')}</div>
  if (user || ![...rows.values()].some((r) => r.done)) return null
  return (
    <div className="mz-note" role="status">
      {accountsEnabled ? <>{t('banner')} <Link to="/account">{t('bannerLink')}</Link> {t('bannerTail')}</> : <>{t('banner')} {t('bannerOff')}</>}
    </div>
  )
}
