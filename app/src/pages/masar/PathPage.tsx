import { useState, type SyntheticEvent } from 'react'
import { Link, useParams } from 'react-router'
import { displayPhaseName, displayTitle, displayTrackName, levelGaps, nextCard, orderedPhases, phase0ModuleId, phasePercent, trackProgress } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { CardRow, ResolutionNote } from '../../components/masar/parts'
import type { Source } from '../../data/master/types'
import { freeKey } from '../../components/masar/labels'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

function Records({ items }: { items: Record<string, unknown>[] }) {
  return (
    <>
      {items.map((it, i) => (
        <dl key={i} className="mz-rec">
          {Object.entries(it).filter(([, v]) => typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || (Array.isArray(v) && v.every((x) => typeof x === 'string'))).map(([k, v]) => (
            <div key={k}><dt className="mu sm">{k}</dt><dd dir="auto">{Array.isArray(v) ? v.join(', ') : String(v)}</dd></div>
          ))}
        </dl>
      ))}
    </>
  )
}

export default function PathPage() {
  const { trackId = '' } = useParams()
  const m = useMaster()
  const { t, lang } = useMz()
  const { completed } = useProgress()
  const t0 = m.tracks.get(trackId)
  const phases = t0 ? orderedPhases(t0) : []
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(phases[0] ? [phases[0].id] : []))
  if (!t0) return <div className="pn">{t('notFoundPath')} <Link to="/paths">{t('errBack')}</Link></div>
  const tr = t0
  const p = trackProgress(m, tr.id, completed)
  const gaps = levelGaps(tr)
  const mod0 = m.modules.get(phase0ModuleId(tr) ?? '')
  const startId = nextCard(m, tr.id, completed)
  const name = displayTrackName(tr, lang)
  const phaseName = (id: string) => { const ph = tr.phases.find((x) => x.id === id); return ph ? displayPhaseName(ph, lang) : id }
  const numOf = (ph: (typeof phases)[number]) => (typeof ph.phase === 'number' ? String(ph.phase) : t('phasePrereq'))

  const goTo = (id: string) => {
    setOpen((o) => new Set(o).add(id))
    setTimeout(() => document.getElementById(`ph-${id}`)?.scrollIntoView({ block: 'start' }), 0)
  }
  const onToggle = (id: string) => (e: SyntheticEvent<HTMLDetailsElement>) => {
    const isOpen = e.currentTarget.open
    setOpen((o) => { const n = new Set(o); if (isOpen) n.add(id); else n.delete(id); return n })
  }

  return (
    <>
      <p className="sm"><Link to="/paths">{t('paths')}</Link></p>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }} dir="auto">{name}</h1>
      <p className="lead">{t('pathSummary', { phases: tr.phases.length, cards: p.total, hours: p.hoursTotal })}{p.hoursUnknown > 0 ? ` ${t('hoursUnknownN', { n: p.hoursUnknown })}` : ''}</p>
      <div className="mz-head">
        <div className="mz-headbar">
          <div className="bar" role="progressbar" aria-valuenow={p.percent} aria-valuemin={0} aria-valuemax={100}>{p.percent > 0 && <i style={{ width: `${p.percent}%`, animation: 'none' }} />}</div>
          <span className="sm"><bdi>{t('ofTotal', { done: p.done, total: p.total, pct: p.percent })}</bdi></span>
        </div>
        {startId && <Link className="btn mz-start" to={`/cards/${startId}`}>{p.done === 0 ? t('startHere') : t('continueHere')}</Link>}
      </div>
      <SaveBanner />

      {gaps.length > 0 && (
        <details className="mz-gaps">
          <summary>{t('gapsLine', { n: gaps.length })}</summary>
          {gaps.map((g, i) => (
            <div key={i} className="mz-gap">
              <strong>{g.scope === 'phase' && g.phase_id ? t('gapPhase', { name: phaseName(g.phase_id) }) : t('gapTrack')}</strong>
              {g.texts.map((x, j) => <p key={j} dir="auto">{x}</p>)}
              {g.resolution && <ResolutionNote res={g.resolution} sources={g.resolution.source_ids.map((id) => m.sources.get(id)).filter((x): x is Source => !!x)} />}
            </div>
          ))}
        </details>
      )}

      <div className="mz-path">
        <nav className="mz-toc" aria-label={t('toc')}>
          <strong>{t('toc')}</strong>
          <ol>
            {phases.map((ph) => (
              <li key={ph.id}><button className="mz-toc-b" onClick={() => goTo(ph.id)}><bdi className="mz-ph-n">{numOf(ph)}</bdi> <span dir="auto">{displayPhaseName(ph, lang)}</span></button></li>
            ))}
          </ol>
        </nav>

        <div className="mz-main">
          {mod0 && (
            <div className="pn">
              <h3>{t('phase0')}</h3>
              <p><Link to={`/modules/${mod0.id}`} dir="auto">{mod0.title}</Link></p>
              <p className="mu sm">{t('phase0Note')}</p>
            </div>
          )}

          {phases.map((ph) => (
            <details key={ph.id} id={`ph-${ph.id}`} className="pn mz-phase" open={open.has(ph.id)} onToggle={onToggle(ph.id)}>
              <summary>
                <bdi className="mz-ph-n">{numOf(ph)}</bdi>
                <span className="mz-ph-t" dir="auto">{displayPhaseName(ph, lang)}</span>
                <bdi className="mz-ph-p">{phasePercent(m, ph, completed)}%</bdi>
              </summary>
              {lang === 'ar' && ph.goal_ar && <p className="mu" dir="auto">{ph.goal_ar}</p>}
              <ol className="mz-road">
                {ph.card_ids.map((id) => { const c = m.cards.get(id); return c ? <CardRow key={id} m={m} card={c} done={completed.has(id)} /> : null })}
              </ol>
            </details>
          ))}

          {tr.projects.length > 0 && (
            <section className="pn">
              <h2>{t('projects')}</h2>
              {tr.projects.map((pr) => (
                <div key={pr.id}>
                  <h3 dir="auto">{pr.name}</h3>
                  {pr.description && <p dir="auto">{pr.description}</p>}
                  {pr.after_card_ids.length > 0 && <p className="sm">{t('after')}: {pr.after_card_ids.map((id) => { const c = m.cards.get(id); return <Link key={id} to={`/cards/${id}`} className="chip" dir="auto">{c ? displayTitle(c, lang) : id}</Link> })}</p>}
                  {pr.cost_note && <p className="mu sm" dir="auto">{pr.cost_note}</p>}
                </div>
              ))}
            </section>
          )}

          <section className="pn" id="optional">
            <h2>{t('optional')}</h2>
            <p className="mz-note">{t('optionalNote')}</p>
            {tr.optional_outside_path.length === 0 ? <p className="mu">{t('optionalNone')}</p> : tr.optional_outside_path.map((o) => (
              <div key={o.id} className="mz-rec">
                <h3 dir="auto">{o.name}</h3>
                <p className="mu sm" dir="auto">{o.kind}{o.is_free !== undefined ? ` · ${t(freeKey(o.is_free))}` : ''}</p>
                {o.reason && <p dir="auto">{o.reason}</p>}
                {o.cost_note && <p dir="auto">{o.cost_note}</p>}
                {o.free_route_gives_up && <p dir="auto">{t('givesUp')}: {o.free_route_gives_up}</p>}
              </div>
            ))}
          </section>

          <details className="pn"><summary>{t('rejected', { n: tr.rejected_sources.length })}</summary><Records items={tr.rejected_sources} /></details>
          <details className="pn"><summary>{t('claims', { n: tr.claims_audit.length })}</summary><Records items={tr.claims_audit} /></details>
        </div>
      </div>
    </>
  )
}
