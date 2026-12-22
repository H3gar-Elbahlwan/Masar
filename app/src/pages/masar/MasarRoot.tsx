import { useContext, useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import MasarErrorBoundary from '../../components/masar/MasarErrorBoundary'
import { useMz } from '../../state/useMz'
import { buildModel, type Model } from '../../data/master/model'
import { MasterContext } from '../../data/master/masterContext'
import type { Master } from '../../data/master/types'
import { supabase } from '../../lib/supabase'
import { supabaseStore } from '../../lib/opportunitiesRepo'
import { OpportunitiesContext } from '../../state/opportunitiesContext'
import ProgressProvider from '../../state/ProgressProvider'
import XpProvider from '../../state/XpProvider'

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; model: Model }

/** Loads the master file on demand, then gives every MASAR page the model, the session and the progress. */
export default function MasarRoot() {
  const { t } = useMz()
  const { pathname } = useLocation()
  const injected = useContext(OpportunitiesContext)
  const store = useMemo(() => injected ?? (supabase ? supabaseStore(supabase) : null), [injected])
  const [state, setState] = useState<State>({ status: 'loading' })
  useEffect(() => {
    let live = true
    import('../../data/master/masar-master-merged.json')
      .then((m) => live && setState({ status: 'ready', model: buildModel(m.default as unknown as Master) }))
      .catch(() => live && setState({ status: 'error' }))
    return () => {
      live = false
    }
  }, [])

  if (state.status === 'loading') return <div className="wrap"><p className="mu">{t('loading')}</p></div>
  if (state.status === 'error')
    return <div className="wrap"><div className="pn mz-gap">{t('loadError')}</div></div>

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
      <OpportunitiesContext.Provider value={store}>
        <ProgressProvider>
          <XpProvider>
            <div className="wrap mz" style={vars}>
              <MasarErrorBoundary key={pathname}>
                <Outlet />
              </MasarErrorBoundary>
            </div>
          </XpProvider>
        </ProgressProvider>
      </OpportunitiesContext.Provider>
    </MasterContext.Provider>
  )
}
