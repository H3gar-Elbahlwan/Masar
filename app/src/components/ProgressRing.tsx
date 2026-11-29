const CIRCUMFERENCE = 2 * Math.PI * 44

/** Circular progress indicator used on the dashboard. `value` is 0..1. */
export default function ProgressRing({ value }: { value: number }) {
  return (
    <svg width="110" height="110" viewBox="0 0 110 110">
      <circle cx="55" cy="55" r="44" fill="none" stroke="var(--s2)" strokeWidth="9" />
      <circle
        cx="55"
        cy="55"
        r="44"
        fill="none"
        stroke="var(--brt)"
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - value)}
        transform="rotate(-90 55 55)"
        style={{ transition: 'stroke-dashoffset 1s var(--ease)' }}
      />
      <text x="55" y="61" textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--tx)">
        {Math.round(value * 100)}%
      </text>
    </svg>
  )
}
