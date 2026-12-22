// Turns master values into text a person can read. An object is never handed to the page as-is.
export function readableText(v: unknown): string {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (Array.isArray(v)) return v.map(readableText).filter(Boolean).join(', ')
  if (typeof v === 'object')
    return Object.entries(v as Record<string, unknown>)
      .map(([k, x]) => {
        const t = readableText(x)
        return t ? `${k}: ${t}` : ''
      })
      .filter(Boolean)
      .join('; ')
  return ''
}

/** A gap candidate is a plain URL string, or an object like { url, status, note }. */
export function readableCandidate(x: unknown): string {
  if (x && typeof x === 'object' && !Array.isArray(x)) {
    const o = x as Record<string, unknown>
    const known = [typeof o.url === 'string' ? o.url : '', typeof o.status === 'string' ? `(${o.status})` : '', typeof o.note === 'string' ? `- ${o.note}` : ''].filter(Boolean).join(' ')
    if (known) return known
  }
  return readableText(x)
}
