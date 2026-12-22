import type { SupabaseClient } from '@supabase/supabase-js'
import { isValidXpItem } from './xpModel'

/** Awarded XP items of the signed-in student. Row Level Security: own rows only. */
export async function loadXp(client: SupabaseClient): Promise<string[]> {
  const { data, error } = await client.from('xp_events').select('item')
  if (error) throw new Error('load_failed')
  return (data ?? []).map((r: { item: string }) => r.item).filter(isValidXpItem)
}

/**
 * Awards items that were not awarded before. The primary key (user_id, item) does the deduplication
 * on the server: a second write of the same item is ignored, so the same card can never pay twice.
 */
export async function awardXp(client: SupabaseClient, userId: string, items: readonly string[]): Promise<boolean> {
  const rows = items.filter(isValidXpItem).map((item) => ({ user_id: userId, item }))
  if (rows.length === 0) return true
  const { error } = await client.from('xp_events').upsert(rows, { onConflict: 'user_id,item', ignoreDuplicates: true })
  return !error
}
