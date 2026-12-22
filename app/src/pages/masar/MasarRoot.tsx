import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { buildModel, type Model } from '../../data/master/model'
import { MasterContext } from '../../data/master/masterContext'
import type { Master } from '../../data/master/types'
import AuthProvider from '../../state/AuthProvider'
import ProgressProvider from '../../state/ProgressProvider'

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; model: Model }

/** Loads the master file on demand, then gives every MASAR page the model, the session and the progress. */
export default function MasarRoot() {
  const [state, setState] = useState<State>({ status: 'loading' })
  useEffect(() => {
    let live = true
    import('../../data/master/masar-master.json')
      .then((m) => live && setState({ status: 'ready', model: buildModel(m.default as unknown as Master) }))
      .catch(() => live && setState({ status: 'error' }))
    return () => {
      live = false
    }
  }, [])

  if (state.status === 'loading') return <div className="wrap" dir="rtl" lang="ar"><p className="mu">بنحمّل المسارات...</p></div>
  if (state.status === 'error')
    return <div className="wrap" dir="rtl" lang="ar"><div className="pn mz-gap">ما قدرناش نحمّل بيانات المسارات. جرّب تحدّث الصفحة.</div></div>

  const { palette } = state.model.master.rendering
  const vars = {
    '--mz-required': palette.levels.required, '--mz-background': palette.levels.background, '--mz-optional': palette.levels.optional,
    '--mz-verified': palette.badges.verified, '--mz-partial': palette.badges.partial, '--mz-candidate': palette.badges.candidate,
    '--mz-rejected': palette.badges.rejected, '--mz-unreachable': palette.badges.unreachable,
    '--mz-gap-bg': palette.gap_box.background, '--mz-gap-bd': palette.gap_box.border,
    '--mz-cost-bg': palette.cost_box.background, '--mz-cost-bd': palette.cost_box.border,
  } as React.CSSProperties
  return (
    <MasterContext.Provider value={state.model}>
      <AuthProvider>
        <ProgressProvider>
          <div className="wrap mz" dir="rtl" lang="ar" style={vars}>
            <Outlet />
          </div>
        </ProgressProvider>
      </AuthProvider>
    </MasterContext.Provider>
  )
}
