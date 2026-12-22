import { useState } from 'react'
import { Link } from 'react-router'
import { setNewPassword, type Result } from '../../lib/auth'
import { useAuth } from '../../state/authContext'

export default function ResetPasswordPage() {
  const { ready, user } = useAuth()
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState<Result | null>(null)
  if (!ready) return <p className="mu">لحظة...</p>
  if (!user) return <div className="pn">الرابط ده منتهي أو مش صالح. <Link to="/account">اطلب رابط جديد</Link></div>
  return (
    <form className="pn" onSubmit={async (e) => { e.preventDefault(); setMsg(await setNewPassword(pw)) }}>
      <h1 style={{ fontSize: '2rem' }}>باسورد جديد</h1>
      <p><label>الباسورد الجديد<br /><input type="password" dir="ltr" value={pw} autoComplete="new-password" onChange={(e) => setPw(e.target.value)} /></label></p>
      <button className="btn">غيّر الباسورد</button>
      {msg && <p role="status" className={msg.ok ? '' : 'mz-note'}>{msg.message}</p>}
    </form>
  )
}
