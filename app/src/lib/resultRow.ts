import { fromRow, toLegacyRow, toRow, type SavedResult } from './resultModel'

/**
 * Reading and writing the account copy of the result.
 *
 * `quiz_results.s2` comes from migration 0007. A Supabase table rejects a write that names a column it
 * does not have, so naming `s2` before that migration is run would fail the whole upsert and lose the
 * stage-1 result. Both helpers therefore try the full row first and fall back to the row that has
 * always existed, which keeps the app working exactly as before until the column is there.
 */

interface RowResult {
  data?: unknown
  error?: unknown
}

interface ResultTable {
  select(columns: string): { maybeSingle(): PromiseLike<RowResult> }
  upsert(row: Record<string, unknown>, options: { onConflict: string }): PromiseLike<RowResult>
}

interface ResultClient {
  from(table: 'quiz_results'): ResultTable
}

const hasError = (r: RowResult | null | undefined): boolean => Boolean(r && r.error)

/** Reads the saved result, with the narrowing when the column exists. */
export async function selectResultRow(client: unknown): Promise<{ result: SavedResult | null; error: boolean }> {
  const db = client as ResultClient
  const full = await db.from('quiz_results').select('answers, u, top, s2').maybeSingle()
  if (!hasError(full)) {
    return { result: full?.data ? fromRow(full.data as Record<string, unknown>) : null, error: false }
  }
  const legacy = await db.from('quiz_results').select('answers, u, top').maybeSingle()
  return {
    result: legacy?.data ? fromRow(legacy.data as Record<string, unknown>) : null,
    error: hasError(legacy),
  }
}

/** Writes the saved result, with the narrowing when the column exists. */
export async function upsertResultRow(client: unknown, userId: string, result: SavedResult): Promise<{ error: boolean }> {
  const db = client as ResultClient
  const full = await db.from('quiz_results').upsert(toRow(userId, result), { onConflict: 'user_id' })
  if (!hasError(full)) return { error: false }
  const legacy = await db.from('quiz_results').upsert(toLegacyRow(userId, result), { onConflict: 'user_id' })
  return { error: hasError(legacy) }
}
