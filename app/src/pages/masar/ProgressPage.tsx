import { useMemo } from 'react'
import { Link } from 'react-router'
import { nextCard, trackProgress, trackSubtitle, trackLabel } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { fmtDate } from '../../lib/dates'
import { hoursPairText, type MzKey } from '../../lib/mzText'
import { daysLeft, deadlineState, knownTrack, nearestForTrack, todayISO, validateOpportunities } from '../../lib/radar'
import { useOpportunityItems } from '../../state/opportunitiesContext'
import { useApp } from '../../state/context'
import { useAuth } from '../../state/authContext'
import { useMz } from '../../state/useMz'
import { useProgress } from '../../state/progressContext'
import { useXp } from '../../state/xpContext'
import SaveBanner from './SaveBanner'

const LEVEL = 500 // one XP level, only used to draw the bar
const BADGE_KEY: Record<string, [MzKey, MzKey]> = {
  firstCard: ['aFirstCard', 'aFirstCardHow'],
  fiveCards: ['aFiveCards', 'aFiveCardsHow'],
  firstQuiz: ['aFirstQuiz', 'aFirstQuizHow'],
  firstLab: ['aFirstLab', 'aFirstLabHow'],
  fullPath: ['aFullPath', 'aFullPathHow'],
}

export default function ProgressPage() {
  const m = useMaster()
  const { t, lang } = useMz()
  const { user, displayName } = useAuth()
  const { completed, mode } = useProgress()
  const { xp, achievements } = useXp()
  const app = useApp()
  const today = useMemo(() => todayISO(), [])
  const { items: opportunityRows } = useOpportunityItems()
  const picks = useMemo(() => {
    const track = knownTrack({ tid: app.tid, tidChosen: app.tidChosen, quizTop: app.result?.top[0]?.id }, new Set(m.tracks.keys()))
    const { valid } = validateOpportunities(opportunityRows, new Set(m.tracks.keys()), today)
    return nearestForTrack(valid, track, today)
  }, [m, app.tid, app.tidChosen, app.result, today, opportunityRows])
  const n = completed.size
  const finished = n === 1 ? t('finishedOne') : n === 2 ? t('finishedTwo') : n <= 10 ? t('finishedFew', { n }) : t('finishedMany', { n })
  const started = m.master.tracks.map((tr) => ({ tr, p: trackProgress(m, tr.id, completed), next: nextCard(m, tr.id, completed) })).filter((r) => r.p.done > 0)
  const pct = Math.round(((xp % LEVEL) / LEVEL) * 100)
  return (
    <>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{user && displayName ? t('hi', { name: displayName }) : t('dashTitle')}</h1>
      <p className="mu">{mode === 'account' ? t('savedAccount') : t('savedDevice')} {finished}</p>
      <SaveBanner />

      <section className="pn" aria-label={t('xpTitle')}>
        <h2>{t('xpTitle')}</h2>
        <p className="mz-xp"><b>{t('xpTotal', { n: xp })}</b></p>
        <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('xpTitle')}>
          <i style={{ width: `${pct}%`, animation: 'none' }} />
        </div>
        <h3>{t('badgesTitle')}</h3>
        <ul className="mz-badges">
          {achievements.map((a) => {
            const [name, how] = BADGE_KEY[a.key]
            return (
              <li key={a.key} className={a.done ? 'on' : ''}>
                <b>{t(name)}</b>
                <span className="mu sm">{t(how)}</span>
                <span className="mz-badge" style={{ background: a.done ? 'var(--mz-verified)' : 'var(--mz-candidate)' }}>{a.done ? t('aDone') : t('aTodo')}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <p><Link className="btn g" to="/opportunities">{t('radarLink')}</Link></p>
      {picks.length > 0 && (
        <section className="pn" aria-label={t('dashFit')}>
          <h2>{t('dashFit')}</h2>
          <ul className="mz-list">
            {picks.map((o) => {
              const st = deadlineState(o, today)
              return (
                <li key={o.id} className="mz-row">
                  <span dir="auto">{o.title}</span>
                  <span className="mu sm" dir="auto">{o.organization}</span>
                  <span className="sm">{st === 'none' ? t('noDeadline') : <><bdi>{fmtDate(lang, o.deadline)}</bdi> · {t('daysLeft', { n: daysLeft(o, today) ?? 0 })}</>}</span>
                </li>
              )
            })}
          </ul>
          <Link to="/opportunities">{t('seeAll')}</Link>
        </section>
      )}
      {started.length === 0 && <div className="pn">{t('nothingYet')} <Link to="/paths">{t('pickPath')}</Link></div>}
      {started.map(({ tr, p, next }) => (
        <section key={tr.id} className="pn">
          <h2>
            <Link to={`/paths/${tr.id}`} dir="auto">{trackLabel(tr)}</Link>
            {lang === 'ar' && trackSubtitle(tr) && <span className="mz-sub" dir="auto">{trackSubtitle(tr)}</span>}
          </h2>
          <div className="bar" aria-hidden="true">{p.percent > 0 && <i style={{ width: `${p.percent}%`, animation: 'none' }} />}</div>
          <p className="sm"><bdi>{t('ofTotal', { done: p.done, total: p.total, pct: p.percent })}</bdi> · <bdi>{hoursPairText(lang, p.hoursDone, p.hoursTotal)}</bdi></p>
          {next && <Link className="btn g" to={`/cards/${next}`}>{t('nextCard')}</Link>}
        </section>
      ))}
    </>
  )
}
