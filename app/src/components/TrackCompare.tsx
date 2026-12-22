import { toMasterTrackId } from '../data/trackIds'
import { leaning, TRACK_PROFILES } from '../data/trackProfiles'
import { TRACKS } from '../data/tracks'
import type { MzKey } from '../lib/mzText'
import { useApp } from '../state/context'
import { useMz } from '../state/useMz'

const ROWS: readonly { key: MzKey; id: 'where' | 'team' | 'pace' | 'lean' | 'shifts' | 'challenge' }[] = [
  { key: 'cmpEnv', id: 'where' },
  { key: 'cmpTeam', id: 'team' },
  { key: 'cmpPace', id: 'pace' },
  { key: 'cmpLean', id: 'lean' },
  { key: 'cmpShifts', id: 'shifts' },
  { key: 'cmpChallenge', id: 'challenge' },
]

/** Side by side view of the three recommended tracks, filled only from the profile data and the track's own interest profile. */
export default function TrackCompare({ ids }: { ids: readonly string[] }) {
  const { x, trackName } = useApp()
  const { t } = useMz()

  const cell = (id: string, row: (typeof ROWS)[number]['id']): string => {
    const p = TRACK_PROFILES[toMasterTrackId(id)]
    if (row === 'lean') {
      const v = TRACKS.find((tr) => tr.id === id)?.v
      return v ? t(`lean${leaning(v)[0].toUpperCase()}${leaning(v).slice(1)}` as MzKey) : t('notStated')
    }
    if (!p) return t('notStated')
    if (row === 'challenge') return x(p.people_struggle)
    const pair = p.env[row]
    return pair ? x(pair) : t('notStated')
  }

  return (
    <section className="cmp" aria-label={t('compareCaption')}>
      <p className="cmp-lead">{t('compareLead')}</p>
      <table className="cmp-table">
        <caption className="sr">{t('compareCaption')}</caption>
        <thead>
          <tr>
            <th scope="col"><span className="sr">{t('cmpCorner')}</span></th>
            {ids.map((id) => <th key={id} scope="col">{trackName(id)}</th>)}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.id}>
              <th scope="row">{t(r.key)}</th>
              {ids.map((id) => <td key={id}>{cell(id, r.id)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cmp-cards">
        {ids.map((id) => (
          <article key={id} className="pn">
            <h3>{trackName(id)}</h3>
            <dl>
              {ROWS.map((r) => (
                <div key={r.id}>
                  <dt className="mu sm">{t(r.key)}</dt>
                  <dd>{cell(id, r.id)}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  )
}
