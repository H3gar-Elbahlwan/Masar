// One-off: removes a leading internal source code ("S21 ", "S10 ") from english_alternative.text and
// official_documentation.text of every card. Nothing else in the file is changed.
// Usage: node scripts/clean-master-codes.mjs [path-to-merged-master.json]
import { readFileSync, writeFileSync } from 'node:fs'

const file = process.argv[2] ?? new URL('../src/data/master/masar-master-merged.json', import.meta.url).pathname
const raw = readFileSync(file, 'utf8')
const data = JSON.parse(raw)
const FORMAT_OK = JSON.stringify(data, null, 2) + '\n' === raw
if (!FORMAT_OK) { console.error('Refusing to rewrite: re-serialising would reformat the file.'); process.exit(1) }

const before = structuredClone(data)
const CODE = /^S\d{1,3}\s+/
const FIELDS = ['english_alternative', 'official_documentation']
const examples = []
let changed = 0
const cards = [...data.tracks.flatMap((t) => t.cards), ...(data.phase_0?.cards ?? [])]
for (const c of cards)
  for (const f of FIELDS) {
    const o = c[f]
    if (o && typeof o.text === 'string' && CODE.test(o.text)) {
      const after = o.text.replace(CODE, '')
      if (examples.length < 3 && !examples.some((e) => e.field === f)) examples.push({ card: c.id, field: f, before: o.text, after })
      o.text = after
      changed++
    }
  }

// prove that only those strings changed
const paths = []
const walk = (a, b, p) => {
  if (a === b) return
  if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], `${p}.${k}`); return }
  paths.push(p)
}
walk(before, data, '')
const onlyText = paths.every((p) => /\.(english_alternative|official_documentation)\.text$/.test(p))
if (paths.length !== changed || !onlyText) { console.error('Unexpected differences, nothing written', paths.slice(0, 5)); process.exit(1) }

writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
const left = cards.flatMap((c) => FIELDS.map((f) => c[f]?.text)).filter((x) => typeof x === 'string' && CODE.test(x)).length
console.log(`file: ${file}\nstrings changed: ${changed}\nstill starting with a code in those two fields: ${left}`)
for (const e of examples) console.log(`\n${e.card} ${e.field}.text\n  before: ${e.before}\n  after:  ${e.after}`)
