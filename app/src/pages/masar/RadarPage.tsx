import { useMemo, useState } from 'react'
import OpportunityDetails from '../../components/masar/OpportunityDetails'
import { displayTrackName } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import seed from '../../data/radar/opportunities.seed.json'
import { daysLeft, deadlineState, DEFAULT_FILTERS, filterOpportunities, fitsTrack, isStale, knownTrack, MODES, todayISO, validateOpportunities, type DeadlineFilter, type Filters, type OppType } from '../../lib/radar'
import type { MzKey } from '../../lib/mzText'
import { useApp } from '../../state/context'
import { useMz } from '../../state/useMz'
import { useSaved } from '../../state/useSaved'

const TYPE_KEY: Record<OppType, MzKey> = { internship: 'tInternship', scholarship: 'tScholarship', program: 'tProgram' }

export default function RadarPage() {
  const m = useMaster()
  const { t, lang } = useMz()
  const app = useApp()
  const today = useMemo(() => todayISO(), [])
  const { valid, errors } = useMemo(() => {
    const r = validateOpportunities((seed as { items: unknown[] }).items, new Set(m.tracks.keys()), today)
    if (r.errors.length) console.warn('Radar items hidden:', r.errors)
    return r
  }, [m, today])
  const ids = useMemo(() => new Set(valid.map((o) => o.id)), [valid])
  const isKnown = useMemo(() => (id: string) => ids.has(id), [ids])
  const { saved, toggle, mode, error } = useSaved(isKnown)
  const [f, setF] = useState<Filters>(DEFAULT_FILTERS)
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((x) => ({ ...x, [k]: v }))

  const fit = knownTrack({ tid: app.tid, tidChosen: app.tidChosen, quizTop: app.result?.top[0]?.id }, new Set(m.tracks.keys()))
  const countries = [...new Set(valid.map((o) => o.country))].sort()
  const list = filterOpportunities(valid, f, saved, today, fit)
  const trackName = (id: string) => { const tr = m.tracks.get(id); return tr ? displayTrackName(tr, lang) : id }

  return (
    <>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{t('radarTitle')}</h1>
      <p className="mu">{t('radarLead')}</p>
      <p className="mu sm">{mode === 'account' ? t('savedAccount2') : t('savedDevice2')}</p>
      {error && <div className="mz-note" role="alert">{t('syncError')}</div>}
      {errors.length > 0 && <div className="mz-note">{t('rDropped', { n: errors.length })}</div>}

      {valid.length === 0 ? (
        <div className="pn" data-testid="radar-empty">
          <h3>{t('rEmptyTitle')}</h3>
          <p>{t('rEmptyBody')}</p>
          <p className="mu sm">{t('rUpdate')}</p>
        </div>
      ) : (
        <>
          <form className="mz-filters" role="search" onSubmit={(e) => e.preventDefault()}>
            <label>{t('searchLabel')}<input type="search" value={f.q} placeholder={t('searchPh')} onChange={(e) => set('q', e.target.value)} /></label>
            <label>{t('fTrack')}<select value={f.track} onChange={(e) => set('track', e.target.value)}><option value="">{t('fAll')}</option>{[...m.tracks.keys()].map((id) => <option key={id} value={id}>{trackName(id)}</option>)}</select></label>
            <label>{t('fCountry')}<select value={f.country} onChange={(e) => set('country', e.target.value)}><option value="">{t('fAll')}</option>{countries.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
            <label>{t('fType')}<select value={f.type} onChange={(e) => set('type', e.target.value)}><option value="">{t('fAll')}</option>{(Object.keys(TYPE_KEY) as OppType[]).map((x) => <option key={x} value={x}>{t(TYPE_KEY[x])}</option>)}</select></label>
            <label>{t('fMode')}<select value={f.mode} onChange={(e) => set('mode', e.target.value)}><option value="">{t('fAll')}</option>{MODES.map((x) => <option key={x} value={x}>{t(`mode_${x}` as MzKey)}</option>)}</select></label>
            <label>{t('fDeadline')}<select value={f.deadline} onChange={(e) => set('deadline', e.target.value as DeadlineFilter)}><option value="open">{t('dOpen')}</option><option value="d30">{t('d30')}</option><option value="none">{t('dNone')}</option><option value="closed">{t('dClosed')}</option><option value="all">{t('fAll')}</option></select></label>
            <label className="row"><input type="checkbox" checked={f.savedOnly} onChange={(e) => set('savedOnly', e.target.checked)} /> {t('savedOnly')}</label>
            <button type="button" className="btn g mz-btn" onClick={() => setF(DEFAULT_FILTERS)}>{t('reset')}</button>
          </form>
          <p className="mu sm" role="status" aria-live="polite">{t('rShown', { n: list.length })}</p>
          <ul className="mz-list">
            {list.map((o) => {
              const st = deadlineState(o, today)
              const isSaved = saved.has(o.id)
              return (
                <li key={o.id} className="pn">
                  <div className="row"><span className="mz-badge" style={{ background: 'var(--mz-partial)' }}>{t(TYPE_KEY[o.type])}</span><span className="mu sm" dir="auto">{o.country}</span>{fitsTrack(o, fit) && <span className="mz-badge" style={{ background: 'var(--mz-verified)' }}>{t('fit')}</span>}</div>
                  <h3 dir="auto">{o.title}</h3>
                  <p className="mu" dir="auto">{o.organization}</p>
                  <p className="sm">{st === 'none' ? t('noDeadline') : st === 'closed' ? t('closedOn', { d: o.deadline ?? '' }) : <><bdi>{o.deadline}</bdi> · {t('daysLeft', { n: daysLeft(o, today) ?? 0 })}</>}</p>
                  {o.tracks.length > 0 && <p className="sm">{o.tracks.map((id) => <span key={id} className="chip" dir="auto">{trackName(id)}</span>)}</p>}
                  <p className="mu sm">{t('lastChecked', { d: o.last_checked })}{isStale(o, today) ? ` · ${t('stale')}` : ''}</p>
                  <div className="row">
                    <OpportunityDetails o={o} today={today} />
                    <a className="btn g mz-btn" href={o.official_url} target="_blank" rel="noopener noreferrer">{t('officialLink')}</a>
                    <button type="button" className={`btn mz-btn${isSaved ? '' : ' g'}`} aria-pressed={isSaved} onClick={() => toggle(o.id)}>{isSaved ? t('saved') : t('save')}</button>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </>
  )
}
