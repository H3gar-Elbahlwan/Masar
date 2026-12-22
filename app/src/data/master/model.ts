// Pure selectors over the master file. No numbers are hard coded here:
// every figure comes from the data. Nothing in this file edits the data.
import { phaseAr, phaseEn, trackAr, trackEn } from './displayNames'
import type { Card, Gap, Master, Phase, SharedModule, Source, Track, TrackGap } from './types'

export interface Model {
  master: Master
  tracks: Map<string, Track>
  cards: Map<string, Card>
  modules: Map<string, SharedModule>
  /** card id of a shared_reference card -> the module it points to */
  refToModule: Map<string, string>
  /** every source of every track by id (a card may list a source owned by another track) */
  sources: Map<string, Source>
}

export function buildModel(master: Master): Model {
  const tracks = new Map(master.tracks.map((t) => [t.id, t]))
  const cards = new Map<string, Card>()
  for (const c of master.phase_0.cards) cards.set(c.id, c)
  for (const t of master.tracks) for (const c of t.cards) cards.set(c.id, c)
  const modules = new Map(master.registry.shared_modules.map((m) => [m.id, m]))
  const refToModule = new Map<string, string>()
  for (const m of master.registry.shared_modules)
    for (const id of Object.values(m.referenced_by_cards ?? {})) refToModule.set(id, m.id)
  const sources = new Map<string, Source>()
  for (const t of master.tracks) for (const s of t.sources) sources.set(s.id, s)
  return { master, tracks, cards, modules, refToModule, sources }
}

/** Module id of the shared Phase 0 a track points to (owner track uses `owns`), or null. */
export function phase0ModuleId(t: Track): string | null {
  const r = t.phase_0_reference as { shared_module?: string; owns?: string } | null
  return r?.shared_module ?? r?.owns ?? null
}

/** Phases in display order: prereq phases first, then numbered, as listed in tracks[].phases. */
export function orderedPhases(t: Track): Phase[] {
  return [...t.phases].sort((a, b) => a.order - b.order)
}

/** Card box text comes from the card itself, verbatim. Never derived from tracks[].gaps. */
export function cardGap(c: Card): Gap | null {
  return c.gap?.present ? c.gap : null
}

/** Phase and track gaps come from tracks[].gaps. Card scope rows are not shown here. */
export function levelGaps(t: Track): TrackGap[] {
  return (t.gaps ?? []).filter((g) => g.scope !== 'card')
}

/**
 * What a visitor may see: a source that is rejected or unreachable is a review record, not a study resource.
 * This is a render filter. The data keeps every source and its status.
 */
export const isVisibleSource = (s: Pick<Source, 'verification_status'>): boolean =>
  s.verification_status !== 'rejected' && s.verification_status !== 'unreachable'

/**
 * Optional records whose free status is unconfirmed stay out of the visitor list: we do not recommend a paid
 * item as if it were free. Filtered like a rejected source, and the panel count drops with them.
 */
const HIDDEN_OPTIONAL = new Set(['ml.opt.01', 'ai.opt.01', 'devops.opt.res-killercoda'])
export const isVisibleOptional = (o: { id: string }): boolean => !HIDDEN_OPTIONAL.has(o.id)

/** The line that must show when the track itself says no verified Arabic source exists. */
export function noArabicSource(c: Card): boolean {
  return c.arabic_primary?.coverage === 'none'
}

/** Every source id a card refers to, including additional_resources and lab_resources. */
export function cardSourceIds(c: Card): string[] {
  const ar = c.additional_resources as { source_ids?: string[] } | undefined
  return [
    ...(c.arabic_primary?.source_ids ?? []),
    ...(c.english_alternative?.source_ids ?? []),
    ...(c.official_documentation?.source_ids ?? []),
    ...(c.lab_resources?.source_ids ?? []),
    ...(ar?.source_ids ?? []),
  ].filter((id, i, a) => a.indexOf(id) === i)
}

/** Only in_path = false keeps a source out of a phase. Unreachable sources stay visible with their badge. */
export function isOutsidePath(s: Source): boolean {
  return s.in_path === false
}

export interface ResolvedSources {
  shown: Source[]
  /** Referenced by the card but marked in_path = false: not shown as a path source, the card gets a note. */
  outsidePath: Source[]
  /** Ids the card mentions that do not exist in the track's sources (a data problem, reported not hidden). */
  missing: string[]
}

export function resolveSources(t: Track | undefined, ids: string[], all?: ReadonlyMap<string, Source>): ResolvedSources {
  const byId = new Map((t?.sources ?? []).map((s) => [s.id, s]))
  const out: ResolvedSources = { shown: [], outsidePath: [], missing: [] }
  for (const id of ids) {
    const s = byId.get(id) ?? all?.get(id)
    if (!s) out.missing.push(id)
    else if (isOutsidePath(s)) out.outsidePath.push(s)
    else out.shown.push(s)
  }
  return out
}

const clean = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null)
type L = 'ar' | 'en'
/** Arabic page: Arabic title, else English. English page: English title, else Arabic. Master text is never translated. */
export const displayTitle = (c: Pick<Card, 'id' | 'title_ar' | 'title_en'>, lang: L = 'ar') =>
  (lang === 'ar' ? clean(c.title_ar) ?? clean(c.title_en) : clean(c.title_en) ?? clean(c.title_ar)) ?? c.id

/** One label for compact places (select options, chips, breadcrumbs). */
export const displayPhaseName = (p: Pick<Phase, 'id' | 'name_ar' | 'name_en'>, lang: L = 'ar') =>
  (lang === 'ar' ? phaseAr(p) ?? phaseEn(p) : phaseEn(p) ?? phaseAr(p)) ?? p.id
export const displayTrackName = (t: Pick<Track, 'id' | 'name_ar' | 'name_en'>, lang: L = 'ar') =>
  (lang === 'ar' ? trackAr(t) ?? trackEn(t) : trackEn(t) ?? trackAr(t)) ?? t.id

/** The English technical name: the label that stays in place in both languages. */
export const trackLabel = (t: Pick<Track, 'id' | 'name_en'>) => trackEn(t)
/** The short Arabic line shown under the English name. Null when the file and the Arabic names have nothing. */
export const trackSubtitle = (t: Pick<Track, 'id' | 'name_ar'>) => trackAr(t)

/** Channel is a string for most sources and an object {name, handle, note} for some. Always returns text or null. */
export function channelName(s: Pick<Source, 'channel'>): string | null {
  const c = s.channel
  if (c == null) return null
  if (typeof c === 'string') return clean(c)
  return clean(c.name) ?? clean(c.handle)
}

/** Cards of a phase that count for progress, with shared references replaced by their module cards. */
export function phaseCardIds(m: Model, ph: Phase): string[] {
  const ids: string[] = []
  for (const id of ph.card_ids) {
    const c = m.cards.get(id)
    if (!c) continue
    if (c.kind === 'shared_reference') ids.push(...(m.modules.get(c.shared_module ?? m.refToModule.get(id) ?? '')?.content_card_ids ?? []))
    else ids.push(id)
  }
  return [...new Set(ids)]
}

export function phasePercent(m: Model, ph: Phase, completed: ReadonlySet<string>): number {
  const ids = phaseCardIds(m, ph)
  return ids.length ? Math.round((ids.filter((id) => completed.has(id)).length / ids.length) * 100) : 0
}

/** First card the student has not finished, in reading order (Phase 0 module first). */
export function nextCard(m: Model, trackId: string, completed: ReadonlySet<string>): string | null {
  const t = m.tracks.get(trackId)
  if (!t) return null
  const p0 = m.modules.get(phase0ModuleId(t) ?? '')
  for (const id of p0?.content_card_ids ?? []) if (!completed.has(id)) return id
  for (const ph of orderedPhases(t))
    for (const id of ph.card_ids) {
      const c = m.cards.get(id)
      if (!c) continue
      if (c.kind === 'shared_reference') {
        const mod = m.modules.get(c.shared_module ?? m.refToModule.get(id) ?? '')
        for (const cid of mod?.content_card_ids ?? []) if (!completed.has(cid)) return cid
      } else if (!completed.has(id)) return id
    }
  return null
}

export interface Progress {
  done: number
  total: number
  hoursDone: number
  hoursTotal: number
  /** how many cards in the denominator have no estimated_hours (not counted as zero hours silently) */
  hoursUnknown: number
  percent: number
}

/**
 * THE list of cards a path is made of: Phase 0 module cards first, then every phase in order, with a
 * shared_reference card replaced by the owner module's content cards (stored once, counted everywhere).
 * Every card count of a path comes from this one list, so two numbers can never disagree again.
 */
export function pathCardIds(m: Model, trackId: string): string[] {
  const t = m.tracks.get(trackId)
  if (!t) return []
  const ids: string[] = []
  const p0 = m.modules.get(phase0ModuleId(t) ?? '')
  for (const cid of p0?.content_card_ids ?? []) ids.push(cid)
  for (const ph of t.phases)
    for (const id of ph.card_ids) {
      const c = m.cards.get(id)
      if (!c) continue
      if (c.kind === 'shared_reference') {
        const mod = m.modules.get(c.shared_module ?? m.refToModule.get(id) ?? '')
        for (const cid of mod?.content_card_ids ?? []) ids.push(cid)
      } else ids.push(id)
    }
  return [...new Set(ids)]
}

/** How many cards a path holds. Derived from pathCardIds, never from a separate count. */
export function pathCardCount(m: Model, trackId: string): number {
  return pathCardIds(m, trackId).length
}

/**
 * Progress for one track from the student's rows (set of completed card ids).
 * The card list is pathCardIds(), so the total here is the same number the path tile shows.
 */
export function trackProgress(m: Model, trackId: string, completed: ReadonlySet<string>): Progress {
  const ids = new Set(pathCardIds(m, trackId))
  let done = 0, hoursDone = 0, hoursTotal = 0, hoursUnknown = 0
  for (const id of ids) {
    const h = m.cards.get(id)?.estimated_hours ?? null
    if (h == null) hoursUnknown++
    else hoursTotal += h
    if (completed.has(id)) {
      done++
      if (h != null) hoursDone += h
    }
  }
  const total = ids.size
  return { done, total, hoursDone, hoursTotal, hoursUnknown, percent: total ? Math.round((done / total) * 100) : 0 }
}

/** Module is satisfied when every content card of the owner module is completed. */
export function moduleDone(m: Model, moduleId: string, completed: ReadonlySet<string>): boolean {
  const mod = m.modules.get(moduleId)
  return !!mod && mod.content_card_ids.length > 0 && mod.content_card_ids.every((id) => completed.has(id))
}

/** Display counts for the UI. Taken from the file's own counts and arrays, never typed in. */
export function displayCounts(m: Model) {
  const c = m.master.counts as Record<string, number>
  return {
    tracks: m.master.tracks.length,
    cards: c.total_cards,
    sources: c.total_sources,
    gaps: c.total_gaps, // number of gap records, NOT a number of cards with a gap
    projects: c.total_projects,
    optional: c.total_optional_outside_path,
    sharedModules: c.shared_modules,
  }
}
