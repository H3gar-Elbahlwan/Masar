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
