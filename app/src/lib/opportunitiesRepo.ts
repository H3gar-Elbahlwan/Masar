import type { SupabaseClient } from '@supabase/supabase-js'
import type { Opportunity } from './radar'

/** Where the Radar items live. The app talks to this, never to a JSON file. */
export interface OpportunitiesStore {
  /** Raw rows. The caller validates them (validateOpportunities). */
  list(): Promise<unknown[]>
  /** Insert or update one item (admins only in the database). */
  save(o: Opportunity): Promise<boolean>
  remove(id: string): Promise<boolean>
}

const COLUMNS = 'id, title, organization, type, country, tracks, deadline, official_url, last_checked, level, mode, city, duration_text, requirements, summary, created_at, updated_at'

export function toRow(o: Opportunity) {
  return {
    id: o.id, title: o.title, organization: o.organization, type: o.type, country: o.country, tracks: o.tracks,
    deadline: o.deadline, official_url: o.official_url, last_checked: o.last_checked, level: o.level, mode: o.mode,
    city: o.city ?? null, duration_text: o.duration_text ?? null, requirements: o.requirements, summary: o.summary ?? null,
  }
}

/** The real store: the `opportunities` table. Row Level Security decides who may write. */
export function supabaseStore(client: SupabaseClient): OpportunitiesStore {
  return {
    async list() {
      const { data, error } = await client.from('opportunities').select(COLUMNS).order('deadline', { ascending: true, nullsFirst: false })
      if (error) throw new Error('load_failed')
      return (data ?? []) as unknown[]
    },
    async save(o) {
      const { error } = await client.from('opportunities').upsert(toRow(o), { onConflict: 'id' })
      return !error
    },
    async remove(id) {
      const { error } = await client.from('opportunities').delete().eq('id', id)
      return !error
    },
  }
}

/** An in-memory store with the same behaviour. Used by tests, and handy for local work without a database. */
export function memoryStore(initial: readonly unknown[] = []): OpportunitiesStore {
  let rows: unknown[] = [...initial]
  const idOf = (r: unknown) => (r as { id?: unknown })?.id
  return {
    async list() {
      return [...rows]
    },
    async save(o) {
      const row = toRow(o)
      rows = rows.some((r) => idOf(r) === o.id) ? rows.map((r) => (idOf(r) === o.id ? row : r)) : [...rows, row]
      return true
    },
    async remove(id) {
      const before = rows.length
      rows = rows.filter((r) => idOf(r) !== id)
      return rows.length < before
    },
  }
}
