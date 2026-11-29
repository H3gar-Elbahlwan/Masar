import { useNavigate } from 'react-router'
import { useApp } from '../state/context'

/** Minimal "page not found" screen (not part of the prototype; built only from existing styles). */
export default function NotFound() {
  const { t } = useApp()
  const navigate = useNavigate()
  return (
    <div className="wrap nar">
      <h1 style={{ fontSize: '2.4rem' }}>404</h1>
      <p className="mu">{t('notFound')}</p>
      <button className="btn g" onClick={() => navigate('/')}>
        {t('home')}
      </button>
    </div>
  )
}
