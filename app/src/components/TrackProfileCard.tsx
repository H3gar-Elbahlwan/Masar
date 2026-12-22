import { TRACK_PROFILES } from '../data/trackProfiles'
import { toMasterTrackId } from '../data/trackIds'
import { useApp } from '../state/context'
import { useMz } from '../state/useMz'

/** The profile card of one recommended track. `trackId` is the quiz (M2) id; the profile is keyed by master id. */
export default function TrackProfileCard({ trackId }: { trackId: string }) {
  const { x } = useApp()
  const { t } = useMz()
  const p = TRACK_PROFILES[toMasterTrackId(trackId)]
  if (!p) return null
  return (
    <div className="prof" data-testid="track-profile">
      <p><b>{t('pWhat')}</b> {x(p.what_it_is)}</p>
      <p><b>{t('pEnv')}</b> {x(p.work_environment)}</p>
      <p><b>{t('pDay')}</b></p>
      <ul>{p.a_day.map((line, i) => <li key={i}>{x(line)}</li>)}</ul>
      <p><b>{t('pLove')}</b> {x(p.people_love)}</p>
      <p><b>{t('pStruggle')}</b> {x(p.people_struggle)}</p>
      <p className="mu sm">{t('profNote')}</p>
    </div>
  )
}
