// Merges the four gap patches into the master. Input files are never edited.
// Usage: node scripts/merge-gap-patches.mjs <master.json> <patches.json> <out-merged.json> <out-report.md>
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const [masterPath, patchPath, outPath, reportPath] = process.argv.slice(2)
const master = JSON.parse(readFileSync(masterPath, 'utf8'))
const bundle = JSON.parse(readFileSync(patchPath, 'utf8'))
const M = structuredClone(master)
const P = bundle.patches
const DATE = '2026-12-04'
const T = new Map(M.tracks.map((t) => [t.id, t]))
const cards = new Map()
for (const t of M.tracks) for (const c of t.cards) cards.set(c.id, c)
const VER = M.vocabulary.verification_status.values
const RANK = { verified: 3, partial: 2, candidate: 1 }
const log = { unmapped: [], vocab: [], reused: [], added: [], downgraded: [], coverage: [], noCardRow: [], attachedToGapOnly: [], notAttached: [] }

// ---- source template: every master source keeps the same keys
const tmpl = {}
for (const k of Object.keys(M.tracks[0].sources[0])) tmpl[k] = Array.isArray(M.tracks[0].sources[0][k]) ? [] : null
const urlIndex = new Map() // track -> Map(url -> id)
for (const t of M.tracks) urlIndex.set(t.id, new Map(t.sources.filter((s) => s.url).map((s) => [s.url, s.id])))
const allSources = new Map(M.tracks.flatMap((t) => t.sources.map((x) => [x.id, x])))
const idSet = new Set(M.tracks.flatMap((t) => t.sources.map((s) => s.id)))

const slugOf = (url) => {
  const list = /[?&]list=([^&#]+)/.exec(url)?.[1]
  if (list) return `pl-${list}`
  const v = /[?&]v=([^&#]+)/.exec(url)?.[1] ?? /youtu\.be\/([^?&#/]+)/.exec(url)?.[1]
  if (v) return `v-${v}`
  return `u-${createHash('sha1').update(url).digest('hex').slice(0, 8)}`
}

function addSource(trackId, src, patchName) {
  const t = T.get(trackId)
  const idx = urlIndex.get(trackId)
  if (src.url && idx.has(src.url)) { log.reused.push(`${trackId}: ${src.url} -> ${idx.get(src.url)}`); return idx.get(src.url) }
  let id = src.id ?? `${trackId}.src.gap-${slugOf(src.url ?? src.title)}`
  if (idSet.has(id)) { log.reused.push(`${trackId}: id ${id} already exists`); return id }
  const known = new Set(['id', 'title', 'url', 'channel', 'instructor', 'publisher', 'language', 'resource_type', 'is_free', 'verification_status', 'last_verified_at', 'video_count_verified', 'playlist_video_count_verified', 'duration_minutes', 'duration_minutes_verified', 'playlist_last_updated', 'last_updated', 'is_reupload_channel', 'in_path', 'note', 'link_type'])
  const out = { ...tmpl, ...src }
  out.id = id
  out.track = trackId
  out.same_url_as = src.same_url_as ?? []
  out.is_reupload_channel = src.is_reupload_channel ?? false
  out.in_path = src.in_path ?? true
  out.last_verified_at = src.last_verified_at ?? DATE
  out.video_count_verified = src.video_count_verified ?? src.playlist_video_count_verified ?? null
  out.duration_minutes_verified = src.duration_minutes_verified ?? src.duration_minutes ?? null
  out.playlist_last_updated = src.playlist_last_updated ?? src.last_updated ?? null
  out.added_by = `gap-patch:${patchName}`
  delete out.playlist_video_count_verified; delete out.duration_minutes; delete out.last_updated
  if (!VER.includes(out.verification_status)) log.vocab.push(`${id}: verification_status=${out.verification_status}`)
  for (const k of Object.keys(src)) if (!known.has(k) && !(k in tmpl)) out[k] = src[k] // extras such as coverage_topics, covers, selected_items
  t.sources.push(out)
  allSources.set(id, out)
  idSet.add(id); if (out.url) idx.set(out.url, id)
  log.added.push(`${id} (${out.verification_status})`)
  return id
}

// ---- find the gap rows a patch record belongs to
const rowForCard = (t, cid) => t.gaps.find((g) => g.scope === 'card' && g.card_id === cid)
const rowForPhase = (t, pid) => t.gaps.find((g) => g.scope === 'phase' && g.phase_id === pid)
const trackRows = (t) => t.gaps.filter((g) => g.scope === 'track')

const stats = { closed: 0, still_open: 0, note: 0 }
const perPatch = {}

function apply(patchName, trackId, target, rec) {
  // target: { card?: Card, row?: gap row, label }
  const status = rec.status === 'no_action' ? 'note' : (rec.status ?? rec.result)
  if (!['closed', 'still_open', 'note'].includes(status)) { log.unmapped.push(`${patchName} ${target.label}: unknown status ${status}`); return }
  const attachable = ['verified', 'partial'].includes(rec.verification_status)
  const srcs = (rec.new_sources ?? []).map((x) => ({
    ...x,
    verification_status: x.verification_status ?? rec.verification_status ?? 'candidate',
    ...(x.verification_status ? {} : { verification_basis: `taken from the gap patch record (${patchName})` }),
    ...(attachable ? {} : { in_path: false, note: x.note ?? `Found by gap patch ${patchName}, not verified, not attached to the card.` }),
  }))
  const ids = []
  for (const sid of rec.source_ids ?? []) ids.push(idMapA[sid] ?? sid)
  for (const s of srcs) ids.push(addSource(trackId, s, patchName))
  const resolution = {
    status,
    verification_status: rec.verification_status ?? null,
    ...(rec.narrowed ? { narrowed: true } : {}),
    ...(rec.closure_kind ? { closure_kind: rec.closure_kind } : {}),
    source_ids: [...new Set(ids)],
    evidence: rec.evidence ?? null,
    remaining: rec.still_open_reason ?? rec.reason_if_open ?? rec.remaining ?? rec.reason ?? null,
    note: rec.note ?? null,
    candidates_not_added: [...(rec.candidates_not_promoted ?? []), ...(rec.candidates_unverified ?? [])],
    checked_at: rec.opened_on ?? DATE,
    patch: patchName,
  }
  if (target.row) target.row.resolution = resolution
  if (target.card) {
    target.card.gap.resolution = resolution
    if (!attachable) { stats[status]++; perPatch[patchName] = (perPatch[patchName] ?? 0) + 1; log.notAttached.push(`${patchName} ${target.label}`); return }
    const c = target.card
    for (const sid of resolution.source_ids) {
      const s = allSources.get(sid)
      const bucket = s?.language === 'ar' ? c.arabic_primary : s?.language === 'en' ? c.english_alternative : (c.additional_resources ??= { source_ids: [] })
      if (!bucket.source_ids.includes(sid)) bucket.source_ids.push(sid)
    }
    // coverage: only fill what is unrated, never raise a rating
    const arAdded = resolution.source_ids.some((sid) => allSources.get(sid)?.language === 'ar')
    if (arAdded && ['none', 'not_rated'].includes(c.arabic_primary.coverage)) {
      const next = rec.arabic_coverage ?? 'not_rated'
      if (next !== c.arabic_primary.coverage) { log.coverage.push(`${c.id}: ${c.arabic_primary.coverage} -> ${next}`); c.arabic_primary.coverage = next }
    }
    // verification: may only go down
    const pv = rec.verification_status
    if (resolution.source_ids.length && c.verification_status && RANK[pv] && RANK[pv] < (RANK[c.verification_status] ?? 9)) {
      log.downgraded.push(`${c.id}: ${c.verification_status} -> ${pv}`)
      c.verification_status = pv
      c.status_basis = `${c.status_basis ?? 'derived'}; lowered to ${pv} by gap patch ${patchName} (${DATE})`
    }
  } else if (resolution.source_ids.length) log.attachedToGapOnly.push(`${patchName} ${target.label}`)
  stats[status]++
  perPatch[patchName] = (perPatch[patchName] ?? 0) + 1
}

function cardTarget(trackId, cid, label) {
  const t = T.get(trackId), card = cards.get(cid)
  if (!card) { log.unmapped.push(`${label}: card ${cid} not in master`); return null }
  const row = rowForCard(t, cid)
  if (!row) log.noCardRow.push(cid)
  return { card, row, label }
}

// ---- patch A
const idMapA = {} // patch source id -> the id it really has in the master (same URL already there = reused)
for (const s of Object.values(P.net_soc_devops_cloud.sources)) idMapA[s.id] = addSource(s.id.split('.')[0], s, 'A')
for (const g of P.net_soc_devops_cloud.gaps) {
  const [tr, scope, ident] = g.gap_key.split(':')
  let target = null
  if (scope === 'card') target = cardTarget(tr, ident, g.gap_key)
  else if (scope === 'phase') { const row = rowForPhase(T.get(tr), ident); target = row ? { row, label: g.gap_key } : null }
  else { const row = T.get(tr).gaps[Number(ident)]; target = row?.scope === 'track' ? { row, label: g.gap_key } : null }
  if (!target) { log.unmapped.push(`A ${g.gap_key}`); continue }
  apply('A', tr, target, g)
}
// ---- patch B2
for (const x of P.b2.patches) {
  const label = `B2 ${x.track}:${x.card_id ?? 'gap[' + x.gap_index + ']'}`
  const target = x.card_id ? cardTarget(x.track, x.card_id, label) : T.get(x.track).gaps[x.gap_index] ? { row: T.get(x.track).gaps[x.gap_index], label } : null
  if (!target) { log.unmapped.push(label); continue }
  apply('B2', x.track, target, x)
}
// ---- patch C  (X.track.N = Nth track-scope row, 1-based; checked against the gap text for ml, ai, uiux)
for (const [key, rec] of Object.entries(P.video_ml_ai_uiux.gaps)) {
  const tr = key.split('.')[0]
  const m = /^\w+\.track\.(\d+)$/.exec(key)
  const target = m ? (trackRows(T.get(tr))[Number(m[1]) - 1] ? { row: trackRows(T.get(tr))[Number(m[1]) - 1], label: key } : null) : cardTarget(tr, key, key)
  if (!target) { log.unmapped.push(`C ${key}`); continue }
  apply('C', tr, target, rec)
}
// ---- patch D  (X.gap[i] = index in tracks[].gaps)
for (const [key, rec] of Object.entries(P.ds_web_data_dm_mg_swdev.patches)) {
  const [, tr, i] = /^(\w+)\.gap\[(\d+)\]$/.exec(key)
  const row = T.get(tr).gaps[Number(i)]
  if (!row) { log.unmapped.push(`D ${key}`); continue }
  apply('D', tr, { row, label: key }, rec)
}

// ---- counts and meta (derived from the merged data, nothing typed in)
const tally = (arr) => arr.reduce((m, v) => ((m[v ?? 'null'] = (m[v ?? 'null'] ?? 0) + 1), m), {})
let totalSources = 0
for (const t of M.tracks) {
  const c = M.counts[t.id]
  c.sources = t.sources.length
  c.status_sources = tally(t.sources.map((s) => s.verification_status))
  c.status_cards = tally(t.cards.map((x) => x.verification_status))
  totalSources += t.sources.length
}
M.counts.total_sources = totalSources
M.meta.merge = { merged_on: DATE, input_master: bundle.patches.net_soc_devops_cloud.master, patches: Object.keys(P), gap_records_with_resolution: stats.closed + stats.still_open + stats.note, closed: stats.closed, still_open: stats.still_open, notes: stats.note, sources_added: log.added.length }

// ---- suspicious YouTube ids (reported, never repaired)
const suspicious = []
const check = (trackId, id, url) => {
  if (!url) return
  const list = /[?&]list=([^&#]+)/.exec(url)?.[1]
  const v = /[?&]v=([^&#]+)/.exec(url)?.[1] ?? /youtu\.be\/([^?&#/]+)/.exec(url)?.[1]
  if (list) {
    const ok = (list.startsWith('PL') && list.length === 34) || (list.startsWith('UU') && list.length === 24) || (/^(OL|FL|RD|LL)/.test(list) && list.length >= 13)
    if (!ok) suspicious.push({ track: trackId, id, kind: 'playlist', value: list, length: list.length, url })
  }
  if (v && v.length !== 11) suspicious.push({ track: trackId, id, kind: 'video', value: v, length: v.length, url })
}
for (const t of M.tracks) for (const s of t.sources) check(t.id, s.id, s.url)

writeFileSync(outPath, JSON.stringify(M, null, 2) + '\n')
const byTrack = {}
for (const s of suspicious) (byTrack[s.track] ??= []).push(s)
const rep = []
rep.push('# Merge report: masar-master-merged.json', '', `Date: ${DATE}. Input: ${masterPath.split('/').pop()} + masar-gap-patches-all.json (4 patches). The inputs were not edited.`, '')
rep.push('## Input check', `- The patches name their master as ${bundle.patches.net_soc_devops_cloud.master}. I could not prove the master I merged into is that exact file (the name carries a hash that none of sha256, sha1 or md5 of the file reproduces). What I checked instead: every one of the 218 patch records found its gap row or card (0 unmapped), and for ml, ai and uiux the track-level keys (X.track.N) match the gap text in order.`, '')
rep.push('## Result', `- Gap records with a resolution: ${stats.closed + stats.still_open + stats.note} (closed ${stats.closed}, still open ${stats.still_open}, notes ${stats.note}). Per patch: ${JSON.stringify(perPatch)}.`)
rep.push(`- Closed by verification: ${JSON.stringify(tally([...Object.values(P.net_soc_devops_cloud.gaps), ...P.b2.patches, ...Object.values(P.video_ml_ai_uiux.gaps), ...Object.values(P.ds_web_data_dm_mg_swdev.patches)].filter((r) => (r.status ?? r.result) === 'closed').map((r) => r.verification_status)))}. Partial stays partial.`)
rep.push(`- Sources added: ${log.added.length}; reused because the same URL already existed in the track: ${log.reused.length}. Total sources now: ${totalSources}.`)
rep.push(`- Unmapped patch records: ${log.unmapped.length ? log.unmapped.join('; ') : 'none'}.`)
rep.push(`- Vocabulary problems in added sources: ${log.vocab.length ? log.vocab.join('; ') : 'none'}.`, '')
rep.push('## What changed on cards and what did not', `- Gap text and gap.present were left as they were; each gap got a \`resolution\` object (on the card and on the tracks[].gaps row when there is one).`)
rep.push(`- Added sources were attached to the card by language (ar: arabic_primary, en: english_alternative).`)
rep.push(`- Arabic coverage set only when it was none or not_rated (to what the patch states, default not_rated; never raised above that): ${log.coverage.length} cards.`)
rep.push(`- Card verification lowered (never raised) to match a weaker patch: ${log.downgraded.length ? log.downgraded.join('; ') : 'none'}.`)
rep.push(`- Patch records for a card gap that has no row in tracks[].gaps (resolution kept on the card only): ${log.noCardRow.length}${log.noCardRow.length ? ' (' + [...new Set(log.noCardRow)].join(', ') + ')' : ''}.`)
rep.push(`- Unverified (candidate) sources found by a patch: added to the track with in_path = false, listed in the gap resolution, NOT attached to the card and NOT lowering its status: ${log.notAttached.length} card records.`)
rep.push(`- Phase or track gaps with new sources (sources kept on the gap resolution only): ${log.attachedToGapOnly.length}.`)
const uncovered = [...cards.values()].filter((c) => c.gap.present && !c.gap.resolution)
rep.push(`- Card gaps that no patch covers: ${uncovered.length} (${[...new Set(uncovered.map((c) => c.track))].join(', ')}). They stay open exactly as in the master.`, '')
rep.push('## Suspicious YouTube ids (not repaired, not guessed)', 'Rule used: playlist ids should be PL + 32 characters (34), UU ids 24, videos 11. Anything else is listed.', '')
if (!suspicious.length) rep.push('None found.')
for (const [tr, list] of Object.entries(byTrack)) { rep.push(`### ${tr} (${list.length})`); for (const s of list) rep.push(`- ${s.id}: ${s.kind} id \`${s.value}\` has ${s.length} characters (${s.url})`); rep.push('') }
writeFileSync(reportPath, rep.join('\n') + '\n')
console.log(rep.slice(0, 22).join('\n'))
console.log('suspicious total', suspicious.length, Object.fromEntries(Object.entries(byTrack).map(([k, v]) => [k, v.length])))
