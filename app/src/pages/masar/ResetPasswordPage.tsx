import { useState } from 'react'
import { Link } from 'react-router'
import { setNewPassword, type Result } from '../../lib/auth'
import { useAuth } from '../../state/authContext'
import { useMz } from '../../state/useMz'

export default function ResetPasswordPage() {
  const { t } = useMz()
  const { ready, user } = useAuth()
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState<Result | null>(null)
  if (!ready) return <p className="mu">{t('wait')}</p>
  if (!user) return <div className="pn">{t('resetInvalid')} <Link to="/account">{t('resetAsk')}</Link></div>
  return (
    <form className="pn" onSubmit={async (e) => { e.preventDefault(); setMsg(await setNewPassword(pw)) }}>
      <h1 style={{ fontSize: '2rem' }}>{t('resetTitle')}</h1>
      <p><label>{t('resetNew')}<br /><input type="password" dir="ltr" value={pw} autoComplete="new-password" onChange={(e) => setPw(e.target.value)} /></label></p>
      <button className="btn">{t('resetBtn')}</button>
      {msg?.key && <p role="status" className={msg.ok ? '' : 'mz-note'}>{t(msg.key)}</p>}
    </form>
  )
}
