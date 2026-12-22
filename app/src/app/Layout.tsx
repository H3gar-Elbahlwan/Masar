import { Outlet, useLocation, useNavigate } from 'react-router'
import { ICONS } from '../data/content'
import { useApp } from '../state/context'

const SIDE_NAV = ['home', 'explore', 'quiz', 'lab', 'road', 'opp', 'dash'] as const
const BOTTOM_NAV = ['home', 'explore', 'road', 'opp', 'dash'] as const
type NavKey = (typeof SIDE_NAV)[number]

const PATHS: Record<NavKey, string> = {
  home: '/',
  explore: '/explore',
  quiz: '/discover',
  lab: '/labs',
  road: '/roadmap',
  opp: '/opportunities',
  dash: '/dashboard',
}

function isActive(key: NavKey, pathname: string) {
  if (key === 'home') return pathname === '/'
  if (key === 'lab' || key === 'road') return pathname.startsWith(PATHS[key])
  return pathname === PATHS[key]
}

/** App shell: top bar, side navigation (desktop), bottom navigation (mobile), toast. */
export default function Layout() {
  const { lang, t, toast, toggleLang, toggleTheme, tid } = useApp()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const go = (key: NavKey) => navigate(key === 'road' ? `/roadmap/${tid}` : PATHS[key])

  const item = (key: NavKey) => (
    <button
      key={key}
      className={`ni${isActive(key, pathname) ? ' on' : ''}`}
      onClick={() => go(key)}
    >
      <svg viewBox="0 0 24 24">
        <path d={ICONS[key]} />
      </svg>
      {t(key)}
    </button>
  )

  return (
    <>
      <div className="top">
        <button className="logo" onClick={() => navigate('/')}>
          <svg width="26" height="26" viewBox="0 0 26 26">
            <path
              d="M4 21C4 9 13 15 13 7s9-1 9-3"
              fill="none"
              stroke="var(--brt)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="4" cy="21" r="3" fill="var(--brt)" />
            <circle cx="22" cy="4" r="3" fill="var(--co)" />
          </svg>
          MASAR
        </button>
        <span className="row">
          <button className="ic" onClick={() => navigate('/paths')}>المسارات</button>
          <button className="ic" onClick={() => navigate('/progress')}>تقدمي</button>
          <button className="ic" onClick={() => navigate('/account')}>حسابي</button>
          <button className="ic" onClick={toggleLang}>
            {lang === 'ar' ? 'EN' : 'ع'}
          </button>
          <button className="ic" aria-label={t('themeToggle')} onClick={toggleTheme}>
            ◐
          </button>
        </span>
      </div>
      <aside className="side">{SIDE_NAV.map(item)}</aside>
      <main key={pathname}>
        <Outlet />
      </main>
      <nav className="bot">{BOTTOM_NAV.map(item)}</nav>
      <div className={`toast${toast.on ? ' on' : ''}`}>{toast.key ? t(toast.key) : ''}</div>
    </>
  )
}
