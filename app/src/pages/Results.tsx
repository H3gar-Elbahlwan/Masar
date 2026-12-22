import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import Bar from '../components/Bar'
import RadarChart from '../components/RadarChart'
import TrackCompare from '../components/TrackCompare'
import TrackProfileCard from '../components/TrackProfileCard'
import { DN } from '../data/content'
import { latestResult } from '../lib/resultModel'
import { scoreStage2 } from '../lib/stage2'
import { useApp } from '../state/context'
import { useMz } from '../state/useMz'
import { useSavedResult } from '../state/useSavedResult'

export default function Results() {
  const { t, x, result, trackName, setTid } = useApp()
  const navigate = useNavigate()
  const mz = useMz()
  const { saved } = useSavedResult()
  // Declining stage 2 hides the offer for this visit; the results page is not blocked by it.
  const [offer, setOffer] = useState(true)

  // The result kept in the account (or on this device) is shown when the visit starts fresh,
  // instead of silently sending the student back to the first question.
  const current = latestResult(result, saved)
  if (!current) return <Navigate to="/discover" replace />

  const ids = current.top.map((rec) => rec.id)
  const s2 = current.s2 ?? null
  // Stage 2 settles on one track. The fit index shown is still stage 1's, never the stage-2 points.
  const tally = s2?.status === 'done' ? scoreStage2(current.top, s2.answers) : null
  const winner = tally?.winner ?? null
  // Narrowed: the winner is the result, and the other two are listed under it, clearly secondary.
  const shown = winner ? [winner] : ids
  const byId = new Map(current.top.map((rec) => [rec.id, rec]))

  // The explanation is built from the stored contributions, so it follows the current language (D2)
  // and names the dimensions that actually carried this match, with their own share of it.
  // The student's six scores on 0..100, and a track's O*NET weights, shown beside each contribution.
  // The three dimensions that carried the match, named, against the weights O*NET gives this occupation.
  const why = (rec: (typeof current.top)[number]) =>
    t('why', { d1: x(DN[rec.dims[0]]), d2: x(DN[rec.dims[1]]), d3: x(DN[rec.dims[2]]) })
  const open = (id: string) => {
    setTid(id)
    navigate(`/tracks/${id}`)
  }

  return (
    <div className="wrap nar">
      {/* Narrowed, the page is showing one path, so the title says one path. */}
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>
        {mz.t(winner ? 'passionClosestTitle' : 'passionResultsTitle')}
      </h1>
      {/* No positive similarity anywhere in the catalog: say so plainly instead of letting three 0% cards
          imply a fit that is not there. The threshold is the engine's own zero, not a chosen number. */}
      {!winner && current.top[0]?.p === 0 && <p className="mu">{t('noCloseMatch')}</p>}
      {winner && <p className="s2-verdict">{t('s2Closest')}</p>}
      {shown.map((id, i) => {
        const rec = byId.get(id)
        if (!rec) return null
        return (
          <div className="pn" key={rec.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3>
                <span className="num" style={{ color: 'var(--brt)' }}>
                  0{i + 1}
                </span>{' '}
                {trackName(rec.id)}
              </h3>
              <b>
                {rec.p}% <span className="mu sm">{t('mt')}</span>
              </b>
            </div>
            <Bar p={rec.p} />
            <p className="mu sm">{why(rec)}</p>
            <p className="mu sm">{t('contribLabel')}</p>
            <p className="mu sm">{t('contribNote')}</p>
            <ul className="contrib">
              {[0, 1, 2, 3, 4, 5]
                .sort((a, b) => (rec.shares[b] ?? 0) - (rec.shares[a] ?? 0) || a - b)
                .map((dim) => (
                  <li key={dim} className={rec.dims.includes(dim) ? undefined : 'minor'}>
                    <span>
                      {x(DN[dim])}{' '}
                      <em className="mu">
                        {/* The share is what this interest carries of the match; the engine's two centred
                            factors multiply to it, and showing them raw would not read as a product. */}
                      </em>
                    </span>
                    <span className="contrib-bar">
                      <i style={{ width: `${Math.min(100, rec.shares[dim] ?? 0)}%` }} />
                    </span>
                    <b>{rec.shares[dim] ?? 0}%</b>
                  </li>
                ))}
            </ul>
            <TrackProfileCard trackId={rec.id} />
            <button className="btn g" onClick={() => open(rec.id)}>
              {t('open')}
            </button>
          </div>
        )
      })}
      {/* Stage 2 is offered after the three are shown, and never forced. */}
      {!s2 && offer && (
        <div className="pn">
          <h3>{t('s2Title')}</h3>
          <p>{t('s2Body')}</p>
          <p className="mu sm">{t('s2Footer')}</p>
          <p className="row">
            <button className="btn" onClick={() => navigate('/results/narrow')}>
              {t('s2Primary')}
            </button>
            <button className="btn g" onClick={() => setOffer(false)}>
              {t('s2Secondary')}
            </button>
          </p>
        </div>
      )}
      {/* A narrowing that was started and left is picked up again from here, never restarted. */}
      {s2 && s2.status !== 'done' && (
        <div className="pn">
          <p>{t('s2Saved')}</p>
          <button className="btn" onClick={() => navigate('/results/narrow')}>
            {t('s2Primary')}
          </button>
        </div>
      )}
      {/* Narrowed, the result is one path: the three-way comparison belongs to the stage-1 view. */}
      {!winner && <TrackCompare ids={ids} />}
      <div className="pn">
        <h3>{t('prof')}</h3>
        <RadarChart values={current.u} />
      </div>
      <p className="note">{t('note')}</p>
      <button className="btn g" onClick={() => navigate('/discover')}>
        {t('again')}
      </button>
    </div>
  )
}
