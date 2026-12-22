import { Component, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useMz } from '../../state/useMz'

function Fallback({ onRetry }: { onRetry: () => void }) {
  const { t } = useMz()
  return (
    <div className="pn" role="alert" data-testid="mz-error">
      <h2>{t('errTitle')}</h2>
      <p className="row"><Link className="btn" to="/paths">{t('errBack')}</Link><Link className="btn g" to="/">{t('errHome')}</Link><button className="btn g" onClick={onRetry}>{t('errRetry')}</button></p>
    </div>
  )
}

/** Catches a render error on one page and shows a message with a way back, instead of an empty screen. */
export default class MasarErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error('MASAR page error', error)
  }
  render() {
    return this.state.failed ? <Fallback onRetry={() => this.setState({ failed: false })} /> : this.props.children
  }
}
