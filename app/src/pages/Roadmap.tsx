import { useNavigate, useParams } from 'react-router'
import Bar from '../components/Bar'
import { STAGES, TASKS, TASK_META } from '../data/content'
import { TRACKS } from '../data/tracks'
import { useSyncTrack } from '../lib/useSyncTrack'
import { useApp } from '../state/context'
import NotFound from './NotFound'

export default function Roadmap() {
  const { trackId } = useParams()
  const { t, x, tid, setTid, done, toggleTask, trackName } = useApp()
  const navigate = useNavigate()
  useSyncTrack(trackId)
  const id = trackId ?? tid
  if (!TRACKS.some((track) => track.id === id)) return <NotFound />

  const completed = [0, 1, 2]
    .flatMap((s) => [0, 1].map((i) => done[`${id}${s}${i}`]))
    .filter(Boolean).length

  return (
    <div className="wrap nar">
      <div className="row">
        {TRACKS.map((track) => (
          <button
            key={track.id}
            className={`chip${track.id === id ? ' on' : ''}`}
            onClick={() => {
              setTid(track.id)
              navigate(`/roadmap/${track.id}`)
            }}
          >
            {x(track.n)}
          </button>
        ))}
      </div>
      <h1 style={{ fontSize: '2.2rem' }}>{trackName(id)}</h1>
      <div className="row">
        <span className="mu sm">{completed}/6</span>
        <span style={{ flex: 1 }}>
          <Bar p={(completed / 6) * 100} />
        </span>
      </div>
      <p className="note">{t('rmNote')}</p>
      {STAGES.map((stage, si) => (
        <div className="pn" key={si}>
          <h3>
            {si + 1}. {x(stage)}
          </h3>
          {TASKS[si].map((task, i) => {
            const meta = TASK_META[si * 2 + i]
            const isDone = Boolean(done[`${id}${si}${i}`])
            const toggle = () => toggleTask(id, si, i)
            return (
              <div
                key={i}
                role="checkbox"
                aria-checked={isDone}
                tabIndex={0}
                className={`task${isDone ? ' done' : ''}`}
                onClick={toggle}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault()
                    toggle()
                  }
                }}
              >
                <span className="ck">{isDone ? '✓' : ''}</span>
                <span className="t" style={{ flex: 1 }}>
                  {x(task).replace('{n}', trackName(id))}
                  <br />
                  <span className="mu sm">
                    {x([meta[0], meta[1]])} · {t('minutes', { count: meta[2] })}
                  </span>
                </span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
