// Smoke test for model.ts. Run: node --experimental-strip-types scripts/model-smoke.mjs
import { readFileSync } from 'node:fs'
import { isAttackLab } from '../src/data/master/labSafety.ts'
import { buildModel, cardGap, levelGaps, resolveSources, cardSourceIds, displayTitle, nextCard, trackProgress, moduleDone, displayCounts, orderedPhases } from '../src/data/master/model.ts'
const master = JSON.parse(readFileSync(new URL('../src/data/master/masar-master-merged.json', import.meta.url), 'utf8'))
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
// sources: only in_path=false is kept out; unreachable stays visible
let outside = 0, unreach = 0
for (const t of master.tracks) for (const k of t.cards) {
  const r = resolveSources(t, cardSourceIds(k), m.sources)
  outside += r.outsidePath.length
  unreach += r.shown.filter((s) => s.verification_status === 'unreachable').length
  ok(r.shown.every((s) => s.in_path !== false), `${k.id} shown sources`)
  ok(r.missing.length === 0, `${k.id} missing source ids ${r.missing}`)
}
console.log('outside path references:', outside, '| unreachable shown with badge:', unreach)
const sh = (cid, sid, kind) => { const k = m.cards.get(cid); const r = resolveSources(m.tracks.get(k.track), cardSourceIds(k), m.sources); return r[kind].some((s) => s.id === sid) }
ok(sh('swdev.p6-01', 'swdev.src.mh-2', 'outsidePath'), 'swdev.p6-01 outside path')
ok(sh('ai.p5-01', 'ai.src.opencv-ar-gh', 'outsidePath'), 'ai.p5-01 outside path')
ok(sh('cloud.p7-02', 'cloud.src.moe', 'shown'), 'cloud.p7-02 unreachable still shown')
ok(sh('devops.top-01-01-02', 'devops.src.res-gnu-bash', 'shown'), 'devops.top-01-01-02 unreachable still shown')
for (const id of ['gd.p3', 'gd.p4', 'dm.p1-01', 'dm.p3-06']) { const k = m.cards.get(id); const r = resolveSources(m.tracks.get(k.track), cardSourceIds(k), m.sources); ok(r.outsidePath.length > 0, `${id} has outside-path note`) }
// no gap invented: card gap only when gap.present
for (const k of m.cards.values()) ok((cardGap(k) !== null) === (k.gap?.present === true), `${k.id} gap`)
// title fallback
const noAr = [...m.cards.values()].filter((k) => !k.title_ar)
ok(noAr.length > 0 && noAr.every((k) => displayTitle(k) === (k.title_en?.trim() || k.id)), 'title_en fallback')
ok(nextCard(m, 'net', new Set()) === 'net.f01', 'next card starts at Phase 0')
ok(nextCard(m, 'net', new Set(m.modules.get('shared.net-foundation').content_card_ids)) !== 'net.f01', 'next card moves on')
// progress: shared module stored once, counts in every track that references it
const net = m.modules.get('shared.net-foundation')
const done = new Set(net.content_card_ids)
ok(moduleDone(m, net.id, done), 'module done')
for (const tid of net.used_by) { const p = trackProgress(m, tid, done); ok(p.done === net.content_card_ids.length, `${tid} sees module done`); console.log(tid, JSON.stringify(p)) }
ok(trackProgress(m, 'cloud', new Set()).percent === 0, 'empty progress is 0')
ok(orderedPhases(m.tracks.get('cloud'))[0].phase === 'prereq', 'prereq first')
const gated = [...m.cards.values()].filter(isAttackLab)
const gatedOther = gated.filter((k) => k.track !== 'pentest')
ok(gated.filter((k) => k.track === 'pentest').length === [...m.cards.values()].filter((k) => k.track === 'pentest' && k.practical_lab).length, 'every pentest lab is gated')
console.log('attack-lab gate: pentest', gated.length - gatedOther.length, '| other tracks', gatedOther.length, gatedOther.map((k) => k.id).join(' '))
console.log(fail ? `${fail} failures` : 'smoke ok')
process.exit(fail ? 1 : 0)
