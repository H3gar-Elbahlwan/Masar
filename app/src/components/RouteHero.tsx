import { ROUTE_LABELS } from '../data/content'
import { useApp } from '../state/context'

const NODES = [
  [30, 250],
  [130, 196],
  [250, 130],
  [410, 40],
] as const

/** Animated route graphic on the landing page. */
export default function RouteHero() {
  const { x, t } = useApp()
  const path = 'M30 250C130 250 120 140 220 150S340 60 410 40'
  return (
    <svg viewBox="0 0 440 300" role="img" aria-label={t('routeAlt')}>
      <path className="rt b" d={path} />
      <path className="rt a" d={path} />
      {NODES.map(([cx, cy], i) => (
        <g key={i}>
          <circle
            className="nd"
            cx={cx}
            cy={cy}
            r={9}
            style={{ animationDelay: `${0.4 + i * 0.5}s` }}
          />
          <text className="rt-l" x={cx} y={cy + 28} textAnchor="middle">
            {x(ROUTE_LABELS[i])}
          </text>
        </g>
      ))}
    </svg>
  )
}
