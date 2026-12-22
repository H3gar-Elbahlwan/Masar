// How much of the master file still has English where an Arabic reader needs Arabic.
// Per track: cards missing an Arabic body field, and source-note lines missing Arabic.
import { readFileSync } from 'node:fs'

const m = JSON.parse(readFileSync(new URL('../src/data/master/masar-master-merged.json', import.meta.url), 'utf8'))
const tracks = [...m.tracks, { id: 'phase_0', cards: m.phase_0?.cards ?? [], projects: [] }]
/** True when the text already carries Arabic letters, so an Arabic reader is not being handed English. */
const ar = (t) => /[\u0600-\u06FF]/.test(String(t ?? ''))
const rows = []
let total = { cards: 0, lab: 0, cc: 0, as: 0, notes: 0, cost: 0, proj: 0, projEn: 0 }
for (const t of tracks) {
  const r = { track: t.id, cards: t.cards.length, lab: 0, cc: 0, as: 0, notes: 0, cost: 0, proj: 0, projEn: 0 }
  for (const c of t.cards) {
    if (c.practical_lab?.description && !ar(c.practical_lab.description) && !c.practical_lab.description_ar) r.lab++
    if (c.completion_criterion && !ar(c.completion_criterion) && !c.completion_criterion_ar) r.cc++
    if (c.assessment && !ar(c.assessment) && !c.assessment_ar) r.as++
    for (const g of [c.arabic_primary, c.english_alternative, c.official_documentation, c.lab_resources, c.additional_resources]) {
      if (g?.text && !ar(g.text) && !g.text_ar) r.notes++
    }
  }
  for (const c of t.cards) {
    const cost = c.cost
    if (!cost) continue
    for (const k of ['estimated_cost_before_start', 'free_route_gives_up', 'after_lab', 'secrets_rule', 'optional_paid_variant']) {
      const v = cost[k]
      if (typeof v === 'string' && v.trim() && !ar(v) && !cost[`${k}_ar`] && !/^[a-z0-9._-]+#/.test(v) && !/^[a-z0-9._-]+$/.test(v)) r.cost++
    }
    const flagsAr = Array.isArray(cost.flags_ar) && cost.flags_ar.length === (cost.flags ?? []).length ? cost.flags_ar : null
    for (const [i, f] of (cost.flags ?? []).entries()) if (!ar(f) && !flagsAr && !/^[a-z0-9._-]+#/.test(f) && !/^[a-z0-9._-]+$/.test(f)) r.cost++
  }
  for (const p of t.projects ?? []) {
    r.proj++
    if (!p.description_en && !/^[\x20-\x7E]*$/.test(String(p.description ?? ''))) r.projEn++
  }
  for (const k of ['lab', 'cc', 'as', 'notes', 'cost', 'proj', 'projEn']) total[k] += r[k]
  total.cards += r.cards
  rows.push(r)
}
for (const r of rows) console.log([r.track.padEnd(8), String(r.cards).padStart(3), 'lab', String(r.lab).padStart(3), 'cc', String(r.cc).padStart(3), 'as', String(r.as).padStart(3), 'notes', String(r.notes).padStart(3), 'cost', String(r.cost).padStart(3), 'projects', String(r.proj).padStart(2), 'needEn', String(r.projEn).padStart(2)].join(' '))
console.log('TOTAL', JSON.stringify(total))
