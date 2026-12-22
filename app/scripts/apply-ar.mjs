// Applies one Arabic translation patch to the master file. English text is never modified:
// the Arabic goes into the *_ar fields beside it. Re-running a patch is safe.
import { readFileSync, writeFileSync } from 'node:fs'

const patchPath = process.argv[2]
if (!patchPath) throw new Error('usage: node scripts/apply-ar.mjs <patch.json>')
const file = new URL('../src/data/master/masar-master-merged.json', import.meta.url)
const m = JSON.parse(readFileSync(file, 'utf8'))
const patch = JSON.parse(readFileSync(patchPath, 'utf8'))
const ar = (t) => /[\u0600-\u06FF]/.test(String(t ?? ''))

const cards = new Map()
for (const t of m.tracks) for (const c of t.cards) cards.set(c.id, c)
for (const c of m.phase_0?.cards ?? []) cards.set(c.id, c)
const projects = new Map()
for (const t of m.tracks) for (const p of t.projects ?? []) projects.set(p.id, p)

const phrases = patch.phrases ?? {}
const rules = (patch.rules ?? []).map(([re, out]) => [new RegExp(re), out])
/** Arabic for an English line: an exact phrase, then a pattern, otherwise null. */
function translate(text) {
  if (!text || ar(text)) return null
  if (phrases[text]) return phrases[text]
  for (const [re, out] of rules) {
    const hit = re.exec(text)
    if (hit) return out.replace(/\$(\d)/g, (_, i) => hit[Number(i)])
  }
  return null
}

let hitCards = 0, missCards = 0, hitNotes = 0, missNotes = new Set()
for (const [id, v] of Object.entries(patch.cards ?? {})) {
  const c = cards.get(id)
  if (!c) throw new Error(`no card ${id}`)
  if (v.lab) c.practical_lab = { ...(c.practical_lab ?? {}), description_ar: v.lab }
  if (v.cc) c.completion_criterion_ar = v.cc
  if (v.as) c.assessment_ar = v.as
  // English for a field whose own text is Arabic
  if (v.l) c.practical_lab = { ...(c.practical_lab ?? {}), description_en: v.l }
  if (v.c) c.completion_criterion_en = v.c
  if (v.a) c.assessment_en = v.a
  hitCards++
}
for (const c of cards.values()) {
  for (const k of ['practical_lab', 'completion_criterion', 'assessment']) {
    const src = k === 'practical_lab' ? c.practical_lab?.description : c[k]
    if (!src || ar(src)) continue
    const out = translate(src)
    if (!out) { missCards++; continue }
    if (k === 'practical_lab') c.practical_lab.description_ar = c.practical_lab.description_ar ?? out
    else c[`${k}_ar`] = c[`${k}_ar`] ?? out
  }
  for (const g of [c.arabic_primary, c.english_alternative, c.official_documentation, c.lab_resources, c.additional_resources]) {
    if (!g?.text || ar(g.text) || g.text_ar) continue
    const out = translate(g.text)
    if (out) { g.text_ar = out; hitNotes++ } else missNotes.add(g.text)
  }
}
// Cost box lines: an exact map from the English line to its Arabic.
let hitCost = 0
const costMap = patch.cost ?? {}
for (const c of cards.values()) {
  const cost = c.cost
  if (!cost) continue
  for (const k of ['estimated_cost_before_start', 'free_route_gives_up', 'after_lab', 'secrets_rule', 'optional_paid_variant']) {
    const v = cost[k]
    if (typeof v !== 'string' || !v.trim() || ar(v)) continue
    const out = costMap[v]
    if (out && !cost[`${k}_ar`]) { cost[`${k}_ar`] = out; hitCost++ }
  }
  if (Array.isArray(cost.flags) && cost.flags.length) {
    // A flag with no Arabic stays as it is (an internal code is not rendered anyway).
    const out = cost.flags.map((f) => (ar(f) ? f : costMap[f] ?? f))
    cost.flags_ar = out
    hitCost += out.filter((x, i) => x !== cost.flags[i]).length
  }
}

let hitProjects = 0
for (const [id, v] of Object.entries(patch.projects ?? {})) {
  const p = projects.get(id)
  if (!p) throw new Error(`no project ${id}`)
  if (v.name) p.name_en = v.name
  if (v.description) p.description_en = v.description
  if (v.criteria) p.criteria_en = v.criteria
  if (v.costNote) p.cost_note_en = v.costNote
  hitProjects++
}
writeFileSync(file, JSON.stringify(m, null, 2) + '\n')
console.log(`cards from patch: ${hitCards}, notes filled: ${hitNotes}, notes left: ${missNotes.size}, cost lines: ${hitCost}, projects: ${hitProjects}`)
for (const t of missNotes) console.log('  note left:', t)
