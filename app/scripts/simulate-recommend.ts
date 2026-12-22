// Random-answer simulation over the REAL recommend(): how often each track is in the top 3 and in first place.
// Usage: node --experimental-strip-types scripts/simulate-recommend.ts [sheets=200000] [seed=2026]
// (Node 22.6 or newer. `npm run simulate` runs it.)
import { QUESTIONS } from '../src/data/content.ts'
import { TRACKS } from '../src/data/tracks.ts'
import { recommend } from '../src/lib/recommend.ts'

const sheets = Number(process.argv[2] ?? 200000)
let state = Number(process.argv[3] ?? 2026) >>> 0

/** mulberry32: a small seeded generator, so a run can be repeated exactly. */
function random(): number {
  state = (state + 0x6d2b79f5) >>> 0
  let t = state
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const inTop3 = new Map<string, number>()
const inFirst = new Map<string, number>()
for (let n = 0; n < sheets; n++) {
  const answers = QUESTIONS.map((q) => Math.floor(random() * q.options.length))
  recommend(answers).top.forEach((r, place) => {
    inTop3.set(r.id, (inTop3.get(r.id) ?? 0) + 1)
    if (place === 0) inFirst.set(r.id, (inFirst.get(r.id) ?? 0) + 1)
  })
}

const pct = (count: number | undefined) => (((count ?? 0) / sheets) * 100).toFixed(2).padStart(6) + '%'
const rows = TRACKS.map((t) => ({ id: t.id, name: t.n[0], top3: inTop3.get(t.id) ?? 0, first: inFirst.get(t.id) ?? 0 })).sort((a, b) => b.top3 - a.top3)

console.log(`${sheets} random answer sheets, ${QUESTIONS.length} questions each\n`)
console.log('track'.padEnd(8) + 'name'.padEnd(30) + 'top 3'.padStart(8) + 'first'.padStart(9))
for (const r of rows) console.log(r.id.padEnd(8) + r.name.slice(0, 28).padEnd(30) + pct(r.top3).padStart(8) + pct(r.first).padStart(9))
const never = rows.filter((r) => r.top3 === 0).map((r) => r.id)
console.log(`\nhighest top-3 rate: ${rows[0].id} ${pct(rows[0].top3).trim()}   lowest: ${rows[rows.length - 1].id} ${pct(rows[rows.length - 1].top3).trim()}`)
console.log(`never in the top 3: ${never.length ? never.join(', ') : 'none'}`)
