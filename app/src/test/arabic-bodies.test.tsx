import { describe, expect, it } from 'vitest'
import master from '../data/master/masar-master-merged.json'

/**
 * Every card body and every project brief must be readable in the language it is shown in:
 * Arabic for an Arabic card, English for an English reader. The English stays untouched in the
 * file; the Arabic sits beside it in the *_ar fields.
 */
const ar = (t: unknown) => /[\u0600-\u06FF]/.test(String(t ?? ''))
const ascii = (t: unknown) => /^[\x20-\x7E\n\r\t]*$/.test(String(t ?? ''))

const data = master as unknown as {
  tracks: {
    id: string
    cards: Record<string, unknown>[]
    projects?: Record<string, unknown>[]
  }[]
  phase_0?: { cards: Record<string, unknown>[] }
}
const cards = [...data.tracks.flatMap((t) => t.cards), ...(data.phase_0?.cards ?? [])]
const projects = data.tracks.flatMap((t) => t.projects ?? [])

describe('Arabic card bodies', () => {
  it('has every practical lab, completion criterion and assessment in Arabic', () => {
    const missing: string[] = []
    for (const c of cards) {
      const lab = (c.practical_lab as { description?: string; description_ar?: string } | null) ?? {}
      if (lab.description && !ar(lab.description) && !lab.description_ar) missing.push(`${c.id as string} lab`)
      for (const k of ['completion_criterion', 'assessment'] as const) {
        const en = c[k] as string | null
        if (en && !ar(en) && !(c[`${k}_ar`] as string | undefined)) missing.push(`${c.id as string} ${k}`)
      }
    }
    expect(missing).toEqual([])
  })

  it('has an Arabic line for every source note and every cost-box line', () => {
    const missing: string[] = []
    const isCode = (v: string) => /^[a-z0-9._-]+$/.test(v) || /^[a-z0-9._-]+#/.test(v)
    for (const c of cards) {
      for (const key of ['arabic_primary', 'english_alternative', 'official_documentation', 'lab_resources', 'additional_resources']) {
        const g = c[key] as { text?: string | null; text_ar?: string | null } | undefined
        if (g?.text && !ar(g.text) && !g.text_ar) missing.push(`${c.id as string} ${key}`)
      }
      const cost = c.cost as Record<string, unknown> | undefined
      if (cost) {
        for (const k of ['estimated_cost_before_start', 'free_route_gives_up', 'after_lab', 'secrets_rule', 'optional_paid_variant']) {
          const v = cost[k]
          if (typeof v === 'string' && v.trim() && !ar(v) && !cost[`${k}_ar`] && !isCode(v)) missing.push(`${c.id as string} cost.${k}`)
        }
        const flags = (cost.flags as string[] | undefined) ?? []
        const flagsAr = cost.flags_ar as string[] | undefined
        const flagsCovered = Array.isArray(flagsAr) && flagsAr.length === flags.length
        if (!flagsCovered) for (const f of flags) if (!ar(f) && !isCode(f)) missing.push(`${c.id as string} flag`)
      }
    }
    expect(missing).toEqual([])
  })
})

describe('English project briefs', () => {
  it('has English for every field whose own text is Arabic', () => {
    const missing: string[] = []
    for (const p of projects) {
      for (const [k, ek] of [['name', 'name_en'], ['description', 'description_en'], ['criteria', 'criteria_en'], ['cost_note', 'cost_note_en']] as const) {
        const v = p[k]
        if (typeof v === 'string' && v.trim() && !ascii(v) && !p[ek]) missing.push(`${p.id as string} ${k}`)
      }
    }
    expect(missing).toEqual([])
  })
})
