import { Link } from 'react-router'
import { channelName, displayTitle } from '../../data/master/model'
import { readableCandidate, readableText } from '../../data/master/readable'
import type { Model } from '../../data/master/model'
import type { Card, Cost, Gap, GapResolution, LevelClass, Source, VerificationStatus } from '../../data/master/types'
import type { MzKey } from '../../lib/mzText'
import { useMz } from '../../state/useMz'
import { freeKey, safeUrl } from './labels'
import { hoursOf } from './sourceUtils'

export function Badge({ status }: { status: VerificationStatus | null }) {
  const { t } = useMz()
  if (!status) return null // no status in the file: no badge, nothing invented
  return <span className="mz-badge" style={{ background: `var(--mz-${status})` }}>{t(`v_${status}` as MzKey)}</span>
}

export function Level({ level }: { level: LevelClass }) {
  const { t } = useMz()
  return <span className="mz-badge" style={{ background: `var(--mz-${level})` }}>{t(`l_${level}` as MzKey)}</span>
}

/** Master text keeps its own direction, so English punctuation stays correct inside an Arabic page. */
export function GapBox({ gap, title, sources = [] }: { gap: Pick<Gap, 'texts' | 'resolution'>; title?: string; sources?: Source[] }) {
  const { t } = useMz()
  return (
    <div className="mz-gap" role="note">
      <strong>{title ?? t('gapTitle')}</strong>
      {gap.texts.map((x, i) => <p key={i} dir="auto">{x}</p>)}
      {gap.resolution && <ResolutionNote res={gap.resolution} sources={sources} />}
    </div>
  )
}

/** What the gap check found. Partial stays partial: the badge says so. The gap text above is untouched. */
export function ResolutionNote({ res, sources }: { res: GapResolution; sources: Source[] }) {
  const { t } = useMz()
  const v = res.verification_status
  return (
    <div className="mz-res">
      <p className="sm"><b>{t(`res_${res.status}` as MzKey)}</b>{v && <span className="mz-badge" style={{ background: `var(--mz-${v})` }}>{t(`res_${v}` as MzKey)}</span>} <span className="mu">{t('resChecked', { d: res.checked_at })}</span></p>
      {readableText(res.evidence) && <p className="sm" dir="auto"><b>{t('resEvidence')}:</b> {readableText(res.evidence)}</p>}
      {readableText(res.remaining) && <p className="sm" dir="auto"><b>{t('resRemaining')}:</b> {readableText(res.remaining)}</p>}
      {readableText(res.note) && <p className="sm" dir="auto">{readableText(res.note)}</p>}
      {sources.length > 0 && <><p className="sm"><b>{t('resSources')}</b></p><ul className="mz-src">{sources.map((s) => <SourceRow key={s.id} s={s} />)}</ul></>}
      {res.candidates_not_added.length > 0 && (
        <>
          <p className="sm mu">{t('resCandidates')}:</p>
          <ul className="sm mu">{res.candidates_not_added.map((c, i) => <li key={i}><bdi dir="ltr">{readableCandidate(c)}</bdi></li>)}</ul>
        </>
      )}
    </div>
  )
}

export function CostBox({ cost, trackId }: { cost: Cost; trackId: string }) {
  const { t } = useMz()
  return (
    <div className="mz-cost">
      <strong>{t('cost', { n: cost.in_path_cost_usd })}</strong>
      {cost.estimated_cost_before_start && <p dir="auto"><b>{t('costEstimate')}:</b> {cost.estimated_cost_before_start}</p>}
      {cost.free_route_gives_up && <p dir="auto"><b>{t('costGivesUp')}:</b> {cost.free_route_gives_up}</p>}
      {cost.flags.map((f, i) => <p key={i} dir="auto">{f}</p>)}
      {cost.after_lab && <p dir="auto"><b>{t('costAfter')}:</b> {cost.after_lab}</p>}
      {cost.secrets_rule && <p dir="auto">{cost.secrets_rule}</p>}
      {cost.optional_paid_variant && <p dir="auto">{t('costOptional')}: {cost.optional_paid_variant} <Link to={`/paths/${trackId}#optional`}>{t('seeOptional')}</Link></p>}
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
      <div className="mz-sname"><span dir="auto">{s.title}</span>{role && <span className="mu sm"> · {role}</span>}</div>
      {(channel || s.instructor || h != null || s.is_reupload_channel) && (
        <div className="mz-smeta sm">
          {channel && <span><span className="mu">{t('channel')}: </span><span dir="auto">{channel}</span></span>}
          {s.instructor && <span><span className="mu">{t('instructor')}: </span><span dir="auto">{s.instructor}</span></span>}
          {h != null && <span><span className="mu">{t('duration')}: </span><bdi>{h}</bdi></span>}
          {s.is_reupload_channel && <span className="mu">{t('reupload')}</span>}
        </div>
      )}
      <div className="mz-sact">
        <Badge status={s.verification_status} />
        {s.is_free !== true && <span className="mz-badge" style={{ background: 'var(--mz-unreachable)' }}>{t(freeKey(s.is_free))}</span>}
        {url ? <a className="btn g mz-btn" href={url} target="_blank" rel="noopener noreferrer">{t('open')}</a> : null}
      </div>
    </li>
  )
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
          <span className="mu">{card.estimated_hours != null ? t('hours', { n: card.estimated_hours }) : t('hoursNotSet')}</span>
          <Badge status={card.verification_status} />
          {ref && <span className="mu">{t('refCard')}</span>}
          {card.gap?.present && <span className="mu">{t('gapBadge')}</span>}
        </div>
      </div>
      <Link className="btn g mz-btn" to={ref && mod ? `/modules/${mod}` : `/cards/${card.id}`}>{t('openCard')}</Link>
    </li>
  )
}
