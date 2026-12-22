import { Link } from 'react-router'
import { displayTitle, isVisibleSource, resolveSources } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { isAttackLab } from '../../data/master/labSafety'
import type { ArabicItem, Card, EpisodeRange, Source } from '../../data/master/types'
import type { MzKey } from '../../lib/mzText'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'
import { CostBox, Level, SourceRow } from './parts'
import LabGate from './LabGate'

/**
 * One row per lesson entry. Two entries that cover the same lessons for different sources used to print
 * as the same row twice ("(03, 04)" and "(03, 04)"); when the entry names no topic, the source title is
 * the label, and an exact repeat is dropped.
 */
function lessonRows(items: readonly ArabicItem[], titleOf: (id: string) => string | undefined) {
  const seen = new Set<string>()
  const rows: { key: string; label: string; bits: string }[] = []
  items.forEach((it, i) => {
    // Lesson and episode positions only: the reviewer's note (note_ar) is our voice, not the student's.
    const bits = [it.lessons ? String(it.lessons) : '', episodeText(it.episodes)].filter(Boolean).join(' · ')
    const label = (it.topic_ar ?? it.topic ?? it.topic_en ?? (it.source_id ? titleOf(it.source_id) : undefined) ?? '').trim()
    const key = `${label}|${bits}`
    if (seen.has(key)) return
    seen.add(key)
    rows.push({ key: `${key}|${i}`, label, bits })
  })
  return rows
}

const episodeText = (e: string | EpisodeRange[] | null | undefined): string => {
  if (!e) return ''
  if (typeof e === 'string') return e
  return e.map((x) => (typeof x?.position === 'string' ? x.position : '')).filter(Boolean).join(', ')
}

/** A prerequisite that is not a card (a shared module id) still reads as words, never as a raw id. */
const readableRef = (id: string) =>
  id.replace(/^shared\./, '').replace(/[._-]+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase())

export default function CardView({ card }: { card: Card }) {
  const m = useMaster()
  const { t, lang } = useMz()
  const { rows, setCard } = useProgress()
  const track = m.tracks.get(card.track) ?? m.tracks.get('net')
  const row = rows.get(card.id)
  const ap = card.arabic_primary
  const extra = card.additional_resources as { source_ids?: string[]; text?: string | null; text_ar?: string | null } | undefined
  const lab = card.practical_lab
  const title = displayTitle(card, lang)
  // The reader's language for the card's own text. Some cards keep Arabic in the base field and their English
  // in *_en, so the pick has to fall back in both directions instead of assuming the base field is English.
  const hasAr = (v: string | null | undefined) => /[\u0600-\u06FF]/.test(String(v ?? ''))
  const pick = (base: string | null | undefined, ar: string | null | undefined, en?: string | null) => {
    const b = base && base.trim() ? base.trim() : null
    const a = ar && ar.trim() ? ar.trim() : null
    const e = en && en.trim() ? en.trim() : null
    if (lang === 'ar') return a ?? b ?? e
    return e ?? (b && !hasAr(b) ? b : null) ?? a
  }
  const labText = pick(lab?.description, lab?.description_ar, lab?.description_en as string | undefined)
  const criterionText = pick(card.completion_criterion, card.completion_criterion_ar, card.completion_criterion_en)
  const assessmentText = pick(card.assessment, card.assessment_ar, card.assessment_en)
  const arabicTitle = card.title_ar && card.title_ar.trim() ? card.title_ar.trim() : null
  // The note stays only where a field really has no Arabic yet, instead of passing English off as Arabic.
  const stillEnglish = (en: string | null | undefined, ar: string | null | undefined) => Boolean(en && !hasAr(en) && !ar?.trim())
  const bodyIsEnglishOnly =
    lang === 'ar' &&
    [stillEnglish(lab?.description, lab?.description_ar), stillEnglish(card.completion_criterion, card.completion_criterion_ar), stillEnglish(card.assessment, card.assessment_ar)].some(Boolean)
  const titleAr = arabicTitle && arabicTitle !== title ? arabicTitle : null

  // Source rows in reading order: primary first, then the others. Each source appears once.
  const groups: [MzKey, string[], string | null | undefined, string | null | undefined][] = [
    ['role_arabic', ap.source_ids, ap.text, ap.text_ar],
    ['role_english', card.english_alternative.source_ids, card.english_alternative.text, card.english_alternative.text_ar],
    ['role_official', card.official_documentation.source_ids, card.official_documentation.text, card.official_documentation.text_ar],
    ['role_lab', card.lab_resources?.source_ids ?? [], card.lab_resources?.text, card.lab_resources?.text_ar],
    ['role_extra', extra?.source_ids ?? [], extra?.text, extra?.text_ar],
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
      // A rejected or unreachable source is a review record, not something to send a student to.
      if (!isVisibleSource(src)) continue
      if (src.in_path === false) closed.push(src)
      else main.push({ s: src, role: t(role) })
    }

  return (
    <article className="pn">
      <div className="row"><Level level={card.level_class} /></div>
      <h1 style={{ fontSize: 'clamp(1.6rem,4vw,2.4rem)' }} dir="auto">{title}</h1>
      {lang === 'ar' && titleAr && <p className="mz-sub" dir="auto">{titleAr}</p>}
      {lang === 'ar' && bodyIsEnglishOnly && <p className="mz-note" role="note">{t('arBodyNote')}</p>}

      {card.prerequisites.length > 0 && (
        <p className="sm">{t('prereqs')}: {card.prerequisites.map((id) => { const p = m.cards.get(id); return <Link key={id} to={`/cards/${id}`} className="chip" dir="auto">{p ? displayTitle(p, lang) : readableRef(id)}</Link> })}</p>
      )}

      <section>
        <h2>{t('sources')}</h2>
        {main.length > 0 && <ul className="mz-src">{main.map(({ s, role }) => <SourceRow key={s.id} s={s} role={role} />)}</ul>}
        {ap.items.length > 0 && (
          <>
            <h3>{t('items')}</h3>
            <ul>{lessonRows(ap.items, (id) => m.sources.get(id)?.title).map((row) => (
              <li key={row.key}>
                <bdi>{row.label}</bdi>
                {row.bits ? <bdi className="mz-bits" dir="ltr"> ({row.bits})</bdi> : null}
              </li>
            ))}</ul>
          </>
        )}
      </section>

      <section>
        <h2>{t('lab')}</h2>
        {labText ? (isAttackLab(card) ? <LabGate description={labText} /> : <p dir="auto">{labText}</p>) : <p className="mu">{t('noLab')}</p>}
        <CostBox cost={card.cost} trackId={card.track} />
      </section>

      <section>
        <h2>{t('criterion')}</h2>
        <p dir="auto">{criterionText ?? <span className="mu">{t('notSet')}</span>}</p>
        <h2>{t('assessment')}</h2>
        <p dir="auto">{assessmentText ?? <span className="mu">{t('notSet')}</span>}</p>
      </section>

      <fieldset className="mz-actions">
        <legend className="sm mu">{t('cardProgress')}</legend>
        <label className="mz-check"><input type="checkbox" checked={row?.done ?? false} onChange={(e) => setCard(card.id, { done: e.target.checked })} /> {t('markDone')}</label>
        <label className="mz-check"><input type="checkbox" checked={row?.lab_done ?? false} onChange={(e) => setCard(card.id, { lab_done: e.target.checked })} /> {t('markLab')}</label>
        <label className="mz-check"><input type="checkbox" checked={row?.criterion_met ?? false} onChange={(e) => setCard(card.id, { criterion_met: e.target.checked })} /> {t('markCriterion')}</label>
      </fieldset>
    </article>
  )
}
