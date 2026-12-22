import { Link } from 'react-router'
import { cardGap, cardSourceIds, displayTitle, resolveSources } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { isAttackLab } from '../../data/master/labSafety'
import type { Card, EpisodeRange, Source } from '../../data/master/types'
import type { MzKey } from '../../lib/mzText'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'
import { Badge, CostBox, GapBox, Level, SourceRow } from './parts'
import { coverageKey } from './labels'
import LabGate from './LabGate'

const episodeText = (e: string | EpisodeRange[] | null | undefined): string => {
  if (!e) return ''
  if (typeof e === 'string') return e
  return e.map((x) => (typeof x?.position === 'string' ? x.position : '')).filter(Boolean).join(', ')
}

export default function CardView({ card }: { card: Card }) {
  const m = useMaster()
  const { t, lang } = useMz()
  const { rows, setCard } = useProgress()
  const track = m.tracks.get(card.track) ?? m.tracks.get('net')
  const row = rows.get(card.id)
  const gap = cardGap(card)
  const ap = card.arabic_primary
  const extra = card.additional_resources as { source_ids?: string[]; text?: string | null } | undefined
  const lab = card.practical_lab
  const title = displayTitle(card, lang)

  // Source rows in reading order: primary first, then the others. Each source appears once.
  const groups: [MzKey, string[], string | null | undefined][] = [
    ['role_arabic', ap.source_ids, ap.text],
    ['role_english', card.english_alternative.source_ids, card.english_alternative.text],
    ['role_official', card.official_documentation.source_ids, card.official_documentation.text],
    ['role_lab', card.lab_resources?.source_ids ?? [], card.lab_resources?.text],
    ['role_extra', extra?.source_ids ?? [], extra?.text],
  ]
  const seen = new Set<string>()
  const main: { s: Source; role: string }[] = []
  const closed: Source[] = []
  for (const [role, ids] of groups)
    for (const id of ids) {
      if (seen.has(id)) continue
      seen.add(id)
      const s = resolveSources(track, [id], m.sources)
      const src = s.shown[0] ?? s.outsidePath[0]
      if (!src) continue
      if (src.in_path === false || src.verification_status === 'rejected') closed.push(src)
      else main.push({ s: src, role: t(role) })
    }
  const missing = resolveSources(track, cardSourceIds(card), m.sources).missing
  const texts = groups.filter(([, , x]) => x).map(([role, , x]) => ({ role, x: x as string }))

  return (
    <article className="pn">
      <div className="row"><Level level={card.level_class} /><Badge status={card.verification_status} /><span className="mu sm">{card.estimated_hours != null ? t('hours', { n: card.estimated_hours }) : t('hoursNotSet')}</span></div>
      <h1 style={{ fontSize: 'clamp(1.6rem,4vw,2.4rem)' }} dir="auto">{title}</h1>

      {card.prerequisites.length > 0 && (
        <p className="sm">{t('prereqs')}: {card.prerequisites.map((id) => { const p = m.cards.get(id); return <Link key={id} to={`/cards/${id}`} className="chip" dir="auto">{p ? displayTitle(p, lang) : id}</Link> })}</p>
      )}

      <section>
        <h3>{t('sources')}</h3>
        <p className="mu sm">{t(coverageKey(ap.coverage))}</p>
        {main.length > 0 && <ul className="mz-src">{main.map(({ s, role }) => <SourceRow key={s.id} s={s} role={role} />)}</ul>}
        {texts.map((x, i) => <p key={i} dir="auto"><span className="mu sm">{t(x.role)}: </span>{x.x}</p>)}
        {ap.items.length > 0 && (
          <>
            <h4>{t('items')}</h4>
            <ul>{ap.items.map((it, i) => {
              const label = it.topic_ar ?? it.topic ?? it.topic_en ?? ''
              const extraBits = [it.lessons ? String(it.lessons) : '', episodeText(it.episodes), it.note_ar ?? ''].filter(Boolean).join(' · ')
              return <li key={i} dir="auto">{label}{extraBits ? ` (${extraBits})` : ''}</li>
            })}</ul>
          </>
        )}
        {missing.length > 0 && <p className="mz-note" dir="ltr">{missing.join(', ')}</p>}
      </section>

      {closed.length > 0 && (
        <details className="mz-closed">
          <summary>{t('outsideSources', { n: closed.length })}</summary>
          <p className="mu sm">{t('outsideNote')}</p>
          <ul className="mz-src">{closed.map((s) => <SourceRow key={s.id} s={s} />)}</ul>
        </details>
      )}

      <section>
        <h3>{t('lab')}</h3>
        {lab?.description ? (isAttackLab(card) ? <LabGate description={lab.description} /> : <p dir="auto">{lab.description}</p>) : <p className="mu">{t('noLab')}</p>}
        <CostBox cost={card.cost} trackId={card.track} />
      </section>

      <section>
        <h3>{t('criterion')}</h3>
        <p dir="auto">{card.completion_criterion ?? <span className="mu">{t('notSet')}</span>}</p>
        <h3>{t('assessment')}</h3>
        <p dir="auto">{card.assessment ?? <span className="mu">{t('notSet')}</span>}</p>
      </section>

      {gap && <GapBox gap={gap} sources={(gap.resolution?.source_ids ?? []).map((id) => m.sources.get(id)).filter((x): x is Source => !!x && (!seen.has(x.id) || x.in_path === false))} />}
      {ap.coverage === 'none' && !gap && <p className="mz-note">{t('noArabic')}</p>}

      <div className="row mz-actions">
        <label className="row"><input type="checkbox" checked={row?.done ?? false} onChange={(e) => setCard(card.id, { done: e.target.checked })} /> {t('markDone')}</label>
        <label className="row"><input type="checkbox" checked={row?.lab_done ?? false} onChange={(e) => setCard(card.id, { lab_done: e.target.checked })} /> {t('markLab')}</label>
        <label className="row"><input type="checkbox" checked={row?.criterion_met ?? false} onChange={(e) => setCard(card.id, { criterion_met: e.target.checked })} /> {t('markCriterion')}</label>
      </div>
    </article>
  )
}
