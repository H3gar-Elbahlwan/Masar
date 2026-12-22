// Build check (no dependencies). Reads the master file and compares what the
// platform would display with `counts` inside the same file. Never edits the file.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const file = join(here, '..', 'src', 'data', 'master', 'masar-master-merged.json')
const raw = readFileSync(file, 'utf8')
const d = JSON.parse(raw)
const V = d.vocabulary
const out = []
const log = (s = '') => out.push(s)
const diffs = []
const cmp = (label, got, want) => {
  if (got !== want) diffs.push(`${label}: platform=${got} counts=${want}`)
}

const p0 = d.phase_0 ?? {}
const p0Cards = p0.cards ?? []
const trackIds = d.tracks.map((t) => t.id)
cmp('track ids vs meta.track_ids', trackIds.join(','), d.meta.track_ids.join(','))

const allSrc = new Map(d.tracks.flatMap((t) => t.sources.map((x) => [x.id, x])))
const nullKey = (s) => (s == null ? 'null' : s)
const tally = (arr, f) => arr.reduce((m, x) => ((m[nullKey(f(x))] = (m[nullKey(f(x))] ?? 0) + 1), m), {})
const sameObj = (a, b) => JSON.stringify(Object.entries(a ?? {}).sort()) === JSON.stringify(Object.entries(b ?? {}).sort())

const missing = {} // field -> card ids
const addMissing = (f, id) => (missing[f] ??= []).push(id)
const nullStatus = []
const zeroSpend = []
const vocabBad = []
const gapCardMissingInArray = []
const gapArrayCardWithoutCardGap = []
const idBad = []
const orphanCards = []
const viaOther = []
const KNOWN = /^(arabic_primary|english_alternative|official_documentation|lab_resources)\./

for (const t of d.tracks) {
  const c = d.counts[t.id]
  cmp(`${t.id} cards`, t.cards.length, c.cards)
  cmp(`${t.id} shared_reference_cards`, t.cards.filter((x) => x.kind === 'shared_reference').length, c.shared_reference_cards)
  cmp(`${t.id} phases`, t.phases.length, c.phases)
  cmp(`${t.id} sources`, t.sources.length, c.sources)
  cmp(`${t.id} rejected_sources`, (t.rejected_sources ?? []).length, c.rejected_sources)
  cmp(`${t.id} claims_audit`, (t.claims_audit ?? []).length, c.claims_audit)
  cmp(`${t.id} projects`, (t.projects ?? []).length, c.projects)
  cmp(`${t.id} optional_outside_path`, (t.optional_outside_path ?? []).length, c.optional_outside_path)
  cmp(`${t.id} gaps`, (t.gaps ?? []).length, c.gaps)
  if (!sameObj(tally(t.cards, (x) => x.verification_status), c.status_cards)) diffs.push(`${t.id} status_cards differ`)
  if (!sameObj(tally(t.sources, (x) => x.verification_status), c.status_sources)) diffs.push(`${t.id} status_sources differ`)

  const src = new Map(t.sources.map((s) => [s.id, s]))
  const cardIds = new Set(t.cards.map((x) => x.id))
  const inPhase = new Map()
  for (const ph of t.phases) for (const id of ph.card_ids) {
    if (!cardIds.has(id) && !p0Cards.some((x) => x.id === id)) orphanCards.push(`${t.id}: phase ${ph.id} points to missing ${id}`)
    inPhase.set(id, ph.id)
  }
  const cardGapIds = new Set((t.gaps ?? []).filter((g) => g.scope === 'card').map((g) => g.card_id))
  for (const k of t.cards) {
    if (!k.id.startsWith(t.id + '.')) idBad.push(k.id)
    if (!inPhase.has(k.id)) orphanCards.push(`${t.id}: card ${k.id} is in no phase`)
    if (k.verification_status == null) nullStatus.push(k.id)
    else if (!V.verification_status.values.includes(k.verification_status)) vocabBad.push(`${k.id} status=${k.verification_status}`)
    if (!V.level_class.values.includes(k.level_class)) vocabBad.push(`${k.id} level_class=${k.level_class}`)
    if (k.kind !== 'shared_reference') {
      if (!V.arabic_coverage.values.includes(k.arabic_primary?.coverage)) vocabBad.push(`${k.id} coverage=${k.arabic_primary?.coverage}`)
      for (const it of k.arabic_primary?.items ?? []) if (it.coverage != null && !V.arabic_coverage.values.slice(0, 3).includes(it.coverage)) vocabBad.push(`${k.id} item coverage=${it.coverage}`)
      if (k.estimated_hours == null) addMissing('estimated_hours', k.id)
      if (!k.practical_lab) addMissing('practical_lab', k.id)
      if (!k.completion_criterion) addMissing('completion_criterion', k.id)
      if (!k.assessment) addMissing('assessment', k.id)
    }
    if (k.title_ar == null) addMissing('title_ar', k.id)
    if (k.gap?.present && cardGapIds.size > 0 && !cardGapIds.has(k.id)) gapCardMissingInArray.push(k.id)
    // Every source reference on the card, wherever it sits (deep walk), so no field is missed.
    const found = new Map() // id -> first path
    const walk = (v, path) => {
      if (typeof v === 'string') { if (/^[a-z0-9-]+\.src\./.test(v) && !found.has(v) && !path.startsWith('gap.resolution')) found.set(v, path) }
      else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`))
      else if (v && typeof v === 'object') for (const [kk, x] of Object.entries(v)) walk(x, path ? `${path}.${kk}` : kk)
    }
    walk(k, '')
    const ids = [...found.keys()]
    for (const [id, path] of found) if (!KNOWN.test(path)) viaOther.push(`${k.id} -> ${id} (field ${path.replace(/\[\d+\]/g, '[]')})`)
    for (const id of ids) {
      const s = src.get(id) ?? allSrc.get(id)
      if (!s) { zeroSpend.push(`${k.id} -> ${id}: source not found in any track`); continue }
      if (s.is_free !== true) zeroSpend.push(`${k.id} -> ${id}: is_free=${s.is_free}`)
      if (s.in_path === false) zeroSpend.push(`${k.id} -> ${id}: in_path=false`)
      if (['rejected', 'unreachable'].includes(s.verification_status)) zeroSpend.push(`${k.id} -> ${id}: ${s.verification_status}`)
    }
  }
  const cardsById = new Set(t.cards.map((x) => x.id))
  for (const g of t.gaps ?? []) if (g.scope === 'card' && cardsById.has(g.card_id)) {
    const k = t.cards.find((x) => x.id === g.card_id)
    if (!k.gap?.present) gapArrayCardWithoutCardGap.push(g.card_id)
  }
  for (const s of t.sources) {
    if (!V.verification_status.values.includes(s.verification_status)) vocabBad.push(`${s.id} status=${s.verification_status}`)
  }
}

// totals
const sum = (f) => d.tracks.reduce((n, t) => n + f(t), 0)
cmp('tracks_total', d.tracks.length, d.counts.tracks_total)
cmp('total_sources', sum((t) => t.sources.length), d.counts.total_sources)
cmp('total_gaps', sum((t) => (t.gaps ?? []).length), d.counts.total_gaps)
cmp('total_projects', sum((t) => (t.projects ?? []).length), d.counts.total_projects)
cmp('total_optional_outside_path', sum((t) => (t.optional_outside_path ?? []).length), d.counts.total_optional_outside_path)
cmp('shared_modules', (d.registry.shared_modules ?? []).length, d.counts.shared_modules)
cmp('phase_0 cards', p0Cards.length, d.counts.phase_0?.cards ?? d.counts.phase_0)
const allCards = sum((t) => t.cards.length) + p0Cards.length
cmp('total_cards (track cards + phase_0 cards)', allCards, d.counts.total_cards)

const emDash = (raw.match(/\u2014/g) ?? []).length

log('# BUILD_REPORT')
log()
log(`Master: ${d.meta.name} v${d.meta.version}, built_on ${d.meta.built_on}`)
log(`Platform totals: tracks=${d.tracks.length}, track cards=${sum((t) => t.cards.length)}, phase_0 cards=${p0Cards.length}, sources=${sum((t) => t.sources.length)}, track gaps=${sum((t) => (t.gaps ?? []).length)}, projects=${sum((t) => (t.projects ?? []).length)}, optional=${sum((t) => (t.optional_outside_path ?? []).length)}, shared modules=${(d.registry.shared_modules ?? []).length}`)
log(`counts block: ${JSON.stringify(Object.fromEntries(Object.entries(d.counts).filter(([k]) => !trackIds.includes(k))))}`)
log()
log('## Differences vs counts')
log(diffs.length ? diffs.map((x) => '- ' + x).join('\n') : '- none')
log()
log('## Cards with verification_status null (shown with no badge)')
log(nullStatus.length ? nullStatus.map((x) => '- ' + x).join('\n') : '- none')
log()
log('## Card gap present with no scope=card row, in tracks that DO list card gaps in the array (file not edited)')
log(gapCardMissingInArray.length ? gapCardMissingInArray.map((x) => '- ' + x).join('\n') : '- none')
log('Tracks that keep card gaps on the card only (mg, web, data, swdev, dm, mobile) are not listed: that is their convention, not an error.')
log()
log('## Card gap rows in the array whose card has gap.present false')
log(gapArrayCardWithoutCardGap.length ? gapArrayCardWithoutCardGap.map((x) => '- ' + x).join('\n') : '- none')
log()
log('## Zero-spend / source problems inside phases (data issues)')
log(zeroSpend.length ? zeroSpend.map((x) => '- ' + x).join('\n') : '- none')
log()
log('## Source references found outside the four standard fields (e.g. additional_resources)')
log(viaOther.length ? viaOther.map((x) => '- ' + x).join('\n') : '- none')
log()
log('## Vocabulary violations')
log(vocabBad.length ? vocabBad.map((x) => '- ' + x).join('\n') : '- none')
log()
log('## Id / structure problems')
log([...idBad.map((x) => `id outside namespace: ${x}`), ...orphanCards].map((x) => '- ' + x).join('\n') || '- none')
log()
log('## Missing or null fields (card ids; never filled in)')
for (const [f, ids] of Object.entries(missing)) log(`- ${f}: ${ids.length} cards${ids.length <= 12 ? ' (' + ids.join(', ') + ')' : ''}`)
log()
log(`## Em dash characters inside the master file: ${emDash} (UI strips none silently; see STATE.md)`)

const text = out.join('\n')
console.log(text)
writeFileSync(join(here, '..', 'docs', 'BUILD_REPORT.md'), text + '\n')
