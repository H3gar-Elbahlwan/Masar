/** Thin progress bar. The key restarts the "grow" animation whenever the value changes. */
export default function Bar({ p }: { p: number }) {
  return (
    <div className="bar">
      <i key={p} style={{ width: `${p}%` }} />
    </div>
  )
}
