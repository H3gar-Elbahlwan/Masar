import { CLUSTERS, INTEREST_ITEMS, TASK_ITEMS } from '../data/bank'
import { TRACKS } from '../data/tracks'
import type { BankItem, TaskItem } from '../types'

/**
 * Scoring for the new assessment. Two stages, and the split is the point.
 *
 * Part A scores interests exactly as the shipped engine does: the student's six-dimension vector and
 * each track's O*NET weights are centred on their own mean, and the score is the cosine between them
 * on 0..100. Shape, not size, so a track whose profile is a copy of another's cannot score the same.
 *
 * Part B is asked inside the cluster part A produced and cannot move a track that part A separated by
 * more than TASK_REORDER_WINDOW. That is deliberate: the old stage 2 let four +1 answers overturn a
 * large stage-1 lead, and that is why a quarter of students ended on the path that had come third.
 *
 * Confidence is reported, never hidden: how many items the student passed on, whether the two halves
 * of the test agree, and how far apart the top two tracks are.
 */

const DIMS = 6
const mean = (v: readonly number[]) => v.reduce((s, x) => s + x, 0) / (v.length || 1)
const centre = (v: readonly number[]) => {
  const m = mean(v)
  return v.map((x) => x - m)
}

export type Answers = readonly (number | null)[]

export interface ScoredTrack {
  id: string
  /** 0..100, the shape similarity shown to the student. */
  p: number
  /** Unrounded, used for ordering. */
  raw: number
  dims: number[]
  shares: number[]
}

export interface Confidence {
  /** high when the halves agree, nothing was passed on, and the top two are clearly apart. */
  level: 'high' | 'medium' | 'low'
  passedOn: number
  /** Cosine between the two half-scores, -1..1. Low or negative means the answers conflict. */
  agreement: number
  /** Displayed points between the first and second track. */
  margin: number
}

export interface InterestResult {
  u: number[]
  top: ScoredTrack[]
  confidence: Confidence
}

const TRACK_VECTORS = TRACKS.map((t) => ({ id: t.id, v: centre(t.v), key: centre(t.v).map((x) => x.toFixed(6)).join(',') }))

function vectorFrom(answers: Answers, items: readonly BankItem[] = INTEREST_ITEMS): number[] {
  const u = new Array(DIMS).fill(0)
  answers.forEach((choice, i) => {
    if (choice === null || choice === undefined) return
    const item = items[i]
    if (!item || choice >= item.options.length) return // the "none of these" option adds nothing
    item.options[choice].w.forEach((w, d) => (u[d] += w))
  })
  return u
}

function rank(u: number[]): ScoredTrack[] {
  const cu = centre(u)
  const cuN = Math.hypot(...cu)
  const scored = TRACKS.map((track, i) => {
    const cv = TRACK_VECTORS[i].v
    const cvN = Math.hypot(...cv)
    const cos = cuN > 0 && cvN > 0 ? cv.reduce((s, w, d) => s + w * cu[d], 0) / (cuN * cvN) : 0
    const parts = track.v.map((w, d) => Math.abs(cu[d] * w))
    const total = parts.reduce((s, x) => s + x, 0)
    const shares = total > 0 ? parts.map((x) => Math.round((x / total) * 100)) : parts.map(() => 0)
    const dims = parts.map((x, d) => ({ x, d })).sort((a, b) => b.x - a.x || a.d - b.d).slice(0, 3).map((r) => r.d)
    return { id: track.id, key: TRACK_VECTORS[i].key, p: Math.round(Math.max(0, Math.min(100, cos * 100))), raw: cos * 100, dims, shares }
  })
  return scored
    .sort((a, b) => b.raw - a.raw)
    // one of a duplicate pair, never both: the higher-ranked one wins
    .filter((row, i, all) => all.findIndex((other) => other.key === row.key) === i)
    .slice(0, 3)
    .map(({ id, p, raw, dims, shares }) => ({ id, p, raw, dims, shares }))
}

/** Part A. Answers are option indices; `null` means the student has not answered that item yet. */
export function scoreInterest(answers: Answers): InterestResult {
  const u = vectorFrom(answers)
  const top = rank(u)
  const passedOn = answers.filter((a) => a === 3).length
  // split half: odd items against even items, which is the cheapest honest consistency check there is
  const odd = vectorFrom(answers.map((a, i) => (i % 2 === 0 ? a : null)))
  const even = vectorFrom(answers.map((a, i) => (i % 2 === 1 ? a : null)))
  const co = centre(odd)
  const ce = centre(even)
  const den = Math.hypot(...co) * Math.hypot(...ce)
  const agreement = den > 0 ? co.reduce((s, x, d) => s + x * ce[d], 0) / den : 0
  const margin = top.length > 1 ? top[0].p - top[1].p : 0
  const level: Confidence['level'] =
    passedOn === 0 && agreement >= 0.5 && margin >= 8 ? 'high' : passedOn <= 3 && agreement >= 0.2 ? 'medium' : 'low'
  return { u, top, confidence: { level, passedOn, agreement: +agreement.toFixed(2), margin } }
}

/** How far apart two tracks may be on part A and still be reordered by part B. */
export const TASK_REORDER_WINDOW = 8

export interface TaskResult {
  cluster: string
  /** Votes per track inside the cluster, in the order the student's answers produced them. */
  votes: { id: string; n: number }[]
  /** The final order, with part B applied only inside the window. */
  order: { id: string; p: number; moved: boolean }[]
}

/**
 * Part B. The cluster comes from part A; the answers are option indices per task item of that cluster.
 * A track can only move past another whose part-A score is within TASK_REORDER_WINDOW of it, so a
 * couple of clicks can never overturn a clear lead.
 */
export function scoreTask(traitTop: readonly ScoredTrack[], answers: Answers, cluster?: string): TaskResult {
  const items: readonly TaskItem[] = TASK_ITEMS.filter((item) => !cluster || item.cluster === cluster)
  const inCluster = new Set<string>(cluster ? (CLUSTERS as Record<string, readonly string[]>)[cluster] ?? [] : traitTop.map((t) => t.id))
  const votes = new Map<string, number>()
  answers.forEach((choice, i) => {
    const item = items[i]
    if (!item || choice === null || choice === undefined) return
    const option = item.options[choice]
    if (!option) return
    option.targets.filter((id) => inCluster.has(id)).forEach((id) => votes.set(id, (votes.get(id) ?? 0) + 1))
  })
  const candidates = traitTop.filter((t) => inCluster.has(t.id))
  const order = [...candidates].sort((a, b) => {
    const withinWindow = Math.abs(a.p - b.p) <= TASK_REORDER_WINDOW
    if (!withinWindow) return b.p - a.p
    const vd = (votes.get(b.id) ?? 0) - (votes.get(a.id) ?? 0)
    return vd !== 0 ? vd : b.p - a.p
  })
  return {
    cluster: cluster ?? '',
    votes: [...votes.entries()].map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n),
    order: order.map((t) => ({ id: t.id, p: t.p, moved: t.id !== candidates.find((c) => c.p === t.p)?.id })),
  }
}
