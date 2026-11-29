import { useNavigate } from 'react-router'
import Bar from '../components/Bar'
import { CATEGORIES, TRACKS } from '../data/tracks'
import { useApp } from '../state/context'

export default function Explore() {
  const { t, x, lang, setTid } = useApp()
  const navigate = useNavigate()
  const open = (id: string) => {
    setTid(id)
    navigate(`/tracks/${id}`)
  }
  const categoryName = (id: string) => {
    const category = CATEGORIES.find((c) => c.id === id)
    return category ? x(category.n) : id
  }
  return (
    <div className="wrap">
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{t('exp')}</h1>
      <p className="lead">{t('nc2')}</p>
      {TRACKS.map((track, i) => (
        <button className="trow" key={track.id} onClick={() => open(track.id)}>
          <span className="num">{String(i + 1).padStart(2, '0')}</span>
          <span>
            <h3>{x(track.n)}</h3>
            <span className="mu sm">
              {categoryName(track.cat)} · {x(track.d)}
            </span>
          </span>
          <span className="row" style={{ flexWrap: 'nowrap' }}>
            <span style={{ flex: 1, minWidth: 60 }}>
              <Bar p={track.c} />
            </span>
            <b className="sm">{track.c}%</b>
          </span>
          <span>{lang === 'ar' ? '←' : '→'}</span>
        </button>
      ))}
    </div>
  )
}
