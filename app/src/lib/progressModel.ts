// Pure progress helpers (no imports, testable without a database).
export interface ProgressRow {
  card_id: string
  done: boolean
  lab_done: boolean
  criterion_met: boolean
  seconds_spent: number
  last_position: string | null
}

/** Cards the student finished. Pure, so it is testable without a database. */
export function completedSet(rows: readonly ProgressRow[]): Set<string> {
  return new Set(rows.filter((r) => r.done).map((r) => r.card_id))
}

export const emptyRow = (card_id: string): ProgressRow => ({ card_id, done: false, lab_done: false, criterion_met: false, seconds_spent: 0, last_position: null })

export const LOCAL_KEY = 'masar.progress.v1'

export function serializeLocal(rows: ReadonlyMap<string, ProgressRow>): string {
  return JSON.stringify({ v: 1, rows: [...rows.values()] })
}

/** Reads the device copy. Anything malformed or for an unknown card is dropped, never trusted. */
export function parseLocal(text: string | null, isKnown: (id: string) => boolean): Map<string, ProgressRow> {
  const out = new Map<string, ProgressRow>()
  if (!text) return out
  try {
    const data: unknown = JSON.parse(text)
    const rows = (data as { rows?: unknown })?.rows
    if (!Array.isArray(rows)) return out
    for (const r of rows as Record<string, unknown>[]) {
      if (typeof r?.card_id !== 'string' || !isKnown(r.card_id)) continue
      const secs = typeof r.seconds_spent === 'number' && Number.isFinite(r.seconds_spent) ? Math.min(Math.max(0, Math.floor(r.seconds_spent)), 31536000) : 0
      out.set(r.card_id, {
        card_id: r.card_id,
        done: r.done === true,
        lab_done: r.lab_done === true,
        criterion_met: r.criterion_met === true,
        seconds_spent: secs,
        last_position: typeof r.last_position === 'string' ? r.last_position.slice(0, 200) : null,
      })
    }
  } catch {
    return new Map()
  }
  return out
}

/** Union of device and account rows. Returns the merged map and the rows the account is missing. */
export function mergeForSync(local: ReadonlyMap<string, ProgressRow>, remote: ReadonlyMap<string, ProgressRow>) {
  const merged = new Map(remote)
  const toSave: ProgressRow[] = []
  for (const [id, l] of local) {
    const r = remote.get(id)
    const m: ProgressRow = r
      ? { ...r, done: r.done || l.done, lab_done: r.lab_done || l.lab_done, criterion_met: r.criterion_met || l.criterion_met, seconds_spent: Math.max(r.seconds_spent, l.seconds_spent) }
      : l
    if (!r || m.done !== r.done || m.lab_done !== r.lab_done || m.criterion_met !== r.criterion_met || m.seconds_spent !== r.seconds_spent) toSave.push(m)
    merged.set(id, m)
  }
  return { merged, toSave }
}
