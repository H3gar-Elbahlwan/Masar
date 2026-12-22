import { Link } from 'react-router'
import { channelName, displayTitle } from '../../data/master/model'
import type { Model } from '../../data/master/model'
import type { Card, Cost, LevelClass, Source } from '../../data/master/types'
import type { MzKey } from '../../lib/mzText'
import { hoursText } from '../../lib/mzText'
import { useMz } from '../../state/useMz'
import { freeKey, safeUrl } from './labels'
import { hoursOf } from './sourceUtils'

export function Level({ level }: { level: LevelClass }) {
  const { t } = useMz()
  return <span className="mz-badge" style={{ background: `var(--mz-${level})` }}>{t(`l_${level}` as MzKey)}</span>
}

/** A value that is an internal reference or a data code, not a sentence for a reader. */
const isInternalCode = (v: string) =>
  /^[a-z0-9._-]+#[a-z0-9._-]+$/.test(v) || /^[a-z0-9]+(_[a-z0-9]+)+$/.test(v) || /^[a-z0-9]+(\.[a-z0-9-]+)+$/.test(v)

export function CostBox({ cost, trackId }: { cost: Cost; trackId: string }) {
  const { t, lang } = useMz()
  // Falls back in both directions: some cards keep Arabic in the base field and their English in *_en.
  const hasAr = (v: string | null | undefined) => /[\u0600-\u06FF]/.test(String(v ?? ''))
  const pick = (en: string | null | undefined, ar: string | null | undefined) => {
    const b = en && en.trim() ? en.trim() : null
    const a = ar && ar.trim() ? ar.trim() : null
    if (lang === 'ar') return a ?? b
    return b && !hasAr(b) ? b : a ?? b
  }
  const estimate = pick(cost.estimated_cost_before_start, cost.estimated_cost_before_start_ar)
  const givesUp = pick(cost.free_route_gives_up, cost.free_route_gives_up_ar)
  const afterLab = pick(cost.after_lab, cost.after_lab_ar)
  const secrets = pick(cost.secrets_rule, cost.secrets_rule_ar)
  const paidVariant = pick(cost.optional_paid_variant, cost.optional_paid_variant_ar)
  const flags = lang === 'ar' && cost.flags_ar?.length === cost.flags.length ? cost.flags_ar : cost.flags
  return (
    <div className="mz-cost">
      <strong>{t('cost', { n: cost.in_path_cost_usd })}</strong>
      {estimate && <p dir="auto"><b>{t('costEstimate')}:</b> {estimate}</p>}
      {givesUp && <p dir="auto"><b>{t('costGivesUp')}:</b> {givesUp}</p>}
      {flags.filter((f) => !isInternalCode(f)).map((f, i) => <p key={i} dir="auto">{f}</p>)}
      {afterLab && <p dir="auto"><b>{t('costAfter')}:</b> {afterLab}</p>}
      {secrets && <p dir="auto">{secrets}</p>}
      {paidVariant && !isInternalCode(paidVariant) && <p dir="auto">{t('costOptional')}: {paidVariant} <Link to={`/paths/${trackId}#optional`}>{t('seeOptional')}</Link></p>}
    </div>
  )
}

/** One source as a row: name, channel, instructor, hours, verification badge, open button. */
export function SourceRow({ s, role }: { s: Source; role?: string }) {
  const { t } = useMz()
  const url = safeUrl(s.url)
  const channel = channelName(s)
  const h = hoursOf(s)
  return (
    <li className="mz-srow">
      <div className="mz-sname"><bdi dir="auto">{s.title}</bdi>{role && <span className="mu sm"> · {role}</span>}</div>
      {(channel || s.instructor || h != null || s.is_reupload_channel) && (
        <div className="mz-smeta sm">
          {channel && <span><span className="mu">{t('channel')}: </span><bdi dir="auto">{channel}</bdi></span>}
          {hasInstructor(s.instructor) && <span><span className="mu">{t('instructor')}: </span><bdi dir="auto">{s.instructor}</bdi></span>}
          {h != null && <span><span className="mu">{t('duration')}: </span><bdi>{h}</bdi></span>}
          {s.is_reupload_channel && <span className="mu">{t('reupload')}</span>}
        </div>
      )}
      <div className="mz-sact">
        {s.is_free !== true && <span className="mz-badge" style={{ background: 'var(--mz-unreachable)' }}>{t(freeKey(s.is_free))}</span>}
        {url ? <a className="btn g mz-btn" href={url} target="_blank" rel="noopener noreferrer">{t('open')}</a> : null}
      </div>
    </li>
  )
}

/** "not confirmed" and "unknown" are placeholders in the file, not a person: the line is dropped, not softened. */
const hasInstructor = (v: string | null | undefined): boolean => {
  const s = (v ?? '').trim().toLowerCase()
  return s.length > 0 && s !== 'not confirmed' && s !== 'unknown' && s !== 'n/a'
}

export function CardRow({ m, card, done }: { m: Model; card: Card; done: boolean }) {
  const { t, lang } = useMz()
  const ref = card.kind === 'shared_reference'
  const mod = ref ? (card.shared_module ?? m.refToModule.get(card.id)) : undefined
  const title = displayTitle(card, lang)
  return (
    <li className={`mz-node${done ? ' done' : ''}`}>
      <div className="mz-node-main">
        <Link to={ref && mod ? `/modules/${mod}` : `/cards/${card.id}`} className="mz-node-title" title={title} dir="auto">{title}</Link>
        <div className="mz-node-meta sm">
          <Level level={card.level_class} />
          {card.estimated_hours != null && <span className="mu">{hoursText(lang, card.estimated_hours)}</span>}
          {ref && <span className="mu">{t('refCard')}</span>}
        </div>
      </div>
      <Link className="btn g mz-btn" to={ref && mod ? `/modules/${mod}` : `/cards/${card.id}`}>{t('openCard')}</Link>
    </li>
  )
}
