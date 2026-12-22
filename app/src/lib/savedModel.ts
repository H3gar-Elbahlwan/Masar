// Saved opportunity ids kept on this device (pure helpers, no imports).
export const SAVED_KEY = 'masar.saved.v1'

export function serializeSaved(ids: ReadonlySet<string>): string {
  return JSON.stringify({ v: 1, ids: [...ids] })
}

/** Reads the device copy. Anything malformed, or an id that is not a current opportunity, is dropped. */
export function parseSaved(text: string | null, isKnown: (id: string) => boolean): Set<string> {
  const out = new Set<string>()
  if (!text) return out
  try {
    const ids = (JSON.parse(text) as { ids?: unknown })?.ids
    if (Array.isArray(ids)) for (const id of ids) if (typeof id === 'string' && isKnown(id)) out.add(id)
  } catch {
    return new Set()
  }
  return out
}
