// XP and achievements (pure). An item is awarded once: its key is the whole identity of the award,
// so writing the same key twice can never pay twice, on the device or in the database.
import type { ProgressRow } from './progressModel'

export const XP_POINTS = { card: 20, lab: 75, quiz: 50, phase: 100 } as const
export type XpKind = keyof typeof XP_POINTS

export const XP_LOCAL_KEY = 'masar.xp.v1'

export const XP_ITEM = {
  card: (cardId: string) => `card:${cardId}`,
  lab: (cardId: string) => `lab:${cardId}`,
  quiz: () => 'quiz',
  phase: (trackId: string, phaseId: string) => `phase:${trackId}:${phaseId}`,
}

const ID = '[a-z0-9-]+\\.[A-Za-z0-9._-]+'
const ITEM = new RegExp(`^(?:card|lab):${ID}$|^quiz$|^phase:[a-z0-9-]+:${ID}$`)

export const isValidXpItem = (v: unknown): v is string => typeof v === 'string' && v.length <= 200 && ITEM.test(v)

export function kindOf(item: string): XpKind | null {
  if (item === 'quiz') return 'quiz'
  if (item.startsWith('card:')) return 'card'
  if (item.startsWith('lab:')) return 'lab'
  if (item.startsWith('phase:')) return 'phase'
  return null
}

/** Total XP of a set of awarded items. Unknown items are ignored, never counted. */
export function xpTotal(items: Iterable<string>): number {
  let total = 0
  for (const item of items) {
    const kind = kindOf(item)
    if (kind) total += XP_POINTS[kind]
  }
  return total
}

export function serializeXp(items: ReadonlySet<string>): string {
  return JSON.stringify({ v: 1, items: [...items] })
}

/** Reads the device copy. Anything malformed is dropped, never trusted. */
export function parseXp(text: string | null): Set<string> {
  const out = new Set<string>()
  if (!text) return out
  try {
    const data: unknown = JSON.parse(text)
    const items = (data as { items?: unknown })?.items
    if (!Array.isArray(items)) return out
    for (const item of items) if (isValidXpItem(item)) out.add(item)
  } catch {
    return out
  }
  return out
}

/** What the student's progress has earned: one item per finished card, per finished lab, per finished phase. */
export function itemsFromProgress(
  rows: ReadonlyMap<string, ProgressRow>,
  finishedPhases: readonly { trackId: string; phaseId: string }[],
  quizDone: boolean,
): Set<string> {
  const out = new Set<string>()
  for (const row of rows.values()) {
    if (row.done) out.add(XP_ITEM.card(row.card_id))
    if (row.lab_done) out.add(XP_ITEM.lab(row.card_id))
  }
  for (const p of finishedPhases) out.add(XP_ITEM.phase(p.trackId, p.phaseId))
  if (quizDone) out.add(XP_ITEM.quiz())
  return out
}

export type AchievementKey = 'firstCard' | 'fiveCards' | 'firstQuiz' | 'firstLab' | 'fullPath'

export interface Achievement {
  key: AchievementKey
  done: boolean
}

const countPrefix = (items: Iterable<string>, prefix: string) => {
  let n = 0
  for (const item of items) if (item.startsWith(prefix)) n++
  return n
}

/** The five simple achievements. `finishedPaths` counts paths whose every card is done. */
export function achievements(items: ReadonlySet<string>, finishedPaths: number): Achievement[] {
  return [
    { key: 'firstCard', done: countPrefix(items, 'card:') >= 1 },
    { key: 'fiveCards', done: countPrefix(items, 'card:') >= 5 },
    { key: 'firstQuiz', done: items.has('quiz') },
    { key: 'firstLab', done: countPrefix(items, 'lab:') >= 1 },
    { key: 'fullPath', done: finishedPaths >= 1 },
  ]
}

/** Items earned that are not awarded yet. */
export function missingItems(earned: ReadonlySet<string>, awarded: ReadonlySet<string>): string[] {
  return [...earned].filter((item) => !awarded.has(item))
}
