import { GOVERNORATES, OPP_TYPES } from '../data/content'
import { daysLeft, daysLeftLabel, openOpportunities } from '../lib/opportunities'
import { useApp } from '../state/context'

export default function Opportunities() {
  const { t, x, opp, setOpp, trackName, opportunities, today } = useApp()
  const query = opp.q.toLowerCase()
  const list = openOpportunities(opportunities, today).filter(
    (o) =>
      (opp.ty === 'all' || o.type === opp.ty) &&
      (opp.gov === 'all' || o.gov === 'all' || o.gov === opp.gov) &&
      (!query || x(o.title).toLowerCase().includes(query)),
  )
  return (
    <div className="wrap">
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{t('opp')}</h1>
      <div className="row">
        <input
          type="text"
          placeholder={t('sch')}
          aria-label={t('sch')}
          value={opp.q}
          onChange={(e) => setOpp({ q: e.target.value })}
        />
        <select value={opp.gov} onChange={(e) => setOpp({ gov: e.target.value })}>
          {Object.keys(GOVERNORATES).map((g) => (
            <option key={g} value={g}>
              {x(GOVERNORATES[g])}
            </option>
          ))}
        </select>
      </div>
      <div className="row" style={{ margin: '12px 0' }}>
        {Object.keys(OPP_TYPES).map((k) => (
          <button
            key={k}
            className={`chip${opp.ty === k ? ' on' : ''}`}
            onClick={() => setOpp({ ty: k })}
          >
            {x(OPP_TYPES[k])}
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="mu">—</p>}
      {list.map((o) => {
        const days = daysLeft(o.deadline, today)
        return (
          <div className="pn" key={o.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3>{x(o.title)}</h3>
              <span
                className="chip"
                style={days <= 7 ? { borderColor: 'var(--co)', color: 'var(--co)' } : undefined}
              >
                {daysLeftLabel(days, t)}
              </span>
            </div>
            <span className="mu sm">
              {x(o.org)} · {x(GOVERNORATES[o.gov])} ·{' '}
            </span>
            <span className="chip">{x(OPP_TYPES[o.type])}</span>
            <span className="chip">{trackName(o.track)}</span>
          </div>
        )
      })}
      <p className="note">{t('smp')}</p>
    </div>
  )
}
