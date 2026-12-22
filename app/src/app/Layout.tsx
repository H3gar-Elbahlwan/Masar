import { Link, Outlet, useLocation } from 'react-router'
import MasarErrorBoundary from '../components/masar/MasarErrorBoundary'
import { ICONS } from '../data/content'
import { useApp } from '../state/context'
import { useIsAdmin } from '../state/useIsAdmin'
import { useMz } from '../state/useMz'
import { useNarrow } from '../lib/useNarrow'

// Labs is no longer part of the product. The quiz (route /discover) is the Passion test.
// The Roadmap was removed: it read sample data that no longer exists and rendered an empty page.
const SIDE_NAV = ['home', 'explore', 'paths', 'quiz', 'radar', 'dash'] as const
const BOTTOM_NAV = ['home', 'explore', 'paths', 'quiz', 'radar', 'dash'] as const
type NavKey = (typeof SIDE_NAV)[number] | 'admin' // 'admin' is added to the menus for admins only

const PATHS: Record<NavKey, string> = {
  home: '/',
  explore: '/explore',
  paths: '/paths',
  quiz: '/discover',
  radar: '/opportunities',
  dash: '/dashboard',
  admin: '/admin/opportunities',
}

function isActive(key: NavKey, pathname: string) {
  if (key === 'home') return pathname === '/'
  if (key === 'paths') return ['/paths', '/cards', '/modules'].some((x) => pathname.startsWith(x))
  if (key === 'quiz') return ['/discover', '/results'].some((x) => pathname.startsWith(x))
  if (key === 'radar') return pathname.startsWith(PATHS[key])
  if (key === 'admin') return pathname.startsWith('/admin')
  return pathname === PATHS[key]
}

/** App shell: top bar, side navigation (desktop), bottom navigation (mobile), footer, toast. */
export default function Layout() {
  const { lang, t, toast, toggleLang, toggleTheme } = useApp()
  const { pathname } = useLocation()
  const mz = useMz()
  const isAdmin = useIsAdmin()
  // One menu, not two: the desktop side menu and the phone bottom bar are never both in the page.
  const narrow = useNarrow()
  const sideItems: readonly NavKey[] = isAdmin ? [...SIDE_NAV, 'admin'] : SIDE_NAV
  const bottomItems: readonly NavKey[] = isAdmin ? [...BOTTOM_NAV, 'admin'] : BOTTOM_NAV

  // Real links: a new tab, a copyable URL and a crawler can all follow them.
  const item = (key: NavKey) => {
    const active = isActive(key, pathname)
    return (
      <Link
        key={key}
        to={PATHS[key]}
        className={`ni${active ? ' on' : ''}`}
        aria-current={active ? 'page' : undefined}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={ICONS[key]} />
        </svg>
        {key === 'radar' ? mz.t('radarNav') : key === 'quiz' ? mz.t('passionNav') : key === 'admin' ? mz.t('adminNav') : t(key)}
      </Link>
    )
  }

  return (
    <>
      <div className="top">
        <Link className="logo" to="/">
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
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
        </Link>
        <span className="row">
          <button className="ic" aria-label={t('themeToggle')} onClick={toggleTheme}>
            ◐
          </button>
          <button className="ic" aria-label={mz.t('langToggle')} onClick={toggleLang} lang={lang === 'ar' ? 'en' : 'ar'}>
            {lang === 'ar' ? 'EN' : 'ع'}
          </button>
          <Link className="ic" aria-label={t('profile')} to="/account">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
          </Link>
        </span>
      </div>
      {narrow ? null : <aside className="side" aria-label={mz.t('mainNav')}>{sideItems.map(item)}</aside>}
      <main key={pathname}>
        <MasarErrorBoundary>
          <Outlet />
        </MasarErrorBoundary>
      </main>
      <footer className="foot">
        <span>MASAR</span>
        <Link to="/privacy">{mz.t('privacy')}</Link>
      </footer>
      {narrow ? <nav className="bot" aria-label={mz.t('bottomNav')}>{bottomItems.map(item)}</nav> : null}
      <div className={`toast${toast.on ? ' on' : ''}`} role="status" aria-live="polite">{toast.key ? t(toast.key) : ''}</div>
    </>
  )
}
