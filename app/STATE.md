# STATE.md (M3)

## Stage 1: master data layer. DONE

Delivered, working on its own (no UI change yet, M2 app untouched):
- `src/data/master/masar-master.json`: the master file, copied unchanged.
- `src/data/master/types.ts`: types mirroring the file.
- `src/data/master/model.ts`: pure selectors (indexes, ordered phases, card gap, phase/track gaps, source filtering for zero-spend, progress, display counts).
- `scripts/build-check.mjs` (`node scripts/build-check.mjs`): compares what the platform shows with `counts`, writes `docs/BUILD_REPORT.md`.
- `scripts/model-smoke.mjs` (`node --experimental-strip-types scripts/model-smoke.mjs`): checks the selectors. Result: smoke ok.
- Type check of the new files with strict `tsc`: passes. Full `npm run typecheck/build/test` NOT run: no network here, `node_modules` not installed. Run `npm install` then `npm run typecheck` on your machine.

Build check result: 19 tracks, 477 track cards + 7 phase_0 cards = 484, 658 sources, 218 gap records, 62 projects, 87 optional, 7 shared modules. Zero differences vs `counts`.

## Decisions taken (not in the file)
1. Card gap box reads `card.gap` only. Phase/track gap boxes read `tracks[].gaps[]` with scope not `card`. Never merged or derived. `counts.gaps` is shown as "gap records", never as a count of cards with a gap. (Your decision.)
2. Sources a card references but that fail zero-spend (`in_path=false`, `is_free` not true, `rejected`, `unreachable`) are filtered out of the phase display by `resolveSources`. They are not replaced or hidden silently: the card keeps its gap box, and the 10 cases are listed in BUILD_REPORT. Needs your review.
3. Progress for a track = own cards + Phase 0 module cards + cards of every `shared_reference` module. Stored once at the owner, so finishing a module shows done in every track using it. Cards with `estimated_hours` null are counted in cards, excluded from hours, and reported as `hoursUnknown`.
4. Phase 0 is attached to a track through `phase_0_reference` (`shared_module`, or `owns` for net). Not duplicated per track.

## Findings to report (also in docs/BUILD_REPORT.md)
- `cloud.p0-04-lab`: `gap.present = true`, no row in `tracks[].gaps`. Not edited.
- 6 cards with `verification_status` null: cloud.p0-01, cloud.p0-04, devops.top-02-01-01, pentest.p0-01, pentest.p0-05, swdev.p4-01. Shown with no badge.
- 10 phase source references that break zero-spend (see BUILD_REPORT).
- Missing fields: `title_ar` null on 124 cards, `estimated_hours` null on 287, `assessment` on 178, `completion_criterion` on 132.

## Remaining
- Stage 2: Supabase project (schema + RLS for progress, `.env`, auth: Google + email/password, one account per email, password reset, name editable).
- Stage 3: RTL UI for tracks, phases, cards (card anatomy, palette tokens from the file, badges, gap/cost boxes), track page, shared module pages, "اختياري وبرا المسار", rejected sources, claims audit.
- Stage 4: progress save/sync, dashboard, "account at first value" prompt.
- Stage 5: security screen before each attack lab, final BUILD_REPORT and final report.
