import { Link } from 'react-router'
import { displayTitle, resolveSources } from '../../data/master/model'
import type { Model } from '../../data/master/model'
import type { Card, Cost, Gap, LevelClass, Source, Track, VerificationStatus } from '../../data/master/types'
import { FREE_LABEL, LEVEL_LABEL, safeUrl, VERIFICATION_LABEL } from './labels'

export function Badge({ status }: { status: VerificationStatus | null }) {
  if (!status) return null // no status in the file: no badge, nothing invented
  return <span className="mz-badge" style={{ background: `var(--mz-${status})` }}>{VERIFICATION_LABEL[status]}</span>
}

export function Level({ level }: { level: LevelClass }) {
  return <span className="mz-badge" style={{ background: `var(--mz-${level})` }}>{LEVEL_LABEL[level]}</span>
}

export function GapBox({ gap, title = 'فجوة' }: { gap: Pick<Gap, 'texts'>; title?: string }) {
  return (
    <div className="mz-gap" role="note">
      <strong>{title}</strong>
      {gap.texts.map((t, i) => <p key={i}>{t}</p>)}
    </div>
  )
}

export function CostBox({ cost, trackId }: { cost: Cost; trackId: string }) {
  return (
    <div className="mz-cost">
      <strong>التكلفة جوه المسار: {cost.in_path_cost_usd} دولار</strong>
      {cost.estimated_cost_before_start && <p>التقدير قبل ما تبدأ: {cost.estimated_cost_before_start}</p>}
      {cost.free_route_gives_up && <p>الطريق المجاني بيتنازل عن: {cost.free_route_gives_up}</p>}
      {cost.flags.map((f, i) => <p key={i}>{f}</p>)}
      {cost.after_lab && <p>بعد اللاب: {cost.after_lab}</p>}
      {cost.secrets_rule && <p>{cost.secrets_rule}</p>}
      {cost.optional_paid_variant && <p>فيه نسخة مدفوعة اختيارية برا المسار: {cost.optional_paid_variant} <Link to={`/paths/${trackId}#optional`}>شوف اختياري وبرا المسار</Link></p>}
    </div>
  )
}

function SourceLine({ s }: { s: Source }) {
  const url = safeUrl(s.url)
  const by = s.channel ?? s.instructor ?? s.publisher
  return (
    <li>
      {url ? <a href={url} target="_blank" rel="noopener noreferrer">{s.title}</a> : <span>{s.title}</span>}
      {by && <span className="mu sm"> · {by}</span>}
      <Badge status={s.verification_status} />
      {s.is_free !== true && <span className="mz-badge" style={{ background: 'var(--mz-unreachable)' }}>{FREE_LABEL(s.is_free)}</span>}
      {s.is_reupload_channel && <span className="mu sm"> (قناة إعادة رفع)</span>}
      {s.note && <div className="mu sm">{s.note}</div>}
    </li>
  )
}

/** Sources of one card field. Sources with in_path = false are never listed here; the card shows one note for them. */
export function SourceList({ track, ids, text }: { track: Track | undefined; ids: string[]; text: string | null }) {
  const { shown } = resolveSources(track, ids)
  if (!shown.length && !text) return null
  return (
    <>
      {shown.length > 0 && <ul className="mz-src">{shown.map((s) => <SourceLine key={s.id} s={s} />)}</ul>}
      {text && <p>{text}</p>}
    </>
  )
}

export function CardRow({ m, card, done }: { m: Model; card: Card; done: boolean }) {
  const ref = card.kind === 'shared_reference'
  const mod = ref ? (card.shared_module ?? m.refToModule.get(card.id)) : undefined
  return (
    <li className="mz-row">
      <span aria-hidden="true">{done ? '✔' : '○'}</span>
      <Link to={ref && mod ? `/modules/${mod}` : `/cards/${card.id}`}>{displayTitle(card)}</Link>
      {ref && <span className="mu sm">مرجع لوحدة مشتركة</span>}
      <Level level={card.level_class} />
      {card.estimated_hours != null && <span className="mu sm">{card.estimated_hours} ساعة</span>}
      <Badge status={card.verification_status} />
      {card.gap?.present && <span className="mu sm">فيه فجوة</span>}
    </li>
  )
}
