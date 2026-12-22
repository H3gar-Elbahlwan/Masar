import { useState, type SyntheticEvent } from 'react'
import { Link, useParams } from 'react-router'
import { displayPhaseName, displayTitle, isVisibleOptional, nextCard, orderedPhases, pathCardCount, phase0ModuleId, phasePercent, trackLabel, trackProgress, trackSubtitle } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { CardRow } from '../../components/masar/parts'
import { kindLabel } from '../../components/masar/labels'
import { freeKey } from '../../components/masar/labels'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

/** Never print an internal card id in prose: the reference is dropped and the sentence kept. */
const CARD_REF = /\b(?:net|cloud|sec|soc|ml|mg|web|data|ds|ai|mobile|uiix|gd|cc|dm|swdev|pentest|shared)\.[a-z0-9][a-z0-9.#-]*\b:?\s*/gi
const stripRefs = (v: string | null | undefined) =>
  v ? v.replace(CARD_REF, '').replace(/\s{2,}/g, ' ').replace(/\s+([:.,;])/g, '$1').trim() : v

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
  /** A mapped kind is translated; anything else is written out in sentence case. The raw value never prints. */
  const kindOf = (kind: string | null | undefined) => {
    const k = kindLabel(kind)
    return k.text ?? (k.key ? t(k.key) : '')
  }
  // A recommendation we cannot vouch for is not shown; the panel drops with it.
  const visibleOptional = (tr.optional_outside_path ?? []).filter(isVisibleOptional)
  const mod0 = m.modules.get(phase0ModuleId(tr) ?? '')
  const startId = nextCard(m, tr.id, completed)
  const cardCount = pathCardCount(m, tr.id)
  // Only a real prerequisite phase gets the prerequisite label; a named phase shows its name and no number.
  // A prerequisite phase's own name already says what it is, so no extra label is stacked in front of it.
  const numOf = (ph: (typeof phases)[number]) => (typeof ph.phase === 'number' ? String(ph.phase) : '')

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
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }} dir="auto">{trackLabel(tr)}</h1>
      {lang === 'ar' && trackSubtitle(tr) && <p className="mz-sub" dir="auto">{trackSubtitle(tr)}</p>}
      <p className="lead">
        {p.hoursTotal > 0
          ? t('pathSummary', { phases: tr.phases.length, cards: cardCount, hours: Math.round(p.hoursTotal) })
          : t('pathSummaryNoHours', { phases: tr.phases.length, cards: cardCount })}
        {p.hoursTotal > 0 && p.hoursUnknown > 0 ? ` ${t('hoursUnknownN', { n: p.hoursUnknown, total: cardCount })}` : ''}
      </p>
      <div className="mz-head">
        <div className="mz-headbar">
          <div className="bar" role="progressbar" aria-valuenow={p.percent} aria-valuemin={0} aria-valuemax={100}>{p.percent > 0 && <i style={{ width: `${p.percent}%`, animation: 'none' }} />}</div>
          <span className="sm"><bdi>{t('ofTotal', { done: p.done, total: p.total, pct: p.percent })}</bdi></span>
        </div>
        {startId && <Link className="btn mz-start" to={`/cards/${startId}`}>{p.done === 0 ? t('startHere') : t('continueHere')}</Link>}
      </div>
      <SaveBanner />

      <div className="mz-path">
        <nav className="mz-toc" aria-label={t('toc')}>
          <strong>{t('toc')}</strong>
          <ol>
            {phases.map((ph) => (
              <li key={ph.id}><button className="mz-toc-b" onClick={() => goTo(ph.id)}>{numOf(ph) && <bdi className="mz-ph-n">{numOf(ph)}</bdi>}<span dir="auto">{displayPhaseName(ph, lang)}</span></button></li>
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
                {numOf(ph) && <bdi className="mz-ph-n">{numOf(ph)}</bdi>}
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
              {tr.projects.map((pr) => {
                // A project brief is Arabic in the file and carries its own English; English mode reads the English.
                const name = lang === 'en' ? (pr.name_en ?? pr.name) : pr.name
                const description = lang === 'en' ? (pr.description_en ?? pr.description) : pr.description
                const costNote = lang === 'en' ? (pr.cost_note_en ?? pr.cost_note) : pr.cost_note
                // The note says "this brief is in Arabic", so it belongs only on the English page and only when the
                // brief on screen really is Arabic. In Arabic mode above an Arabic brief it would say nothing.
                const briefIsArabic = Boolean(description && /[\u0600-\u06FF]/.test(description))
                const stillArabic = lang === 'en' && briefIsArabic
                return (
                <div key={pr.id}>
                  <h3 dir="auto">{stripRefs(name)}</h3>
                  {stillArabic && <p className="mu sm">{t('projArNote')}</p>}
                  {description && <p dir={briefIsArabic ? 'rtl' : 'auto'} lang={briefIsArabic ? 'ar' : undefined} className={briefIsArabic ? 'mz-ar' : undefined}>{stripRefs(description)}</p>}
                  {pr.after_card_ids.length > 0 && <p className="sm">{t('after')}: {pr.after_card_ids.map((id) => { const c = m.cards.get(id); return <Link key={id} to={`/cards/${id}`} className="chip" dir="auto">{c ? displayTitle(c, lang) : id}</Link> })}</p>}
                  {costNote && <p className="mu sm" dir="auto">{stripRefs(costNote)}</p>}
                </div>
                )
              })}
            </section>
          )}

          <section className="pn" id="optional">
            <h2>{t('optional')}</h2>
            <p className="mz-note">{t('optionalNote')}</p>
            {visibleOptional.length === 0 ? <p className="mu">{t('optionalNone')}</p> : visibleOptional.map((o) => (
              <div key={o.id} className="mz-rec">
                <h3 dir="auto">{stripRefs(o.name)}</h3>
                <p className="mu sm" dir="auto">{kindOf(o.kind)}{o.is_free !== undefined ? ` · ${t(freeKey(o.is_free))}` : ''}</p>
                {o.reason && <p dir="auto">{stripRefs(o.reason)}</p>}
                {o.cost_note && <p dir="auto">{stripRefs(o.cost_note)}</p>}
                {o.free_route_gives_up && <p dir="auto">{t('givesUp')}: {stripRefs(o.free_route_gives_up)}</p>}
              </div>
            ))}
          </section>

        </div>
      </div>
    </>
  )
}
