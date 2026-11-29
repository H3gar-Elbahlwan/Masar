import { DN } from '../data/content'
import { useApp } from '../state/context'

const C = 130
const R = 90

/** Six-axis RIASEC profile chart. */
export default function RadarChart({ values }: { values: readonly number[] }) {
  const { x } = useApp()
  const max = Math.max(...values, 1)
  const point = (i: number, f: number): [number, number] => {
    const a = -Math.PI / 2 + (i * Math.PI) / 3
    return [C + R * f * Math.cos(a), C + R * f * Math.sin(a)]
  }
  const polygon = (f: (i: number) => number) => DN.map((_, i) => point(i, f(i)).join(',')).join(' ')
  return (
    <svg viewBox="0 0 260 260" style={{ maxWidth: 280, display: 'block', margin: 'auto' }}>
      {[0.33, 0.66, 1].map((f) => (
        <polygon key={f} points={polygon(() => f)} fill="none" stroke="var(--bd)" />
      ))}
      <polygon
        points={polygon((i) => Math.max(0.08, values[i] / max))}
        fill="var(--brt)"
        fillOpacity={0.25}
        stroke="var(--brt)"
        strokeWidth={2}
        style={{ transformOrigin: '130px 130px', animation: 'rz .9s var(--ease)' }}
      />
      {DN.map((d, i) => {
        const [px, py] = point(i, 1.2)
        return (
          <text key={i} x={px} y={py + 4} textAnchor="middle" fontSize={11} fill="var(--tx)">
            {x(d)}
          </text>
        )
      })}
    </svg>
  )
}
