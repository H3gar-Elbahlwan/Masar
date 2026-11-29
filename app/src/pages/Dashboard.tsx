import { useNavigate } from 'react-router'
import ProgressRing from '../components/ProgressRing'
import { TASKS } from '../data/content'
import { daysLeft, daysLeftLabel, openOpportunities } from '../lib/opportunities'
import { useApp } from '../state/context'

/** Achievements: id, icon, name key, "how to unlock" key. */
const BADGES = [
  ['quiz', '★', 'badgeQuiz', 'badgeQuizHow'],
  ['lab', '⚗', 'badgeLab', 'badgeLabHow'],
  ['stg', '✔', 'badgeStg', 'badgeStgHow'],
] as const

export default function Dashboard() {
  const { t, x, tid, xp, done, badges, trackName, session, opportunities, today } = useApp()
  const navigate = useNavigate()
  const keys = [0, 1, 2].flatMap((s) => [0, 1].map((i) => [s, i] as const))
  const completed = keys.filter(([s, i]) => done[`${tid}${s}${i}`]).length
  const next = keys.find(([s, i]) => !done[`${tid}${s}${i}`])
  const related = openOpportunities(opportunities, today).filter((o) => o.track === tid)
  return (
    <div className="wrap">
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{t('hi')} 👋</h1>
      {session.kind === 'guest' && <p className="mu sm">{t('guest')}</p>}
      <div className="g2">
        <div className="pn row" style={{ gap: 20 }}>
          <ProgressRing value={completed / 6} />
          <div>
            <span className="mu sm">{t('pr')}</span>
            <h3>{trackName(tid)}</h3>
            <b>
              {xp} {t('xp')}
            </b>
          </div>
        </div>
        <div className="pn">
          <span className="mu sm">{t('ns')}</span>
          <h3>{next ? x(TASKS[next[0]][next[1]]).replace('{n}', trackName(tid)) : '🎉'}</h3>
          <button className="btn" onClick={() => navigate(`/roadmap/${tid}`)}>
            {t('sr')}
          </button>
        </div>
      </div>
      <div className="g2">
        <div className="pn">
          <h3>{t('bg')}</h3>
          {BADGES.map(([key, icon, name, how]) => (
            <div className={`bdg${badges[key] ? ' on' : ''}`} key={key}>
              <i>{icon}</i>
              <span>
                {t(name)}
                <br />
                <span className="mu sm">
                  {badges[key] ? t('unlocked') : `${t('locked')} · ${t(how)}`}
                </span>
              </span>
            </div>
          ))}
        </div>
        <div className="pn">
          <h3>{t('ofy')}</h3>
          {related.length === 0 && <p className="mu">{t('none')}</p>}
          {related.map((o) => (
            <p key={o.id}>
              <b>{x(o.title)}</b>
              <br />
              <span className="mu sm">{daysLeftLabel(daysLeft(o.deadline, today), t)}</span>
            </p>
          ))}
          {related.length > 0 && <p className="mu sm">{t('smp')}</p>}
        </div>
      </div>
    </div>
  )
}
