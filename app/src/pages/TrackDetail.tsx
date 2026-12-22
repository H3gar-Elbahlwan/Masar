import { Link, useNavigate, useParams } from 'react-router'
import Bar from '../components/Bar'
import { DIFF, STAGES } from '../data/content'
import { toMasterTrackId } from '../data/trackIds'
import { CATEGORIES, TRACKS } from '../data/tracks'
import { useSyncTrack } from '../lib/useSyncTrack'
import { useApp } from '../state/context'
import NotFound from './NotFound'

export default function TrackDetail() {
  const { trackId } = useParams()
  const { t, x, lang, setTid } = useApp()
  const navigate = useNavigate()
  useSyncTrack(trackId)
  const track = TRACKS.find((o) => o.id === trackId)
  if (!track) return <NotFound />
  const category = CATEGORIES.find((c) => c.id === track.cat)
  return (
    <div className="wrap">
      <button className="ic" onClick={() => navigate('/explore')}>
        {lang === 'ar' ? '→' : '←'} {t('back')}
      </button>
      {category && <span className="tag">{x(category.n)}</span>}
      <h1>{x(track.n)}</h1>
      <p className="lead">{x(track.d)}</p>
      <div className="g2">
        <div className="pn mz-stat-card">
          <span className="mu sm">{t('lv')}</span>
          <p className="stat">{x(DIFF[track.df])}</p>
        </div>
        <div className="pn mz-stat-card">
          <span className="mu sm">{t('du')}</span>
          <p className="stat">
            ~{track.wk} {t('wk')}
          </p>
        </div>
      </div>
      <div className="pn">
        <span className="mu sm">
          {track.c}% {t('cod')}
        </span>
        <Bar p={track.c} />
      </div>
      <h2>{t('sk')}</h2>
      <div>
        {track.sk.map((skill) => (
          <span className="chip" key={skill}>
            {skill}
          </span>
        ))}
      </div>
      <h2>{t('lp')}</h2>
      {STAGES.map((stage, i) => (
        <div className="task" style={{ cursor: 'default' }} key={i}>
          <span className="num tag">0{i + 1}</span>
          <span>{x(stage)}</span>
        </div>
      ))}
      <div className="row" style={{ marginTop: 22 }}>
        <Link
          className="btn"
          to={`/paths/${toMasterTrackId(track.id)}`}
          onClick={() => setTid(track.id)}
        >
          {t('paths')}
        </Link>
      </div>
    </div>
  )
}
