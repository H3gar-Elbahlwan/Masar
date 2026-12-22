// Run: node --experimental-strip-types scripts/radar-smoke.mjs  (checks the seed file against the rules)
import { readFileSync } from 'node:fs'
import { validateOpportunities, todayISO } from '../src/lib/radar.ts'
const seed = JSON.parse(readFileSync(new URL('../src/data/radar/opportunities.seed.json', import.meta.url), 'utf8'))
const master = JSON.parse(readFileSync(new URL('../src/data/master/masar-master-merged.json', import.meta.url), 'utf8'))
const r = validateOpportunities(seed.items, new Set(master.tracks.map((t) => t.id)), todayISO())
console.log(`radar seed: ${seed.items.length} items, ${r.valid.length} valid, ${r.errors.length} rejected`)
for (const e of r.errors) console.log(' -', e)
process.exit(r.errors.length ? 1 : 0)
