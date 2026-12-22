import { describe, expect, it } from 'vitest'
import { TRACKS } from '../data/tracks'
import { fromRow, toLegacyRow, toRow, type SavedResult } from './resultModel'
import { stage2QuestionsFor } from './stage2'
import { selectResultRow, upsertResultRow } from './resultRow'

const topIds = TRACKS.slice(0, 3).map((track) => track.id)
const served = stage2QuestionsFor(topIds).length

const result: SavedResult = {
  answers: [0, 1, 2],
  u: [10, 20, 30, 40, 50, 60],
  top: topIds.map((id, i) => ({ id, p: 80 - i, dims: [0, 1, 2], shares: [50, 30, 20, 0, 0, 0] })),
  // One answer per served question, which is what the validation requires of a narrowing.
  s2: { answers: Array.from({ length: served }, () => 0), status: 'done', points: Object.fromEntries(topIds.map((id, i) => [id, i === 0 ? 2 : 1])) },
}

/** A client that behaves like a table without the s2 column: any row naming s2 is rejected. */
function clientWithoutS2(written: Record<string, unknown>[]) {
  return {
    from: () => ({
      select: (columns: string) => ({
        maybeSingle: async () => {
          if (columns.includes('s2')) return { data: null, error: { message: 'column quiz_results.s2 does not exist' } }
          return { data: { answers: result.answers, u: result.u, top: result.top }, error: null }
        },
      }),
      upsert: async (row: Record<string, unknown>) => {
        if ('s2' in row) return { error: { message: 'column quiz_results.s2 does not exist' } }
        written.push(row)
        return { error: null }
      },
    }),
  }
}

/** A client with the column in place. */
function clientWithS2(written: Record<string, unknown>[]) {
  return {
    from: () => ({
      select: (columns: string) => ({
        maybeSingle: async () =>
          columns.includes('s2')
            ? { data: { answers: result.answers, u: result.u, top: result.top, s2: result.s2 }, error: null }
            : { data: null, error: { message: 'unexpected legacy read' } },
      }),
      upsert: async (row: Record<string, unknown>) => {
        written.push(row)
        return { error: null }
      },
    }),
  }
}

describe('the account copy of the result', () => {
  it('carries the narrowing in the row, and reads it back', () => {
    const row = toRow('user-1', result)
    expect(row.s2).toEqual(result.s2)
    expect(fromRow(row as unknown as Record<string, unknown>)?.s2).toEqual(result.s2)
  })

  it('leaves the narrowing out of the legacy row and reads a row without one as stage 1', () => {
    const legacy = toLegacyRow('user-1', result)
    expect('s2' in legacy).toBe(false)
    const read = fromRow({ answers: result.answers, u: result.u, top: result.top })
    expect(read?.s2).toBeNull()
    expect(read?.top).toHaveLength(3)
  })

  it('writes and reads the narrowing when the column exists', async () => {
    const written: Record<string, unknown>[] = []
    expect(await upsertResultRow(clientWithS2(written), 'user-1', result)).toEqual({ error: false })
    expect(written[0].s2).toEqual(result.s2)
    const read = await selectResultRow(clientWithS2([]))
    expect(read.error).toBe(false)
    expect(read.result?.s2?.status).toBe('done')
  })

  it('falls back to the columns that exist when the column is missing, and never throws', async () => {
    const written: Record<string, unknown>[] = []
    expect(await upsertResultRow(clientWithoutS2(written), 'user-1', result)).toEqual({ error: false })
    expect(written).toHaveLength(1)
    expect('s2' in written[0]).toBe(false)
    expect(written[0].answers).toEqual(result.answers)
    const read = await selectResultRow(clientWithoutS2([]))
    expect(read.error).toBe(false)
    expect(read.result?.s2).toBeNull()
    expect(read.result?.top).toHaveLength(3)
  })

  it('reports an error instead of throwing when the write fails both ways', async () => {
    const broken = {
      from: () => ({
        select: () => ({ maybeSingle: async () => ({ data: null, error: { message: 'offline' } }) }),
        upsert: async () => ({ error: { message: 'offline' } }),
      }),
    }
    expect(await upsertResultRow(broken, 'user-1', result)).toEqual({ error: true })
    const read = await selectResultRow(broken)
    expect(read.error).toBe(true)
    expect(read.result).toBeNull()
  })
})
