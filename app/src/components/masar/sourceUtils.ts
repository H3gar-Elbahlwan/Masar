import { resolveSources } from '../../data/master/model'
import type { Source, Track } from '../../data/master/types'

/** Verified length of a source in hours (one decimal), or null when the file has no duration. */
export function hoursOf(s: Source): number | null {
  const m = s.duration_minutes_verified
  return typeof m === 'number' && m > 0 ? Math.round((m / 60) * 10) / 10 : null
}

export function sourcesIn(track: Track | undefined, ids: string[]) {
  return resolveSources(track, ids)
}
