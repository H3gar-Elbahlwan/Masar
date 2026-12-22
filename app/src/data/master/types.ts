// Types for masar-master.json. Mirrors the file; nothing here adds values.
export type VerificationStatus = 'verified' | 'partial' | 'candidate' | 'rejected' | 'unreachable'
export type ArabicCoverage = 'full' | 'partial' | 'none' | 'not_rated'
export type LevelClass = 'required' | 'background' | 'optional'
export type IsFree = boolean | 'partial' | 'unknown'
export type PhaseKey = number | 'prereq' | null

/** Added by the gap patch merge. The original gap text is never changed; this says what the check found. */
export interface GapResolution {
  status: 'closed' | 'still_open' | 'note'
  verification_status: VerificationStatus | null
  narrowed?: boolean
  closure_kind?: string
  source_ids: string[]
  evidence: string | null
  remaining: string | null
  note: string | null
  /** a URL string, or an object such as { url, status, note } */
  candidates_not_added: (string | Record<string, unknown>)[]
  checked_at: string
  patch: string
}

export interface Gap {
  resolution?: GapResolution
  present: boolean
  arabic_source_missing?: boolean
  texts: string[]
  derived?: boolean
}

/** Item shape differs by track. Read `coverage`, never the legacy `status`. */
export interface EpisodeRange {
  source_id?: string
  position?: string
  first_title?: string
  first_url?: string
  [k: string]: unknown
}

export interface ArabicItem {
  source_id?: string
  lessons?: string | null
  topic?: string
  topic_ar?: string | null
  topic_en?: string | null
  note_ar?: string | null
  episodes?: string | EpisodeRange[] | null
  coverage?: 'full' | 'partial' | 'none' | null
}

export interface SourceRefs {
  source_ids: string[]
  text: string | null
  /** Arabic text for the note on this group, when the source line was written in English. */
  text_ar?: string | null
}

export interface Cost {
  in_path_cost_usd: number
  estimated_cost_before_start: string | null
  free_route_gives_up: string | null
  optional_paid_variant: string | null
  after_lab: string | null
  secrets_rule: string | null
  flags: string[]
  // Arabic for the same lines, so an Arabic card never shows the cost box in English.
  estimated_cost_before_start_ar?: string | null
  free_route_gives_up_ar?: string | null
  optional_paid_variant_ar?: string | null
  after_lab_ar?: string | null
  secrets_rule_ar?: string | null
  flags_ar?: string[]
}

export interface Card {
  id: string
  legacy_id?: string
  track: string
  kind: 'card' | 'shared_reference'
  phase: PhaseKey
  level_class: LevelClass
  title_en: string | null
  title_ar: string | null
  prerequisites: string[]
  estimated_hours: number | null
  arabic_primary: { coverage: ArabicCoverage; source_ids: string[]; items: ArabicItem[]; text: string | null; text_ar?: string | null }
  english_alternative: SourceRefs
  official_documentation: SourceRefs
  lab_resources?: SourceRefs
  practical_lab: { description?: string; description_ar?: string | null; [k: string]: unknown } | null
  completion_criterion: string | null
  completion_criterion_ar?: string | null
  completion_criterion_en?: string | null
  assessment: string | null
  assessment_ar?: string | null
  assessment_en?: string | null
  verification_status: VerificationStatus | null
  gap: Gap
  cost: Cost
  shared_module: string | null
  [k: string]: unknown
}

export interface Source {
  id: string
  track: string
  title: string
  url: string | null
  verification_status: VerificationStatus
  language?: string
  resource_type?: string
  last_verified_at?: string | null
  is_free: IsFree
  in_path: boolean
  /** a string, or {name, handle, note} for 43 sources in the file */
  channel: string | { name?: string | null; handle?: string | null; note?: string | null } | null
  instructor: string | null
  publisher: string | null
  is_reupload_channel: boolean
  note?: string | null
  same_url_as: string[]
  video_count_verified: number | null
  duration_minutes_verified: number | null
  playlist_last_updated: string | null
  newest_video_age: string | null
  oldest_video_age: string | null
  [k: string]: unknown
}

export interface Phase {
  id: string
  order: number
  phase: PhaseKey
  name_en: string | null
  name_ar: string | null
  goal_ar: string | null
  level_class: LevelClass
  card_ids: string[]
  estimated_hours: number | null
}

export interface TrackGap {
  scope: 'card' | 'phase' | 'track'
  card_id?: string
  phase_id?: string
  texts: string[]
  arabic_source_missing?: boolean
  derived?: boolean
  resolution?: GapResolution
  [k: string]: unknown
}

export interface Project {
  id: string
  name: string
  description: string | null
  after_card_ids: string[]
  cost_note: string | null
  criteria: unknown
  // English text for a project whose own brief is written in Arabic. The Arabic stays in the base fields.
  name_en?: string | null
  description_en?: string | null
  criteria_en?: string | null
  cost_note_en?: string | null
}

export interface Optional {
  id: string
  name: string
  kind: string
  card_id?: string
  reason?: string
  cost_note?: string
  free_route_gives_up?: string | null
  is_free?: IsFree
  [k: string]: unknown
}

export interface Track {
  id: string
  name_en: string
  name_ar: string | null
  zero_spend: boolean
  phase_0_reference: { shared_module: string; [k: string]: unknown } | null
  phases: Phase[]
  cards: Card[]
  projects: Project[]
  sources: Source[]
  rejected_sources: Record<string, unknown>[]
  claims_audit: Record<string, unknown>[]
  optional_outside_path: Optional[]
  gaps: TrackGap[]
  extras: unknown
}

export interface SharedModule {
  id: string
  title: string
  owner_track: string
  content_card_ids: string[]
  used_by: string[]
  referenced_by_cards: Record<string, string>
  estimated_hours: number | null
  [k: string]: unknown
}

export interface Master {
  meta: { name: string; version: number; track_ids: string[]; [k: string]: unknown }
  vocabulary: Record<string, { values: unknown[]; definitions?: Record<string, string> }>
  rendering: { palette: { levels: Record<string, string>; badges: Record<string, string>; gap_box: Record<string, string>; cost_box: Record<string, string> }; [k: string]: unknown }
  registry: { shared_modules: SharedModule[] }
  phase_0: { cards: Card[]; [k: string]: unknown }
  tracks: Track[]
  counts: Record<string, unknown>
}
