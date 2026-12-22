import { useState } from 'react'
import { requestPasswordReset, signInWithEmail, signInWithGoogle, signOut, signUpWithEmail, updateDisplayName, type Result } from '../../lib/auth'
import { accountsEnabled } from '../../lib/supabase'
import { useAuth } from '../../state/authContext'

type Mode = 'login' | 'signup' | 'forgot'

export default function AccountPage() {
  const { ready, user, displayName, setDisplayName } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [edit, setEdit] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<Result | null>(null)

  const run = async (f: () => Promise<Result>) => {
    setBusy(true)
    setMsg(await f())
    setBusy(false)
  }

  if (!accountsEnabled) return <div className="pn"><h1>الحساب</h1><p>الحسابات مش متفعلة دلوقتي. تقدر تتصفح المسارات، وتقدمك بيتحفظ على الجهاز ده.</p></div>
  if (!ready) return <p className="mu">لحظة...</p>

  if (user) {
    const value = edit ?? displayName
    return (
      <div className="pn">
        <h1 style={{ fontSize: '2rem' }}>حسابي</h1>
        <p className="mu">{user.email}</p>
        <label>الاسم<br /><input value={value} maxLength={60} onChange={(e) => setEdit(e.target.value)} /></label>{' '}
        <button className="btn" disabled={busy} onClick={() => run(async () => { const r = await updateDisplayName(user.id, value); if (r.ok) { setDisplayName(value.trim()); setEdit(null) } return r })}>احفظ الاسم</button>
        {msg && <p role="status" className={msg.ok ? '' : 'mz-note'}>{msg.message}</p>}
        <p><button className="btn g" onClick={() => signOut()}>تسجيل خروج</button></p>
      </div>
    )
  }

  return (
    <form className="pn" onSubmit={(e) => { e.preventDefault(); run(() => mode === 'signup' ? signUpWithEmail(name, email, password) : mode === 'forgot' ? requestPasswordReset(email) : signInWithEmail(email, password)) }}>
      <h1 style={{ fontSize: '2rem' }}>{mode === 'signup' ? 'حساب جديد' : mode === 'forgot' ? 'نسيت الباسورد' : 'تسجيل الدخول'}</h1>
      <p><button type="button" className="btn g" disabled={busy} onClick={() => run(signInWithGoogle)}>كمّل بحساب جوجل</button></p>
      {mode === 'signup' && <p><label>الاسم<br /><input value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} /></label></p>}
      <p><label>الإيميل<br /><input type="email" dir="ltr" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} /></label></p>
      {mode !== 'forgot' && <p><label>الباسورد<br /><input type="password" dir="ltr" value={password} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} onChange={(e) => setPassword(e.target.value)} /></label></p>}
      <button className="btn" disabled={busy}>{mode === 'signup' ? 'سجّل' : mode === 'forgot' ? 'ابعت رابط التغيير' : 'ادخل'}</button>
      {msg && <p role="status" className={msg.ok ? '' : 'mz-note'}>{msg.message}</p>}
      <p className="sm">
        {mode !== 'login' && <button type="button" className="chip" onClick={() => { setMode('login'); setMsg(null) }}>عندي حساب</button>}
        {mode !== 'signup' && <button type="button" className="chip" onClick={() => { setMode('signup'); setMsg(null) }}>حساب جديد</button>}
        {mode !== 'forgot' && <button type="button" className="chip" onClick={() => { setMode('forgot'); setMsg(null) }}>نسيت الباسورد</button>}
      </p>
    </form>
  )
}
