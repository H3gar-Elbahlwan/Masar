import { describe, expect, it } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { memoryStore, supabaseStore, toRow } from './opportunitiesRepo'
import type { Opportunity } from './radar'

const item: Opportunity = {
  id: 'example-one', title: 'T', organization: 'O', type: 'internship', country: 'Egypt', tracks: ['net'], deadline: null,
  official_url: 'https://example.org/apply', last_checked: '2026-12-01', level: 'beginner', mode: 'online', requirements: ['A'],
}

describe('memory store (same contract as the database store)', () => {
  it('lists, adds, updates and removes', async () => {
    const store = memoryStore([])
    expect(await store.list()).toEqual([])
    expect(await store.save(item)).toBe(true)
    expect(await store.save({ ...item, title: 'Changed' })).toBe(true)
    const rows = (await store.list()) as { id: string; title: string }[]
    expect(rows).toHaveLength(1)
    expect(rows[0].title).toBe('Changed')
    expect(await store.remove('example-one')).toBe(true)
    expect(await store.remove('example-one')).toBe(false)
    expect(await store.list()).toEqual([])
  })
})

describe('database store', () => {
  it('maps an item to a row with explicit nulls for the optional fields', () => {
    expect(toRow(item)).toMatchObject({ id: 'example-one', city: null, duration_text: null, summary: null, deadline: null })
  })

  // A tiny stand-in for the client: it records the table and the call, and answers like PostgREST.
  const fakeClient = (reply: { data?: unknown; error?: unknown }, log: string[]) => {
    const chain: Record<string, unknown> = {}
    const answer = Promise.resolve({ data: reply.data ?? null, error: reply.error ?? null })
    Object.assign(chain, {
      select: (cols: string) => (log.push(`select ${cols.split(',')[0]}`), chain),
      order: () => answer,
      upsert: (row: { id: string }, opts: { onConflict: string }) => (log.push(`upsert ${row.id} on ${opts.onConflict}`), answer),
      delete: () => (log.push('delete'), chain),
      eq: (col: string, val: string) => (log.push(`eq ${col}=${val}`), answer),
    })
    return { from: (table: string) => (log.push(`from ${table}`), chain) } as unknown as SupabaseClient
  }

  it('reads from the opportunities table', async () => {
    const log: string[] = []
    const rows = await supabaseStore(fakeClient({ data: [{ id: 'a' }] }, log)).list()
    expect(rows).toEqual([{ id: 'a' }])
    expect(log).toEqual(['from opportunities', 'select id'])
  })
  it('reports a failed read as an error, and a refused write as false', async () => {
    const bad = { error: { code: '42501' } }
    await expect(supabaseStore(fakeClient(bad, [])).list()).rejects.toThrow()
    expect(await supabaseStore(fakeClient(bad, [])).save(item)).toBe(false)
    expect(await supabaseStore(fakeClient(bad, [])).remove('x')).toBe(false)
  })
  it('upserts on the id and deletes by id', async () => {
    const log: string[] = []
    const store = supabaseStore(fakeClient({}, log))
    expect(await store.save(item)).toBe(true)
    expect(await store.remove('example-one')).toBe(true)
    expect(log).toEqual(['from opportunities', 'upsert example-one on id', 'from opportunities', 'delete', 'eq id=example-one'])
  })
})
