import type { SupabaseClient } from '@supabase/supabase-js'
import { isValidCardId } from './validators'
import type { ProgressRow } from './progressModel'

export type { ProgressRow } from './progressModel'
export { completedSet } from './progressModel'

export async function loadProgress(client: SupabaseClient): Promise<ProgressRow[]> {
  const { data, error } = await client.from('card_progress').select('card_id, done, lab_done, criterion_met, seconds_spent, last_position')
  if (error) throw new Error('load_failed')
  return (data ?? []) as ProgressRow[]
}

/** Writes one card. user_id comes from the session and Row Level Security re-checks it. */
export async function saveCard(
  client: SupabaseClient,
  userId: string,
  cardId: string,
  patch: Partial<Omit<ProgressRow, 'card_id'>>,
  isKnownCard: (id: string) => boolean,
): Promise<boolean> {
  if (!isValidCardId(cardId) || !isKnownCard(cardId)) return false
  const { error } = await client.from('card_progress').upsert({ user_id: userId, card_id: cardId, ...patch }, { onConflict: 'user_id,card_id' })
  return !error
}
