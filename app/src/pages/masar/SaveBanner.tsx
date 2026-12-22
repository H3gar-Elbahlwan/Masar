import { Link } from 'react-router'
import { accountsEnabled } from '../../lib/supabase'
import { useAuth } from '../../state/authContext'
import { useProgress } from '../../state/progressContext'

/** Appears once there is something to save (first finished card) and the student has no account. */
export default function SaveBanner() {
  const { user } = useAuth()
  const { rows, syncError } = useProgress()
  if (syncError) return <div className="mz-note" role="alert">مقدرناش نحفظ أو نحمّل تقدمك من الحساب. اتأكد من النت وحدّث الصفحة. تقدمك اللي على الجهاز ما اتمسحش.</div>
  const hasValue = [...rows.values()].some((r) => r.done)
  if (user || !hasValue) return null
  return (
    <div className="mz-note" role="status">
      {accountsEnabled ? <>تقدمك محفوظ على الجهاز ده بس. <Link to="/account">سجّل حساب</Link> عشان يتحفظ على كل أجهزتك، وتقدمك الحالي هيتنقل معاك.</> : <>تقدمك محفوظ على الجهاز ده بس، والحسابات مش متفعلة دلوقتي.</>}
    </div>
  )
}
