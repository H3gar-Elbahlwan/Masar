// Smoke test for model.ts. Run: node --experimental-strip-types scripts/model-smoke.mjs
import { readFileSync } from 'node:fs'
import { buildModel, cardGap, levelGaps, resolveSources, cardSourceIds, trackProgress, moduleDone, displayCounts, orderedPhases } from '../src/data/master/model.ts'
const master = JSON.parse(readFileSync(new URL('../src/data/master/masar-master.json', import.meta.url), 'utf8'))
const m = buildModel(master)
let fail = 0
const ok = (c, msg) => { if (!c) { fail++; console.log('FAIL', msg) } }
ok(m.tracks.size === master.tracks.length, 'tracks index')
ok(m.cards.size === displayCounts(m).cards, 'card index equals counts.total_cards')
// card gap verbatim, never derived
const c = m.cards.get('cloud.p0-04-lab')
ok(cardGap(c)?.present === true, 'cloud.p0-04-lab shows its own card gap')
ok(!levelGaps(m.tracks.get('cloud')).some((g) => g.card_id === 'cloud.p0-04-lab'), 'no derived row for it')
// phase/track gaps only
for (const t of master.tracks) ok(levelGaps(t).every((g) => g.scope !== 'card'), `${t.id} level gaps`)
// zero spend: nothing excluded sneaks into shown
let excluded = 0
for (const t of master.tracks) for (const k of t.cards) {
  const r = resolveSources(t, cardSourceIds(k))
  excluded += r.excluded.length
  ok(r.shown.every((s) => s.is_free === true && s.in_path !== false), `${k.id} shown sources`)
}
console.log('excluded source references:', excluded)
const ex = (cid, sid) => { const k = m.cards.get(cid); const t = m.tracks.get(k.track); return resolveSources(t, cardSourceIds(k)).excluded.some((e) => e.id === sid) }
ok(ex('swdev.p6-01', 'swdev.src.mh-2'), 'swdev.p6-01 excludes swdev.src.mh-2')
ok(ex('ai.p5-01', 'ai.src.opencv-ar-gh'), 'ai.p5-01 excludes ai.src.opencv-ar-gh')
// progress: shared module stored once, counts in every track that references it
const net = m.modules.get('shared.net-foundation')
const done = new Set(net.content_card_ids)
ok(moduleDone(m, net.id, done), 'module done')
for (const tid of net.used_by) { const p = trackProgress(m, tid, done); ok(p.done === net.content_card_ids.length, `${tid} sees module done`); console.log(tid, JSON.stringify(p)) }
ok(trackProgress(m, 'cloud', new Set()).percent === 0, 'empty progress is 0')
ok(orderedPhases(m.tracks.get('cloud'))[0].phase === 'prereq', 'prereq first')
console.log(fail ? `${fail} failures` : 'smoke ok')
process.exit(fail ? 1 : 0)
