import { useState } from 'react'
import { Link } from 'react-router'
import { deleteAccount, requestPasswordReset, signInWithEmail, signInWithGoogle, signOut, signUpWithEmail, updateDisplayName, type Result } from '../../lib/auth'
import { accountsEnabled } from '../../lib/supabase'
import { useAuth } from '../../state/authContext'
import { useMz } from '../../state/useMz'

type Mode = 'login' | 'signup' | 'forgot'

export default function AccountPage() {
  const { t } = useMz()
  const { ready, user, displayName, setDisplayName } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [edit, setEdit] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [askDelete, setAskDelete] = useState(false)
  const [msg, setMsg] = useState<Result | null>(null)

  const run = async (f: () => Promise<Result>) => {
    setBusy(true)
    setMsg(await f())
    setBusy(false)
  }
  const note = msg?.key ? <p role="status" className={msg.ok ? '' : 'mz-note'}>{t(msg.key)}</p> : null

  if (!accountsEnabled) return <div className="pn"><h1>{t('accountTitle')}</h1><p>{t('accountOff')}</p></div>
  if (!ready) return <p className="mu">{t('wait')}</p>

  if (user) {
    const value = edit ?? displayName
    return (
      <div className="pn">
        <h1 style={{ fontSize: '2rem' }}>{t('accountTitle')}</h1>
        <p className="mu" dir="ltr">{user.email}</p>
        <label>{t('nameLabel')}<br /><input value={value} maxLength={60} onChange={(e) => setEdit(e.target.value)} /></label>{' '}
        <button className="btn" disabled={busy} onClick={() => run(async () => { const r = await updateDisplayName(user.id, value); if (r.ok) { setDisplayName(value.trim()); setEdit(null) } return r })}>{t('saveName')}</button>
        {note}
        <p className="row"><Link className="btn g" to="/dashboard">{t('myProgressLink')}</Link><button className="btn g" onClick={() => signOut()}>{t('signOut')}</button></p>
        <div className="mz-danger">
          {askDelete ? (
            <div role="alertdialog" aria-label={t('deleteAccount')}>
              <p>{t('deleteWarn')}</p>
              <p className="row">
                <button
                  className="btn"
                  disabled={busy}
                  onClick={() => run(deleteAccount)}
                >
                  {t('deleteConfirm')}
                </button>
                <button className="btn g" onClick={() => setAskDelete(false)}>{t('deleteCancel')}</button>
              </p>
            </div>
          ) : (
            <button className="btn g" onClick={() => setAskDelete(true)}>{t('deleteAccount')}</button>
          )}
        </div>
      </div>
    )
  }

  const title = mode === 'signup' ? t('signup') : mode === 'forgot' ? t('forgot') : t('login')
  return (
    <form className="pn" onSubmit={(e) => { e.preventDefault(); run(() => mode === 'signup' ? signUpWithEmail(name, email, password) : mode === 'forgot' ? requestPasswordReset(email) : signInWithEmail(email, password)) }}>
      <h1 style={{ fontSize: '2rem' }}>{title}</h1>
      <p><button type="button" className="btn g" disabled={busy} onClick={() => run(signInWithGoogle)}>{t('google')}</button></p>
      {mode === 'signup' && <p><label>{t('nameLabel')}<br /><input value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} /></label></p>}
      <p><label>{t('emailLabel')}<br /><input type="email" dir="ltr" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} /></label></p>
      {mode !== 'forgot' && <p><label>{t('passwordLabel')}<br /><input type="password" dir="ltr" value={password} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} onChange={(e) => setPassword(e.target.value)} /></label></p>}
      <button className="btn" disabled={busy}>{mode === 'signup' ? t('doSignup') : mode === 'forgot' ? t('sendLink') : t('go')}</button>
      {note}
      <p className="sm">
        {mode !== 'login' && <button type="button" className="chip" onClick={() => { setMode('login'); setMsg(null) }}>{t('haveAccount')}</button>}
        {mode !== 'signup' && <button type="button" className="chip" onClick={() => { setMode('signup'); setMsg(null) }}>{t('newAccount')}</button>}
        {mode !== 'forgot' && <button type="button" className="chip" onClick={() => { setMode('forgot'); setMsg(null) }}>{t('forgot')}</button>}
      </p>
    </form>
  )
}
